# International Education WebXR V2

This folder is the complete, ready-to-publish website. No Node.js, backend, paid service or build step is required after uploading.

## Publish on GitHub Pages

1. Copy all contents of this folder into the root of your GitHub repository. Keep index.html, assets/, data/, and .nojekyll together. Upload the files inside this folder, not an extra enclosing production folder.
2. In repository Settings -> Pages, choose Deploy from a branch, main, and /(root). Save.
3. Open the resulting HTTPS website URL on desktop, mobile, or Meta Quest Browser.

Upload every asset, including all nine office-full .bin parts and their manifest. The scan is losslessly compressed and split so individual parts stay below GitHub's browser upload size limit. Relative paths work in a GitHub Pages project repository.

## Scene settings

Published defaults are in data/world-scene.json. Browser Save Object/Viewpoint/Path changes are local to that browser. Export World Scene JSON to preserve or share them. To publish changes, replace International-Education-WebXR-V2/world-scene.json in the development project and rebuild there with node build.cjs, then upload the updated production contents.

## Use

The loading welcome screen selects device-appropriate instructions. Start Experience opens browser mode; Enter VR appears only when immersive WebXR is supported and assets are ready. In the lobby, press the red button on the table. Continue through the appointment and office CPT activity. Optional Show Text Panel, keyboard Tab/Shift+Tab and Enter/Space controls are included. Quest controller pointing, trigger selection and navigation remain supported.

If files fail to load, check that the complete assets and data folders were uploaded. WebXR needs HTTPS and a compatible browser/headset. A large office scan can take time and memory to prepare. Test the published site on your target devices.

Browser entry now always displays Desktop and Mobile instructions. Only a successful immersive-vr support check adds VR instructions and Enter VR. No touch, screen-size or user-agent heuristic identifies a headset. The mobile joystick and legacy directional arrows have been removed; taps select, swipes rotate, and saved automatic transitions handle travel. A gesture exceeding eight pixels cannot activate a 3D button on release, even if the finger returns to its starting point. Desktop semantic keyboard controls and VR controllers are unchanged.

Latest scene update: V2 world-scene.json and production defaults now match the supplied world-scene (8).json byte for byte. The appointment panel restores positions.appointmentPanel directly, with no placement on dialogue activation; billboard calculations affect only the child plane rotation. Scene JSON requests bypass browser HTTP cache so a freshly published export is loaded rather than a stale cached file. Editor Save Object still persists to the current browser; export/import transfers the complete saved scene.
