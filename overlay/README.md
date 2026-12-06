# Introduction

**Responsibility.** The Innkeeper desktop app: the transparent overlay window, its consoles and settings, and the
Discord sharing of the addon's screenshots.

**Why a module of its own.** It is the only npm package of the repository; its `package.json` holds Electron, the
terminal libraries and the build tools, which the addon and the workspace do not need.

**Scope**

In:

- The overlay window, project tabs, Claude and shell consoles, finish alerts and ghost mode.
- The settings window and the saved state in `%APPDATA%\wow-claude-overlay`.
- Reading the addon's screenshots and posting them to Discord.
- Packaging, the installer and the GitHub release script.

Out:

- Taking the screenshots in game: `addon/Innkeeper`.
- What a Claude console is told about the game: `workspace/`.

# Features

- One window over the game with project tabs, each running Claude Code and shell consoles in a chosen folder.
- Consoles that come back with their Claude session after a restart.
- A settings window that switches the AI and Discord modules on or off.
- An installer per user that needs no admin rights.

# Usage

## Start and test

```bash
npm install
npm start
npm test
```

## Build and release

`npm run package` builds the app into `../dist/v<version>`, `npm run installer` makes
`../dist/installer/Innkeeper-Setup-<version>.exe` from it, and `npm run release` does both and publishes a GitHub
release. [doc/releasing.md](../doc/releasing.md) gives the steps.
