# YouTube Music Desktop

A Windows desktop wrapper for the official YouTube Music website. It opens `https://music.youtube.com` in its own application window, keeps a persistent site session, and adds a small custom desktop title bar with navigation controls.

> This project does not download, host, or reimplement music. Playback, search, library, playlists, and account features are provided by the official YouTube Music website.

## Features

- Dedicated desktop window for YouTube Music
- Persistent sign-in/session storage
- Custom dark title bar and window controls
- Back, forward, reload, and home controls
- Optional Discord Rich Presence (requires your own Discord Application ID)
- Windows x64 NSIS installer
- GitHub Actions workflow for repeatable Windows builds

## Requirements

- Windows 10 or Windows 11, 64-bit
- Node.js 22 or newer for development/building
- Discord desktop app, only if using Rich Presence

## Run from source

```bash
npm install
npm start
```

## Build the Windows installer

```bash
npm run dist
```

The installer will be created in `release/`.

## Discord Rich Presence setup

1. Open the Discord Developer Portal: https://discord.com/developers/applications
2. Create an application and copy its **Application ID**.
3. Start the app with the environment variable set:

PowerShell:
```powershell
$env:DISCORD_APP_ID="YOUR_DISCORD_APPLICATION_ID"
npm start
```

For a packaged build, set `DISCORD_APP_ID` in the environment before launching the app. The RPC integration is optional; the app works without it. Add an image asset named `ytmusic` in the Discord application's Rich Presence Art Assets if you want the large image to appear.

The current presence reads the browser Media Session metadata when the YouTube Music page exposes it. Some tracks or page states may not provide complete metadata.

## Google sign-in note

The app uses Electron's embedded Chromium view and a persistent profile. Google may restrict sign-in from embedded browsers, and this behavior is controlled by Google and can change. If Google displays an embedded-browser security warning, do not enter credentials into an unfamiliar page or attempt to bypass Google's security checks. Use YouTube Music in a supported regular browser instead. This wrapper cannot automatically share a regular browser's login session.

## Privacy and security

- The app does not ask for or store your Google password itself.
- The YouTube Music session is stored in Electron's persistent application profile.
- Do not share the profile directory; it may contain authentication cookies.
- The app only allows standard web permissions needed for playback and notifications.
- This is an unofficial community wrapper and is not affiliated with Google, YouTube, or Discord.

## GitHub Releases

Push a tag such as `v1.0.0` to trigger the Windows build and publish the generated installer as a GitHub Release:

```bash
git tag v1.0.0
git push origin v1.0.0
```

## License

MIT. YouTube Music and Discord are trademarks of their respective owners.
