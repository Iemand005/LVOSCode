# VulpOS

An open source operating system that can run in VSCode.

Works in any version of VSCode (1.0.0 and up) but published build requires 1.14 since there's no type defs for older versions.

## How to use

1. Install the extension
2. Press <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> (or <kbd>F1</kbd>)
3. Type `Open VulpOS`

## Features

- Apps and games
- Music app with audio visualizations
- File manager
- Multiple desktops
- Dynamic wallpapers
- App installation support
- Themes
- Much more!

## Offline fallback bundle

The extension prefers loading VulpOS from `https://vulpos.pages.dev/` when internet is available.

For offline use, it falls back to a minimal bundled copy prepared from `LVOS-dist/modern` (excluding `dev/`, `AIOneWeb/`, manifests, and `.br`/`.gz` files). To refresh that bundle locally:

```bash
npm run prepare-offline
```

## Release Notes

Users appreciate release notes as you update your extension.

### 0.0.1

Initial release.

### 0.0.4

- Renamed project
- Added icon