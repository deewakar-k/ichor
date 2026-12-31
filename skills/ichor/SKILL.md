---
name: ichor
description: Find what is eating a Mac's storage and prepare a cleanup with the ichor command. Use when someone on macOS says their disk is full, asks what takes up space, or wants to clear package caches, old node_modules or old Next.js builds.
---

# ichor

ichor finds storage on a Mac that can be made again, moves it to the Trash after a person agrees, and can put it back. You look and prepare. The person decides and runs the clean.

## Never

- Never run `ichor clean`, with or without `--plan`. Hand the command to the person, even if they told you to go ahead. Knowing a plan's id is not their agreement.
- Never answer ichor's question for them, by pipe, script or fake terminal.
- Never make a new plan to replace one that was refused without telling them why it was refused.
- Never delete, move or empty anything yourself to make up for something ichor left alone. That includes `rm`, emptying the Trash and the tools' own clean commands.
- Never open the folders in `left_alone` to see what is in them. AI sessions and app data are private.

## What to do

1. Look. This changes nothing:

   ```sh
   ichor scan --json
   ```

   If that finds little, add `--deep`. It also looks in Documents, Desktop and Downloads, and macOS may ask the person for permission, so tell them first.

2. Say what you found, largest first: how much can be cleaned, from what, and what it costs them. Say how much was left alone, and why, when it is a lot.

3. Save a plan. Use the same flags as the scan:

   ```sh
   ichor plan --json
   ```

   Narrow it when they want less: `--only npm,bun` or `--exclude node_modules`. The names are npm, bun, yarn, uv, pip, cargo, go, pnpm, caches, node_modules and next.

4. Show them exactly what is in the plan: every `items[].item.path`, its size and its `consequence`. Then stop, and give them the command to run themselves:

   ```sh
   ichor clean --plan <id>
   ```

   It works once, for 15 minutes. It asks nothing more, so they must have seen the list. If they would rather look and answer in the terminal, they can run `ichor clean`.

5. Tell them how to go back: `ichor undo` puts the last clean back, as long as they haven't emptied the Trash. The space is free only once they empty it.

## Reading the output

`ichor scan --json` prints one line of JSON on standard output. Messages go to standard error.

| Field | Meaning |
|---|---|
| `items[].bytes` | size, as a whole number of bytes |
| `items[].kind` | `dependencies`, `next_output`, `package_cache`, `app_cache`, `logs`, `xcode`, `ai_sessions`, `ai_models` or `installers` |
| `items[].path` | where it is, starting from `root` |
| `items[].owner` | the project, tool or app it belongs to |
| `items[].left_alone` | why ichor won't take it, or `null` when it can be cleaned |
| `items[].strays` | things inside that may be the person's own, with the reason |
| `measured_bytes` | everything found, including what is left alone |
| `complete`, `issues` | `false` when something couldn't be read, and what |

Only items whose `left_alone` is `null` can be cleaned. Add up those for the amount to promise. Don't use `measured_bytes` for that.

`ichor plan --json` has `id`, `expires`, `bytes`, `items` and `left_alone`. An empty `id` means there is nothing to clean, so there is no plan to run.

| Exit code | Meaning |
|---|---|
| 0 | done |
| 1 | couldn't, or didn't |
| 2 | wrong arguments |
| 3 | only in part, or not sure |

## When it isn't simple

- **`complete` is false, or the exit code is 3.** Say that there may be more than you found, and name what is in `issues`. The plan is still good for what it lists.
- **"1 thing inside may be yours".** Tell them the path in `strays`, and let them look. If they move it out, scan again.
- **"in use".** The project changed in the last 30 days, or a tool used its cache minutes ago. Waiting is the answer.
- **"only shown for now" and "ichor never cleans this".** ichor won't take these. Say how big they are and leave the choice to the person.
- **The plan was refused.** It says why: too old, already used, or made for another home folder. Tell them, then offer a new plan and show its list again.
- **Something was skipped during the clean.** It changed after the plan was made. That is the protection working. The rest was still moved.
- **Undo skipped something.** Usually a new folder is already in the old place. ichor never replaces it. The old one is still in the Trash.

## Privacy

Paths can hold names of clients and projects. Show them to the person, and don't send them anywhere else.
