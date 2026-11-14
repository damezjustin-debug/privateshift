export const config = { runtime: 'edge' };

const DOMAIN = 'https://privateshift.vercel.app';
const FALLBACK_DATE = '2026-11-13';

const TOOLS = {
  pdf: ['merge-pdf','split-pdf','rotate-pdf','images-to-pdf','pdf-to-images','pdf-to-text','pdf-to-docx','compress-pdf','watermark-pdf','add-page-numbers'],
  image: ['image-format-converter','svg-converter','image-to-svg','compress-image','image-resize','watermark-image','remove-bg'],
  document: ['docx-to-pdf','text-to-pdf','markdown-to-pdf','markdown-to-html','docx-to-csv','csv-to-docx','docx-to-txt','docx-to-image','image-to-docx','pptx-to-pdf','pdf-to-pptx','pptx-to-images','images-to-pptx'],
  create: ['doc-editor'],
  spreadsheet: ['xlsx-to-csv','csv-to-xlsx','csv-to-json'],
  encoding: ['base64-tool','base32-tool','text-to-binary','text-to-unicode','text-to-hex','js-compress','html-compress','css-compress','html-mixed-compress'],
  crypto: ['sha256-tool','jwt-tool'],
  utilities: ['uuid-generator','text-to-speech','password-generator','qr-code-generator','barcode-generator','random-picker','pomodoro-timer','screen-calculator','unit-converter','mp4-to-mp3','audio-noise-remover']
};

function slugify(title) {
  return String(title || '').trim()
    .replace(/[^\w\s\u00C0-\u024F\u0600-\u06FF\u4E00-\u9FFF-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function toISODate(d) {
  try {
    const t = new Date(d);
    if (isNaN(t.getTime())) return null;
    return t.toISOString().split('T')[0];
  } catch (e) {
    return null;
  }
}

async function getArticles(request) {
  try {
    const url = new URL('/articles.json', request.url);
    const res = await fetch(url.toString(), { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

export default async function handler(request) {
  const url = new URL(request.url);
  const format = (url.searchParams.get('format') || 'xml').toLowerCase();

  const articles = await getArticles(request);

  let latestDate = 0;
  articles.forEach(a => {
    const iso = toISODate(a.date);
    if (iso) {
      const t = new Date(iso).getTime();
      if (t > latestDate) latestDate = t;
    }
  });
  const baseDate = latestDate > 0 ? new Date(latestDate).toISOString().split('T')[0] : FALLBACK_DATE;

  const urls = [];

  urls.push({ loc: DOMAIN + '/', lastmod: baseDate, changefreq: 'weekly', priority: 1.0 });
  urls.push({ loc: DOMAIN + '/?=article', lastmod: baseDate, changefreq: 'weekly', priority: 0.8 });

  Object.keys(TOOLS).forEach(cat => {
    urls.push({ loc: DOMAIN + '/?' + cat, lastmod: baseDate, changefreq: 'weekly', priority: 0.8 });
  });

  Object.entries(TOOLS).forEach(([cat, list]) => {
    list.forEach(slug => {
      urls.push({ loc: DOMAIN + '/?' + cat + '=' + slug, lastmod: baseDate, changefreq: 'monthly', priority: 0.7 });
    });
  });

  articles.forEach(a => {
    const slug = slugify(a.title);
    if (!slug) return;
    const mod = toISODate(a.date) || baseDate;
    urls.push({ loc: DOMAIN + '/?=article&name=' + slug, lastmod: mod, changefreq: 'monthly', priority: 0.7 });
  });

  if (format === 'txt') {
    const body = urls.map(u => u.loc).join('\n') + '\n';
    return new Response(body, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400'
      }
    });
  }

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  urls.forEach(u => {
    xml += '<url><loc>' + esc(u.loc) + '</loc>';
    if (u.lastmod) xml += '<lastmod>' + u.lastmod + '</lastmod>';
    if (u.changefreq) xml += '<changefreq>' + u.changefreq + '</changefreq>';
    if (u.priority != null) xml += '<priority>' + u.priority.toFixed(1) + '</priority>';
    xml += '</url>\n';
  });
  xml += '</urlset>\n';

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400'
    }
  });
}
