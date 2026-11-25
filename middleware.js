// PrivateShift Middleware v2.4.2 - FIX ?= + pages gabisa di load
// FIX: ?= -> 308 redirect ke clean path (server-side, sebelum JS), jangan inject meta untuk ?= yang loop
// FIX: Jangan sentuh redirect / non-HTML / error, biar page tidak blank
export const config = {
  matcher: ['/((?!api|plugin|article|articles\\.json|js-noizesly\\.js|sitemap\\.xml|sitemap\\.txt|robots\\.txt|sw\\.js|manifest\\.json|icon\\.png|path@|index\\.html).*)']
};
const FALLBACK_DOMAIN='https://privateshift.vercel.app';
const CRAWLER_RE=/bot|crawl|spider|facebookexternalhit|twitterbot|linkedinbot|slackbot|telegrambot|whatsapp|discordbot|embedly|pinterest|redditbot|skypeuripreview|googlebot|bingbot|yandexbot|duckduckbot|baiduspider|applebot/i;
const MOBILE_RE=/Android|iPhone|iPad|iPod|Mobile|SamsungBrowser/i;
const CATEGORIES={
  pdf:{n:'PDF Tools',d:'Merge, split, rotate, compress, watermark, PDF to Word/PPTX/Images/Text, and convert PDF files. 100% browser-based, free, private.'},
  image:{n:'Image Tools',d:'HEIC converter, SVG converter, image to SVG, compress, resize, watermark, remove background, OCR image to text. All in your browser.'},
  document:{n:'Document Tools',d:'DOCX, TXT, Markdown to PDF/HTML. Word ↔ CSV, Word → Text/Image, Image → Word, PPTX ↔ PDF/Images, Document Translator PDF/DOCX/XLSX/CSV. No uploads.'},
  create:{n:'Create Tools',d:'Word-like document editor with PDF, DOCX, PNG export. Runs fully in your browser.'},
  spreadsheet:{n:'Spreadsheet Tools',d:'Convert Excel to CSV, CSV to Excel, and CSV to JSON. Free and private.'},
  encoding:{n:'Encoding Tools',d:'Base64, Base32, Binary, Unicode, and Hex codecs. Encode and decode in your browser.'},
  crypto:{n:'Crypto Tools',d:'SHA-256 hash generator and JWT decoder/encoder. Free, private, no server.'},
  utilities:{n:'Utility Tools',d:'UUID, password, QR, barcode, MP4 to MP3, text-to-speech, Pomodoro, screen calculator, unit converter, random picker, audio noise remover, JS/HTML/CSS compressor.'}
};
const TOOL_META={
  'merge-pdf': { c: 'pdf', n: 'Merge PDFs', t: 'Merge PDFs Free — Combine multiple PDFs | PrivateShift', d: 'Merge PDFs free. Combine multiple PDFs. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'merge pdfs, combine multiple pdfs, free merge pdfs, no upload' },
  'split-pdf': { c: 'pdf', n: 'Split PDF', t: 'Split PDF Free — Extract or reorder pages | PrivateShift', d: 'Split PDF free. Extract or reorder pages. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'split pdf, extract or reorder pages, free split pdf, no upload' },
  'rotate-pdf': { c: 'pdf', n: 'Rotate PDF', t: 'Rotate PDF Free — 90/180/270° | PrivateShift', d: 'Rotate PDF free. 90/180/270°. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'rotate pdf, 90/180/270°, free rotate pdf, no upload' },
  'images-to-pdf': { c: 'pdf', n: 'Images to PDF', t: 'Images to PDF Free — Stack into one PDF | PrivateShift', d: 'Images to PDF free. Stack into one PDF. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'images to pdf, stack into one pdf, free images to pdf, no upload' },
  'pdf-to-images': { c: 'pdf', n: 'PDF to Images', t: 'PDF to Images Free — Each page as PNG/JPG | PrivateShift', d: 'PDF to Images free. Each page as PNG/JPG. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'pdf to images, each page as png/jpg, free pdf to images, no upload' },
  'pdf-to-text': { c: 'pdf', n: 'PDF to Text', t: 'PDF to Text Free — Extract all text | PrivateShift', d: 'PDF to Text free. Extract all text. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'pdf to text, extract all text, free pdf to text, no upload' },
  'pdf-to-docx': { c: 'pdf', n: 'PDF to DOCX', t: 'PDF to DOCX Free — Text to editable doc | PrivateShift', d: 'PDF to DOCX free. Text to editable doc. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'pdf to docx, text to editable doc, free pdf to docx, no upload' },
  'compress-pdf': { c: 'pdf', n: 'Compress PDF', t: 'Compress PDF Free — Reduce file size | PrivateShift', d: 'Compress PDF free. Reduce file size. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'compress pdf, reduce file size, free compress pdf, no upload' },
  'watermark-pdf': { c: 'pdf', n: 'Watermark PDF', t: 'Watermark PDF Free — Text on every page | PrivateShift', d: 'Watermark PDF free. Text on every page. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'watermark pdf, text on every page, free watermark pdf, no upload' },
  'add-page-numbers': { c: 'pdf', n: 'Add Page Numbers', t: 'Add Page Numbers Free — Number every page | PrivateShift', d: 'Add Page Numbers free. Number every page. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'add page numbers, number every page, free add page numbers, no upload' },
  'pdf-to-pptx': { c: 'pdf', n: 'PDF to PPTX', t: 'PDF to PPTX Free — Convert PDF to PowerPoint | PrivateShift', d: 'PDF to PPTX free. Convert PDF to PowerPoint. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'pdf to pptx, convert pdf to powerpoint, free pdf to pptx, no upload' },
  'image-format-converter': { c: 'image', n: 'HEIC & Image Converter', t: 'HEIC & Image Converter Free — HEIC, JPEG, PNG, WebP → JPEG/PNG/WebP | PrivateShift', d: 'HEIC & Image Converter free. HEIC, JPEG, PNG, WebP → JPEG/PNG/WebP. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'heic & image converter, heic, jpeg, png, webp → jpeg/png/webp, free heic & image converter, no upload' },
  'svg-converter': { c: 'image', n: 'SVG Converter', t: 'SVG Converter Free — SVG ↔ PNG/JPG/WebP | PrivateShift', d: 'SVG Converter free. SVG ↔ PNG/JPG/WebP. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'svg converter, svg ↔ png/jpg/webp, free svg converter, no upload' },
  'image-to-svg': { c: 'image', n: 'Image to SVG', t: 'Image to SVG Free — Vectorize JPG/PNG/WebP | PrivateShift', d: 'Image to SVG free. Vectorize JPG/PNG/WebP. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'image to svg, vectorize jpg/png/webp, free image to svg, no upload' },
  'compress-image': { c: 'image', n: 'Compress Image', t: 'Compress Image Free — Shrink JPEG/PNG/WebP | PrivateShift', d: 'Compress Image free. Shrink JPEG/PNG/WebP. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'compress image, shrink jpeg/png/webp, free compress image, no upload' },
  'image-resize': { c: 'image', n: 'Resize Image', t: 'Resize Image Free — Change dimensions | PrivateShift', d: 'Resize Image free. Change dimensions. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'resize image, change dimensions, free resize image, no upload' },
  'watermark-image': { c: 'image', n: 'Watermark Image', t: 'Watermark Image Free — Text overlay | PrivateShift', d: 'Watermark Image free. Text overlay. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'watermark image, text overlay, free watermark image, no upload' },
  'remove-bg': { c: 'image', n: 'Remove Background', t: 'Remove Background Free — AI background remover | PrivateShift', d: 'Remove Background free. AI background remover. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'remove background, ai background remover, free remove background, no upload' },
  'ocr-tool': { c: 'image', n: 'OCR - Image to Text', t: 'OCR - Image to Text Free — Extract text from photo / scan | PrivateShift', d: 'OCR - Image to Text free. Extract text from photo / scan. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'ocr - image to text, extract text from photo / scan, free ocr - image to text, no upload' },
  'docx-to-pdf': { c: 'document', n: 'DOCX to PDF', t: 'DOCX to PDF Free — Basic conversion | PrivateShift', d: 'DOCX to PDF free. Basic conversion. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'docx to pdf, basic conversion, free docx to pdf, no upload' },
  'text-to-pdf': { c: 'document', n: 'Text to PDF', t: 'Text to PDF Free — Plain text → PDF | PrivateShift', d: 'Text to PDF free. Plain text → PDF. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'text to pdf, plain text → pdf, free text to pdf, no upload' },
  'markdown-to-pdf': { c: 'document', n: 'Markdown to PDF', t: 'Markdown to PDF Free — Render as PDF | PrivateShift', d: 'Markdown to PDF free. Render as PDF. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'markdown to pdf, render as pdf, free markdown to pdf, no upload' },
  'markdown-to-html': { c: 'document', n: 'Markdown to HTML', t: 'Markdown to HTML Free — Markdown → web page | PrivateShift', d: 'Markdown to HTML free. Markdown → web page. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'markdown to html, markdown → web page, free markdown to html, no upload' },
  'docx-to-csv': { c: 'document', n: 'Word to CSV', t: 'Word to CSV Free — Extract tables from DOCX | PrivateShift', d: 'Word to CSV free. Extract tables from DOCX. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'word to csv, extract tables from docx, free word to csv, no upload' },
  'csv-to-docx': { c: 'document', n: 'CSV to Word', t: 'CSV to Word Free — Create DOCX table from CSV | PrivateShift', d: 'CSV to Word free. Create DOCX table from CSV. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'csv to word, create docx table from csv, free csv to word, no upload' },
  'docx-to-txt': { c: 'document', n: 'Word to Text', t: 'Word to Text Free — Extract plain text from DOCX | PrivateShift', d: 'Word to Text free. Extract plain text from DOCX. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'word to text, extract plain text from docx, free word to text, no upload' },
  'docx-to-image': { c: 'document', n: 'Word to Image', t: 'Word to Image Free — Render DOCX as image | PrivateShift', d: 'Word to Image free. Render DOCX as image. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'word to image, render docx as image, free word to image, no upload' },
  'image-to-docx': { c: 'document', n: 'Image to Word', t: 'Image to Word Free — Embed images in DOCX | PrivateShift', d: 'Image to Word free. Embed images in DOCX. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'image to word, embed images in docx, free image to word, no upload' },
  'pptx-to-pdf': { c: 'document', n: 'PPTX to PDF', t: 'PPTX to PDF Free — Convert PowerPoint to PDF | PrivateShift', d: 'PPTX to PDF free. Convert PowerPoint to PDF. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'pptx to pdf, convert powerpoint to pdf, free pptx to pdf, no upload' },
  'pptx-to-images': { c: 'document', n: 'PPTX to Images', t: 'PPTX to Images Free — Render PowerPoint slides as PNG/JPG | PrivateShift', d: 'PPTX to Images free. Render PowerPoint slides as PNG/JPG. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'pptx to images, render powerpoint slides as png/jpg, free pptx to images, no upload' },
  'images-to-pptx': { c: 'document', n: 'Images to PPTX', t: 'Images to PPTX Free — Create PowerPoint from images | PrivateShift', d: 'Images to PPTX free. Create PowerPoint from images. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'images to pptx, create powerpoint from images, free images to pptx, no upload' },
  'document-translator': { c: 'document', n: 'Document Translator', t: 'Document Translator Free — PDF / DOCX / XLSX / CSV - same format, _lang | PrivateShift', d: 'Document Translator free. PDF / DOCX / XLSX / CSV - same format, _lang. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'document translator, pdf / docx / xlsx / csv - same format, _lang, free document translator, no upload' },
  'doc-editor': { c: 'create', n: 'Document Editor', t: 'Document Editor Free — Word-like editor | PrivateShift', d: 'Document Editor free. Word-like editor. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'document editor, word-like editor, free document editor, no upload' },
  'xlsx-to-csv': { c: 'spreadsheet', n: 'Excel to CSV', t: 'Excel to CSV Free — Each sheet as CSV | PrivateShift', d: 'Excel to CSV free. Each sheet as CSV. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'excel to csv, each sheet as csv, free excel to csv, no upload' },
  'csv-to-xlsx': { c: 'spreadsheet', n: 'CSV to Excel', t: 'CSV to Excel Free — CSV → XLSX | PrivateShift', d: 'CSV to Excel free. CSV → XLSX. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'csv to excel, csv → xlsx, free csv to excel, no upload' },
  'csv-to-json': { c: 'spreadsheet', n: 'CSV to JSON', t: 'CSV to JSON Free — JSON array | PrivateShift', d: 'CSV to JSON free. JSON array. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'csv to json, json array, free csv to json, no upload' },
  'base64-tool': { c: 'encoding', n: 'Base64 Codec', t: 'Base64 Codec Free — Encode/decode | PrivateShift', d: 'Base64 Codec free. Encode/decode. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'base64 codec, encode/decode, free base64 codec, no upload' },
  'base32-tool': { c: 'encoding', n: 'Base32 Codec', t: 'Base32 Codec Free — Encode/decode | PrivateShift', d: 'Base32 Codec free. Encode/decode. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'base32 codec, encode/decode, free base32 codec, no upload' },
  'text-to-binary': { c: 'encoding', n: 'Text ↔ Binary', t: 'Text ↔ Binary Free — Text ↔ bits | PrivateShift', d: 'Text ↔ Binary free. Text ↔ bits. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'text ↔ binary, text ↔ bits, free text ↔ binary, no upload' },
  'text-to-unicode': { c: 'encoding', n: 'Text ↔ Unicode', t: 'Text ↔ Unicode Free — Text ↔ escapes | PrivateShift', d: 'Text ↔ Unicode free. Text ↔ escapes. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'text ↔ unicode, text ↔ escapes, free text ↔ unicode, no upload' },
  'text-to-hex': { c: 'encoding', n: 'Text ↔ Hex', t: 'Text ↔ Hex Free — Text ↔ bytes | PrivateShift', d: 'Text ↔ Hex free. Text ↔ bytes. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'text ↔ hex, text ↔ bytes, free text ↔ hex, no upload' },
  'sha256-tool': { c: 'crypto', n: 'SHA-256 Hash', t: 'SHA-256 Hash Free — Generate hash | PrivateShift', d: 'SHA-256 Hash free. Generate hash. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'sha-256 hash, generate hash, free sha-256 hash, no upload' },
  'jwt-tool': { c: 'crypto', n: 'JWT Decoder/Encoder', t: 'JWT Decoder/Encoder Free — Decode/encode JWT | PrivateShift', d: 'JWT Decoder/Encoder free. Decode/encode JWT. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'jwt decoder/encoder, decode/encode jwt, free jwt decoder/encoder, no upload' },
  'text-to-speech': { c: 'utilities', n: 'Text to Speech', t: 'Text to Speech Free — Read aloud with gender & pitch control | PrivateShift', d: 'Text to Speech free. Read aloud with gender & pitch control. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'text to speech, read aloud with gender & pitch control, free text to speech, no upload' },
  'password-generator': { c: 'utilities', n: 'Password Generator', t: 'Password Generator Free — Strong passwords | PrivateShift', d: 'Password Generator free. Strong passwords. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'password generator, strong passwords, free password generator, no upload' },
  'qr-code-generator': { c: 'utilities', n: 'QR Code', t: 'QR Code Free — Links → QR | PrivateShift', d: 'QR Code free. Links → QR. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'qr code, links → qr, free qr code, no upload' },
  'barcode-generator': { c: 'utilities', n: 'Barcode Generator', t: 'Barcode Generator Free — CODE128, EAN, UPC | PrivateShift', d: 'Barcode Generator free. CODE128, EAN, UPC. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'barcode generator, code128, ean, upc, free barcode generator, no upload' },
  'random-picker': { c: 'utilities', n: 'Random Picker', t: 'Random Picker Free — Pick random name | PrivateShift', d: 'Random Picker free. Pick random name. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'random picker, pick random name, free random picker, no upload' },
  'pomodoro-timer': { c: 'utilities', n: 'Pomodoro Timer', t: 'Pomodoro Timer Free — 25min focus, 5min break | PrivateShift', d: 'Pomodoro Timer free. 25min focus, 5min break. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'pomodoro timer, 25min focus, 5min break, free pomodoro timer, no upload' },
  'uuid-generator': { c: 'utilities', n: 'UUID Generator', t: 'UUID Generator Free — Bulk UUID v4 | PrivateShift', d: 'UUID Generator free. Bulk UUID v4. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'uuid generator, bulk uuid v4, free uuid generator, no upload' },
  'screen-calculator': { c: 'utilities', n: 'Screen Calculator', t: 'Screen Calculator Free — Resolution & aspect | PrivateShift', d: 'Screen Calculator free. Resolution & aspect. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'screen calculator, resolution & aspect, free screen calculator, no upload' },
  'unit-converter': { c: 'utilities', n: 'Unit Converter', t: 'Unit Converter Free — Length, speed, weight, data | PrivateShift', d: 'Unit Converter free. Length, speed, weight, data. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'unit converter, length, speed, weight, data, free unit converter, no upload' },
  'mp4-to-mp3': { c: 'utilities', n: 'MP4 to MP3', t: 'MP4 to MP3 Free — Extract audio from video | PrivateShift', d: 'MP4 to MP3 free. Extract audio from video. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'mp4 to mp3, extract audio from video, free mp4 to mp3, no upload' },
  'audio-noise-remover': { c: 'utilities', n: 'Audio Noise Remover', t: 'Audio Noise Remover Free — Remove background noise from audio | PrivateShift', d: 'Audio Noise Remover free. Remove background noise from audio. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'audio noise remover, remove background noise from audio, free audio noise remover, no upload' },
  'js-compress': { c: 'utilities', n: 'JavaScript Compressor', t: 'JavaScript Compressor Free — Minify JS code | PrivateShift', d: 'JavaScript Compressor free. Minify JS code. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'javascript compressor, minify js code, free javascript compressor, no upload' },
  'html-compress': { c: 'utilities', n: 'HTML Compressor', t: 'HTML Compressor Free — Minify HTML code | PrivateShift', d: 'HTML Compressor free. Minify HTML code. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'html compressor, minify html code, free html compressor, no upload' },
  'css-compress': { c: 'utilities', n: 'CSS Compressor', t: 'CSS Compressor Free — Minify CSS code | PrivateShift', d: 'CSS Compressor free. Minify CSS code. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'css compressor, minify css code, free css compressor, no upload' },
  'html-mixed-compress': { c: 'utilities', n: 'HTML Mixed Compressor', t: 'HTML Mixed Compressor Free — Minify HTML+CSS+JS | PrivateShift', d: 'HTML Mixed Compressor free. Minify HTML+CSS+JS. No upload, 100% private, works offline in your browser. 58 free tools.', k: 'html mixed compressor, minify html+css+js, free html mixed compressor, no upload' },
};
// Reverse lookup: toolSlug -> catSlug, catSlug -> tool list
const SLUG_TO_CAT={};for(var _k in TOOL_META){SLUG_TO_CAT[_k]=TOOL_META[_k].c;}
const CAT_SLUGS={};for(var _c in CATEGORIES){CAT_SLUGS[_c]=_c;}
function isValidUtility(u){return !!CATEGORIES[u];}
function isValidTool(c,t){return !!TOOL_META[t]&&TOOL_META[t].c===c;}
// FIX v2.4.2: Parse ?= legacy server-side, return clean target or null
function legacyToClean(search){
  if(!search||search==='?')return null;
  var sp=new URLSearchParams(search);
  var keys=[];sp.forEach(function(v,k){keys.push(k);});
  var onlyNonRoute=keys.length>0&&keys.every(function(k){return k==='q'||k==='lang'||k==='hard-reset'||k==='clear-sw'||k==='clear-cache';});
  if(onlyNonRoute)return null;
  var raw=search.replace(/^\?/,'');
  var lang=sp.get('lang')||'';var q=sp.get('q')||'';
  function withParams(path){var p=[];if(lang)p.push('lang='+encodeURIComponent(lang));if(q&&path==='/')p.push('q='+encodeURIComponent(q));return path+(p.length?'?'+p.join('&'):'');}
  var target=null;
  // FIX: handle ?pdf&lang=id dan ?pdf=merge-pdf&lang=id (ada & tapi tetap route)
  try{
    var _sk=[];
    sp.forEach(function(v,k){if(k!=='lang'&&k!=='q'&&k!=='hard-reset'&&k!=='clear-sw'&&k!=='clear-cache')_sk.push([k,v]);});
    if(_sk.length===1){
      var _kk=_sk[0][0], _vv=_sk[0][1];
      if(_kk===''&&_vv)target='/'+_vv;
      else if(isValidUtility(_kk)&&_vv==='')target='/'+_kk;
      else if(isValidUtility(_kk)&&_vv&&TOOL_META[_vv]&&TOOL_META[_vv].c===_kk)target='/'+_kk+'/'+_vv;
      else if(_kk==='cat'&&isValidUtility(_vv))target='/'+_vv;
      else if(_kk==='tool'&&TOOL_META[_vv])target='/'+SLUG_TO_CAT[_vv]+'/'+_vv;
      if(target)return withParams(target);
    }
  }catch(e){}
  if(raw.charAt(0)==='='){
    var v=raw.slice(1);try{v=decodeURIComponent(v||'');}catch(e){}
    if(!v)return null;
    if(v.indexOf('=')!==-1){
      var pp=v.split('=');
      if(pp.length===2&&isValidUtility(pp[0])&&TOOL_META[pp[1]]&&TOOL_META[pp[1]].c===pp[0])target='/'+pp[0]+'/'+pp[1];
      else target='/'+v;
    }else target='/'+v;
  }else if(sp.get('cat')&&sp.get('tool')){
    target='/'+sp.get('cat')+'/'+sp.get('tool');
  }else if(raw.indexOf('=')!==-1&&raw.indexOf('&')===-1){
    var eq=raw.indexOf('=');var left='';var right='';
    try{left=decodeURIComponent(raw.slice(0,eq));right=decodeURIComponent(raw.slice(eq+1));}catch(e){left=raw.slice(0,eq);right=raw.slice(eq+1);}
    if(left==='cat'&&isValidUtility(right))target='/'+right;
    else if(left==='tool'&&TOOL_META[right])target='/'+SLUG_TO_CAT[right]+'/'+right;
    else if(isValidUtility(left)&&TOOL_META[right]&&TOOL_META[right].c===left)target='/'+left+'/'+right;
    else if(left&&right&&isValidTool(left,right))target='/'+left+'/'+right;
  }else if(sp.get('tool')&&TOOL_META[sp.get('tool')]){
    target='/'+SLUG_TO_CAT[sp.get('tool')]+'/'+sp.get('tool');
  }else if(sp.get('cat')&&isValidUtility(sp.get('cat'))){
    target='/'+sp.get('cat');
  }else if(raw&&raw.indexOf('=')===-1&&raw.indexOf('&')===-1){
    var clean='';try{clean=decodeURIComponent(raw);}catch(e){clean=raw;}
    var parts=clean.split('/').filter(Boolean);
    if(parts.length===1&&isValidUtility(parts[0]))target='/'+parts[0];
    else if(parts.length===2&&isValidTool(parts[0],parts[1]))target='/'+parts[0]+'/'+parts[1];
    else if(parts[0]==='article')target='/'+clean;
  }
  if(!target)return null;
  return withParams(target);
}
function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function langFromHeader(h){try{var a=String(h||'');var m=a.match(/([a-z]{2})(?:-[A-Z]{2})?/i);if(m&&m[1]){var l=m[1].toLowerCase();if(['en','id','es','fr','de','pt','ja','zh'].includes(l))return l;}return 'en';}catch(e){return 'en';}}
function buildToolMeta(catSlug,toolSlug,domain){
  var t=TOOL_META[toolSlug];if(!t)return buildNotFoundMeta(domain);
  var url=domain+'/'+catSlug+'/'+toolSlug;
  var ld={"@context":"https://schema.org","@type":"SoftwareApplication","name":t.n,"applicationCategory":"UtilitiesApplication","operatingSystem":"Any","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"url":url,"description":t.d};
  return {title:t.t,desc:t.d,kw:t.k,url:url,robots:'index, follow',ld:JSON.stringify(ld)};
}
function buildCategoryMeta(catSlug,domain){
  var c=CATEGORIES[catSlug];if(!c)return buildNotFoundMeta(domain);
  var url=domain+'/'+catSlug;
  var ld={"@context":"https://schema.org","@type":"CollectionPage","name":c.n,"description":c.d,"url":url};
  return {title:c.n+' Free — '+c.d.slice(0,60)+' | PrivateShift',desc:c.d+' No upload, 100% private, works offline.',kw:catSlug+' tools, free '+catSlug,url:url,robots:'index, follow',ld:JSON.stringify(ld)};
}
function buildHomeMeta(domain){
  var ld={"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":domain+"/#org","name":"PrivateShift","url":domain+"/","logo":domain+"/icon.png"},{"@type":"WebSite","@id":domain+"/#website","url":domain+"/","name":"PrivateShift","publisher":{"@id":domain+"/#org"}},{"@type":"WebApplication","name":"PrivateShift","url":domain+"/","applicationCategory":"UtilitiesApplication","operatingSystem":"Any","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}}]};
  return {title:'PrivateShift — 58 Free Private Browser Tools | PDF, HEIC, MP4 to MP3, Word Converter Offline',desc:'58 free private browser tools. Convert PDF, HEIC, MP4 to MP3, Word, image, audio & translate PDF/DOCX/XLSX/CSV. 100% local, no upload, works offline.',kw:'free private browser tools, no upload converter, heic to png free, merge pdf online free, mp4 to mp3 converter, word to pdf free, document translator pdf docx xlsx csv',url:domain+'/',robots:'index, follow',ld:JSON.stringify(ld)};
}
function buildNotFoundMeta(domain){return {title:'Not Found | PrivateShift',desc:'Page not found. Browse 58 free private browser tools.',kw:'404, private tools',url:domain+'/',robots:'noindex, follow',ld:'{}'};}
function buildArticleMeta(domain,slug){
  var url=domain+'/article'+(slug?'/'+slug:'');
  var ld={"@context":"https://schema.org","@type":"Article","headline":"PrivateShift Articles","url":url};
  return {title:'Articles | PrivateShift',desc:'Read PrivateShift articles about free private browser tools.',kw:'articles, private tools',url:url,robots:'index, follow',ld:JSON.stringify(ld)};
}
function injectMeta(html,meta,domain,opts){
  opts=opts||{};var lang=opts.lang||'en';
  try{
    html=html.replace(/<title>.*?<\/title>/i,'<title>'+esc(meta.title)+'</title>');
    html=html.replace(/<meta name="description"[^>]*>/i,'<meta name="description" content="'+esc(meta.desc)+'">');
    html=html.replace(/<meta name="keywords"[^>]*>/i,'<meta name="keywords" content="'+esc(meta.kw)+'">');
    html=html.replace(/<meta property="og:title"[^>]*>/i,'<meta property="og:title" content="'+esc(meta.title)+'">');
    html=html.replace(/<meta property="og:description"[^>]*>/i,'<meta property="og:description" content="'+esc(meta.desc)+'">');
    html=html.replace(/<meta property="og:url"[^>]*>/i,'<meta property="og:url" content="'+esc(meta.url)+'">');
    html=html.replace(/<link rel="canonical"[^>]*>/i,'<link rel="canonical" href="'+esc(meta.url)+'">');
    if(html.indexOf('application/ld+json')!==-1){html=html.replace(/<script type="application\/ld\+json">.*?<\/script>/s,'<script type="application/ld+json">'+meta.ld+'</script>');}
    else{html=html.replace(/<\/head>/i,'<script type="application/ld+json">'+meta.ld+'</script></head>');}
    html=html.replace(/<html lang="[^"]*"/i,'<html lang="'+lang+'"');
  }catch(e){}
  return html;
}
export default async function middleware(req){
  try{
    var url=new URL(req.url);
    var host=req.headers.get('host')||'privateshift.vercel.app';
    var proto=req.headers.get('x-forwarded-proto')||'https';
    var domain=proto+'://'+host;
    if(host.indexOf('localhost')!==-1||host.indexOf('127.0.0.1')!==-1)domain=FALLBACK_DOMAIN;
    // FIX v2.4.2: ?= legacy -> 308 redirect ke clean path, SEBELUM fetch. Ini yang bikin ?= gabisa diakses kemarin (JS loop).
    var legacyTarget=legacyToClean(url.search||'');
    if(legacyTarget){
      // Jangan redirect kalau pathname sudah clean dan search sudah clean (anti-loop)
      // legacyTarget sudah /... tanpa ?=, jadi aman
      return Response.redirect(domain+legacyTarget, 308);
    }
    var lang=langFromHeader(req.headers.get('accept-language'));
    var pathname=url.pathname||'/';
    var parts=pathname.replace(/^\/+/,'').replace(/\/+$/,'').split('/').filter(Boolean);
    var route={view:'home'};
    if(parts.length===0)route={view:'home'};
    else if(parts.length===1&&CATEGORIES[parts[0]])route={view:'category',catSlug:parts[0]};
    else if(parts.length===2&&TOOL_META[parts[1]]&&TOOL_META[parts[1]].c===parts[0])route={view:'tool',catSlug:parts[0],toolSlug:parts[1]};
    else if(parts[0]==='article')route={view:'article',slug:parts[1]||''};
    else if(parts[0]==='404')route={view:'404'};
    else route={view:'404'};
    var res=await fetch(req);
    // FIX: Jangan sentuh redirect / error / non-HTML - return as-is, biar page tidak blank
    if(res.status>=300&&res.status<400)return res;
    var ct=res.headers.get('content-type')||'';
    if(!ct.includes('text/html'))return res;
    if(res.status!==200&&res.status!==404)return res;
    var html=await res.text();
    if(!html||html.length<100)return new Response(html,{status:res.status,headers:res.headers});
    html=html.replace(/lean328-tools\.vercel\.app/g,'privateshift.vercel.app');
    html=html.replace(/lean328\.vercel\.app/g,'privateshift.vercel.app');
    html=html.replace(/lean328\.pages\.dev/g,'privateshift.vercel.app');
    var meta;
    if(route.view==='tool')meta=buildToolMeta(route.catSlug,route.toolSlug,domain);
    else if(route.view==='category')meta=buildCategoryMeta(route.catSlug,domain);
    else if(route.view==='article')meta=buildArticleMeta(domain,route.slug);
    else if(route.view==='home')meta=buildHomeMeta(domain);
    else meta=buildNotFoundMeta(domain);
    html=injectMeta(html,meta,domain,{lang:lang});
    var status=route.view==='404'?404:200;
    return new Response(html,{status:status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'public, s-maxage=3600, stale-while-revalidate=86400','Vary':'User-Agent, Accept-Language','X-Robots-Tag':meta.robots||'index, follow'}});
  }catch(err){
    try{return fetch(req);}catch(e){return new Response('PrivateShift - coba reload', {status:500, headers:{'Content-Type':'text/plain'}});}
  }
}
