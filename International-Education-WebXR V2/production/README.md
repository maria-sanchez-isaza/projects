# International Education WebXR V2

Independent source: source/. Ready-to-publish website: production/. Upload the contents of production/ to GitHub Pages (main branch, root). All runtime assets are bundled; no backend is required.

Build from this folder with node build.cjs. Save editor exports as this folder's world-scene.json, then rebuild. The V1 files and parent scene configuration are never modified.

Flow: reception button -> short walking approach -> appointment Yes/No. Yes displays the invitation for 2.5 seconds, hides the panel, turns the advisor smoothly, and walks the same approach path in reverse. Only after reaching the initial point does the office fade begin. The camera remains under manual control during the return walk. The advisor is placed at its saved desk position during blackout, turns toward the student after fade-in, and automatically opens the CPT question. No shows the scheduling message and Close. Reception dialogue has no audio. VR uses blackout relocation with tracked height preserved, without smooth travel.

Editor: Object Editing adjusts Advisor, reception button, question panel and navigation-floor vertices. Viewpoint Editing captures Player Start or Office viewpoint. Path Editing adjusts the short approach from Start to End. Save individual changes and Export World Scene JSON. V2 browser drafts have their own storage namespace.

Retained positions, scales, floor polygon and viewpoints come from the latest parent configuration. The office viewpoint is the former CPT hotspot landing viewpoint; the short route retains the first two walking points. V2 has no hotspots, hallway walking or follow-camera. V1 retains all its original settings.

Please review fade timing, approach placement, desk turning, CPT button selection, and Quest head tracking/audio. The production build and simulated checks do not constitute visual headset testing.

## Introduction audio and camera update

LobbyIntro.mp3 plays after the reception turn and half-second pause. OfficeIntro.mp3 plays after the office turn, brief pause and desktop camera push. Both use the existing single advisor speech player, Talking crossfade and amplitude mouthOpen animation; controls wait for audio completion. A Replay introduction button handles browser audio failures. The reception button unlocks Web Audio during the user's gesture. Office Start opens Question 1; audio completion alone never starts it. CPT answer/feedback audio is unchanged.

Desktop-only camera pushes are eased, horizontal and derived from the current viewpoint toward the advisor: at most 0.65 m during the return walk and 0.35 m during office fade-in. No scene coordinates are changed. Mobile and immersive VR retain manual navigation and the existing blackout relocation. Please test actual autoplay, audio timing, lip movement and comfort on each device.

## Follow audio and exact office landing

The current V2 configuration is the exact supplied world-scene (7).json; the original file and V1 are unchanged. Yes plays Follow.mp3 through the existing Talking/lip-sync player. The panel stays visible until speech finishes, then hides before the return walk.

Desktop office travel now starts fade-in 0.35 meters behind the saved officeViewpoint along its saved heading and eases into that exact position. At completion, position, yaw and pitch are explicitly assigned from the saved viewpoint. The old post-arrival office camera push is disabled, so OfficeIntro and Start do not move the camera. VR retains the comfortable blackout relocation and natural headset height/orientation tracking. Please verify actual audio and exact framing visually.

Startup now displays a billboard welcome panel derived from Player Start, above the red reception button. It has no additional Start action and hides on a successful reception press. Saved button transforms and scene coordinates remain unchanged.

## Editing the welcome panel and publishing saved positions

Editor -> Object Editing -> Welcome panel. Move, rotate or scale it, then Save Object. Its transform is stored independently as positions.welcomePanel, included in Export World Scene JSON, and restored from browser storage on refresh. It remains upright and billboard-facing in gameplay; rotation Y acts as an offset. Selecting the Question / answer panel edits its separate transform.

Save Object / Save Viewpoint / Save Path persist only to this browser's localStorage. They cannot overwrite a GitHub repository or local project JSON. Export World Scene JSON and save the export over this V2 folder's world-scene.json, then run node build.cjs and publish production/. Codex can read that saved file directly on the next update; no attachment is required. Browser-only changes must be exported before Codex can use them.

## Right Turn animation

Right Turn.fbx is retargeted to the same student skeleton as a separate RightTurn clip. After Follow audio and the brief reading pause, the panel hides and the one-shot clip plays, crossfading into Walking. Root translation and yaw are stripped from the skeletal clip. The extracted source heading curve drives the stable advisor parent once, scaled to finish at the return-path heading. The position stays fixed during the turn; no second rigid yaw interpolation is applied. Existing saved coordinates remain unchanged. Please visually review foot contact and turn quality: matching a different landing heading requires angular warping of the approximately 90-degree source turn.

Appointment panel placement: Editor -> Object Editing -> Appointment / reception panel. Move/rotate/scale and Save Object. Its independent positions.appointmentPanel record is included in scene exports; the office question panel and welcome panel remain separate. Popup materials no longer write depth through transparent corners and discard fully transparent pixels to avoid black corner occlusion against the splat.

The reception approach now ends with the retargeted one-shot Left Turn before the pause and LobbyIntro/appointment panel. Its extracted heading timing drives the advisor parent toward the student, without an additional rigid rotation. The root remains fixed during turning, and the clip crossfades from Walking to Left Turn to Idle/Talking. Right Turn remains the return-to-doorway animation. Saved transforms and paths are unchanged. Review turn direction and foot contact visually for your chosen student viewpoint.

Appointment position fix: positions.appointmentPanel is now an explicit world-space default. Dialogue appearance and audio changes never reposition the appointment root; billboarding changes only the plane rotation. Existing browser drafts from the preceding scene revision are migrated without overwriting an already saved appointment transform. Legacy imports without the panel field receive the bundled fixed default. Save Object persists the transform locally; export the scene to publish it.

Talking now uses the retargeted TalkingV2.fbx clip; original model, Idle, Walking, turns and amplitude mouth movement remain unchanged. Popup bodies use opaque light-neutral fill; only rounded-corner cutouts are transparent. Popup surfaces draw after the splat without depth rejection, preventing the splat from obscuring the panel background.

## Reliable retry and restart flow

The No response now offers Try Again, returning to Yes/No without moving the advisor or replaying the entrance/audio. A small world-space blue restart control follows the lower-right viewing area and uses the same mouse/touch/right-controller ray selection as the panels. It is hidden while editing/resetting. In the lobby it reads Restart Experience; in the office it reads Restart Activity.

Restart Experience cancels speech, turn/walking actions, timers and any current navigation transition, then returns to the saved Player Start, initial advisor route point and welcome instructions. Restart Activity leaves the advisor in the office, returns to the exact saved Office viewpoint, replays OfficeIntro and shows Start. It also works during feedback or completion; the completion Restart Activity button invokes the same action. Neither reloads the splat or overwrites scene transforms. Cancelled audio callbacks cannot advance the new flow.

The existing reception and CPT stages are grouped into explicit lobby welcome, approaching, appointment question/response, office transition/introduction, question/feedback and completion phases. Restart actions reset both stage variables together; guards prevent repeated selections while a reset is underway. Audio failures retain Replay/Retry controls. Please test perceived restart/fade comfort and controller reach on Quest.

## Opening screen and entry readiness

The responsive Bellevue College opening screen appears before JavaScript loads. Office download/decompression begins immediately, alongside advisor clips, turn timing, scene configuration and all six dialogue/feedback audio files. Entry is enabled only after these are ready. Progress reports actual office download bytes when known, and uses an indeterminate bar for preparation; it is not a scene-completion estimate. Fast background LOD does not delay entry.

Start Experience reveals the existing lobby at Player Start. Enter VR requires HTTPS, WebXR support and a ready scene; it never starts automatically. A separate world-space controller instructions panel appears in VR, dismissed with the right controller trigger on Begin experience. Existing desktop drag/mobile swipe and joystick controls remain unchanged. Loading failures show Retry loading (reloads a failed initialization cleanly; no duplicate scene is created within one session). Audio is fetched once into blob URLs for subsequent reuse by the existing speech player.

## Simplified retry controls

Persistent Restart Experience/Restart Activity controls and the on-screen drag/WASD hint are removed. No -> Try Again returns to Yes/No at the reception waypoint without replaying walking or audio. Incorrect CPT answers retain their existing feedback/retry. After correct feedback audio finishes, the completion panel offers Try Again: it resets only the office activity, restores the saved Office viewpoint and replays OfficeIntro with Start. The advisor stays at its office position; reception is not repeated. All retry controls use existing world-space panel buttons.

Opening instructions are device-aware: all sections and VR actions start hidden while compatibility is checked. Immersive WebXR support selects VR instructions regardless of user agent or screen size; otherwise touch capabilities/mobile hints choose Mobile or Desktop. Unsupported VR actions remain hidden. VR-compatible devices can still choose Start Experience for regular browser mode. Scene readiness gates remain unchanged.

## Keyboard access

Desktop users can complete reception and CPT without navigating to 3D objects. Tab/Shift+Tab move through native HTML equivalents of the currently available buttons; Enter/Space activate them. These controls appear with a high-contrast focus indicator when using the keyboard, and share the exact actions with mouse/touch/VR buttons. Current dialogue text is included for context and live announcements; this is not a separate text experience. New choices receive keyboard focus when they become available. Disabled narration choices become enabled after audio, and the Follow Me message now waits for Continue to office instead of disappearing on a timer. OfficeIntro, scheduling feedback and completion remain until the student acts.

Reduced-motion preference disables the optional following push and office fade-in dolly; blackout relocation still restores the exact saved view. Avatar walking/turning and natural VR head tracking remain. The 3D scene itself is not a screen-reader representation, and detailed spatial/Scene Editor accessibility is outside this pass.

## Optional text panel

Show Text Panel (bottom-right) is off by default. Enabling it shows the current accessible dialogue and actions at the top-left and hides/disables the duplicate 3D dialogue surface; the red reception object remains usable. Hide Text Panel restores the 3D surface without changing the interaction state or replaying audio. Off mode retains semantic controls for screen readers and Tab navigation; keyboard focus reveals only the selected control as a compact focus target, not the full duplicate dialogue. There is one HTML control set, with native Enter/Space activation in either mode. The toggle is hidden during the opening screen, immersive VR and Scene Editor, where existing controls remain unchanged.
