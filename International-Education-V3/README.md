# International Education WebXR V3 — GitHub Pages

Copy this folder's contents into your repository root. Enable Pages: Deploy from a branch, main, /(root). Use the HTTPS URL. No Node.js, server or build is needed after upload.

The default environment is the optimized 23.75 MB compressed PLY on desktop, mobile and VR. Add ?scan=original to the URL to compare the bundled V2 original; remove the query to switch back. Only one scan loads per visit. Keep every asset, including office-full/ parts for the fallback, and .nojekyll. All paths are relative.

Scene defaults: data/world-scene.json, copied exactly from final V2. Editor saves are browser-local in a separate V3 namespace; export to transfer them. In the development folder, replace V3/world-scene.json with the saved export and run node build.cjs before publishing again.

Alignment correction is confined to data/environment.json: the optimized export needs -180 degrees X to reproduce V2's -90 degree original-scan world orientation. Position [0,0.36,0], scale 1 and all saved scene objects/viewpoints remain unchanged. data/environment-original.json retains the original transform for fallback.

The compressed export has fewer splats and quantized values; compare fine signage, furniture, loading and headset/mobile frame pacing. All existing rendering settings remain unchanged. V1/V2 are separate and untouched. Actual Quest/mobile performance and visual quality require device testing.

## Office entry and VR feedback

Editor -> Viewpoint Editing -> Office Entry View: navigate/look, Save Viewpoint, and use Preview Saved Viewpoint or Preview Transition. Export World Scene JSON includes positions.officeEntryViewpoint. This entry starts 1.1 m behind the saved Office Advisor View by default; change it independently. The office transition interpolates from that entry to the exact saved Office Advisor position/yaw/pitch, with its previous 1.05-second timing and audio callbacks unchanged. VR skips the arrival dolly; reduced motion also bypasses it. Existing saved configuration records are unchanged. Prior browser drafts migrate to the new default revision without losing saved transforms.

Right-controller rays now show a small dot at the real panel intersection, lighten enabled buttons on hover, and flash the dot gold for 0.18 seconds after an accepted selection. Hover and trigger share the same UV/button bounds, including resized panels. This covers appointment choices, office Start, CPT answers and Try Again. Mouse/touch/keyboard actions remain unchanged. Controller feedback and comfort still need a Meta Quest visual check.

Office timing adjustment: desktop/mobile office transition now lasts about 1.5 seconds, with 1.05 seconds of gently eased arrival movement. VR timing is unchanged. Defaults use the latest supplied root world-scene.json, including the updated Office Entry View.
