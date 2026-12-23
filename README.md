# Hintily landing page

Independent static marketing website for Hintily. The hero video illustrates a simulated question-to-answer workflow. The candidate story carousel contains twelve clearly identified fictional examples of how candidates might use Hintily.

## Local development

```
npm install
npm run dev
```

Open `http://127.0.0.1:5178`. Run `npm run build` to produce the static multi-page site in `dist/`.

The 2560 × 1440 animated walkthrough is supplied in MP4 and WebM. Its editable canvas animation lives in `scripts/demo-motion.js`. With Chrome installed, `npm run demo` regenerates both video assets and the poster. Set `CHROME_PATH` if Chrome is installed outside its default location.

## Configuration

Copy `.env.example` to `.env` and add public installer URLs when the Windows and universal Mac downloads are released. The universal Mac installer should include both Apple Silicon and Intel support. `VITE_CHECKOUT_URL` can point to the public Hintily billing page. With no URLs set, the download cards link to the releases page and pricing buttons link to downloads.

The site contains pricing, About, Privacy Policy, Terms and Conditions, Cancellation and Refund Policy and a Contact page. Support contact details have intentionally been left unpublished at the owner's request. Confirm public support and business details before live payment approval. The Unlimited plan is a one-time one-month pass; both credit packs remain valid until used.

## Meeting platform artwork

The compatibility strip uses the [Google Meet icon](https://commons.wikimedia.org/wiki/File:Google_Meet_icon_(2026).svg), [Zoom wordmark](https://commons.wikimedia.org/wiki/File:Zoom_Logo_2022.svg), and [Microsoft Teams icon](https://commons.wikimedia.org/wiki/File:Microsoft_Office_Teams_(2025%E2%80%93present).svg) from Wikimedia Commons to identify compatible meeting platforms.
