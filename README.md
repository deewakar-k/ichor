# ichor

Finds what is filling up your Mac and can be made again, and moves it to the Trash after one question. `ichor undo` puts it back.

```
$ ichor
64.2 GB can be cleaned

package caches         40.0 GB
old project packages   24.2 GB

run ichor clean
```

## Install

```sh
curl -fsSL https://ichor.deewkr.world/install.sh | sh
```

Needs a Mac with Apple silicon and macOS 15 or newer. It goes into `~/.local/bin` and needs no password. Run the same line again to update.

## Use

| | |
|---|---|
| `ichor` | see what can be cleaned. Changes nothing |
| `ichor clean` | move it to the Trash, after one question |
| `ichor undo` | put the last clean back |

Add `--deep` to look in the rest of your home folder too, or `--verbose` to see every path and why some are left alone. `ichor --help --all` has the rest.

The space is free once you empty the Trash. Until then, `ichor undo` works, from the same terminal app you cleaned in.

## What it cleans

- **Package caches:** npm, Bun, Yarn, pnpm's lookup cache, uv, pip, Cargo and Go builds
- **Old project packages:** `node_modules` in projects you haven't touched for 30 days
- **Old Next.js builds:** `.next` in those same projects
- **App caches:** Spotify, Slack, Cursor and VS Code, while the app is closed

All of it can be downloaded or built again. `ichor --verbose` also shows the size of browser caches, logs, Xcode data, AI chats and AI models, but ichor never moves those.

## What it leaves alone

- projects you used in the last 30 days
- any folder with something inside that may be yours: a photo in `node_modules`, a `.env` file, a git repository, a package you edited
- anything it can't read completely
- anything that changed after you saw the list
- other drives, and whatever a link points to

ichor never deletes your files and never empties the Trash. It looks at everything again right before each move, and undo never overwrites a file.

It can still miss something. It compares names and dates, not contents, so look through the Trash before you empty it.

## Privacy

ichor doesn't connect to the internet. It keeps a record of what it moved in `~/Library/Application Support/ichor`, so it can undo.

## For agents

`ichor scan --json` lists everything, and `ichor plan --json` saves a plan that a person can carry out. [skills/ichor/SKILL.md](skills/ichor/SKILL.md) teaches an agent to look, explain and leave the cleaning to you.

## Remove it

If you may still want to undo a clean, do that first.

```sh
rm ~/.local/bin/ichor
rm -r ~/.local/share/ichor ~/Library/Application\ Support/ichor
```

## Build it yourself

ichor is written in [Blood](https://blood-lang.org) 0.0.27.

```sh
blood test
blood build ichor.cli.main -o ichor
```

## Credits

[rdisk](https://github.com/1bye/rdisk) and [Mole](https://github.com/M1lan/mole) showed what a disk cleaner in the terminal can be.

[MIT license](LICENSE). The licenses of the parts of Blood inside the program come with every download.
