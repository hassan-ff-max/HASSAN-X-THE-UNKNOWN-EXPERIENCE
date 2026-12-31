# HASSAN X — THE UNKNOWN EXPERIENCE

A custom futuristic interactive website built with HTML, CSS and vanilla JavaScript.

## Run locally
1. Extract the ZIP.
2. Open `index.html` in a modern browser.
3. Click **ENTER THE UNKNOWN** to start the experience.

For PWA/service-worker testing, serve the folder over localhost or HTTPS. For example, with Python installed:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

## Included features
- Cinematic CSS 3D portal intro
- Animated particle background and rotating 3D cube
- Responsive navigation and mobile menu
- Discovery portals with hidden messages
- Text transmitter
- Interactive two-color gradient generator
- Riddle-based mystery unlock
- Clickable digital galaxy destinations
- Local explorer identity saved in browser storage
- Control deck with optional generated sound, reduced-motion option and glow control
- Basic PWA manifest and service worker

## Notes
- Sound is generated with the Web Audio API; no sound files are required. It is off by default and must be enabled in Control Deck.
- Google Fonts are loaded from an external CDN when online; system fallback fonts are used offline.
- This is a front-end project. It does not include server accounts, cloud sync, remote database, or secure multi-user authentication.
- Service workers require localhost or HTTPS. Opening the HTML file directly still runs the main website, but offline/PWA installation will not activate.
