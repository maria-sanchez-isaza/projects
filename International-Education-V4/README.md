# International Education WebXR V4 — publish folder

Copy ALL contents (index.html, assets/, data/, .nojekyll) to your GitHub repository root. Enable Pages: Deploy from a branch, main, /(root). Open the HTTPS URL. No backend or build is required after upload.

Experimental VR is HAND TRACKING ONLY. Enable Quest Hand Tracking, enter VR, put down controllers and show your hands. Physically press Begin with hands. Use Move to reception button if needed, then press the actual red cap with an index finger. Dialogue choices are raised physical buttons; withdraw the finger between presses. Recenter is above your left wrist (touch with right index finger). Tracking-loss instructions appear when needed. Controllers do not operate V4 VR. Regular browser mode retains accessible HTML controls.

Saved scene defaults are data/world-scene.json, matching V3. VR dialogue placement is transient and does not overwrite saved panel positions. Save/export scene edits in browser, replace the development V4 world-scene.json and rebuild before publishing.

All assets are bundled, including optimized PLY and local hand models. Add ?scan=original to compare the original scan; only the selected scan downloads. Actual Quest hand tracking and contact comfort need manual testing. The browser must support WebXR hand-tracking, HTTPS and appropriate permissions; unsupported VR entry explains how to recover or use browser mode.
