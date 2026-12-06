# Releasing

A release is the installer on the repository's GitHub releases page, with release notes and the player install guide
as its text. `overlay/tools/release.js` does every step.

## Once per PC

Install the GitHub CLI and log in:

```bash
winget install --id GitHub.cli -e
gh auth login
```

## Each release

1. Raise `version` in `overlay/package.json`, for example to `0.5.3`.
2. Write the notes in `doc/releases/v0.5.3.md`.
3. Commit and push both, so the release tag points at the pushed commit.
4. Check what will happen, then release:

```bash
cd overlay
npm run release -- --dry-run
npm run release
```

The script refuses when the working tree has changes, the commit is not pushed, the notes file is missing or the
release already exists. It then runs `npm run package` and `npm run installer`, and creates the release `v0.5.3` on
the pushed commit with the installer attached and the notes followed by [install.md](install.md) as its text.
