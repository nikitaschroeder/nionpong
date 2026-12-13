# nionpong

[![Tests](https://github.com/nikitaschroeder/nionpong/actions/workflows/test.yml/badge.svg)](https://github.com/nikitaschroeder/nionpong/actions/workflows/test.yml)

Cup pong with sensors: hits on the cups arrive over MQTT and show up live in the browser, with several game modes.

## Installation

Download the file for your platform from the [latest release](https://github.com/nikitaschroeder/nionpong/releases/latest).
The downloads are not signed, so the system blocks them on first launch.

### Windows

1. Download `nionpong.exe` and double-click it.
2. At the SmartScreen warning, choose **More info** > **Run anyway**.

### Mac

1. Download `nionpong-mac-arm64.zip` (Apple Silicon) or `nionpong-mac-x64.zip` (Intel) and unzip it.
2. Double-click `nionpong`. At the warning, click **Done**, not **Move to Trash**.
3. Go to **System Settings** > **Privacy & Security** > **Open Anyway**.

Alternatively, remove the block in Terminal (adjust the path):

```bash
xattr -d com.apple.quarantine ~/Downloads/nionpong
```

## Usage

On start, a terminal window opens and the app shows up in your browser. Closing the terminal stops the app.

To receive sensor hits, enter the MQTT host, username and password in `config.json` and restart the app.
The file is created on first start and survives updates:

- Windows: `%LOCALAPPDATA%\nionpong\`
- Mac: `~/Library/Application Support/nionpong/`

## Development

Pushing a version tag publishes a release, if the tests and both builds succeed:

```bash
git tag v1.0.0
git push origin v1.0.0
```

Build locally (output in `dist/`, stop `ng serve` first):

```bash
build/publish.sh osx-arm64 0.0.0-dev  # or osx-x64, win-x64
```
