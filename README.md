# Southern Dirt Racing — Mobile Three.js Prototype

This is an actual browser-playable 3D prototype and installable Progressive Web App (PWA) starter.

## Play it
The game uses Three.js from jsDelivr CDN, so the first load needs internet access.

### Easiest phone-first hosting
1. Keep the ZIP extracted.
2. Upload the files `index.html`, `game.js`, `manifest.webmanifest`, and `sw.js` to a static host such as GitHub Pages, Netlify Drop, or Cloudflare Pages.
3. Open the published HTTPS URL in Chrome on Android.
4. Use Chrome menu (⋮) → **Add to Home screen** or **Install app**.
5. Launch from the new home-screen icon. Set the phone to landscape.

### GitHub Pages quick route
1. Sign in to GitHub and create a new public repository.
2. Upload the four files from this folder to the repository root.
3. Go to repository Settings → Pages.
4. Under Build and deployment, choose Deploy from a branch, branch `main`, folder `/ (root)`, then Save.
5. Wait for the published URL, open it on Android Chrome.

### Controls
- Left/right buttons: steer
- GAS: accelerate
- BRAKE: slow down
- CAMERA: toggle chase/cockpit
- In Track Preparation: WATER toggles the water spray; drive around the oval to apply wet patches
- MENU: return to mode selection
- Keyboard on desktop: WASD or arrow keys

## Current prototype features
- Real-time 3D scene rendered with Three.js
- Oval clay track and basic venue atmosphere
- Four selectable class profiles with different acceleration, top speed and synthesized engine tone
- Three venue name selections
- Career, Quick Race and Track Preparation mode entry
- Mobile touch controls and desktop keyboard controls
- Chase and cockpit camera toggle
- AI cars circulating the oval
- Water truck and localized moisture patches; track color and grip respond to watering
- Career win counter saved in browser local storage

## Important accuracy / production notes
This is an early prototype, not a finished simulator. The venue selections currently use a shared original placeholder oval, not exact surveyed reproductions of Why Not Motorsports Park, Magnolia Motor Speedway, or Pike County Speedway. Obtain permission for official logos, track plans, and other protected branding before publishing a commercial version.
The cars are procedural blockout models; AI, race rules, collision handling, lap timing, suspension/tyre physics, dynamic ruts/cushion deformation, class-specific real recorded engine audio, weather, pit operations, and full career economy need additional development. The current synthesized audio is a placeholder tone, not a recording of a real engine.
The PWA can be installed on Android from HTTPS. A standalone APK can be created later with a trusted PWA-to-Android packaging workflow (for example PWABuilder) once the hosted web app and manifest are finalized. This ZIP itself is not an APK.
