export const config = {
  matcher: ['/((?!api|plugin|article|articles\\.json|js-noizesly\\.js|sitemap\\.xml|sitemap\\.txt|robots\\.txt|sw\\.js|manifest\\.json|icon\\.png|path@|index\\.html).*)']
};

const DOMAIN = 'https://privateshift.vercel.app';
const CRAWLER_RE = /bot|crawl|spider|facebookexternalhit|twitterbot|linkedinbot|slackbot|telegrambot|whatsapp|discordbot|embedly|pinterest|redditbot|skypeuripreview|googlebot|bingbot|yandexbot|duckduckbot|baiduspider|applebot/i;

const CATEGORIES = {
  pdf: { n: 'PDF Tools', d: 'Merge, split, rotate, compress, watermark, and convert PDF files. 100% browser-based, free, and private.' },
  image: { n: 'Image Tools', d: 'HEIC converter, SVG converter, image to SVG vectorizer, compress, resize, watermark, and remove background. All processing in your browser.' },
  document: { n: 'Document Tools', d: 'Convert DOCX, TXT, and Markdown to PDF or HTML. Word ↔ CSV, Word → Text/Image, Image → Word. No uploads, 100% private.' },
  create: { n: 'Create Tools', d: 'Word-like document editor with PDF, DOCX, PNG export. Runs fully in your browser.' },
  spreadsheet: { n: 'Spreadsheet Tools', d: 'Convert Excel to CSV, CSV to Excel, and CSV to JSON. Free and private.' },
  encoding: { n: 'Encoding Tools', d: 'Base64, Base32, Binary, Unicode, and Hex codecs. Encode and decode in your browser.' },
  crypto: { n: 'Crypto Tools', d: 'SHA-256 hash generator and JWT decoder/encoder. Free, private, no server.' },
  utilities: { n: 'Utility Tools', d: 'UUID, password, QR, barcode, MP4 to MP3, text-to-speech, Pomodoro, screen calculator, unit converter, random picker, audio noise remover.' }
};

const TOOL_META = {
  'merge-pdf': { c: 'pdf', n: 'Merge PDFs', t: 'Merge PDF Files Free — Combine PDFs Online | PrivateShift', d: 'Merge multiple PDFs into one file free, no upload, 100% private. Combine PDFs in your browser instantly.', k: 'merge pdf, combine pdf, pdf merger, join pdf' },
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
  'remove-bg': { c: 'image', n: 'Remove Background', t: 'Remove Background Free — AI Background Remover | PrivateShift', d: 'Remove background from images free. AI runs in your browser, no upload, 100% private. First run downloads model (~40 MB), cached after.', k: 'remove background, hapus background, background remover, ai background removal, transparent png' },
  'docx-to-pdf': { c: 'document', n: 'DOCX to PDF', t: 'DOCX to PDF Free — Convert Word | PrivateShift', d: 'Convert DOCX to PDF free. No upload, 100% private.', k: 'docx to pdf, word to pdf' },
  'text-to-pdf': { c: 'document', n: 'Text to PDF', t: 'Text to PDF Free — Convert TXT | PrivateShift', d: 'Convert TXT to PDF free. No upload.', k: 'text to pdf, txt to pdf' },
  'markdown-to-pdf': { c: 'document', n: 'Markdown to PDF', t: 'Markdown to PDF Free | PrivateShift', d: 'Convert Markdown to PDF free. No upload.', k: 'markdown to pdf' },
  'markdown-to-html': { c: 'document', n: 'Markdown to HTML', t: 'Markdown to HTML Free | PrivateShift', d: 'Convert Markdown to HTML free. No upload.', k: 'markdown to html' },
  'docx-to-csv': { c: 'document', n: 'Word to CSV', t: 'DOCX to CSV Free — Extract Tables from Word | PrivateShift', d: 'Extract tables from DOCX to CSV free. Word to CSV converter, no upload, 100% private.', k: 'docx to csv, word to csv, extract table from word' },
  'csv-to-docx': { c: 'document', n: 'CSV to Word', t: 'CSV to DOCX Free — Convert to Word Table | PrivateShift', d: 'Convert CSV to DOCX table free. CSV to Word converter, no upload, 100% private.', k: 'csv to docx, csv to word, csv to word table' },
  'docx-to-txt': { c: 'document', n: 'Word to Text', t: 'DOCX to TXT Free — Extract Plain Text | PrivateShift', d: 'Extract plain text from DOCX free. Word to TXT converter, no upload, 100% private.', k: 'docx to txt, word to text, extract text from word' },
  'docx-to-image': { c: 'document', n: 'Word to Image', t: 'DOCX to Image Free — Render Word as PNG JPG | PrivateShift', d: 'Render DOCX as PNG/JPG image free. Word to image converter, no upload, 100% private.', k: 'docx to image, word to png, word to jpg' },
  'image-to-docx': { c: 'document', n: 'Image to Word', t: 'Image to DOCX Free — Insert Images into Word | PrivateShift', d: 'Insert images into DOCX free. Image to Word converter, multi-file, no upload, 100% private.', k: 'image to docx, jpg to word, png to word, photo to word' },
  'doc-editor': { c: 'create', n: 'Document Editor', t: 'Document Editor Free — Word-like Online | PrivateShift', d: 'Free online document editor. Export PDF, DOCX, PNG. No upload.', k: 'document editor, online word editor' },
  'xlsx-to-csv': { c: 'spreadsheet', n: 'Excel to CSV', t: 'Excel to CSV Free — Convert XLSX | PrivateShift', d: 'Convert Excel to CSV free. No upload.', k: 'excel to csv, xlsx to csv' },
  'csv-to-xlsx': { c: 'spreadsheet', n: 'CSV to Excel', t: 'CSV to Excel Free — Convert XLSX | PrivateShift', d: 'Convert CSV to Excel free. No upload.', k: 'csv to excel, csv to xlsx' },
  'csv-to-json': { c: 'spreadsheet', n: 'CSV to JSON', t: 'CSV to JSON Free — Convert CSV | PrivateShift', d: 'Convert CSV to JSON free. No upload.', k: 'csv to json' },
  'base64-tool': { c: 'encoding', n: 'Base64 Codec', t: 'Base64 Encoder Decoder Free | PrivateShift', d: 'Encode or decode Base64 free online. No upload.', k: 'base64 encode, base64 decode' },
  'base32-tool': { c: 'encoding', n: 'Base32 Codec', t: 'Base32 Encoder Decoder Free | PrivateShift', d: 'Encode or decode Base32 free. No upload.', k: 'base32 encode, base32 decode' },
  'text-to-binary': { c: 'encoding', n: 'Text to Binary', t: 'Text to Binary — Binary to Text Free | PrivateShift', d: 'Convert text to binary free. UTF-8 aware.', k: 'text to binary, binary to text' },
  'text-to-unicode': { c: 'encoding', n: 'Text to Unicode', t: 'Text to Unicode Free | PrivateShift', d: 'Convert text to Unicode escapes free.', k: 'text to unicode' },
  'text-to-hex': { c: 'encoding', n: 'Text to Hex', t: 'Text to Hex Free — Hex to Text | PrivateShift', d: 'Convert text to hex free.', k: 'text to hex, hex to text' },
  'sha256-tool': { c: 'crypto', n: 'SHA-256 Hash', t: 'SHA-256 Hash Generator Free | PrivateShift', d: 'Generate SHA-256 hash from text free.', k: 'sha256 hash, sha256 generator' },
  'jwt-tool': { c: 'crypto', n: 'JWT Decoder/Encoder', t: 'JWT Decoder Encoder Free | PrivateShift', d: 'Decode and encode JWT tokens free. HS256.', k: 'jwt decoder, jwt encoder' },
  'uuid-generator': { c: 'utilities', n: 'UUID Generator', t: 'UUID Generator Free — UUID v4 Bulk | PrivateShift', d: 'Generate UUID v4 online free. Bulk up to 100.', k: 'uuid generator, uuid v4' },
  'text-to-speech': { c: 'utilities', n: 'Text to Speech', t: 'Text to Speech Free — Read Aloud | PrivateShift', d: 'Convert text to speech free. Browser-based TTS.', k: 'text to speech, tts' },
  'password-generator': { c: 'utilities', n: 'Password Generator', t: 'Password Generator Free — Strong Random | PrivateShift', d: 'Generate strong random passwords free.', k: 'password generator, strong password' },
  'qr-code-generator': { c: 'utilities', n: 'QR Code', t: 'QR Code Generator Free | PrivateShift', d: 'Generate QR codes free online.', k: 'qr code generator' },
  'barcode-generator': { c: 'utilities', n: 'Barcode Generator', t: 'Barcode Generator Free — CODE128 EAN UPC | PrivateShift', d: 'Generate barcodes free. CODE128, EAN, UPC, CODE39.', k: 'barcode generator, code128' },
  'random-picker': { c: 'utilities', n: 'Random Picker', t: 'Random Picker Free — Pick Winner | PrivateShift', d: 'Pick a random name free.', k: 'random picker, random name' },
  'pomodoro-timer': { c: 'utilities', n: 'Pomodoro Timer', t: 'Pomodoro Timer Free — 25-Minute Focus | PrivateShift', d: 'Free Pomodoro timer. 25-min focus, 5-min break.', k: 'pomodoro timer, focus timer' },
  'screen-calculator': { c: 'utilities', n: 'Screen Calculator', t: 'Screen Calculator Free — Aspect Ratio & Resolution | PrivateShift', d: 'Calculate screen resolutions and aspect ratios. 4K, 2K, 1080p, 720p. No upload.', k: 'screen calculator, aspect ratio calculator' },
  'unit-converter': { c: 'utilities', n: 'Unit Converter', t: 'Unit Converter Free — Length, Speed, Weight, Data | PrivateShift', d: 'Convert km to miles, km/h to mph, kg to lbs, MB to GB. Free online.', k: 'unit converter, km to miles, kmh to mph' },
  'mp4-to-mp3': { c: 'utilities', n: 'MP4 to MP3 Converter', t: 'MP4 to MP3 Converter Free — Extract Audio from Video | PrivateShift', d: 'Convert MP4 to MP3 free in your browser. Extract audio from video, no upload, 100% private.', k: 'mp4 to mp3, extract audio from mp4, video to mp3' },
  'audio-noise-remover': { c: 'utilities', n: 'Audio Noise Remover', t: 'Audio Noise Remover Free — Remove Background Noise | PrivateShift', d: 'Remove background noise from audio free in your browser. MP3, WAV, M4A, OGG support, no upload, 100% private.', k: 'audio noise remover, remove background noise, denoise audio, noise reduction, audio cleaner' }
};

const CAT_SLUGS = {
  'pdf': 'pdf',
  'image': 'image',
  'document': 'document',
  'create': 'create',
  'spreadsheet': 'spreadsheet',
  'encoding': 'encoding',
  'crypto': 'crypto',
  'utilities': 'utilities'
};

function bypass() {
  return new Response(null, { headers: { 'x-middleware-next': '1' } });
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function parsePath(pathname) {
  const p = String(pathname || '/').replace(/\/+$/g, '').replace(/^\/+/g, '');
  if (!p) return { view: 'home' };
  const parts = p.split('/').filter(Boolean);
  if (parts.length === 1) {
    if (CAT_SLUGS[parts[0]]) return { view: 'category', catSlug: parts[0], cat: CAT_SLUGS[parts[0]] };
    return { view: '404' };
  }
  if (parts.length === 2) {
    const meta = TOOL_META[parts[1]];
    if (meta && meta.c === parts[0]) {
      return { view: 'tool', catSlug: parts[0], cat: parts[0], toolSlug: parts[1] };
    }
    return { view: '404' };
  }
  return { view: '404' };
}

function buildToolMeta(catSlug, toolSlug) {
  const tool = TOOL_META[toolSlug];
  const canonical = `${DOMAIN}/${catSlug}/${toolSlug}`;
  return {
    title: tool.t,
    description: tool.d,
    keywords: tool.k,
    canonical,
    robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
    ogType: 'article',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      'name': tool.n,
      'description': tool.d,
      'url': canonical,
      'applicationCategory': 'WebApplication',
      'operatingSystem': 'Web Browser',
      'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'USD' },
      'provider': { '@type': 'Organization', 'name': 'PrivateShift', 'url': DOMAIN + '/' }
    }
  };
}

function buildCategoryMeta(catSlug) {
  const cat = CATEGORIES[catSlug];
  const canonical = `${DOMAIN}/${catSlug}`;
  return {
    title: `${cat.n} — Free Online, No Upload | PrivateShift`,
    description: cat.d,
    keywords: cat.n.toLowerCase() + ', privateshift, free tools',
    canonical,
    robots: 'index, follow, max-snippet:-1, max-image-preview:large',
    ogType: 'website',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      'name': cat.n,
      'description': cat.d,
      'url': canonical,
      'isPartOf': { '@type': 'WebSite', 'name': 'PrivateShift', 'url': DOMAIN + '/' }
    }
  };
}

function buildNotFoundMeta() {
  return {
    title: 'Page Not Found | PrivateShift',
    description: 'The page you are looking for does not exist.',
    robots: 'noindex,nofollow,noarchive',
    ogType: 'website'
  };
}

function injectMeta(html, meta) {
  if (meta.title) {
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`);
    if (/<meta property="og:title" content="[^"]*"/.test(html)) {
      html = html.replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${esc(meta.title)}"`);
    }
    if (/<meta name="twitter:title" content="[^"]*"/.test(html)) {
      html = html.replace(/<meta name="twitter:title" content="[^"]*"/, `<meta name="twitter:title" content="${esc(meta.title)}"`);
    }
  }
  if (meta.description) {
    if (/<meta name="description" content="[^"]*"/.test(html)) {
      html = html.replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${esc(meta.description)}"`);
    } else {
      html = html.replace('</head>', `<meta name="description" content="${esc(meta.description)}">\n</head>`);
    }
    if (/<meta property="og:description" content="[^"]*"/.test(html)) {
      html = html.replace(/<meta property="og:description" content="[^"]*"/, `<meta property="og:description" content="${esc(meta.description)}"`);
    }
    if (/<meta name="twitter:description" content="[^"]*"/.test(html)) {
      html = html.replace(/<meta name="twitter:description" content="[^"]*"/, `<meta name="twitter:description" content="${esc(meta.description)}"`);
    }
  }
  if (meta.keywords) {
    html = html.replace(/<meta name="keywords" content="[^"]*"/, `<meta name="keywords" content="${esc(meta.keywords)}"`);
  }
  if (meta.robots) {
    html = html.replace(/<meta name="robots" content="[^"]*"/, `<meta name="robots" content="${esc(meta.robots)}"`);
  }
  if (meta.canonical) {
    html = html.replace(/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${esc(meta.canonical)}"`);
    if (/<meta property="og:url" content="[^"]*"/.test(html)) {
      html = html.replace(/<meta property="og:url" content="[^"]*"/, `<meta property="og:url" content="${esc(meta.canonical)}"`);
    }
  }
  if (meta.ogType) {
    html = html.replace(/<meta property="og:type" content="[^"]*"/, `<meta property="og:type" content="${esc(meta.ogType)}"`);
  }
  if (meta.schema) {
    html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(meta.schema)}</script>\n</head>`);
  }
  return html;
}

export default async function middleware(request) {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const searchParams = url.searchParams;

  const pages = searchParams.get('pages');
  const tool = searchParams.get('tool');

  if (pages) {
    let target = '/' + pages;
    if (tool) target += '/' + tool;
    searchParams.delete('pages');
    searchParams.delete('tool');
    const extra = searchParams.toString();
    if (extra) target += '?' + extra;
    return Response.redirect(new URL(target, url.origin), 301);
  }

  const route = parsePath(pathname);

  if (route.view === 'home') return bypass();
  if (route.view === '404') {
    const ua404 = (request.headers.get('user-agent') || '').toLowerCase();
    if (!CRAWLER_RE.test(ua404)) return bypass();
    try {
      const res404 = await fetch(new URL('/index.html', request.url));
      if (!res404.ok) return bypass();
      let html404 = await res404.text();
      html404 = html404.replace(/lean328-tools\.app/g, 'privateshift.vercel.app');
      html404 = html404.replace(/lean328-tools\.vercel\.app/g, 'privateshift.vercel.app');
      html404 = html404.replace(/lean328\.vercel\.app/g, 'privateshift.vercel.app');
      html404 = html404.replace(/lean328\.pages\.dev/g, 'privateshift.vercel.app');
      html404 = html404.replace(/(<title>[\s\S]*?<\/title>)/, '');
      html404 = injectMeta(html404, buildNotFoundMeta());
      return new Response(html404, {
        status: 404,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Robots-Tag': 'noindex,nofollow,noarchive'
        }
      });
    } catch (e) { return bypass(); }
  }

  const ua = (request.headers.get('user-agent') || '').toLowerCase();
  if (!CRAWLER_RE.test(ua)) return bypass();

  try {
    const res = await fetch(new URL('/index.html', request.url));
    if (!res.ok) return bypass();
    let html = await res.text();

    html = html.replace(/lean328-tools\.app/g, 'privateshift.vercel.app');
    html = html.replace(/lean328-tools\.vercel\.app/g, 'privateshift.vercel.app');
    html = html.replace(/lean328\.vercel\.app/g, 'privateshift.vercel.app');
    html = html.replace(/lean328\.pages\.dev/g, 'privateshift.vercel.app');

    let meta;
    if (route.view === 'tool') {
      meta = buildToolMeta(route.catSlug, route.toolSlug);
    } else if (route.view === 'category') {
      meta = buildCategoryMeta(route.catSlug);
    } else {
      meta = buildNotFoundMeta();
    }

    html = injectMeta(html, meta);

    return new Response(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        'X-Robots-Tag': meta.robots || 'index, follow'
      }
    });
  } catch (err) {
    return bypass();
  }
}
