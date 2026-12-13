# nionpong

## Download and run

Get `nionpong.exe` (Windows) or `nionpong-mac.zip` (Mac with Apple Silicon) from the latest release and double-click it.
A terminal opens and the app shows up in your browser. Closing the terminal stops it.

### First launch

The downloads are not signed, so the system blocks them once:

- **Mac**: open `nionpong` once, then go to System Settings > Privacy & Security > Open Anyway.
- **Windows**: at SmartScreen, choose More info > Run anyway.

To receive sensor hits, fill in the MQTT host, username and password in `config.json` and restart the app.
It is created on first start, next to the database, and both survive updates:

- Windows: `%LOCALAPPDATA%\nionpong\`
- Mac: `~/Library/Application Support/nionpong/`

## Release

Push a version tag. The release is published only if the tests and both builds succeed.

```sh
git tag v1.0.0
git push origin v1.0.0
```

To build a download locally: `build/publish.sh osx-arm64 0.0.0-dev` (output in `dist/`; it runs `npm ci`,
so stop `ng serve` first).
