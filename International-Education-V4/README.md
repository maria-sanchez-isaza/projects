# International Education WebXR V4 — publish folder

Copy ALL contents (index.html, assets/, data/, .nojekyll) to your GitHub repository root. Enable Pages: Deploy from a branch, main, /(root). Open the HTTPS URL. No backend or build is required after upload.


Saved scene defaults are data/world-scene.json, matching V3. VR dialogue placement is transient and does not overwrite saved panel positions. Save/export scene edits in browser, replace the development V4 world-scene.json and rebuild before publishing.

All assets are bundled, including optimized PLY and local hand models. Add ?scan=original to compare the original scan; only the selected scan downloads. Actual Quest hand tracking and contact comfort need manual testing. The browser must support WebXR hand-tracking, HTTPS and appropriate permissions; unsupported VR entry explains how to recover or use browser mode.



Question content and progression are shared by browser HTML and VR hand panels. Edit data/activity.json (source/data/activity.json in development). requireCorrectAnswer is false for development: every answer plays its own feedback and advances. Set it to true before publication to require correct answers and retry incorrect choices. Add question records to questions[] for a dynamic Question N of M counter and Next question progression. Rebuild after editing source configuration. Automated full-flow emulator regression explicitly uses normal validation mode; regular previews use the configured development setting.

Shared UX update: Yes/No and Office Start are selectable during narration and stop that audio before advancing. CPT feedback keeps the question/choices visible with a selected border plus Correct/Incorrect symbol; question progress comes from the shared question list. Home is always available in active desktop/VR panels, cancels audio/motion and resets the advisor/questions at the saved initial lobby view without reloading the scan. The opening panoramic camera animation is unchanged.

Refinement: Restart Experience is a secondary gray, right-aligned control. The desktop opening pans once from 35 degrees right to the exact saved initial view over 10 seconds; input cancels it. Incorrect feedback waits for Try Again, which resets only the current question, while correct feedback waits for Continue before existing completion/progression. Development mode additionally offers Continue (development) after an incorrect answer. Captions reuse the existing project feedback text in both modes. Feedback sits directly below the answers, with red/green border and X/check selection cues.

Compact feedback: after choosing an answer, both browser and VR retain the question title/text and only that answer, with the red X / green check border. Feedback uses the supplied verbatim MP3 transcripts below the selected answer and remains after playback. Try Again clears only the current question and restores all choices.

Current VR flow: initial hand introduction -> Start -> the exact shared desktop International Education welcome, including Press red reception button -> the existing shared advisor/activity flow. Start no longer teleports or adds navigation steps. Physical reception-cap contact remains active too.

VR standing calibration uses local-floor and anchors the rig to navigation.floorY. The headset's tracked height is added naturally; saved desktop viewpoint Y no longer overrides VR eye height. Scene scale, scan scale, advisor size/grounding and saved coordinates are unchanged.

VR_PANEL_SETTINGS at the top of source/assets/hand-ui.js controls size, height, distance and lazy follow. Defaults: scale 0.8 (panel width about 0.54m), distance 0.56m, content-aware drop 0.40–0.52m, 30-degree upward tilt. A horizontal look-away over 80 degrees for 0.2 seconds triggers a 0.5-second eased reposition, which then stops. Nearby fingertip contact or pending press pauses movement. Normal small head movements do not change panel position/orientation.

Verification: synthetic hand-contact/shared-flow/lazy-follow checks and complete Meta IWER Quest 3 emulation passed with actual MP3 playback and both tracked hand models. Standing-height arithmetic checked at 1.6m and 1.9m and across office relocation. No physical headset was tested for this update. Check perceived scan scale, configured floor alignment, standing reach, lower-console readability and lazy-follow comfort on Quest 3.


Mobile presentation: the opening/loading and initial lobby welcome layouts are unchanged. Follow-up HTML panels are bottom-aligned with safe-area spacing and scroll within a 56dvh maximum. Mobile lobby Advisor View turns 20 degrees farther right; Office Entry/Advisor views are displayed 6cm lower, including office activity retries. These runtime offsets never change saved JSON and are disabled in VR and Scene Editor. Desktop/VR layouts and framing are unchanged.

VR performance update: VR entry waits for Spark LoD preparation, requests 72 Hz where supported, and uses a provisional 0.9 framebuffer scale with fixed foveation 1. Desktop/mobile quality and saved transforms are unchanged. Diagnostics are off by default; development instructions are in the V4 project VR-PERFORMANCE.md.

VR reception placement: introduction Start and full Restart Experience share a landing 0.42 m horizontally from the button press surface, approached from the saved lobby side. Only the reception welcome panel is fixed above-left of the button; subsequent panels retain lazy-follow. Required local-floor tracking preserves actual tracked standing height; saved desktop/mobile viewpoints and rendering settings are unchanged.

Quest Browser pre-VR: a lightweight HTML welcome requests the immersive session directly from Enter VR before importing the 3D app. Loading feedback appears inside VR. Exiting stops rendering and returns to the welcome screen; GPU scene resources are retained for re-entry. Desktop/mobile startup is unchanged. Passthrough artifact resolution still requires physical Quest verification.

VR eye-level alignment: Quest local-floor is mapped to the advisor’s saved stable standing plane (approximately -0.5988 rather than navigation.floorY -0.65), correcting a 5.1 cm floor mismatch. LeftEye/RightEye bones provide a diagnostic eye reference, never a camera-height target. Physical tracked height and crouching remain 1:1; the same absolute floor mapping is applied at entry after loading, reception Start, office relocation and restart. No scene positions or avatar scaling were changed.
