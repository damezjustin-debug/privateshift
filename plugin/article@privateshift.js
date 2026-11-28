window.PrivateShiftArticles = (function () {
  var cache = null
  var pending = null
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }
  function slugify(title) {
    return String(title || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'article'
  }
  function preview(text) {
    var clean = String(text || '')
      .replace(/\[[^\]]+\]/g, ' ')
      .replace(/[*_\/]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    if (clean.length > 160) {
      return clean.slice(0, 157) + '…'
    }
    return clean
  }
  function safeSrc(url) {
    var value = String(url || '').trim()
    if (/^https?:\/\//i.test(value)) {
      return value
    }
    if (value.indexOf('/') === 0) {
      return value
    }
    return ''
  }
  function safeHref(url) {
    var value = String(url || '').trim()
    if (/^https?:\/\//i.test(value)) {
      return value
    }
    return '#'
  }
  function youtubeId(url) {
    var value = String(url || '').trim()
    var match = value.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
    return match ? match[1] : null
  }
  function youtubeThumb(id) {
    return '<button type="button" class="yt" data-yt="' + escapeHtml(id) + '" aria-label="Play video">'
      + '<img src="https://i.ytimg.com/vi/' + escapeHtml(id) + '/hqdefault.jpg" alt="" loading="lazy" decoding="async">'
      + '<span class="yt-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>'
      + '</button>'
  }
  function readingMinutes(text) {
    var clean = String(text || '').replace(/\[[^\]]+\]/g, ' ').replace(/[*_\/]/g, ' ')
    var words = clean.trim().split(/\s+/).filter(function (word) { return word.length > 0 })
    return Math.max(1, Math.ceil(words.length / 200))
  }
  function parseBody(text) {
    if (!text) {
      return ''
    }
    var source = String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
    var media = []
    source = source.replace(/\[([^\]]+)\]/g, function (all, inner) {
      media.push(inner)
      return 'PSMEDIA' + (media.length - 1) + 'PSMEDIA'
    })
    source = source.split('/n').join('<br>')
    source = source.replace(/\r\n|\r|\n/g, '<br>')
    source = source.replace(/\*([^\*\n]+)\*/g, '<strong>$1</strong>')
    source = source.replace(/_([^_\n]+)_/g, '<em>$1</em>')
    source = source.replace(/PSMEDIA(\d+)PSMEDIA/g, function (all, index) {
      var content = media[parseInt(index, 10)]
      var lower = String(content).toLowerCase()
      var yt = youtubeId(content)
      if (yt) {
        return youtubeThumb(yt)
      }
      if (/\.(jpe?g|png|gif|webp|svg|bmp)$/i.test(lower)) {
        var src = safeSrc(content)
        if (!src) {
          return escapeHtml(content)
        }
        return '<img src="' + escapeHtml(src) + '" loading="lazy" decoding="async" alt="">'
      }
      if (/\.(mp4|webm|ogg|mov)$/i.test(lower)) {
        var videoSrc = safeSrc(content)
        if (!videoSrc) {
          return escapeHtml(content)
        }
        return '<video controls preload="none" playsinline><source src="' + escapeHtml(videoSrc) + '"></video>'
      }
      return '<a href="' + escapeHtml(safeHref(content)) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(content) + '</a>'
    })
    var lines = source.split(/<br\s*\/?>/i)
    var out = []
    var listOpen = ''
    function closeList() {
      if (listOpen) {
        out.push('</' + listOpen + '>')
        listOpen = ''
      }
    }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim()
      if (!line) {
        continue
      }
      if (/^\s*<(img|video|button)/i.test(line)) {
        closeList()
        out.push(line)
        continue
      }
      var heading = line.match(/^(#{2,3})\s+(.+)$/)
      if (heading) {
        closeList()
        var level = heading[1].length === 2 ? 'h2' : 'h3'
        out.push('<' + level + '>' + heading[2] + '</' + level + '>')
        continue
      }
      var bullet = line.match(/^- (.+)$/)
      var numbered = line.match(/^\d+\. (.+)$/)
      if (bullet) {
        if (listOpen !== 'ul') {
          closeList()
          out.push('<ul>')
          listOpen = 'ul'
        }
        out.push('<li>' + bullet[1] + '</li>')
        continue
      }
      if (numbered) {
        if (listOpen !== 'ol') {
          closeList()
          out.push('<ol>')
          listOpen = 'ol'
        }
        out.push('<li>' + numbered[1] + '</li>')
        continue
      }
      closeList()
      out.push('<p>' + line + '</p>')
    }
    closeList()
    return out.join('')
  }
  function load() {
    if (cache) {
      return Promise.resolve(cache)
    }
    if (pending) {
      return pending
    }
    pending = fetch('/articles.json', { cache: 'no-cache', credentials: 'omit' })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('articles.json ' + response.status)
        }
        return response.json()
      })
      .then(function (list) {
        var items = Array.isArray(list) ? list : []
        for (var i = 0; i < items.length; i++) {
          items[i].slug = slugify(items[i].title)
        }
        cache = items
        return cache
      })
    return pending
  }
  function list() {
    return cache ? cache.slice() : []
  }
  function get(slug) {
    if (!cache) {
      return null
    }
    for (var i = 0; i < cache.length; i++) {
      if (cache[i].slug === slug) {
        return cache[i]
      }
    }
    return null
  }
  return {
    load: load,
    list: list,
    get: get,
    slugify: slugify,
    preview: preview,
    parseBody: parseBody,
    readingMinutes: readingMinutes,
    escapeHtml: escapeHtml
  }
})()
