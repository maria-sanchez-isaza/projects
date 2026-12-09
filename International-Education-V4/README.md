# International Education WebXR V4 — publish folder

Copy ALL contents (index.html, assets/, data/, .nojekyll) to your GitHub repository root. Enable Pages: Deploy from a branch, main, /(root). Open the HTTPS URL. No backend or build is required after upload.

Experimental VR is HAND TRACKING ONLY. Enable Quest Hand Tracking, enter VR, put down controllers and show your hands. Physically press Start. Start automatically takes you within reach of reception, then shows the original welcome instructions. Press the actual red cap with an index finger. Dialogue choices are raised physical buttons; withdraw the finger between presses. Recenter is above your left wrist (touch with right index finger). Tracking-loss instructions appear when needed. Controllers do not operate V4 VR. Regular browser mode retains accessible HTML controls.

Saved scene defaults are data/world-scene.json, matching V3. VR dialogue placement is transient and does not overwrite saved panel positions. Save/export scene edits in browser, replace the development V4 world-scene.json and rebuild before publishing.

All assets are bundled, including optimized PLY and local hand models. Add ?scan=original to compare the original scan; only the selected scan downloads. Actual Quest hand tracking and contact comfort need manual testing. The browser must support WebXR hand-tracking, HTTPS and appropriate permissions; unsupported VR entry explains how to recover or use browser mode.

Cockpit dialogue layout: the hand introduction and lobby welcome retain their original 0.68 m forward / 0.16 m below-eye placement. Later appointment, response, office-intro, question, feedback and retry panels use 0.56 m forward, a content-aware 0.38–0.48 m drop, and 30-degree upward tilt. Their position is set at interaction entry or explicit recentering, never attached to small head movements. All saved scene transforms remain unchanged.

Latest V4 simplification: Start places the student directly at the existing hand-reachable reception landing, preserving tracked height and orientation. Only the red-button welcome instruction follows. The left-wrist Recenter control is removed; the opening instructions refer to Quest system recenter. No custom recenter gesture or system-gesture handler is added.

Question content and progression are shared by browser HTML and VR hand panels. Edit data/activity.json (source/data/activity.json in development). requireCorrectAnswer is false for development: every answer plays its own feedback and advances. Set it to true before publication to require correct answers and retry incorrect choices. Add question records to questions[] for a dynamic Question N of M counter and Next question progression. Rebuild after editing source configuration. Automated full-flow emulator regression explicitly uses normal validation mode; regular previews use the configured development setting.

Shared UX update: Yes/No and Office Start are selectable during narration and stop that audio before advancing. CPT feedback keeps the question/choices visible with a selected border plus Correct/Incorrect symbol; question progress comes from the shared question list. Home is always available in active desktop/VR panels, cancels audio/motion and resets the advisor/questions at the saved initial lobby view without reloading the scan. The opening panoramic camera animation is unchanged.
