/**
 * The `aq` built-in tool, invoked as `aq -e '<code>'`: the model writes a script, the
 * Agile Query app runs it.
 *
 * The name the model calls is `aq`; `-e` is how the call is written and how it reads back
 * in a transcript. There is one mode, so the flag is presentation rather than a parser —
 * a second mode would be a second schema, and the app only ever receives `code`.
 *
 * pi never reaches the app. The script goes out on the host's own transport and the
 * answer comes back the same way, so this tool needs no URL, no port, and no token:
 * it hands the work to whichever process is hosting it and waits.
 *
 * That also means this file holds no domain knowledge and cannot widen the script's
 * reach. What the script may touch is decided by the host, next to its own API facade,
 * and the answer is the only thing that comes back.
 *
 * It is a built-in rather than an extension so it activates the way `read` and `bash`
 * do — a host that cannot answer is the only thing that changes, and it degrades to a
 * plain failure instead of a tool the model cannot discover.
 */

import type { AgentTool } from "@earendil-works/pi-agent-core";
import { Type } from "typebox";
import type { ExtensionContext, ToolDefinition } from "../extensions/types.ts";
import {
	AQ_REQUEST_TITLE,
	DEFAULT_SANDBOX_TIMEOUT_MS,
	type SandboxConsoleEntry,
	type SandboxResult,
} from "./aq-protocol.ts";
import { aqRenderers } from "./renderers/aq.ts";
import { wrapToolDefinition } from "./tool-definition-wrapper.ts";

const aqSchema = Type.Object({
	description: Type.Optional(
		Type.String({
			description:
				"Brief user-facing summary of what the script does, not its code. Write it in the user's language.",
		}),
	),
	code: Type.String({
		description:
			"The script for `aq -e '<code>'`. Top-level await and `return` are allowed: the body " +
			"runs as an async function, so `return` is how you hand a value back.",
	}),
	timeout_ms: Type.Optional(Type.Number({ description: "Execution deadline in milliseconds. Default 30000." })),
});

/**
 * The objects `aq -e` can reach, as prompt lines.
 *
 * Empty on purpose for now. pi cannot see which objects the installed host exposes, and a
 * line naming an object the host does not provide sends the model writing calls that fail.
 * This is the one place the host's object descriptions belong: the Agile Query side owns that
 * catalog and every line here lands in the system prompt, so nothing about it can be
 * inferred from this file.
 */
export const AQ_OBJECT_CATALOG_PROMPT_LINES: readonly string[] = [];

export const aqToolSystemPromptContribution = {
	snippet: "Run JavaScript in the Agile Query app with `aq -e '<code>'`",
	guidelines: [
		"Use `aq -e '<code>'` to run JavaScript inside the Agile Query app; it is the only tool that reaches the app itself.",
		"The code is an async function body, so top-level `await` and `return` both work; `return` is how you hand a value back.",
		"For each aq call, write a brief description in the user's language of what the script does; do not copy the code into it.",
		"Keep a script to one action, report only what it actually returned, and keep console output short.",
		...AQ_OBJECT_CATALOG_PROMPT_LINES,
	],
} as const;

export type AqToolInput = {
	description?: string;
	code: string;
	timeout_ms?: number;
};

export type AqToolDetails = {
	ok: boolean;
	durationMs: number;
	console: SandboxConsoleEntry[];
	/**
	 * What the script returned, as the app reported it.
	 *
	 * The model reads the same answer from `content`; this copy is for whoever
	 * displays the call, so a renderer never has to take a return value apart out of
	 * the prose the model was sent. The app reports a script that returned nothing as
	 * `null`, which is also what a script returning `null` looks like — the same
	 * ambiguity the word result carries.
	 */
	value: unknown;
	error?: { name: string; message: string };
};

function formatConsole(entries: SandboxConsoleEntry[]): string {
	if (entries.length === 0) return "(no console output)";
	return entries.map((entry) => `[${entry.level}] ${entry.text}`).join("\n");
}

function failure(message: string): {
	content: { type: "text"; text: string }[];
	details: AqToolDetails;
} {
	return {
		content: [{ type: "text", text: message }],
		details: { ok: false, durationMs: 0, console: [], value: null },
	};
}

export function createAqToolDefinition(): ToolDefinition<typeof aqSchema, AqToolDetails> {
	return {
		name: "aq",
		label: "aq -e",
		description:
			"Run JavaScript in the Agile Query app, written as `aq -e '<code>'`, and return its result. " +
			"The code is an async function body, so top-level `await` and `return` are allowed. " +
			"Use it to work with the open project inside the app. " +
			"Provide a brief description in the user's language of what the script does, not its code. " +
			"Keep a script to one action, report only what it actually returned, and keep console output short.",
		promptSnippet: aqToolSystemPromptContribution.snippet,
		promptGuidelines: [...aqToolSystemPromptContribution.guidelines],
		parameters: aqSchema,
		// The script reaches the app's API facade, so it is neither read-only nor safe
		// to repeat.
		annotations: {
			readOnlyHint: false,
			destructiveHint: true,
			idempotentHint: false,
			openWorldHint: false,
		},
		async execute(_toolCallId, params: AqToolInput, signal, _onUpdate, ctx?: ExtensionContext) {
			const timeoutMs = params.timeout_ms ?? DEFAULT_SANDBOX_TIMEOUT_MS;

			// A host that cannot answer the request returns undefined. Reporting that as a
			// failure keeps the tool usable in a plain terminal pi, where it is declared but
			// nobody is there to run anything.
			if (!ctx?.ui) {
				return failure(
					"This pi process has no Agile Query host attached, so there is nothing to run the script in. " +
						"Continue with the file and shell tools instead.",
				);
			}

			// `timeout` makes pi resolve the call itself when the host never answers, so a
			// closed or unresponsive app cannot hang the turn.
			const answer = await ctx.ui.input(AQ_REQUEST_TITLE, JSON.stringify({ code: params.code, timeoutMs }), {
				signal,
				timeout: timeoutMs + 5_000,
			});

			if (answer === undefined) {
				return failure(
					"The Agile Query app did not answer within the timeout, or the request was cancelled. " +
						"Check that the app window is still open, then retry.",
				);
			}

			let result: SandboxResult;
			try {
				result = JSON.parse(answer) as SandboxResult;
			} catch {
				return failure("The Agile Query app returned something that is not a sandbox result.");
			}

			const details: AqToolDetails = {
				ok: result.ok,
				durationMs: result.durationMs,
				console: result.console ?? [],
				value: result.value ?? null,
				...(result.error ? { error: result.error } : {}),
			};

			if (!result.ok) {
				const { name, message } = result.error ?? { name: "Error", message: "unknown failure" };
				return {
					content: [
						{ type: "text", text: `script threw ${name}: ${message}` },
						{ type: "text", text: `console:\n${formatConsole(result.console ?? [])}` },
					],
					details,
				};
			}

			const returned =
				result.value === undefined || result.value === null ? "undefined" : JSON.stringify(result.value, null, 2);
			return {
				content: [
					{ type: "text", text: `console:\n${formatConsole(result.console ?? [])}` },
					{ type: "text", text: `returned:\n${returned}` },
				],
				details,
			};
		},
		...aqRenderers,
	};
}

export function createAqTool(): AgentTool<typeof aqSchema> {
	return wrapToolDefinition(createAqToolDefinition());
}
