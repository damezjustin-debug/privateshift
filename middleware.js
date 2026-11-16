export const config = {
  matcher: ['/((?!api|plugin|articles\\.json|js-noizesly\\.js|sitemap\\.xml|sitemap\\.txt|robots\\.txt|sw\\.js|manifest\\.json|icon\\.png|path@|index\\.html|article/index\\.html).*)']
};

const DOMAIN = 'https://privateshift.vercel.app';
const CRAWLER_RE = /bot|crawl|spider|facebookexternalhit|twitterbot|linkedinbot|slackbot|telegrambot|whatsapp|discordbot|embedly|pinterest|redditbot|skypeuripreview|googlebot|bingbot|yandexbot|duckduckbot|baiduspider|applebot/i;
const LEGACY_PATH_RE = /^\/(pdf|image|document|create|spreadsheet|encoding|crypto|utilities)(\/|$)/;

const CAT_SLUGS = {
  'pdf': 'pdf', 'image': 'image', 'document': 'document', 'create': 'create',
  'spreadsheet': 'spreadsheet', 'encoding': 'encoding', 'crypto': 'crypto', 'utilities': 'utilities'
};

const CATEGORIES = {
  pdf: { n: 'PDF Tools', d: 'Merge, split, rotate, compress, watermark, and convert PDF files. 100% browser-based, free, and private.' },
  image: { n: 'Image Tools', d: 'HEIC converter, SVG converter, image to SVG vectorizer, compress, resize, watermark, and remove background. All processing in your browser.' },
  document: { n: 'Document Tools', d: 'Convert DOCX, TXT, and Markdown to PDF or HTML. Word ↔ CSV, Word → Text/Image, Image → Word, PPTX ↔ PDF/Images. No uploads, 100% private.' },
  create: { n: 'Create Tools', d: 'Word-like document editor with PDF, DOCX, PNG export. Runs fully in your browser.' },
  spreadsheet: { n: 'Spreadsheet Tools', d: 'Convert Excel to CSV, CSV to Excel, and CSV to JSON. Free and private.' },
  encoding: { n: 'Encoding Tools', d: 'Base64, Base32, Binary, Unicode, Hex codecs. Plus JS/HTML/CSS minifiers. Encode, decode, compress in your browser.' },
  crypto: { n: 'Crypto Tools', d: 'SHA-256 hash generator and JWT decoder/encoder. Free, private, no server.' },
  utilities: { n: 'Utility Tools', d: 'UUID, password, QR, barcode, MP4 to MP3, text-to-speech, Pomodoro, screen calculator, unit converter, random picker, audio noise remover.' }
};

const TOOL_META = {
  'merge-pdf': { c: 'pdf', n: 'Merge PDFs', t: 'Merge PDF Files Free — Combine PDFs Online | PrivateShift', d: 'Merge multiple PDFs into one file free, no upload, 100% private.', k: 'merge pdf, combine pdf' },
  'split-pdf': { c: 'pdf', n: 'Split PDF', t: 'Split PDF Online Free — Extract Pages | PrivateShift', d: 'Split PDF and extract pages free. No upload, 100% private.', k: 'split pdf, extract pdf pages' },
  'rotate-pdf': { c: 'pdf', n: 'Rotate PDF', t: 'Rotate PDF Online Free — Turn Pages | PrivateShift', d: 'Rotate PDF pages free. Turn 90/180/270°. No upload.', k: 'rotate pdf, turn pdf' },
  'images-to-pdf': { c: 'pdf', n: 'Images to PDF', t: 'Images to PDF Free — Convert JPG PNG | PrivateShift', d: 'Convert images to PDF free. Stack JPG/PNG into one PDF. No upload.', k: 'images to pdf, jpg to pdf' },
  'pdf-to-images': { c: 'pdf', n: 'PDF to Images', t: 'PDF to Images Free — Convert to PNG JPG | PrivateShift', d: 'Convert PDF pages to images free. Export PNG/JPG. No upload.', k: 'pdf to images, pdf to png' },
  'pdf-to-text': { c: 'pdf', n: 'PDF to Text', t: 'PDF to Text Free — Extract Text | PrivateShift', d: 'Extract text from PDF free. No upload, 100% private.', k: 'pdf to text, extract pdf text' },
  'pdf-to-docx': { c: 'pdf', n: 'PDF to DOCX', t: 'PDF to DOCX Free — Convert PDF to Word | PrivateShift', d: 'Convert PDF to Word free. Text to editable DOCX. No upload.', k: 'pdf to docx, pdf to word' },
  'compress-pdf': { c: 'pdf', n: 'Compress PDF', t: 'Compress PDF Free — Reduce PDF Size | PrivateShift', d: 'Compress PDF files free online. Reduce PDF size. No upload.', k: 'compress pdf, reduce pdf size' },
  'watermark-pdf': { c: 'pdf', n: 'Watermark PDF', t: 'Watermark PDF Free — Add Text Overlay | PrivateShift', d: 'Add watermark to PDF free. No upload.', k: 'watermark pdf' },
  'add-page-numbers': { c: 'pdf', n: 'Add Page Numbers', t: 'Add Page Numbers to PDF Free | PrivateShift', d: 'Add page numbers to PDF free. No upload.', k: 'add page numbers pdf' },
  'image-format-converter': { c: 'image', n: 'HEIC & Image Converter', t: 'HEIC to PNG Converter — Convert HEIC, JPG, WebP Free | PrivateShift', d: 'Convert HEIC to PNG, JPG to WebP, PNG to JPEG free. HEIC input supported. No upload.', k: 'heic to png, heic to jpg, heic converter, jpg to webp' },
  'svg-converter': { c: 'image', n: 'SVG Converter', t: 'SVG Converter — SVG to PNG, JPG, WebP Free | PrivateShift', d: 'Convert SVG to PNG/JPG/WebP and images to SVG free. No upload.', k: 'svg to png, svg to jpg, image to svg' },
  'image-to-svg': { c: 'image', n: 'Image to SVG', t: 'Image to SVG Converter Free — Vectorize JPG PNG WebP | PrivateShift', d: 'Vectorize JPG, PNG, WebP images into clean scalable SVG online. Multi-file, browser-based, no upload, 100% private.', k: 'image to svg, png to svg, jpg to svg, vectorize image, svg vectorizer, photo to svg' },
  'compress-image': { c: 'image', n: 'Compress Image', t: 'Compress Image Free — Reduce JPG PNG WebP | PrivateShift', d: 'Compress JPEG, PNG, WebP images free. No upload.', k: 'compress image, compress jpg, reduce image size' },
  'image-resize': { c: 'image', n: 'Resize Image', t: 'Resize Image Free — Change Dimensions | PrivateShift', d: 'Resize JPEG, PNG, WebP free. Change dimensions. No upload.', k: 'resize image, image dimensions' },
  'watermark-image': { c: 'image', n: 'Watermark Image', t: 'Watermark Image Free — Add Text Overlay | PrivateShift', d: 'Add text watermark to images free. No upload.', k: 'watermark image, add text to image' },
  'remove-bg': { c: 'image', n: 'Remove Background', t: 'Remove Background Free — AI Background Remover | PrivateShift', d: 'Remove background from images free. AI runs in your browser, no upload, 100% private.', k: 'remove background, hapus background, background remover, ai background removal, transparent png' },
  'docx-to-pdf': { c: 'document', n: 'DOCX to PDF', t: 'DOCX to PDF Free — Convert Word | PrivateShift', d: 'Convert DOCX to PDF free. No upload, 100% private.', k: 'docx to pdf, word to pdf' },
  'text-to-pdf': { c: 'document', n: 'Text to PDF', t: 'Text to PDF Free — Convert TXT | PrivateShift', d: 'Convert TXT to PDF free. No upload.', k: 'text to pdf, txt to pdf' },
  'markdown-to-pdf': { c: 'document', n: 'Markdown to PDF', t: 'Markdown to PDF Free | PrivateShift', d: 'Convert Markdown to PDF free. No upload.', k: 'markdown to pdf' },
  'markdown-to-html': { c: 'document', n: 'Markdown to HTML', t: 'Markdown to HTML Free | PrivateShift', d: 'Convert Markdown to HTML free. No upload.', k: 'markdown to html' },
  'docx-to-csv': { c: 'document', n: 'Word to CSV', t: 'DOCX to CSV Free — Extract Tables from Word | PrivateShift', d: 'Extract tables from DOCX to CSV free. No upload, 100% private.', k: 'docx to csv, word to csv' },
  'csv-to-docx': { c: 'document', n: 'CSV to Word', t: 'CSV to DOCX Free — Convert to Word Table | PrivateShift', d: 'Convert CSV to DOCX table free. No upload, 100% private.', k: 'csv to docx, csv to word' },
  'docx-to-txt': { c: 'document', n: 'Word to Text', t: 'DOCX to TXT Free — Extract Plain Text | PrivateShift', d: 'Extract plain text from DOCX free. No upload, 100% private.', k: 'docx to txt, word to text' },
  'docx-to-image': { c: 'document', n: 'Word to Image', t: 'DOCX to Image Free — Render Word as PNG JPG | PrivateShift', d: 'Render DOCX as PNG/JPG image free. No upload, 100% private.', k: 'docx to image, word to png, word to jpg' },
  'image-to-docx': { c: 'document', n: 'Image to Word', t: 'Image to DOCX Free — Insert Images into Word | PrivateShift', d: 'Insert images into DOCX free. No upload, 100% private.', k: 'image to docx, jpg to word, png to word' },
  'pptx-to-pdf': { c: 'document', n: 'PPTX to PDF', t: 'PPTX to PDF Free — Convert PowerPoint to PDF | PrivateShift', d: 'Convert PPTX to PDF free. No upload, 100% private.', k: 'pptx to pdf, powerpoint to pdf, ppt to pdf' },
  'pdf-to-pptx': { c: 'document', n: 'PDF to PPTX', t: 'PDF to PPTX Free — Convert PDF to PowerPoint | PrivateShift', d: 'Convert PDF to PPTX free. No upload, 100% private.', k: 'pdf to pptx, pdf to powerpoint, pdf to ppt' },
  'pptx-to-images': { c: 'document', n: 'PPTX to Images', t: 'PPTX to Images Free — PowerPoint to PNG JPG | PrivateShift', d: 'Convert PPTX to images free. No upload, 100% private.', k: 'pptx to images, ppt to png, ppt to jpg' },
  'images-to-pptx': { c: 'document', n: 'Images to PPTX', t: 'Images to PPTX Free — Create PowerPoint from Images | PrivateShift', d: 'Create PPTX from images free. No upload, 100% private.', k: 'images to pptx, images to powerpoint, jpg to pptx' },
  'doc-editor': { c: 'create', n: 'Document Editor', t: 'Document Editor Free — Word-like Online | PrivateShift', d: 'Free online document editor. Export PDF, DOCX, PNG. No upload.', k: 'document editor, online word editor' },
  'xlsx-to-csv': { c: 'spreadsheet', n: 'Excel to CSV', t: 'Excel to CSV Free — Convert XLSX | PrivateShift', d: 'Convert Excel to CSV free. No upload.', k: 'excel to csv, xlsx to csv' },
  'csv-to-xlsx': { c: 'spreadsheet', n: 'CSV to Excel', t: 'CSV to Excel Free — Convert XLSX | PrivateShift', d: 'Convert CSV to Excel free. No upload.', k: 'csv to excel, csv to xlsx' },
  'csv-to-json': { c: 'spreadsheet', n: 'CSV to JSON', t: 'CSV to JSON Free — Convert CSV | PrivateShift', d: 'Convert CSV to JSON free. No upload.', k: 'csv to json' },
  'base64-tool': { c: 'encoding', n: 'Base64 Codec', t: 'Base64 Encoder Decoder Free | PrivateShift', d: 'Encode or decode Base64 free online. No upload.', k: 'base64 encode, base64 decode' },
  'base32-tool': { c: 'encoding', n: 'Base32 Codec', t: 'Base32 Encoder Decoder Free | PrivateShift', d: 'Encode or decode Base32 free. No upload.', k: 'base32 encode, base32 decode' },
  'text-to-binary': { c: 'encoding', n: 'Text to Binary', t: 'Text to Binary — Binary to Text Free | PrivateShift', d: 'Convert text to binary free. UTF-8 aware.', k: 'text to binary, binary to text' },
  'text-to-unicode': { c: 'encoding', n: 'Text to Unicode', t: 'Text to Unicode Free | PrivateShift', d: 'Convert text to Unicode escapes free.', k: 'text to unicode' },
  'text-to-hex': { c: 'encoding', n: 'Text to Hex', t: 'Text to Hex Free — Hex to Text | PrivateShift', d: 'Convert text to hex free.', k: 'text to hex, hex to text' },
  'js-compress': { c: 'encoding', n: 'JavaScript Compressor', t: 'JavaScript Compressor Free — Minify JS | PrivateShift', d: 'Compress and minify JavaScript code free online. No upload, 100% private.', k: 'javascript compress, js minify' },
  'html-compress': { c: 'encoding', n: 'HTML Compressor', t: 'HTML Compressor Free — Minify HTML | PrivateShift', d: 'Compress and minify HTML code free. No upload, 100% private.', k: 'html compress, html minify' },
  'css-compress': { c: 'encoding', n: 'CSS Compressor', t: 'CSS Compressor Free — Minify CSS | PrivateShift', d: 'Compress and minify CSS code free. No upload, 100% private.', k: 'css compress, css minify' },
  'html-mixed-compress': { c: 'encoding', n: 'HTML Mixed Compressor', t: 'HTML Mixed Compressor Free — Minify HTML+CSS+JS | PrivateShift', d: 'Compress HTML with inline CSS and JS free. No upload, 100% private.', k: 'html mixed compress, html css js minify' },
  'sha256-tool': { c: 'crypto', n: 'SHA-256 Hash', t: 'SHA-256 Hash Generator Free | PrivateShift', d: 'Generate SHA-256 hash from text free.', k: 'sha256 hash, sha256 generator' },
  'jwt-tool': { c: 'crypto', n: 'JWT Decoder/Encoder', t: 'JWT Decoder Encoder Free | PrivateShift', d: 'Decode and encode JWT tokens free. HS256.', k: 'jwt decoder, jwt encoder' },
  'uuid-generator': { c: 'utilities', n: 'UUID Generator', t: 'UUID Generator Free — UUID v4 Bulk | PrivateShift', d: 'Generate UUID v4 online free. Bulk up to 100.', k: 'uuid generator, uuid v4' },
  'text-to-speech': { c: 'utilities', n: 'Text to Speech', t: 'Text to Speech Free — Read Aloud | PrivateShift', d: 'Convert text to speech free. Browser-based TTS with gender and pitch controls.', k: 'text to speech, tts, read aloud' },
  'password-generator': { c: 'utilities', n: 'Password Generator', t: 'Password Generator Free — Strong Random | PrivateShift', d: 'Generate strong random passwords free.', k: 'password generator, strong password' },
  'qr-code-generator': { c: 'utilities', n: 'QR Code', t: 'QR Code Generator Free | PrivateShift', d: 'Generate QR codes free online.', k: 'qr code generator' },
  'barcode-generator': { c: 'utilities', n: 'Barcode Generator', t: 'Barcode Generator Free — CODE128 EAN UPC | PrivateShift', d: 'Generate barcodes free. CODE128, EAN, UPC, CODE39.', k: 'barcode generator, code128' },
  'random-picker': { c: 'utilities', n: 'Random Picker', t: 'Random Picker Free — Pick Winner | PrivateShift', d: 'Pick a random name free.', k: 'random picker, random name' },
  'pomodoro-timer': { c: 'utilities', n: 'Pomodoro Timer', t: 'Pomodoro Timer Free — 25-Minute Focus | PrivateShift', d: 'Free Pomodoro timer. 25-min focus, 5-min break.', k: 'pomodoro timer, focus timer' },
  'screen-calculator': { c: 'utilities', n: 'Screen Calculator', t: 'Screen Calculator Free — Aspect Ratio & Resolution | PrivateShift', d: 'Calculate screen resolutions and aspect ratios. 4K, 2K, 1080p, 720p. No upload.', k: 'screen calculator, aspect ratio calculator' },
  'unit-converter': { c: 'utilities', n: 'Unit Converter', t: 'Unit Converter Free — Length, Speed, Weight, Data | PrivateShift', d: 'Convert km to miles, km/h to mph, kg to lbs, MB to GB. Free online.', k: 'unit converter, km to miles, kmh to mph' },
  'mp4-to-mp3': { c: 'utilities', n: 'MP4 to MP3 Converter', t: 'MP4 to MP3 Converter Free — Extract Audio from Video | PrivateShift', d: 'Convert MP4 to MP3 free in your browser. No upload, 100% private.', k: 'mp4 to mp3, extract audio from mp4' },
  'audio-noise-remover': { c: 'utilities', n: 'Audio Noise Remover', t: 'Audio Noise Remover Free — Remove Background Noise | PrivateShift', d: 'Remove background noise from audio free in your browser. No upload, 100% private.', k: 'audio noise remover, remove background noise' }
};

function bypass() {
  return new Response(null, { headers: { 'x-middleware-next': '1' } });
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function slugifyTitle(t) {
  return String(t || '').trim()
    .replace(/[^\w\s\u00C0-\u024F\u0600-\u06FF\u4E00-\u9FFF-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function detectArticle(searchParams, rawSearch) {
  if (searchParams.get('') === 'article') {
    return { name: searchParams.get('name') || '' };
  }
  if (searchParams.has('article')) {
    const val = searchParams.get('article') || '';
    const nameFromParam = searchParams.get('name') || '';
    if (nameFromParam) return { name: nameFromParam };
    if (val && val !== 'true' && val !== '1' && val !== 'yes') return { name: val };
    return { name: '' };
  }
  if (rawSearch) {
    const s = rawSearch.replace(/^\?/, '');
    if (!s) return null;
    const pairs = s.split('&');
    let hasArticle = false;
    let name = '';
    let articleVal = '';
    for (const pair of pairs) {
      if (!pair) continue;
      const eqIdx = pair.indexOf('=');
      let k, v;
      if (eqIdx === -1) { k = pair; v = ''; }
      else { k = pair.slice(0, eqIdx); v = pair.slice(eqIdx + 1); }
      try { k = decodeURIComponent(k); v = decodeURIComponent(v); } catch(e) {}
      if (k === '' && v === 'article') { hasArticle = true; continue; }
      if (k === 'article') {
        hasArticle = true;
        if (v && v !== 'true' && v !== '1' && v !== 'yes') articleVal = v;
        continue;
      }
      if (k === 'name' && v) name = v;
    }
    if (hasArticle) return { name: name || articleVal || '' };
  }
  return null;
}

function parseQuery(searchParams) {
  let foundCat = null;
  let foundTool = null;
  let hasUnknown = false;
  for (const [key, value] of searchParams.entries()) {
    if (key === 'q' || key === 'name' || key === '' || key === 'article') continue;
    const cat = CAT_SLUGS[key];
    if (!cat) { hasUnknown = true; continue; }
    if (!value) { if (!foundCat) foundCat = { catSlug: key, cat }; continue; }
    if (foundTool) continue;
    const meta = TOOL_META[value];
    if (meta && meta.c === cat) foundTool = { catSlug: key, cat, toolSlug: value };
    else hasUnknown = true;
  }
  if (foundTool) return { view: 'tool', catSlug: foundTool.catSlug, cat: foundTool.cat, toolSlug: foundTool.toolSlug };
  if (foundCat) return { view: 'category', catSlug: foundCat.catSlug, cat: foundCat.cat };
  if (hasUnknown) return { view: '404' };
  return { view: 'home' };
}

function buildToolMeta(catSlug, toolSlug) {
  const tool = TOOL_META[toolSlug];
  const canonical = `${DOMAIN}/?${catSlug}=${toolSlug}`;
  return {
    title: tool.t, description: tool.d, keywords: tool.k, canonical,
    robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
    ogType: 'article',
    schema: {
      '@context': 'https://schema.org', '@type': 'SoftwareApplication',
      'name': tool.n, 'description': tool.d, 'url': canonical,
      'applicationCategory': 'WebApplication', 'operatingSystem': 'Web Browser',
      'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'USD' },
      'provider': { '@type': 'Organization', 'name': 'PrivateShift', 'url': DOMAIN + '/' }
    }
  };
}

function buildCategoryMeta(catSlug) {
  const cat = CATEGORIES[catSlug];
  const canonical = `${DOMAIN}/?${catSlug}`;
  return {
    title: `${cat.n} — Free Online, No Upload | PrivateShift`,
    description: cat.d, keywords: cat.n.toLowerCase() + ', privateshift, free tools',
    canonical, robots: 'index, follow, max-snippet:-1, max-image-preview:large', ogType: 'website',
    schema: {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      'name': cat.n, 'description': cat.d, 'url': canonical,
      'isPartOf': { '@type': 'WebSite', 'name': 'PrivateShift', 'url': DOMAIN + '/' }
    }
  };
}

function buildArticleListMeta() {
  const canonical = `${DOMAIN}/?=article`;
  return {
    title: 'Articles — PrivateShift Blog & Guides | PrivateShift',
    description: 'Read the latest PrivateShift articles: product updates, easter eggs, changelog, and step-by-step guides.',
    keywords: 'privateshift articles, privateshift blog, privateshift updates, privateshift changelog',
    canonical, robots: 'index, follow, max-snippet:-1, max-image-preview:large', ogType: 'website',
    schema: {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      'name': 'Articles — PrivateShift Blog & Guides', 'description': 'Read the latest PrivateShift articles.',
      'url': canonical, 'isPartOf': { '@type': 'WebSite', 'name': 'PrivateShift', 'url': DOMAIN + '/' }
    }
  };
}

async function buildArticleDetailMeta(request, slug) {
  let art = null;
  try {
    const res = await fetch(new URL('/articles.json', request.url), { cache: 'reload' });
    if (res.ok) {
      const arr = await res.json();
      if (Array.isArray(arr)) {
        const target = String(slug).toLowerCase();
        art = arr.find(a => slugifyTitle(a.title).toLowerCase() === target);
      }
    }
  } catch (e) {}
  const canonical = `${DOMAIN}/?=article&name=${encodeURIComponent(slug)}`;
  if (!art) {
    return {
      articleFound: false, title: 'Article not found | PrivateShift',
      description: 'The article you are looking for does not exist.',
      keywords: 'privateshift article', robots: 'noindex,nofollow,noarchive', canonical, ogType: 'article'
    };
  }
  const desc = String(art.article || '').replace(/\[[^\]]+\]/g, ' ').replace(/[*_]/g, '').replace(/\/n/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
  return {
    articleFound: true, title: art.title + ' | PrivateShift',
    description: desc || ('Read "' + art.title + '" on PrivateShift.'),
    keywords: art.keywords || 'privateshift article', canonical,
    robots: 'index, follow, max-snippet:-1, max-image-preview:large', ogType: 'article',
    schema: {
      '@context': 'https://schema.org', '@type': 'Article',
      'headline': art.title, 'description': desc, 'keywords': art.keywords || '',
      'url': canonical,
      'author': { '@type': 'Organization', 'name': 'PrivateShift', 'url': DOMAIN + '/' },
      'publisher': { '@type': 'Organization', 'name': 'PrivateShift', 'url': DOMAIN + '/',
        'logo': { '@type': 'ImageObject', 'url': DOMAIN + '/icon.png' } }
    }
  };
}

function buildNotFoundMeta() {
  return {
    title: 'Page Not Found | PrivateShift',
    description: 'The page you are looking for does not exist.',
    robots: 'noindex,nofollow,noarchive', ogType: 'website'
  };
}

function injectMeta(html, meta) {
  if (meta.title) {
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`);
    if (/<meta property="og:title" content="[^"]*"/.test(html)) html = html.replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${esc(meta.title)}"`);
    if (/<meta name="twitter:title" content="[^"]*"/.test(html)) html = html.replace(/<meta name="twitter:title" content="[^"]*"/, `<meta name="twitter:title" content="${esc(meta.title)}"`);
  }
  if (meta.description) {
    if (/<meta name="description" content="[^"]*"/.test(html)) html = html.replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${esc(meta.description)}"`);
    else html = html.replace('</head>', `<meta name="description" content="${esc(meta.description)}">\n</head>`);
    if (/<meta property="og:description" content="[^"]*"/.test(html)) html = html.replace(/<meta property="og:description" content="[^"]*"/, `<meta property="og:description" content="${esc(meta.description)}"`);
    if (/<meta name="twitter:description" content="[^"]*"/.test(html)) html = html.replace(/<meta name="twitter:description" content="[^"]*"/, `<meta name="twitter:description" content="${esc(meta.description)}"`);
  }
  if (meta.keywords && /<meta name="keywords" content="[^"]*"/.test(html)) html = html.replace(/<meta name="keywords" content="[^"]*"/, `<meta name="keywords" content="${esc(meta.keywords)}"`);
  if (meta.robots) html = html.replace(/<meta name="robots" content="[^"]*"/, `<meta name="robots" content="${esc(meta.robots)}"`);
  if (meta.canonical) {
    html = html.replace(/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${esc(meta.canonical)}"`);
    if (/<meta property="og:url" content="[^"]*"/.test(html)) html = html.replace(/<meta property="og:url" content="[^"]*"/, `<meta property="og:url" content="${esc(meta.canonical)}"`);
  }
  if (meta.ogType) html = html.replace(/<meta property="og:type" content="[^"]*"/, `<meta property="og:type" content="${esc(meta.ogType)}"`);
  if (meta.schema) html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(meta.schema)}</script>\n</head>`);
  return html;
}

function normalizeHtml(html) {
  html = html.replace(/lean328-tools\.app/g, 'privateshift.vercel.app');
  html = html.replace(/lean328-tools\.vercel\.app/g, 'privateshift.vercel.app');
  html = html.replace(/lean328\.vercel\.app/g, 'privateshift.vercel.app');
  html = html.replace(/lean328\.pages\.dev/g, 'privateshift.vercel.app');
  return html;
}

async function fetchIndex(request) {
  try {
    const res = await fetch(new URL('/index.html', request.url), { redirect: 'manual' });
    if (res.status === 200) return await res.text();
    return null;
  } catch (e) { return null; }
}

async function fetchArticleIndex(request) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(new URL('/article/index.html', request.url), {
        redirect: 'manual',
        cache: 'reload'
      });
      if (res.status === 200) {
        const text = await res.text();
        if (text && text.indexOf('article@privateshift.js') !== -1) return text;
      }
    } catch (e) {}
    if (attempt < 2) await new Promise(r => setTimeout(r, 120));
  }
  return null;
}

function serveMinimalArticle(meta, status) {
  const html = '<!DOCTYPE html><html lang="en"><head>'
    + '<meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
    + '<meta name="theme-color" content="#d1d8cf">'
    + '<title>' + esc(meta.title) + '</title>'
    + '<meta name="description" content="' + esc(meta.description || '') + '">'
    + '<meta name="keywords" content="' + esc(meta.keywords || '') + '">'
    + '<meta name="robots" content="' + esc(meta.robots || 'index, follow') + '">'
    + '<link rel="canonical" href="' + esc(meta.canonical || '') + '">'
    + '<link rel="icon" type="image/png" href="/icon.png?v=2">'
    + '<link rel="manifest" href="/manifest.json">'
    + '<style>'
    + '*{box-sizing:border-box;margin:0;padding:0}'
    + 'html,body{background:#e8ebe6;color:#111;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;min-height:100vh}'
    + 'a{color:#111;text-decoration:none}'
    + 'button{font-family:inherit;cursor:pointer;border:none;background:none;color:inherit}'
    + 'img{max-width:100%;display:block}'
    + '.ps-a-main{flex:1;width:100%;max-width:900px;margin:0 auto;padding:32px 24px 60px;min-height:200px}'
    + '.ps-a-empty{text-align:center;padding:60px 20px;max-width:480px;margin:0 auto}'
    + '.ps-a-empty h1{font-size:24px;font-weight:900;margin-bottom:10px}'
    + '.ps-a-empty p{color:#3d3d3d;font-size:14px;margin-bottom:24px}'
    + '.ps-a-btn{display:inline-flex;align-items:center;gap:8px;background:#e6f956;color:#111;padding:12px 24px;border-radius:99px;font-size:13.5px;font-weight:900;border:2px solid #111;box-shadow:3px 3px 0 #111;cursor:pointer;font-family:inherit;margin:0 4px}'
    + '.ps-a-head{margin-bottom:28px;padding-bottom:24px;border-bottom:2px solid #111}'
    + '.ps-a-head h1{font-size:32px;font-weight:900;margin-bottom:8px}'
    + '.ps-a-head p{color:#3d3d3d;font-size:15px}'
    + '.ps-a-search{margin-bottom:32px}'
    + '.ps-a-search input{width:100%;padding:14px 20px;border-radius:99px;border:2px solid #111;background:#fff;font-family:inherit;font-size:14.5px;outline:none;box-shadow:3px 3px 0 #111}'
    + '.ps-a-section-title{font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.1em;margin-bottom:16px;display:flex;align-items:center;gap:8px}'
    + '.ps-a-section-title::before{content:\'\';width:4px;height:16px;background:#e6f956;border:1px solid #111;border-radius:2px}'
    + '.ps-a-top{margin-bottom:40px}'
    + '.ps-a-top-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}'
    + '.ps-a-top-card{position:relative;display:flex;flex-direction:column;gap:8px;background:#fff;border:2px solid #111;border-radius:14px;padding:20px 18px;box-shadow:3px 3px 0 #111;min-height:140px}'
    + '.ps-a-top-badge{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;background:#111;color:#e6f956;border-radius:50%;font-size:11px;font-weight:900}'
    + '.ps-a-top-card h3{font-size:16px;font-weight:900;line-height:1.35}'
    + '.ps-a-top-card p{font-size:12.5px;color:#3d3d3d;line-height:1.5;flex:1}'
    + '.ps-a-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}'
    + '.ps-a-card{display:flex;flex-direction:column;gap:10px;background:#fff;border:2px solid #111;border-radius:14px;padding:22px;box-shadow:3px 3px 0 #111;min-height:150px}'
    + '.ps-a-card h3{font-size:18px;font-weight:900;line-height:1.3}'
    + '.ps-a-card p{font-size:13px;color:#3d3d3d;line-height:1.5;flex:1}'
    + '.ps-a-arrow{font-size:12px;font-weight:900;text-transform:uppercase;letter-spacing:.05em;margin-top:auto;padding-top:8px}'
    + '.ps-a-back{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:#3d3d3d;padding:6px 0;margin-bottom:24px;width:fit-content}'
    + '.ps-a-article{background:#fff;border:2px solid #111;border-radius:14px;padding:40px 44px;box-shadow:3px 3px 0 #111;margin-bottom:24px}'
    + '.ps-a-title{font-size:32px;font-weight:900;line-height:1.15;margin-bottom:20px}'
    + '.ps-a-kws{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:32px;padding-bottom:24px;border-bottom:1px solid #e5e5e5}'
    + '.ps-a-kw{background:#e6f956;border:1px solid #111;padding:4px 10px;border-radius:99px;font-size:11.5px;font-weight:700}'
    + '.ps-a-body{font-size:16.5px;line-height:1.75;word-wrap:break-word;overflow-wrap:break-word}'
    + '.ps-a-body p{margin:0 0 18px}'
    + '.ps-a-body a{color:#0a7bd6;text-decoration:underline;text-underline-offset:3px;word-break:break-word;font-weight:600}'
    + '.ps-a-body img,.ps-a-body video{max-width:100%;border-radius:8px;border:2px solid #111;margin:20px 0;display:block}'
    + '#ps-a-boot{padding:60px 20px;text-align:center;color:#666;font-style:italic;font-size:14px}'
    + '</style>'
    + '</head><body>'
    + '<main id="ps-articles-root" class="ps-a-main"><div id="ps-a-boot">Loading article…</div></main>'
    + '<script>'
    + 'setTimeout(function(){'
    + 'if(!window.PS_ARTICLES_READY){var b=document.getElementById("ps-a-boot");if(b&&b.parentNode){b.innerHTML=\'Still loading… <button onclick="location.reload()" style="margin-left:8px;padding:6px 12px;background:#e6f956;border:2px solid #111;border-radius:99px;font-weight:700;cursor:pointer;font-family:inherit">Reload</button>\';}}'
    + '},6000);'
    + '</script>'
    + '<script src="/path@privateshift.js?v=3"></script>'
    + '<script src="/plugin/article@privateshift.js?v=6" defer></script>'
    + '</body></html>';
  return new Response(html, {
    status: status || 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      'CDN-Cache-Control': 'no-store',
      'Vercel-CDN-Cache-Control': 'no-store',
      'Pragma': 'no-cache',
      'Expires': '0',
      'X-Robots-Tag': meta.robots || 'index, follow',
      'X-PS-Diag': 'article-minimal-' + (status || 200)
    }
  });
}

async function injectAndRespond(request, meta) {
  const raw = await fetchIndex(request);
  if (raw === null) return bypass();
  let html = normalizeHtml(raw);
  html = injectMeta(html, meta);
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': meta.robots || 'index, follow'
    }
  });
}

async function injectAndRespondArticle(request, meta, status) {
  const raw = await fetchArticleIndex(request);
  if (raw === null) {
    return serveMinimalArticle(meta, status);
  }
  let html = injectMeta(raw, meta);
  return new Response(html, {
    status: status || 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      'CDN-Cache-Control': 'no-store',
      'Vercel-CDN-Cache-Control': 'no-store',
      'Pragma': 'no-cache',
      'Expires': '0',
      'X-Robots-Tag': meta.robots || 'index, follow',
      'X-PS-Diag': 'article-' + (status || 200)
    }
  });
}

async function respond404(request) {
  const raw = await fetchIndex(request);
  if (raw === null) return bypass();
  let html = normalizeHtml(raw);
  html = injectMeta(html, buildNotFoundMeta());
  return new Response(html, {
    status: 404,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex,nofollow,noarchive',
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300'
    }
  });
}

function redirect301(request, path) {
  return new Response(null, {
    status: 301,
    headers: {
      'Location': new URL(path, request.url).toString(),
      'Cache-Control': 'no-store'
    }
  });
}

export default async function middleware(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return bypass();

  const url = new URL(request.url);
  const pathname = url.pathname;
  const searchParams = url.searchParams;
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (cleanPath === '/article') {
    return redirect301(request, '/?=article');
  }
  if (cleanPath.startsWith('/article/')) {
    const rawSlug = cleanPath.slice('/article/'.length);
    if (!rawSlug || rawSlug.includes('.')) return bypass();
    return redirect301(request, '/?=article&name=' + encodeURIComponent(rawSlug));
  }

  if (pathname !== '/' && LEGACY_PATH_RE.test(pathname)) return bypass();
  if (pathname !== '/') return respond404(request);

  const articleInfo = detectArticle(searchParams, url.search);
  if (articleInfo) {
    try {
      if (articleInfo.name) {
        let slug = articleInfo.name;
        try { slug = decodeURIComponent(slug); } catch (e) {}
        const meta = await buildArticleDetailMeta(request, slug);
        return injectAndRespondArticle(request, meta, meta.articleFound ? 200 : 404);
      }
      return injectAndRespondArticle(request, buildArticleListMeta(), 200);
    } catch (e) {
      return serveMinimalArticle(buildArticleListMeta(), 200);
    }
  }

  const route = parseQuery(searchParams);
  if (route.view === 'home') return bypass();
  if (route.view === '404') return respond404(request);

  const ua = (request.headers.get('user-agent') || '').toLowerCase();
  const isCrawler = CRAWLER_RE.test(ua);
  if (!isCrawler) return bypass();

  if (route.view === 'category') return injectAndRespond(request, buildCategoryMeta(route.catSlug));
  if (route.view === 'tool') return injectAndRespond(request, buildToolMeta(route.catSlug, route.toolSlug));

  return respond404(request);
}
