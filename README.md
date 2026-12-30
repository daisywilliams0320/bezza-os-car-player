# Bezza OS V5.0 — Cockpit Edition
V5 is a visual redesign of the tested V4.2 bridge. A separate React + TypeScript + Vite build for the 2016–2019 Bezza Advance, 1280×720 logical canvas. V3 is preserved. V4 is a parked-use test prototype, not a certified vehicle navigation or safety product.

## V5.0 visual update
Original cockpit design, full-colour locally bundled icons, map-first layout, compact media controls, day/night palettes and reduced-motion support. The V4.2 local receiver bridge is unchanged. Use the public preview for UI testing; external projection requires the existing local companion.

## V4.2 remote iMac testing
See [V42_LOCAL_SETUP.md](V42_LOCAL_SETUP.md) for the local companion and existing Tailscale SSH/ADB tunnel. The public GitHub Pages edition cannot control the receiver; use the loopback dashboard on the iMac. No native receiver or actual CarPlay integration is bundled.

## Run on your Mac
1. Install Node.js 24 (or a compatible current version).
2. Extract ZIP and open Terminal in the project directory.
3. Run `npm ci`, then `npm run dev` and open the localhost URL shown by Vite.
4. For production/PWA testing, run `npm run build` then `npm run preview`. Open its localhost URL.
5. Use Chrome at 1280×720 or desktop responsive emulation. Browser zoom 100%. The UI scales to fit.

## GitHub Pages (recommended)
Create a NEW repository for V4; upload the extracted project contents to its root including hidden `.github/workflows/deploy.yml` (check exact filename in the ZIP). Do not upload node_modules. On GitHub Settings → Pages → Build and deployment, choose GitHub Actions. Push the main branch; wait for the deployment workflow, then open the published HTTPS URL. No API key is committed. The Vite base is relative; PWA scope is repository-relative. If uploading via web UI, ensure the hidden workflow is included; alternatively use GitHub Desktop or git. A prebuilt dist folder is included for manual static deployment; do not use it as source. The standalone HTML is for appearance, local file audio and sound tuning: hosted maps, reliable providers, permissions and service-worker installation require the hosted edition.

## Test sequence
- Home: no fabricated location, vehicle, song, weather or projection. Drag car, choose paint.
- Navigation: Location → Allow; confirm accuracy, or select Origin and search a place or enter lat, lon, then Destination. Explicitly submit search (not autocomplete). Pick map point or save destination star. Calculate route, inspect alternatives and turn list. Start guidance only when accurate location near route origin. Stops if permission revoked or confidence inadequate; estimates are not live traffic. Use Send to phone → QR / Google Maps / Waze / Apple Maps. Phone opens its own app; NOT phone projection.
- Music: import own audio files or folder, opt in to persistent library if desired. Queue order, filter by metadata, artist/album sorting, recent view, repeat and shuffle, play/pause and seek. Tracks remain local to this browser. Browser codec support varies; no music provided. Audio stays active as you change screens. Remove a track to delete its saved copy. Browser site data can be cleared to remove all files/preferences. Queue order is session-only; imported saved tracks survive reload; repeat/shuffle state and playback position reset.
- Sound Studio: EQ, A/B, gain staging, bass, stereo balance/widening, compressor, profiles, spectrum. Independent cabin speaker positions, time-alignment and licensed hardware effects remain native-hardware dependent. No external streamed audio is intercepted. Graph is an illustrative EQ slider response, not calibrated physical response. 
- Weather: Apps → Weather → manually look up city or explicitly use authorised location. Cached display includes timestamp.
- Voice: top microphone icon → Listen (browser may send speech to external recognition service). Type commands if unavailable. 
- Diagnostics: Apps → Diagnostics → Export report. Capability detection is distinct from actual connection.
- Settings → About → Install PWA (Chrome menu fallback if needed). Load online fully, then reopen offline. No third-party tile cache; offline shell, saved music and settings only.
- Android Auto / CarPlay: see PHONE_PROJECTION_MAC.md. Official desktop software is separate and requires a physical compatible phone. A loopback-only companion launches the separately installed official DHU; no receiver binary or simulated projection is bundled.

## API / dependency decisions
Leaflet with standard OpenStreetMap raster tiles, attribution visible. Night mode colour treatment applied in CSS. Nominatim public search endpoint for explicit, human-triggered small-volume requests only; 1.2 s spacing per tab and session cache. Respect aggregate public service limits, do not use public service for production, fleet or large-scale traffic. OSRM public demo server for limited development testing only; no availability guarantee. Use a permitted/self-hosted endpoint before substantial or commercial use. Advanced configuration: browser localStorage keys `bezza-geocoder` and `bezza-router` accept your own HTTPS CORS-capable Nominatim/OSRM compatible endpoints, set by operator via developer tools; verify provider terms. Request data: place queries to geocoder, origin/destination coordinates to router. Tile requests reveal visible map area. Open-Meteo city lookup/forecast with no API key for personal noncommercial testing; commercial service terms differ. Weather queries send city/selected coordinates. Spotify external link only; OAuth/SDK playback requires provider eligibility, authorisation and applicable account requirements; no credentials or DRM bypass. 
- https://operations.osmfoundation.org/policies/tiles/
- https://operations.osmfoundation.org/policies/nominatim/
- https://github.com/Project-OSRM/osrm-backend/wiki/Api-usage-policy
- https://open-meteo.com/en/terms
- https://developer.spotify.com/documentation/web-playback-sdk
- https://developer.android.com/training/cars/testing/dhu
- https://developer.apple.com/documentation/carplay/testing-your-app-in-carplay-simulator
Dependency lockfile and THIRD_PARTY_NOTICES.md included. Vehicle images retained from original V3. Original Bezza OS UI, not a proprietary receiver clone. Third-party marks indicate links/brands, not endorsement.
 
## Privacy and safety
No analytics or hidden credentials; no location history stored by default. Explicitly saving a favourite persists coordinates; clear via site data. Last weather location label and observations cached. Chrome's site permissions allow revoke location and microphone. Location may be coarse on desktop. Never test interacting with the UI while driving. Manual driving lock and GPS-speed/active guidance restrictions are prototype UI controls, not safety certified. 
## Unimplemented/partial
No actual Android Auto or CarPlay in Chrome, local-companion automation, native Bluetooth audio, Wi-Fi settings, vehicle gear, reverse camera, steering controls, FM tuner, independent channel DSP, licensed Dolby/DTS, live traffic, offline map tiles, vehicle-certified routing. Recent destinations and dedicated editable Home/Work labels not implemented beyond favourites. Voice advance warnings and routing progress are basic prototype guidance, not lane-level, traffic-aware or independently road-tested. Single queue with sorting/filtering, not multiple named playlists. No dedicated map pitch. See ANDROID_TESTING.md for the next native phase, TEST_MATRIX.md for actual results.
