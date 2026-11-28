# PrivateShift — 58 Free Private Browser Tools

> **Free browser tools. No uploads. 100% private.**
>
> Your files never leave your device. No account. No server processing. No tracking of your documents.

> **Yes, this site has ads — but NOT on the tools.** Ads only appear on article pages (`?=article`). Your tools stay clean, fast, and distraction-free while you convert files.

<p align="center">
  <img src="https://raw.githubusercontent.com/damezjustin-debug/privateshift/refs/heads/main/gif/live-view.gif" width="100%"/>
</p>

**Live site:** https://privateshift.vercel.app/
**Version:** v2.14.0
**Stack:** Single-page HTML + vanilla JavaScript, no backend, no database

---

## Why this project is public

I made PrivateShift public on purpose.

1. **So you can audit it.** I don't want you to just trust my words that "your files are private." You should be able to open the code, check the Network tab, and prove it yourself.
2. **So you can make it better.** One person can't catch every bug, every edge case, or every better way to do things. If you see a better way to compress a PDF, a cleaner UI, a security issue, or a translation mistake — open an Issue or a Pull Request. This project grows faster when the community helps.
3. **So trust is earned, not claimed.** Privacy tools should not be black boxes. By keeping the code open, anyone can verify that there is no hidden upload, no hidden tracking, and no ads sneaking into the tools.

If this project helps you, the best support is not just using it — it's auditing it, reporting what you find, and suggesting improvements.

## Why you can trust this site

This repo exists so anyone can audit PrivateShift. You don't have to trust our words — you can verify it in 5 minutes.

### 1. The privacy promise

| Claim | What it means |
|---|---|
| **No upload** | When you drop a PDF, image, DOCX, MP4, etc., it is read with `FileReader` / `ArrayBuffer` in your browser tab. It is never sent with `fetch()`, `XMLHttpRequest`, or `FormData` to a server. |
| **No account** | There is no login, no signup, no session. |
| **No server processing** | There is no API that converts files. All conversion happens with JavaScript libraries running locally (PDF, image, document, audio). |
| **Works offline** | After the first load, most tools still work with Wi-Fi turned off. Try it. |
| **No document storage** | We have no database to leak your files from, because we never receive them. |

### 2. Audit it yourself in 5 minutes

You don't need to read all the code. Do this:

**A. Network tab test (the strongest proof)**
1. Open https://privateshift.vercel.app/
2. Open DevTools -> `Network` -> filter by `Fetch/XHR` / `All`
3. Drop a PDF / image / DOCX into any tool and convert it
4. You should see **no upload request** containing your file. The only requests are static assets (HTML, JS, CSS, fonts, libraries) and, on article pages only, the ad request explained below.

**B. Offline test**
1. Load the site once
2. Turn on Airplane Mode / disconnect Wi-Fi
3. Reload and use a tool (e.g. Merge PDF, Compress Image, Base64)
4. It still works, because processing is local.

**C. Search the code**
```bash
# Clone this repo
git clone https://github.com/damezjustin-debug/privateshift.git
cd privateshift

# There is no upload endpoint to find
grep -R "fetch.*upload" -n index.html || echo "No upload API found"

# File handling is local
grep -n "FileReader" index.html | head
```

**D. Check what is stored**
- Open DevTools -> `Application` -> `Local Storage`
- You will only find small preferences: language, recent tools, theme. No file content, no document text.

If you find anything that contradicts this, please open an Issue. That is exactly why this repo is public.

---

## What PrivateShift does

58 tools, grouped into 8 categories. All run in the browser.

### PDF Tools
Merge PDFs, Split PDF, Rotate PDF, Images to PDF, PDF to Images, PDF to Text, PDF to DOCX, Compress PDF, Watermark PDF, Add Page Numbers, PDF to PPTX

### Image Tools
HEIC & Image Converter, SVG Converter, Image to SVG, Compress Image, Resize Image, Watermark Image, Remove Background, OCR

### Document Tools
DOCX to PDF, Text to PDF, Markdown to PDF, Markdown to HTML, DOCX to CSV, CSV to DOCX, DOCX to TXT, DOCX to Image, Image to DOCX, PPTX to PDF, PPTX to Images, Images to PPTX, Document Translator

### Create
Document Editor

### Spreadsheet Tools
XLSX to CSV, CSV to XLSX, CSV to JSON

### Encoding Tools
Base64, Base32, Text to Binary, Text to Unicode, Text to Hex

### Crypto Tools
SHA-256, JWT

### Utilities & Audio
UUID Generator, Text to Speech, Password Generator, QR Code Generator, Barcode Generator, Random Picker, Pomodoro Timer, Calculator, Unit Converter, MP4 to MP3, Audio Noise Remover, JS Compressor, HTML Compressor, CSS Compressor, HTML Mixed Compressor

### Articles
Changelog, updates, easter eggs, and technology explainers at `/?article`

---

## How it works (technical overview)

```
Browser (your device)
├── index.html              -> Single-page app, all UI + routing
├── path@privateshift.js    -> Routing helpers (/?pdf, /?article, ?=article, etc.)
├── articles.json           -> Article content (title, date, body) — no user data
├── vercel.json             -> Hosting / headers config for Vercel
└── sw.js / manifest        -> Optional offline / PWA support
```

- **No backend:** No Node / Python / PHP server, no database, no file storage.
- **Routing is client-side:** `/?pdf=merge-pdf`, `/?article=slug`, `?=article`, `/article/slug` are all parsed by `parseQueryRoute()` / `parseArticleQuery()` / `routeFromPath()` in the JS. They only decide which view to show, they never send your file anywhere.
- **Libraries:** Standard client-side libraries for PDF / image / document handling, loaded from CDN or bundled. They also run locally after load.
- **Languages:** English, Indonesian, Russian, German, Portuguese, Spanish (UI strings only, stored locally).

---

## Ads: Yes, There Are Ads — But Only on Articles

Let's be clear upfront: **Yes, PrivateShift has ads.**

But **there are NO ads on the tools.** No ads on home, no ads on PDF tools, no ads on image tools, no ads while you are converting a file.

Ads only appear on article pages. That's it. The tools stay clean so you can focus.

PrivateShift is free and has no paid plan. To keep the server alive, there is **one ad placement, and only on article pages**.

**What we do:**
- Ads load **only** when the URL is `?=article` or `?=article&...`
- The ad script is **not** in the static HTML. It is injected dynamically by `psLoadArticleAdScript()` only after `psIsArticleAdPath()` returns `true`.
- Ad container: `<div id="container-614ed44b2e7921472f2e26db00d72ed4">`
- Position: 1 slot per page — after the title on article detail, after Top 3 on article list. Labelled `Advertisement`, not sticky, not popup, not blocking content.

**What we do NOT do:**
- No ads on tool pages (`/?pdf`, `/?image`, `/?document`, etc.)
- No ads on home, no ads while you are converting a file
- No ads that read your file content

**How to verify:**
1. Open a tool page -> DevTools -> Network -> search `bauval` -> should be **0 requests**
2. Open `/?=article` -> you should see **1 ad request**
3. Search this repo: `grep -n "bauval" index.html` -> only 1 hit, inside the gated loader function

If you prefer zero ads, you can block that domain and all tools still work. The tools do not depend on ads.

---

## Project structure

```text
.
├── index.html                 # Main app — UI, styles, tools, routing, article views
├── articles.json              # Article data (public content only)
├── path@privateshift.js       # Routing / base-URL helpers
├── vercel.json                # Vercel deploy config
├── sw.js                      # Service worker (optional offline)
├── manifest.json              # PWA manifest (optional)
└── README.md                  # This file
```

> This repo is intentionally small. If you can read `index.html`, you can audit the whole product.

---

## Run locally

No build step. No `npm install`.

```bash
# Option 1: Python (recommended)
python3 -m http.server 8000
# then open http://localhost:8000

# Option 2: Node
npx serve .

# Option 3: VS Code
# Right-click index.html -> Open with Live Server
```

> Don't open with `file://` directly for full features — some browsers block `fetch('articles.json')` on `file://`. Use a local HTTP server as above.

---

## Deploy

This repo is deployed on Vercel. Any static host works (Vercel, Netlify, Cloudflare Pages, GitHub Pages).

```bash
# Vercel
vercel --prod
```

No environment variables, no secrets, no database to configure.

---

## Privacy & Security

- **Threat model:** The biggest risk for file converters is a server that stores your uploads. PrivateShift removes that server.
- **No cookies for documents:** No session cookie carries your file.
- **LocalStorage only:** Language, recent tools, UI preferences. Clear it anytime in DevTools -> Application -> Clear storage.
- **Third-party requests:** Only static libraries / fonts and, on article pages only, the ad request above. No analytics that reads file content.
- **If you find a privacy bug:** Please report it via GitHub Issues with label `privacy` and a minimal reproduction. Do not upload real sensitive files in the report.

---

## Contributing

Contributions that make PrivateShift more private, faster, or easier to audit are welcome.

1. Fork this repo
2. Create a branch: `git checkout -b fix/your-change`
3. Keep changes small and explain *why* in the PR
4. Test locally with `python3 -m http.server 8000`
5. Open a Pull Request

Good first contributions:
- Fix a typo / translation
- Add a privacy test / audit note
- Improve accessibility (keyboard, screen reader, contrast)
- Add a new client-side tool (must be 100% local, no upload)

Please do NOT add:
- Any code that uploads user files
- Tracking that fingerprints users
- Ads outside article pages

---

## FAQ

**Is PrivateShift really free?**
Yes. No paywall, no credit card, no "Pro" lock for core tools. Ads on article pages help pay for hosting.

**Do you see my files?**
No. Files are processed in your browser tab. We have no way to see them, because they are never sent to us.

**Can I use it for sensitive documents?**
That is exactly the use case it was built for — ID scans, contracts, invoices, personal photos. Still, for maximum safety: use it offline after first load, and close the tab after you are done.

**Why is the code in one big `index.html`?**
So auditing is easy. One file to search, no hidden build step, no minified server bundle to trust.

**Does it work on mobile?**
Yes. The UI is responsive. Large files work best on desktop because of memory limits, but the privacy guarantee is the same.

## License

MIT License — free to use, fork, and audit. See `LICENSE` for details.

If you fork it, please keep the privacy promise: if you add any upload, say so clearly in your own README.

---

## Contact & Support

- **Issues / Bugs:** GitHub Issues in this repo
- **Feature requests:** GitHub Issues with label `enhancement`
- **Support PrivateShift:** Link in the footer of the site (Sociabuzz / Coffee) — optional, never required to use tools

---

<p align="center">
<img src="https://raw.githubusercontent.com/damezjustin-debug/privateshift/refs/heads/main/gif/privateshift.gif" width="100%"/>
</p>
<h3> What programming language is used? </h3>
<p align="center">
<img src="https://skillicons.dev/icons?i=javascript,html,css&theme=light"/>
</p>

---

*Built to prove that useful tools don't need your files. If you can audit it, you can trust it — and if you can improve it, please do.*
