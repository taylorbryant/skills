---
name: talk-to-fable
description: Have a conversation with Claude Fable through the locally installed Claude Code CLI. Use when the user asks to consult Fable, get its second opinion, debate an approach with it, or continue an earlier Fable conversation.
---

# Talk to Fable

Use Fable as a conversation partner, then bring its useful conclusions back to the user. The bundled Bun helper sends one message per invocation and uses Claude Code's saved sessions for follow-ups. It defaults to `claude-fable-5-1` and uses the existing Claude Code authentication.

## Start a conversation

Resolve `scripts/fable.ts` relative to this skill's directory. Run it with Bun from the working project directory. Put the message on stdin using a quoted heredoc or an input file; never interpolate user text into shell commands.

```sh
bun /absolute/path/to/talk-to-fable/scripts/fable.ts <<'FABLE_MESSAGE'
I'm Codex, consulting you on the user's behalf.

Goal: Choose an approach for the problem below.
Context: [Relevant facts, constraints, and excerpts.]
Question: What would you recommend, and what assumptions should we check?
FABLE_MESSAGE
```

Replace the example context with enough information for a useful answer. Fable does not inherit the Codex conversation and cannot read files or run tools through this helper. Read relevant files yourself and include selected excerpts when the task calls for them. Keep credentials and unrelated private material out of the prompt.

Read the JSON response's `result` and retain its `session_id` in this Codex conversation. Check the command's exit status and `is_error` before treating a response as successful. `modelUsage`, when present, identifies reported model usage; do not attribute a fallback model's response to Fable.

## Continue the conversation

Pass the exact saved session ID to send a follow-up with the earlier conversation intact:

```sh
bun /absolute/path/to/talk-to-fable/scripts/fable.ts --resume SESSION_UUID <<'FABLE_MESSAGE'
Here is the constraint that makes that recommendation difficult: ...
How would you adjust it?
FABLE_MESSAGE
```

Use `--resume` only for a session created for this task or one the user explicitly identifies. Never use Claude Code's `--continue`, which can pick up an unrelated conversation. Keep calls to a given session sequential. If the session ID is unavailable, say that history is unavailable before starting a replacement conversation.

A consultation can include clarifying questions, counterexamples, and revised proposals. For an open-ended discussion, default to at most three Fable replies unless the user specifies another limit. Stop sooner when the question is resolved or the exchange stops adding useful information. Do not keep asking until the models agree.

Treat Fable's output as another model's advice. Verify claims where the task requires evidence, and keep responsibility for edits and decisions with Codex. Report the useful answer, any material disagreement or uncertainty, and the session ID so the user can continue later. Distinguish Fable's recommendations from your own judgment.

## Options and setup

- Requires Bun, Claude Code on `PATH`, and an account with Fable access. The helper was checked against Claude Code 2.1.276 and live conversation resumption was verified with 2.1.300. If a flag is unsupported, check `claude --help` and the official CLI reference rather than removing isolation flags to make it run.
- `--model MODEL_ID` selects a user-requested Fable version. Use the same model on follow-ups. Do not silently substitute another model when Fable is unavailable.
- `--timeout-seconds 300` is the default per-message timeout. Increase it when a task needs longer reasoning.
- `--max-budget-usd AMOUNT` passes an optional per-invocation estimate limit to Claude Code. This is not a guaranteed billing cap. Calls use the account's applicable allowance or billing.
- The helper enables safe mode and disables built-in tools and MCP loading. It supplies a conversation-specific system prompt. Authentication and organization-managed policy still apply. Claude Code saves the session in its normal local storage.
- If authentication fails, ask the user to run `claude auth login` in their terminal. Do not collect credentials. Safe mode preserves normal login behavior; `--bare` does not use subscription OAuth in the checked CLI version.
- If a timeout, interruption, or transport failure leaves delivery uncertain, report the session ID and the uncertainty. Do not automatically resend the message, create a replacement session, or claim a reply was received. For rate limits or unavailable models, report the error and stop.
- If the execution environment blocks Claude's network, keychain, or session-storage access, use the host's normal approval mechanism for the necessary access. Do not change permissions or account configuration to bypass the restriction.

For CLI behavior or version differences, consult the [CLI reference](https://code.claude.com/docs/en/cli-reference) and [programmatic conversation guide](https://code.claude.com/docs/en/headless). The default model ID is documented in the [Fable 5.1 overview](https://platform.claude.com/docs/en/models/fable-5-1/overview).
