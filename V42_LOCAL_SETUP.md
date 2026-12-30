# Bezza OS 4.2 — Local Android Auto companion (macOS test edition)

This branch preserves the React dashboard and adds a local-only controller for the official Android Auto Desktop Head Unit (DHU). Google DHU displays the genuine Android Auto interface in a separate window; it does not render the Bezza OS interface. This is not an authorised automotive receiver product, native Android APK, or CarPlay integration.

## 1. Prepare the physical phone and private tunnel
For the existing remote iMac test setup, keep your physical phone connected to the MacBook Air via USB. Enable Android Auto developer mode, start its head unit server, and allow new cars. On the **MacBook Air**:

```bash
~/Downloads/platform-tools/adb devices
~/Downloads/platform-tools/adb forward tcp:5277 tcp:5277
~/Downloads/platform-tools/adb forward --list
```

With both Macs on your private Tailscale network and Remote Login limited to the authorised iMac user, keep the following SSH session open on the **MacBook Air**. Substitute your iMac username and Tailscale IP or hostname; never expose these ports on the public internet.

```bash
ssh -N -o ExitOnForwardFailure=yes -R 127.0.0.1:5999:127.0.0.1:5277 YOUR_IMAC_USER@YOUR_IMAC_TAILSCALE_HOST
```

An existing session can be reused. Do not start another tunnel on port 5999. Verify any SSH host fingerprint before accepting. The companion does not initiate SSH, use Mac passwords, or control your phone via ADB.

## 2. Install Bezza OS on the remote iMac
Use Chrome Remote Desktop to work on the **iMac**. First close any manually launched DHU window (the companion only manages its own child process). Android Auto Desktop Head Unit must already be installed at the standard Android SDK path.

Check prerequisites:

```bash
node -v
npm -v
git --version
```

Use Node.js 24, as in the existing GitHub Actions build. If missing, obtain a compatible macOS installation from https://nodejs.org/ . The branch is intentionally separate from main:

```bash
git clone --branch v4.2-projection-bridge --single-branch https://github.com/daisywilliams0320/bezza-os-car-player.git ~/bezza-os-v42
cd ~/bezza-os-v42
npm ci
npm run build
npm run companion
```

If the official DHU binary is installed but not executable, run this only on the iMac:

```bash
chmod +x ~/Library/Android/sdk/extras/google/auto/desktop-head-unit
```

Do not move the DHU binary away from its companion libraries.

## 3. Test the dashboard
Keep the companion Terminal running. In Chrome **on the remote iMac**, open **http://127.0.0.1:8766/** (exact address, not localhost or the MacBook's browser). The original logical canvas is 1280 × 720. Choose the fullscreen button if desired. Open Android Auto in the dock, then click Launch Android Auto. The companion uses the same default DHU display profile as the working manual command (no custom ini file); the dashboard itself remains 1280 × 720 logical pixels. The actual receiver display depends on DHU and phone. The companion keeps console input open and prints DHU logs to its Terminal for troubleshooting.

Status meanings:
- Receiver stopped: no companion-owned DHU child process.
- Transport connected: DHU emitted the connected line. No phone authentication claim.
- Phone authentication reported: DHU output reported SSL negotiation success and verification OK. This is not automatic proof of visible frames, audio, phone identity, or an authenticated vehicle.
- I can see Android Auto: manually confirm that the external window shows projected content.
- Disconnect: terminate only the companion-owned process. If a manual DHU is already running, close it separately.
- Return to dashboard using Command+Tab; the receiver runs in a different macOS window. The app cannot embed or replace the DHU surface.

If the DHU reports an error, ensure that the phone is unlocked, the head unit server is started, the MacBook ADB forward is present, and the reverse tunnel is still running. Restart the phone's server if required. Stop a managed receiver before relaunching; do not test the port by opening a raw TCP connection to the single-session phone server.

## 4. Stop and security
Press Disconnect in the UI, then Ctrl+C in the iMac companion Terminal. Close the reverse SSH session on the MacBook with Ctrl+C, remove the phone port forward using `~/Downloads/platform-tools/adb forward --remove tcp:5277`, stop Android Auto head unit server on phone, unplug USB, and disable USB debugging / revoke trust if no longer needed. Disable iMac Remote Login if not needed. Do not use router port forwarding.

The companion binds only to 127.0.0.1:8766. It refuses unexpected Host, cross-origin API requests, missing session token or request bodies; no CORS headers and no shell commands from browser. The only executable and arguments are fixed. No third-party process is killed. It exposes no public device-control endpoint. Same-origin dashboard is served from dist. Local mode disables service-worker installation; public HTTPS GitHub Pages stays standalone with its PWA. The public build only provides an explicit link to open the local dashboard, not a cross-origin controller. If restarting after an old local service-worker version, clear site data for 127.0.0.1:8766 only.

## 5. Verification limits
Build and Node tests use a synthetic DHU executable to verify process lifecycle, valid handshake log interpretation, manual confirmation, rejection of cross-origin requests, missing token, unknown commands, request bodies, and failed transport. They do not connect to a real device. The real remote iMac and phone must be tested by the owner. No audio stream is routed to Sound Studio; DHU audio output and latency are external, macOS audio and Chrome Remote Desktop dependent. CarPlay remains instructions only. Native receiver certification, driving safety, independent hardware DSP and embedding are not implemented. Use while stationary.

Official reference: https://developer.android.com/training/cars/testing/dhu
