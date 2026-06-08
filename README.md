# Athan — Prayer Times (PWA)

> **City search setup:** see CITY-DATABASE-SETUP.md to add the offline city database (one-time).

A prayer-times app with Qibla, Hijri calendar, and Adhan. This is an installable
Progressive Web App (PWA): deploy it once, then "Add to Home Screen" on your phone
and it behaves like a real app (own icon, fullscreen, works offline for prayer times).

---

## EASIEST WAY TO TRY IT ON YOUR PHONE (no computer setup)

Use a free online builder — no installing Node on your machine.

### Using StackBlitz (recommended, ~5 min)
1. Go to https://stackblitz.com → click "Create" → choose **Vite + React (JavaScript)**.
2. In the file tree, delete the sample `App.jsx`/`App.css` it created.
3. Drag-and-drop ALL the files from this folder into StackBlitz
   (or copy each file's contents into the matching file).
   Make sure the folder layout matches the "Project layout" below.
4. StackBlitz auto-installs and shows a live preview URL at the top.
5. Open that preview URL **on your phone's browser** and Add to Home Screen
   (see "Install on your phone" below).

> Note: For the install/offline features to fully work you usually need the
> built/deployed version (HTTPS). For that, use Vercel or Netlify below.

---

## BEST WAY: deploy free to Vercel or Netlify (real HTTPS URL)

### A. Push to GitHub
1. Create a free GitHub account if you don't have one.
2. Create a new repository, then upload all files from this folder
   (GitHub.com lets you drag files in via "Add file → Upload files").

### B. Deploy
**Vercel:**
1. Go to https://vercel.com → sign in with GitHub.
2. "Add New Project" → pick your repo → it auto-detects Vite → click Deploy.
3. You get a URL like `https://your-athan.vercel.app`.

**Netlify (alternative):**
1. https://netlify.com → "Add new site" → "Import from GitHub".
2. Build command: `npm run build`  •  Publish directory: `dist`
3. Deploy → you get a URL like `https://your-athan.netlify.app`.

---

## INSTALL ON YOUR PHONE

Open your deployed URL in the phone browser, then:

**iPhone (Safari):**
- Tap the **Share** button (square with up-arrow)
- Scroll down → **Add to Home Screen** → Add
- Launch it from the new icon — it opens fullscreen like an app.

**Android (Chrome):**
- Tap the **⋮** menu (top right)
- Tap **Install app** / **Add to Home Screen** → Install
- Launch from the icon.

---

## RUN LOCALLY ON A COMPUTER (optional)

Requires Node.js 18+ (https://nodejs.org).

```bash
npm install
npm run dev      # local preview at http://localhost:5173
npm run build    # production build into /dist
npm run preview  # preview the production build
```

---

## Project layout
```
athan-pwa/
├─ index.html
├─ package.json
├─ vite.config.js
├─ .gitignore
├─ public/
│  ├─ icon-192.png
│  └─ icon-512.png
└─ src/
   ├─ main.jsx
   └─ AthanApp.jsx
```

---

## Notes / honest limitations
- **Prayer times, Qibla, Hijri calendar, and city search work offline** once the
  app shell is cached (after first load).
- **The Adhan audio is streamed** from the internet (human-voice recordings), so
  playing it needs a connection.
- **Background alarms when the phone is locked are limited.** Web apps can only
  reliably play the adhan when the app/tab is open. For true locked-screen alarms
  you'd need a native wrapper (e.g. Capacitor) and an app-store build.
- Browsers require one tap before audio can start (a security rule), so press play
  once and notifications/audio will work for the session.
