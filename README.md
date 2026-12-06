# Introduction

Innkeeper is a transparent overlay for World of Warcraft Forever (`_forever_` client). It draws Claude Code consoles
over the game window and posts level-ups, deaths and rare loot to a Discord channel.

It never reads game memory, sends input to the game or watches the screen. Game data reaches it only through files the
game writes: SavedVariables, and the screenshots of its own addon.

# Features

- Project tabs with Claude Code consoles and shells, drawn over the game, shown or hidden with `Ctrl+Alt+C`.
- A sound and a glow when a Claude console finishes or needs an answer.
- Ghost mode: dimmed consoles that let clicks through to the game, toggled with `Ctrl+Alt+G`.
- Discord sharing: the Innkeeper addon screenshots level-ups, deaths and loot, and the app posts them to a webhook.
- Modules switched on or off in the settings window, so a player without Claude Code can use Discord sharing alone.

# Usage

## Install as a player

Download `Innkeeper-Setup-<version>.exe` from the
[GitHub releases](https://github.com/nielss94/innkeeper-wow-forever/releases) and follow [doc/install.md](doc/install.md).

## Run from source

**Steps:**

1. Install Node.js 20 or newer, and Claude Code for the AI module.
2. Install the dependencies and start the overlay:

```bash
cd overlay
npm install
npm start
```

3. Run the unit tests with `npm test`, and a hidden test run that writes `overlay/smoke-out/` with `npm run smoke`.

Values that have no setting in the app yet, such as a fallback game folder, go in `overlay/config.json`, which git
ignores. `overlay/main.js` lists the keys.

## Make a release

Follow [doc/releasing.md](doc/releasing.md): one command builds the app, makes the installer and publishes it as a
GitHub release with its notes.

# Details

The repository holds these parts:

| Folder | What it holds |
|---|---|
| [overlay/](overlay/README.md) | The Electron app: overlay window, consoles, settings, Discord sharing, build and release scripts. |
| [addon/](addon/README.md) | The Innkeeper WoW addon, shipped inside the installer. |
| `workspace/` | The folder a Claude console runs in: its `CLAUDE.md` and the `wow-lookup` skill for game questions. |
| `doc/` | The player install guide, the release guide and the notes of each release. |

Everything stays on the player's PC, except what a Claude session sends to Anthropic and what the Discord module
posts to the player's own webhook.
