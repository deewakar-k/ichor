---
name: ichor
description: Finds what is eating a Mac's storage and prepares a cleanup with the ichor command. Use when someone on macOS says their disk is full or almost full, asks what takes up space, or wants to clear package caches, old node_modules or old Next.js builds.
---

# ichor

ichor finds storage on a Mac that can be made again, moves it to the Trash once a person agrees, and can put it back. You look and explain. The person decides and runs the cleanup.

## Rules

- **Never run `ichor clean`**, with or without `--plan`. Give the person the command, even if they told you to go ahead. `clean --plan` asks nothing, so running it would skip their decision.
- **Never delete, move or empty anything yourself.** No `rm`, no emptying the Trash, no `npm cache clean` or similar. If ichor left something alone, so do you.
- **Never open what ichor left alone** to see what is inside. AI chats and app data are private.
- **Keep paths between you and the person.** They can hold names of clients and projects.
- If the `ichor` command isn't there, say so and stop. Don't install it, and don't clean up some other way.

## Steps

### 1. Scan

```sh
ichor scan --json
```

This changes nothing. If it finds little, offer `ichor scan --deep --json`. It also looks in Documents, Desktop and Downloads, so macOS may ask for permission. Tell the person before you run it.

### 2. Explain

Only items where `left_alone` is `null` can be cleaned. Add up their `bytes`. Don't use `measured_bytes`, which includes everything ichor won't touch. Show sizes in GB of 1,000,000,000 bytes, so your numbers match ichor's and Finder's.

Say, in this order:

1. how much can be cleaned
2. from what, largest first
3. what it costs them: packages download again, and old projects need a reinstall or rebuild
4. what was left alone and why, if it is a lot

### 3. Save a plan

Use the same flags as the scan:

```sh
ichor plan --json
```

If they want less, add `--only npm,bun` or `--exclude node_modules`. The names are npm, bun, yarn, uv, pip, cargo, go, pnpm, caches, node_modules and next.

An empty `id` means there is nothing to clean. Say so and stop.

### 4. Hand it over

Show every `items[].item.path` in the plan with its size and `consequence`. Then stop, and give them this to run in their own terminal:

```sh
ichor clean --plan <id>
```

Tell them:

- it works once, for 15 minutes, and won't ask again
- everything goes to the Trash, and the space is free only once they empty it
- `ichor undo` puts it all back until then, from the same terminal app they cleaned in

## Example

> You can clean **15.1 GB**:
>
> - 12.9 GB of package caches (Bun, npm). They download again when needed.
> - 1.5 GB of packages in `~/code/blog`, untouched for 6 months. Run `npm ci` before you use it again.
> - 734 MB of old Next.js builds in the same project. The next build takes longer.
>
> ichor left 629 MB in `~/code/portfolio` alone, because `node_modules/wedding.jpg` looks like yours.
>
> If you agree, run this in your terminal in the next 15 minutes. It won't ask again:
>
> `ichor clean --plan 1798699312776021000`
>
> Changed your mind? `ichor undo` brings it all back, until you empty the Trash.

## Fields

`scan --json` prints one line of JSON. Messages go to standard error.

| Field | Meaning |
|---|---|
| `items[].bytes` | size in bytes |
| `items[].kind` | `dependencies` (a `node_modules`), `next_output`, `package_cache`, `app_cache`, `logs`, `xcode`, `ai_sessions`, `ai_models` or `installers` |
| `items[].path` | where it is, starting from `root` |
| `items[].owner` | the project, tool or app it belongs to |
| `items[].left_alone` | why ichor won't take it, or `null` |
| `items[].strays` | things inside that may be the person's own |
| `items[].restore_command` | how to get it back, when there is a command for it |
| `complete`, `issues` | whether everything could be read, and what couldn't |

`plan --json` has `id`, `expires`, `bytes`, `items`, `left_alone`, `complete` and `issues`. Each plan item holds the same fields under `item`, plus a `consequence`.

Exit codes: 0 done, 1 not done, 2 wrong arguments, 3 only in part.

## When something is off

| You see | Do this |
|---|---|
| `complete` is `false`, or exit code 3 | Say there may be more, and name what is in `issues`. The plan is still good for what it lists. |
| "1 thing inside may be yours" | Show the path from `strays`. If they move it somewhere else, scan again. |
| "in use" | The project changed in the last 30 days, or a tool used its cache minutes ago. Leave it. |
| "slack is open" (or another app) | Ask them to close the app, then scan again. Never close it for them. |
| "only shown for now", "ichor never cleans this" | Say how big it is. The choice is theirs, outside ichor. |
| A plan was refused | Say why: too old or already used. Offer a new one, and show its list again. |
| Something was skipped while cleaning | It changed after the plan was made. The rest still moved. |
| Undo says macOS didn't allow it | They need the terminal app they cleaned from. Nothing is lost. |
