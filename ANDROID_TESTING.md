# Bezza OS V4 → Android test roadmap

V4 is a browser prototype, not an installable APK. Test on a parked car or bench setup only.

## 1. Identify the device
Record a photo of Settings > About device (redact serial/MAC/account data), brand, exact model, Android version/API level, CPU, RAM/storage, resolution/density, Android Auto/CarPlay receiver package, vendor sound/DSP app and physical outputs. Confirm whether the unit exposes a selectable default Home app and allows APK installation. Confirm the vendor's DSP controls and channel topology. Ask the installer to verify front/rear speaker routing and subwoofer output.

## 2. Native alpha (next phase)
Build a separate signed Kotlin/Jetpack Compose launcher or carefully scoped Android WebView-based prototype from this interface. Use a debug APK at first. Retain the factory launcher as a reliable fallback. Do not change firmware, root, alter MCU, bypass licenses or replace vendor receiver apps. Confirm display size, safe-area and touch targets. Preserve OEM reverse camera and steering controls, sleep/wake, physical volume, calls and navigation audio.

## 3. Audio capability discovery
Enumerate AudioEffect.queryEffects and verify available engines with session-bound test playback. Query actual Equalizer numberOfBands, center frequencies, gain range; BassBoost strength support; DynamicsProcessing where available. On supported API levels, inspect AudioManager.spatializer availability, enabled state and compatible routing; do not assume this means Dolby or DTS. Validate only authorised installed licensed effects with documented vendor interface. No session-0 dependence. No assumption that a launcher can globally intercept Android Auto, Bluetooth, Spotify, FM, or phone-call audio. Evaluate vendor DSP adapter only after obtaining vendor documentation and approval. Interface contracts are defined in src/services/contracts.ts; native implementations remain to be built.

## 4. Parked audio testing
Use your own local audio files, conservative gain and low volume. Confirm source level/bypass, no clicks during tuning, stereo orientation, EQ frequency changes, bass and compressor response. Use individual speaker test capability from the vendor DSP only if supported; verify fader, gain, delays and crossover. Confirm routing per source and don't claim unsupported effects. Check safe default and whether tuning survives restart.

## 5. Projection and vehicle functions
Use the authorised receiver app via explicit launch intent, confirm returning Home, disconnect, calls, microphone and audio focus. Test reverse camera, wheel controls, sleep/resume, wake-up battery drain, boot time and default launcher rollback. Validate actual GPS only when permission granted. Test driving restrictions in simulator before parked installation.

## 6. Acceptance criteria
- Stable 1280 × 720 layout, no clipping; controls usable by touch.
- Sound Studio capabilities reported accurately per hardware and source.
- Native audio tuning tested on supported sessions at low volume.
- Reverse camera and steering controls work unchanged, including after restart.
- Factory launcher and receiver remain available.
- No crashes, audio feedback, clipping or unwanted battery drain.

Native APK not included in V4. Dolby and DTS software cannot be bundled unless properly licensed by the respective owner; no proprietary binaries are included. Browser virtual-surround title means stereo widening approximation only.
