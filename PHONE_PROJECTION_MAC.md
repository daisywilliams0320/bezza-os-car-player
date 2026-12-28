# Phone projection on your Mac — V4.1
This is a separate official receiver test, NOT browser functionality. Bezza OS stays in Chrome; the official desktop tool runs in another window. A physical compatible phone is necessary. No proprietary receiver software is distributed. Test while stationary, with your own phone and trusted cable.

## Android Auto (Google Desktop Head Unit)
Official reference: https://developer.android.com/training/cars/testing/dhu
1. Install Android Studio for your Mac from https://developer.android.com/studio. In SDK Manager > SDK Tools, install Android SDK Platform-Tools and Android Auto Desktop Head Unit Emulator. Check the actual SDK location and supported Mac architecture.
2. On Android phone, open Android Auto settings (often Settings > Connected devices > Android Auto). Enable developer settings by tapping the version/about entry repeatedly and confirm. Verify the options your Android Auto version presents.
3. Connect using a data-capable USB cable. For ADB transport, enable Android developer options and USB debugging, then approve this Mac on the phone. Use Terminal:
   ```bash
   SDK="$HOME/Library/Android/sdk"
   "$SDK/platform-tools/adb" devices
   ```
   Your phone must be shown as authorised. If your SDK location differs, change SDK. In Android Auto developer menu on your phone select Start head unit server. Then:
   ```bash
   "$SDK/platform-tools/adb" forward tcp:5277 tcp:5277
   cd "$SDK/extras/google/auto"
   ./desktop-head-unit
   ```
   Alternatively, if your DHU version and phone support USB accessory transport, follow Google's USB guidance and run `./desktop-head-unit --usb`; do not set up ADB forwarding unnecessarily. Accept required phone prompts. If the DHU binary has another name/path, consult SDK installation and official documentation.
4. To try 1280×720, create a text file e.g. ~/bezza-dhu.ini:
   ```ini
   [general]
   touch = true
   touchpad = false
   controller = false
   resolution = 1280x720
   dpi = 160
   framerate = 30
   ```
   Launch `./desktop-head-unit -c "$HOME/bezza-dhu.ini"` (plus transport arguments if required by installed version). Negotiated capabilities depend on the phone and DHU.
5. Verify actual Android Auto UI appears in DHU, use Google Maps/Waze if supported, test media, pause/resume, voice, touch, disconnect/reconnect and home return. Track results yourself. Browser Sound Studio does not process DHU audio.
6. Stop DHU by closing its window or Ctrl+C, stop the head unit server on the phone, run `"$SDK/platform-tools/adb" forward --remove tcp:5277` for ADB transport, disconnect USB, disable USB debugging or revoke authorisation if no longer needed.
Troubleshooting: check cable/data mode, adb devices authorisation, matching SDK, DHU binary architecture, phone Android Auto settings, head unit server and port. Do not disable security globally or root your phone.

## Apple CarPlay
Official reference: https://developer.apple.com/documentation/carplay/testing-your-app-in-carplay-simulator
Apple developer guide: https://developer.apple.com/download/files/CarPlay-Developer-Guide.pdf
1. Install Xcode compatible with your macOS. Xcode 27 and later includes CarPlay Simulator in Device Hub where available. For previous versions or standalone testing, sign into https://developer.apple.com/download/all/ and download matching Additional Tools for Xcode, open its Hardware folder and locate CarPlay Simulator.
2. Connect compatible iPhone to Mac via USB. Unlock and approve Trust prompts. In modern Xcode open Device Hub, choose the iPhone and Device > CarPlay Simulator. If unavailable, try Apple standalone simulator with matching OS/tool versions. Apple developer/app eligibility or entitlements may constrain specific development tests.
3. The simulator window is external to Bezza OS. Adjust display resolution via simulator controls if offered; test at 1280×720 or closest supported configuration. Use installed supported navigation/media applications and verify interactions, changing routes, playback and disconnection if offered. Actual apps and media depend on your iPhone, regions/accounts and simulator behaviour.
4. Close simulator, stop test session, then unplug securely. If it does not appear, verify supported Xcode/macOS/iOS versions, USB data cable, unlocked iPhone, Trust, Device Hub detection, and relevant CarPlay app entitlements if testing your own app.
5. Real receiver integration needs authorised components and vendor/Apple requirements. A static website is not a CarPlay receiver.
 
## Acceptance checklist
Record separately: Mac OS and CPU, phone OS/version, transport, negotiated resolution, projection startup, route search, spoken directions, media pause/resume, disconnect/reconnect, errors. Do not mark connected or passed in Bezza OS merely because an instruction checkbox is checked. Both official phone workflows remain UNTESTED in this delivery.
## Why no local companion?
A companion could check installed SDKs with explicit consent and a restricted loopback API, but it would introduce device-control security and installation complexity while still being unable to embed the authorised projection. Deferred until physical receiver and actual workflow are known. No localhost control server or shell execution API shipped.
