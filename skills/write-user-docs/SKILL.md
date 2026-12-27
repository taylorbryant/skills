---
name: write-user-docs
description: Write, revise, and review user-facing documentation for software libraries, frameworks, APIs, CLIs, CMS products, and developer tools. Use for READMEs, guides, tutorials, reference documentation, troubleshooting pages, public changelogs, release notes, and documentation copy.
---

# Write user docs

Good documentation reads like a knowledgeable colleague explaining the software to someone who's about to use it. Readers want to know what something does, why they'd want it and how to use it, usually in that order. This skill is about writing that way, and about making sure what you write is true.

If the repository has its own documentation rules or an approved example page, those come first.

Use this skill as guidance for your own judgment. A page can follow every rule here and still read badly, and how much you rewrote says nothing about whether it got better.

## Know your reader

Before you draft, work out what your readers already know, what may be new to them and what they want to get done. An experienced developer may never have heard of an outbox, so explain what one is and why they'd want it before you show how to configure it.

This is easy to miss when you know the project well, because its terms no longer stand out to you as terms.

## Explain before you instruct

This is where documentation written by agents most often goes wrong. It turns into a string of short commands. Each one may be correct, but the reader is left to work out why it matters and how it connects to the last one.

Start with what the software does and why, then say what to do. Give the reason along with the instruction, because a reader who knows the reason can adapt it to their own case. Join related ideas with words like "because", "so" and "if". Speak to the reader as "you", and name the product when it's the one doing the work.

Here's the same advice written both ways:

> **Only commands:** For a project summary, include the workspace and project in the key. If the result also varies by permissions, separate those variants or cache only the common data and authorize every read. Apply a bounded lifetime.

> **Explained:** Everyone who asks for the same key gets the same cached value, so the key needs to include anything that changes the result. For a project summary, that's usually the workspace and the project. If some people can see more than others, you can cache a separate copy for each role, or cache only what everyone can see and check permissions on each read. Cached values stay until you delete them, so set `ttlSeconds` if you want one to expire on its own.

The second version is longer because it includes the reasons. Extra words that don't help the reader, such as hype or a sentence that repeats the heading, should still go.

Direct commands are the clearest way to write steps, prerequisites and warnings. "Install Python 3.12 first" doesn't need to be softened into a description. Put any condition before the action it applies to, so nobody runs a command and then finds out it wasn't meant for them. The problem is commands without reasons, so when you're explaining something, don't leave the reader with only a list of things to do.

## Organize the page

**Open with what the thing is and when someone would use it.** A scenario such as "A user marks a todo complete" makes a good example later on, but as an opening it leaves the reader guessing what the page is about.

**Use the words people search for in titles and headings.** Name a reference or concept page after its topic, so "Authentication" rather than "Identify the caller". Name a how-to guide after its task, such as "Send an email". Headings work the same way: "Choosing a key" tells the reader what's in the section, while "Write the invalidation rule first" is advice that belongs in the text.

**Put the common case first.** Options, limits and edge cases can follow once the reader has something working. Tables suit anything people look up, such as settings and their defaults.

**Keep testing advice in one place.** If a page has advice on testing, give it a section with a test the reader can run. When instructions to verify, repeat or simulate things are spread through a page, it starts to read like a checklist.

Checkpoints in a tutorial are different. Telling someone what they should see after a step lets them know it worked, so keep those next to the step.

It also helps to know what kind of page you're writing. A tutorial teaches through one complete path, and a how-to guide solves one problem. Reference covers a public API precisely and completely, while a concept page explains how to think about something. Troubleshooting goes from symptom to cause to fix, and a migration guide covers what changed and what the reader has to do about it.

## Write for users, not maintainers

READMEs, documentation sites, tutorials, API reference, public changelogs and release notes are for users. Contribution guides, architecture decision records, design proposals and pull request descriptions are for maintainers, so most of this section doesn't apply to them.

Users care about what the software does for them. Leave out refactoring history, test coverage, the source layout and anything about the editing task itself, unless it changes how someone uses the product. A framework is a special case, because the structure that users build on is part of the product and needs explaining.

When an internal detail does matter, lead with what the user will notice:

| Written for maintainers | Written for users |
| --- | --- |
| We added a helper that wraps the adapter. | The helper sets up the adapter for you, so you only need to pass a URL. |
| The implementation now caches schemas. | Schemas are cached after the first request, so restart the server to pick up a change. |
| Tests cover malformed configuration. | If a setting is invalid, startup fails with an error that names it. |
| The refactor makes future providers easier to add. | Leave this out until users can choose another provider. |

Your readers also haven't seen earlier versions of the page or the conversation behind it, and that includes new contributors reading a maintainer guide. Words like "now", "still" and "no longer" often hint at a history they don't know. "BlockNote remains the editor" is clearer as "The page editor uses BlockNote". Those comparisons are useful in changelogs, release notes and migration guides, where the history is the point.

## Get the facts right

Find out which version the documentation covers, then check each claim against that version's code, tests or schemas. A name alone isn't enough evidence of what something does. If the code, tests and public contract disagree, look into it. When you can't settle it, leave the claim out of the page and mention the conflict in your handoff.

Be as certain as the evidence allows. Keep qualifiers like "usually" when they're true, and say when the exceptions apply if you know. Specific facts are more useful than words like "easy", "simple" or "just", so describe the number of steps or the defaults instead.

Use one name for each concept throughout, and prefer the real identifier from the code. Define terms your reader may not know, and write link text that says where the link goes.

### Code examples

Many readers copy the code before they read the text, so an example has to be safe to use as it is. Make sure it follows the page's own advice. If the text says to include the tenant in a cache key, the code needs to include it too.

Keep examples small, but include the setup they need and say what the reader should see. Use the repository's language, package manager and formatting, label each code block with its language, and choose placeholders that are obviously fake. Run the examples when you can. If you can't, say so in your handoff rather than on the page.

## Revising existing docs

A request to improve the writing isn't a request to change the facts. Rewrites tend to lose explanations, definitions, limits, defaults, warnings and links without anyone noticing, so compare the old and new versions before you finish. If a passage got shorter, check that the reasons are still there. If you removed something on purpose, say so in your handoff.

Match the voice that's already there unless the voice is what you've been asked to fix, and leave sentences alone if they already work. Accuracy and safety matter most, followed by whether the reader can reach their goal, then clarity, then style.

If you've been asked only for a review, don't edit the files. Group your findings by file with `path:line` references, and put errors and confusing passages ahead of small style preferences.

## Before you finish

Read a few paragraphs from the middle of each page as if you were saying them to a colleague. Introductions usually get the most care, so problems tend to hide further down.

- Does it sound like someone explaining, or like a list of orders? If several sentences in a row tell the reader to do something and they aren't steps, rewrite them.
- Can a new reader tell from the first paragraph what this is and when they'd use it?
- Would the title and headings match what someone would search for?
- Have you checked the commands, names, defaults and claims against the right version?
- Did everything worth keeping survive the rewrite?

It's hard to answer these about your own writing. If you can, give the page to an agent that hasn't worked on it and has no other context. Ask it what the feature does, why someone would use it and how to get started, then rewrite anything it gets wrong or can't answer.

In your handoff, summarize the main changes, anything you removed and anything you couldn't verify.
