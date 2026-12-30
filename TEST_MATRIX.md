# V5.0 visual regression — 2026-12-30

- PASS: production build and existing companion automated tests.
- PASS: Chromium 1280×720 rendered day/night home, dock, apps, vehicle paint, sound studio, music, settings and public bridge state; no page errors in the exercised flows.
- Live map tiles were intentionally blocked in the local visual fixture; real external service availability was not retested.
- Physical Android Auto and CarPlay were not retested; the V4.2 bridge remains unchanged.

# V4 QA matrix — 2026-12-28 
Environment: Linux Chromium via Playwright, 1280×720, production build hosted on localhost. Tests use synthetic location coordinates and controlled response fixtures for search/routing/weather; not real journeys. External OSM tile server timed out. Actual network provider results, physical phone and emulator are not verified. 
| Feature | Expected | Actual / status | Dependency |
|---|---|---|---|
| Production build | Typecheck and bundle | PASS | Node/Vite |
| Home | No invented normal-mode data | PASS, inspected | None |
| Map tiles | Geographic tiles | BLOCKED, external server timeout; unavailable notice rendered | HTTPS internet, OSM policy |
| GPS | User permission, position/accuracy | PASS with browser geolocation override; real phone NOT tested | Secure context, permissions |
| Geocoding | Submit, show/select results | PASS with controlled fixture; live service unverified | Nominatim |
| Routing | Return road shape, ETA, and alternatives where provided | PASS with one fixture, alternative route not exercised | OSRM |
| Guidance | Start only at reliable GPS, stop | PASS start/stop on fixture; real driving, reroute and advance warning NOT tested | Device location |
| Destination handoff | QR and external map links | PASS QR generated; external phone scan NOT tested | Phone optional |
| Local playback | Own imported WAV plays | PASS using non-musical 12-second test tone | Browser codecs/Web Audio |
| Shared playback | Continue across Home and Sound | PASS | Browser Web Audio |
| EQ DSP | Apply saved preset while playback active | PASS state+playback; actual acoustic frequency response not measured | Web Audio |
| Named EQ profiles | Save, load, change | Implemented from V3; V4 retest pending | LocalStorage |
| Metadata, folders, artist/album, queue | Import and display metadata | Basic WAV import PASS; multi-format/folder/queue extra tests pending | Codec/file access |
| Persistent media library | Opt-in IDB stored copy | Implemented, extended storage/reload tests pending | IndexedDB quota |
| Weather | Show returned temperature | PASS fixture; live data unverified | Open-Meteo |
| Voice assistant | Recognise commands | Implemented; microphone/remote recognition not tested | Browser service/permission |
| Diagnostics | Real capabilities | PASS rendering; export download not separately exercised | Browser APIs |
| Day/night | Change screen theme | PASS | None |
| Vehicle studio | Open custom paint | PASS opening; V3 rotation preserved; independent V4 paint tests pending | Canvas |
| Android Auto/CarPlay | Honest unverified external workflow | PASS UI, PHYSICAL CONNECTION NOT TESTED | Mac official tools + phone |
| Fullscreen | Browser native Fullscreen API | Implemented, not separately exercised | Browser |
| PWA | Manifest, worker, installed shell | PASS worker controller & offline reload; install prompt manual pending | Secure hosted origin |
| Error states | No fabricated data | PASS tiles failure; GPS denied, other API failures need manual tests | Browser/network |
| Browser compatibility | Chrome targeted | Linux Chromium only; Mac/Android Chrome, Safari not tested | Device |
| Driving safety | Prototype lock | Implemented, not certified; no road tests | Driver conduct |
| Animation performance | Fluid transition | Visual inspection; no FPS benchmark | Device |
 
All successful functional network tests listed as fixtures are not equivalent to successful live provider verification. The supplied Navigation_Fixture screenshot uses invented **test fixture** route geometry and explicitly is not a real route. Diagnostics and Android Auto screenshots may also show fixture weather/GPS from the test session. Browser test script is provided in tests/; uses Playwright and a generated test tone (not music). 

## V4.2 additional tests (2026-12-30)
- TypeScript + Vite + production shell: PASS.
- Node fixture: loopback binding, launch/stop, duplicate launch, transport and TLS evidence, manually confirmed screen, missing executable, failure state: PASS (synthetic process).
- API: cross-origin rejection; missing/incorrect token; arbitrary path and request body rejected: PASS.
- Actual macOS DHU child, physical phone, remote SSH tunnel, requested screen size, audio: pending owner test. Earlier remote DHU screenshot establishes an independent real projection session, not companion verification.
- V4.2 browser-level integration test: blocked in the development environment because Chromium executable is missing; interactive dashboard needs owner verification.
