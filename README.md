# Happy New Year 2027 — Golden Gala Metaverse

An interactive, mobile-first 3D WebGL greeting experience built with **Three.js** and **Vite**, designed to be personalized and shared on **WhatsApp**.

## Features

- **Warm Golden Gala 3D Scene**: Sculpted brushed-gold `2027` monument, reflective black-marble circular pavilion, arched colonnade wings, floating sky lanterns, ambient champagne stardust, and interactive fireworks.
- **Walkable Avatar & Controls**: Enter as your named golden avatar and walk freely using **WASD / Arrow keys**, **Shift** to glide faster, **tap/click the pavilion floor**, or the on-screen **virtual joystick** on mobile. Press **Space** to celebrate with a lantern and sparkle pulse, or toggle between **Walk** and **Orbit** camera modes.
- **Interactive 3D Wish Wall**: Walk near or tap floating glowing wish plaques around the pavilion courtyard to read them. Pin your own wish via **Pin Wish** to spawn a new glowing 3D plaque saved locally on your device (`localStorage`).
- **Personalized URL Messages**: Supports `?to=Name&from=Name&msg=Your+wish` query parameters directly in the link.
- **Built-in WhatsApp Creator & Share Drawer**: Anyone who opens your greeting can enter their own names and message, preview it live in the 3D scene, copy the custom link, or tap **Send on WhatsApp**.
- **WhatsApp Rich Preview Ready**: Includes Open Graph (`og:title`, `og:description`, `og:image`) metadata and a custom generated `public/og-preview.jpg` image.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173` (or with custom params, e.g. `http://localhost:5173/?to=Priya&from=Alex&msg=Cheers+to+a+golden+2027!`).

## Build for Production

```bash
npm run build
```

This creates a static `dist/` folder ready for free hosting on **Vercel**, **Netlify**, or **GitHub Pages**.

## Free Hosting & WhatsApp Preview Setup

1. Deploy this folder to **Vercel**, **Netlify**, or **GitHub Pages** (`vercel.json`, `netlify.toml`, and `base: './'` are already configured).
2. Copy your live HTTPS URL (for example, `https://new-year-2027.vercel.app/`).
3. In [`index.html`](./index.html), replace both occurrences of `https://your-domain.example/` with your live HTTPS URL so WhatsApp's crawler can load `/og-preview.jpg` and show the rich link preview card.
4. Redeploy and test the link in WhatsApp! (If WhatsApp caches an older preview, append `?v=1` when testing.)

> **Note:** WhatsApp reads static `<meta property="og:...">` tags from `index.html`, so the preview card image and title stay consistent for every link while the 3D experience and invitation card personalize instantly from `?to=&from=&msg=`.
