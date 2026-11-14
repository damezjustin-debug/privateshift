(function(_0xroot) {
    'use strict';

    var _0xdefaults = {
        aggressive: true,
        removeComments: true,
        removeEmpty: true,
        deduplicate: true,
        flattenNested: true,
        normalizeWhitespace: true,
        removeHidden: true,
        maxNestedDepth: 4,
        fontDisplaySwap: true,
        lazyLoadImages: true,
        minifyInline: true,
        deferTrackers: true,
        removeUnusedCSS: true,
        preconnectFonts: true,
        asyncScripts: true,
        whitelist: [],
        blacklist: [],
        preserveSelectors: []
    };

    var _0xalwaysPreserve = [
        'SCRIPT', 'STYLE', 'LINK', 'META', 'TITLE',
        'NOSCRIPT', 'TEMPLATE', 'IFRAME', 'CANVAS',
        'SVG', 'VIDEO', 'AUDIO', 'PICTURE', 'SOURCE',
        'TRACK', 'OBJECT', 'EMBED'
    ];

    var _0xemptyTags = [
        'DIV', 'SPAN', 'P', 'SECTION', 'ARTICLE',
        'ASIDE', 'NAV', 'HEADER', 'FOOTER', 'MAIN',
        'FIGURE', 'FIGCAPTION', 'BLOCKQUOTE', 'PRE',
        'UL', 'OL', 'LI', 'DL', 'DT', 'DD',
        'TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TD', 'TH',
        'FORM', 'FIELDSET', 'LEGEND'
    ];

    var _0xtrackerPatterns = [
        'google-analytics', 'googletagmanager', 'gtag', 'ga.js', 'analytics.js',
        'facebook.com/tr', 'fbevents', 'facebook-pixel', 'connect.facebook.net',
        'hotjar', 'hotjar.com', 'static.hotjar.com',
        'mixpanel', 'mixpanel.com', 'api.mixpanel.com',
        'segment', 'segment.io', 'cdn.segment.com',
        'amplitude', 'amplitude.com', 'cdn.amplitude.com',
        'doubleclick', 'googlesyndication', 'googleadservices',
        'adservice', 'adsystem', 'googleads',
        'matomo', 'piwik', 'matomo.cloud',
        'clicky', 'statcounter', 'edge.statcounter.com',
        'bing.com/bat', 'microsoft.com/insight', 'bat.bing.com',
        'linkedin.com/insight', 'snap.licdn.com',
        'twitter.com/i/adsct', 'platform.twitter', 'static.ads-twitter.com',
        'tiktok.com/tracking', 'byteoversea', 'analytics.tiktok.com',
        'snap.com', 'snapchat', 'tr.snapchat.com',
        'pinterest', 'pinimg', 's.pinimg.com',
        'redditstatic', 'reddit.com', 'pixel.redditmedia.com',
        'quora', 'qadservice', 'a.quora.com',
        'adnxs', 'adsystem', 'doubleverify', 'moatads',
        'criteo', 'outbrain', 'taboola',
        'newrelic', 'datadog', 'sentry.io', 'bugsnag',
        'fullstory', 'logrocket', 'heap',
        'optimizely', 'vwo', 'crazyegg',
        'intercom', 'drift', 'zendesk', 'freshchat',
        'clarity.ms', 'microsoft.com/clarity',
        'yandex.ru/metrika', 'mc.yandex.ru',
        'baidu.com/analytics', 'hm.baidu.com'
    ];

    var _0xfontDomains = [
        'fonts.googleapis.com', 'fonts.gstatic.com',
        'fonts.cdnfonts.com', 'fontsource.org',
        'cdn.jsdelivr.net/npm/@fontsource',
        'unpkg.com/@fontsource',
        'cdnjs.cloudflare.com/ajax/libs/font-awesome',
        'maxcdn.bootstrapcdn.com/font-awesome',
        'use.fontawesome.com', 'kit.fontawesome.com',
        'typekit.net', 'use.typekit.net',
        'cloud.typography.com', 'fast.fonts.net',
        'hello.myfonts.net', 'webfonts.creativecloud.com'
    ];

    var _0xseenScripts = new Set();
    var _0xseenStyles = new Set();
    var _0xseenMeta = new Set();

    function _0xhash(_0xstr) {
        var _0xh = 0;
        for (var _0xi = 0; _0xi < _0xstr.length; _0xi++) {
            _0xh = ((_0xh << 5) - _0xh) + _0xstr.charCodeAt(_0xi);
            _0xh = _0xh & _0xh;
        }
        return _0xh.toString(36);
    }

    function _0xisPreserved(_0xnode, _0xopts) {
        if (!_0xnode || _0xnode.nodeType !== 1) return false;
        var _0xtag = _0xnode.tagName;
        if (_0xalwaysPreserve.indexOf(_0xtag) !== -1) return true;
        if (_0xopts.whitelist && _0xopts.whitelist.indexOf(_0xtag) !== -1) return true;
        if (_0xopts.preserveSelectors) {
            for (var _0xi = 0; _0xi < _0xopts.preserveSelectors.length; _0xi++) {
                try {
                    if (_0xnode.matches && _0xnode.matches(_0xopts.preserveSelectors[_0xi])) return true;
                } catch (_0xe) {}
            }
        }
        if (_0xopts.blacklist && _0xopts.blacklist.indexOf(_0xtag) !== -1) return false;
        return false;
    }

    function _0xisEmptyElement(_0xnode) {
        if (_0xemptyTags.indexOf(_0xnode.tagName) === -1) return false;
        if (_0xnode.attributes && _0xnode.attributes.length > 0) {
            for (var _0xi = 0; _0xi < _0xnode.attributes.length; _0xi++) {
                var _0xattr = _0xnode.attributes[_0xi];
                if (_0xattr.name.indexOf('data-') === 0) return false;
                if (_0xattr.name === 'id' || _0xattr.name === 'class' || _0xattr.name === 'role' ||
                    _0xattr.name.indexOf('aria-') === 0 ||
                    _0xattr.name === 'style' || _0xattr.name === 'tabindex') {
                    return false;
                }
            }
        }
        var _0xtext = (_0xnode.textContent || '').trim();
        return _0xtext.length === 0;
    }

    function _0xisOnlyWhitespace(_0xnode) {
        return _0xnode.nodeType === 3 && /^\s+$/.test(_0xnode.nodeValue);
    }

    function _0xgetDepth(_0xnode) {
        var _0xd = 0;
        var _0xn = _0xnode;
        while (_0xn && _0xn.parentElement) {
            _0xd++;
            _0xn = _0xn.parentElement;
        }
        return _0xd;
    }

    function _0xremoveNode(_0xnode) {
        if (_0xnode && _0xnode.parentNode) {
            _0xnode.parentNode.removeChild(_0xnode);
            return true;
        }
        return false;
    }

    function _0xisTrackerUrl(_0xurl) {
        if (!_0xurl) return false;
        var _0xlower = _0xurl.toLowerCase();
        for (var _0xi = 0; _0xi < _0xtrackerPatterns.length; _0xi++) {
            if (_0xlower.indexOf(_0xtrackerPatterns[_0xi]) !== -1) return true;
        }
        return false;
    }

    function _0xisFontUrl(_0xurl) {
        if (!_0xurl) return false;
        var _0xlower = _0xurl.toLowerCase();
        for (var _0xi = 0; _0xi < _0xfontDomains.length; _0xi++) {
            if (_0xlower.indexOf(_0xfontDomains[_0xi]) !== -1) return true;
        }
        return false;
    }

    function _0xpassPreconnect(_0xroot, _0xopts) {
        if (!_0xopts.preconnectFonts) return;

        var _0xhead = _0xroot.querySelector('head');
        if (!_0xhead) return;

        var _0xlinks = _0xroot.querySelectorAll('link[href], script[src], img[src]');
        var _0xdomains = new Set();

        for (var _0xi = 0; _0xi < _0xlinks.length; _0xi++) {
            var _0xnode = _0xlinks[_0xi];
            var _0xurl = _0xnode.getAttribute('href') || _0xnode.getAttribute('src') || '';
            if (_0xurl && _0xurl.indexOf('http') === 0) {
                try {
                    var _0xmatch = _0xurl.match(/^https?:\/\/([^\/]+)/);
                    if (_0xmatch && _0xmatch[1]) {
                        var _0xdomain = _0xmatch[1];
                        if (_0xisFontUrl(_0xurl) && !_0xdomains.has(_0xdomain)) {
                            _0xdomains.add(_0xdomain);
                            var _0xpreconnect = document.createElement('link');
                            _0xpreconnect.setAttribute('rel', 'preconnect');
                            _0xpreconnect.setAttribute('href', 'https://' + _0xdomain);
                            _0xpreconnect.setAttribute('crossorigin', 'anonymous');
                            _0xpreconnect.setAttribute('data-fasting', 'preconnect');
                            _0xhead.insertBefore(_0xpreconnect, _0xhead.firstChild);
                        }
                    }
                } catch (_0xe) {}
            }
        }
    }

    function _0xpassDeduplicate(_0xroot, _0xopts) {
        if (!_0xopts.deduplicate) return;

        var _0xscripts = _0xroot.querySelectorAll('script[src]');
        for (var _0xi = 0; _0xi < _0xscripts.length; _0xi++) {
            var _0xsrc = _0xscripts[_0xi].getAttribute('src') || '';
            if (_0xsrc) {
                var _0xh = _0xhash(_0xsrc);
                if (_0xseenScripts.has(_0xh)) {
                    _0xremoveNode(_0xscripts[_0xi]);
                } else {
                    _0xseenScripts.add(_0xh);
                }
            }
        }

        var _0xstyles = _0xroot.querySelectorAll('link[rel="stylesheet"][href]');
        for (var _0xi = 0; _0xi < _0xstyles.length; _0xi++) {
            var _0xhref = _0xstyles[_0xi].getAttribute('href') || '';
            if (_0xhref) {
                var _0xh = _0xhash(_0xhref);
                if (_0xseenStyles.has(_0xh)) {
                    _0xremoveNode(_0xstyles[_0xi]);
                } else {
                    _0xseenStyles.add(_0xh);
                }
            }
        }

        var _0xmetas = _0xroot.querySelectorAll('meta[name], meta[property]');
        for (var _0xi = 0; _0xi < _0xmetas.length; _0xi++) {
            var _0xm = _0xmetas[_0xi];
            var _0xkey = _0xm.getAttribute('name') || _0xm.getAttribute('property') || '';
            if (_0xkey) {
                var _0xh = _0xhash(_0xkey);
                if (_0xseenMeta.has(_0xh)) {
                    _0xremoveNode(_0xm);
                } else {
                    _0xseenMeta.add(_0xh);
                }
            }
        }
    }

    function _0xpassFontSwap(_0xroot, _0xopts) {
        if (!_0xopts.fontDisplaySwap) return;

        var _0xlinks = _0xroot.querySelectorAll('link[href]');
        for (var _0xi = 0; _0xi < _0xlinks.length; _0xi++) {
            var _0xlink = _0xlinks[_0xi];
            var _0xhref = _0xlink.getAttribute('href') || '';
            if (_0xhref.indexOf('fonts.googleapis.com') !== -1) {
                if (_0xhref.indexOf('display=') === -1) {
                    var _0xsep = _0xhref.indexOf('?') === -1 ? '?' : '&';
                    _0xlink.setAttribute('href', _0xhref + _0xsep + 'display=swap');
                }
                if (!_0xlink.hasAttribute('crossorigin')) {
                    _0xlink.setAttribute('crossorigin', 'anonymous');
                }
            }
        }

        var _0xstyles = _0xroot.querySelectorAll('style');
        for (var _0xi = 0; _0xi < _0xstyles.length; _0xi++) {
            var _0xstyle = _0xstyles[_0xi];
            var _0xcss = _0xstyle.textContent || '';
            if (_0xcss.indexOf('@font-face') !== -1 && _0xcss.indexOf('font-display') === -1) {
                _0xstyle.textContent = _0xcss.replace(/@font-face\s*\{([^}]*)\}/g, function(_0xmatch, _0xinner) {
                    if (_0xinner.indexOf('font-display') !== -1) return _0xmatch;
                    return '@font-face {' + _0xinner + 'font-display: swap; }';
                });
            }
        }
    }

    function _0xpassAsyncScripts(_0xroot, _0xopts) {
        if (!_0xopts.asyncScripts) return;

        var _0xscripts = _0xroot.querySelectorAll('script[src]');
        for (var _0xi = 0; _0xi < _0xscripts.length; _0xi++) {
            var _0xscript = _0xscripts[_0xi];
            if (_0xscript.hasAttribute('async') || _0xscript.hasAttribute('defer')) continue;
            if (_0xscript.hasAttribute('data-fasting')) continue;

            var _0xsrc = _0xscript.getAttribute('src') || '';
            if (_0xisTrackerUrl(_0xsrc)) {
                _0xscript.setAttribute('defer', '');
                _0xscript.setAttribute('data-fasting', 'deferred-tracker');
            } else if (_0xsrc.indexOf('analytics') !== -1 || _0xsrc.indexOf('tracking') !== -1 ||
                       _0xsrc.indexOf('pixel') !== -1 || _0xsrc.indexOf('beacon') !== -1) {
                _0xscript.setAttribute('async', '');
                _0xscript.setAttribute('data-fasting', 'async-external');
            }
        }
    }

    function _0xpassLazyImages(_0xroot, _0xopts) {
        if (!_0xopts.lazyLoadImages) return;

        var _0ximgs = _0xroot.querySelectorAll('img');
        var _0xviewportHeight = window.innerHeight || document.documentElement.clientHeight;

        for (var _0xi = 0; _0xi < _0ximgs.length; _0xi++) {
            var _0ximg = _0ximgs[_0xi];
            if (_0ximg.hasAttribute('data-fasting')) continue;

            try {
                var _0xrect = _0ximg.getBoundingClientRect();
                if (_0xrect.top > _0xviewportHeight * 1.5) {
                    if (!_0ximg.hasAttribute('loading')) {
                        _0ximg.setAttribute('loading', 'lazy');
                    }
                    _0ximg.setAttribute('decoding', 'async');
                    _0ximg.setAttribute('data-fasting', 'lazy');
                } else {
                    _0ximg.setAttribute('decoding', 'async');
                    _0ximg.setAttribute('fetchpriority', 'high');
                }
            } catch (_0xe) {}

            if (!_0ximg.hasAttribute('width') || !_0ximg.hasAttribute('height')) {
                if (!_0ximg.hasAttribute('width')) _0ximg.setAttribute('width', '1');
                if (!_0ximg.hasAttribute('height')) _0ximg.setAttribute('height', '1');
                if (!_0ximg.style.minWidth) _0ximg.style.minWidth = '1px';
                if (!_0ximg.style.minHeight) _0ximg.style.minHeight = '1px';
            }
        }

        var _0xiframes = _0xroot.querySelectorAll('iframe');
        for (var _0xi = 0; _0xi < _0xiframes.length; _0xi++) {
            var _0xiframe = _0xiframes[_0xi];
            if (!_0xiframe.hasAttribute('loading')) {
                try {
                    var _0xrect = _0xiframe.getBoundingClientRect();
                    if (_0xrect.top > _0xviewportHeight * 1.5) {
                        _0xiframe.setAttribute('loading', 'lazy');
                    }
                } catch (_0xe) {}
            }
        }
    }

    function _0xpassMinifyInline(_0xroot, _0xopts) {
        if (!_0xopts.minifyInline) return;

        var _0xstyles = _0xroot.querySelectorAll('style');
        for (var _0xi = 0; _0xi < _0xstyles.length; _0xi++) {
            var _0xstyle = _0xstyles[_0xi];
            var _0xcss = _0xstyle.textContent || '';
            var _0xoriginal = _0xcss;
            _0xcss = _0xcss.replace(/\/\*[\s\S]*?\*\//g, '');
            _0xcss = _0xcss.replace(/\s*([{}:;,])\s*/g, '$1');
            _0xcss = _0xcss.replace(/\s+/g, ' ');
            _0xcss = _0xcss.replace(/\s*>\s*/g, '>');
            _0xcss = _0xcss.trim();
            if (_0xcss.length < _0xoriginal.length * 0.9 && _0xcss.length > 0) {
                _0xstyle.textContent = _0xcss;
            }
        }

        var _0xscripts = _0xroot.querySelectorAll('script:not([src])');
        for (var _0xi = 0; _0xi < _0xscripts.length; _0xi++) {
            var _0xscript = _0xscripts[_0xi];
            var _0xjs = _0xscript.textContent || '';
            if (_0xjs.length < 200) continue;
            var _0xoriginal = _0xjs;
            _0xjs = _0xjs.replace(/^\s*\/\/[^\n]*/gm, '');
            _0xjs = _0xjs.replace(/\/\*[\s\S]*?\*\//g, '');
            _0xjs = _0xjs.replace(/\s+/g, ' ');
            _0xjs = _0xjs.replace(/\s*([{}();,=+\-*/<>!&|?:])\s*/g, '$1');
            _0xjs = _0xjs.trim();
            if (_0xjs.length < _0xoriginal.length * 0.85 && _0xjs.length > 50) {
                _0xscript.textContent = _0xjs;
            }
        }
    }

    function _0xpassRemoveUnusedCSS(_0xroot, _0xopts) {
        if (!_0xopts.removeUnusedCSS) return;

        var _0xlinks = _0xroot.querySelectorAll('link[rel="stylesheet"][href]');
        var _0xtoRemove = [];

        for (var _0xi = 0; _0xi < _0xlinks.length; _0xi++) {
            var _0xlink = _0xlinks[_0xi];
            var _0xhref = _0xlink.getAttribute('href') || '';

            if (_0xhref.indexOf('print') !== -1 && window.matchMedia && !window.matchMedia('print').matches) {
                _0xtoRemove.push(_0xlink);
                continue;
            }

            if (_0xhref.indexOf('legacy') !== -1 || _0xhref.indexOf('deprecated') !== -1 ||
                _0xhref.indexOf('unused') !== -1 || _0xhref.indexOf('old') !== -1 ||
                _0xhref.indexOf('backup') !== -1 || _0xhref.indexOf('archive') !== -1) {
                _0xtoRemove.push(_0xlink);
                continue;
            }

            try {
                var _0xsheet = _0xlink.sheet;
                if (!_0xsheet) continue;
                var _0xrules = _0xsheet.cssRules || _0xsheet.rules;
                if (!_0xrules || _0xrules.length === 0) {
                    _0xtoRemove.push(_0xlink);
                    continue;
                }

                var _0xhasMatch = false;
                for (var _0xj = 0; _0xj < Math.min(_0xrules.length, 100); _0xj++) {
                    var _0xrule = _0xrules[_0xj];
                    if (!_0xrule.selectorText) continue;
                    var _0xsel = _0xrule.selectorText.split(',')[0].trim();
                    if (!_0xsel || _0xsel.indexOf('@') === 0) continue;
                    try {
                        if (_0xroot.querySelector(_0xsel)) {
                            _0xhasMatch = true;
                            break;
                        }
                    } catch (_0xe) {}
                }

                if (!_0xhasMatch && _0xrules.length < 50) {
                    _0xtoRemove.push(_0xlink);
                }
            } catch (_0xe) {}
        }

        for (var _0xi = 0; _0xi < _0xtoRemove.length; _0xi++) {
            _0xremoveNode(_0xtoRemove[_0xi]);
        }
    }

    function _0xpassComments(_0xroot, _0xopts) {
        if (!_0xopts.removeComments) return;
        var _0xwalker = document.createTreeWalker(_0xroot, NodeFilter.SHOW_COMMENT, null, false);
        var _0xcomments = [];
        var _0xnode = _0xwalker.nextNode();
        while (_0xnode) {
            _0xcomments.push(_0xnode);
            _0xnode = _0xwalker.nextNode();
        }
        for (var _0xi = 0; _0xi < _0xcomments.length; _0xi++) {
            _0xremoveNode(_0xcomments[_0xi]);
        }
    }

    function _0xpassWhitespace(_0xroot, _0xopts) {
        if (!_0xopts.normalizeWhitespace) return;
        var _0xwalker = document.createTreeWalker(_0xroot, NodeFilter.SHOW_TEXT, null, false);
        var _0xtexts = [];
        var _0xnode = _0xwalker.nextNode();
        while (_0xnode) {
            if (_0xisOnlyWhitespace(_0xnode)) {
                var _0xparent = _0xnode.parentNode;
                if (_0xparent && _0xparent.childNodes.length > 1) {
                    _0xtexts.push(_0xnode);
                }
            } else {
                _0xnode.nodeValue = _0xnode.nodeValue.replace(/\s{2,}/g, ' ');
            }
            _0xnode = _0xwalker.nextNode();
        }
        for (var _0xi = 0; _0xi < _0xtexts.length; _0xi++) {
            _0xremoveNode(_0xtexts[_0xi]);
        }
    }

    function _0xpassEmpty(_0xroot, _0xopts) {
        if (!_0xopts.removeEmpty) return;
        var _0xchanged = true;
        var _0xiterations = 0;
        while (_0xchanged && _0xiterations < 5) {
            _0xchanged = false;
            _0xiterations++;
            var _0xall = _0xroot.getElementsByTagName('*');
            var _0xtoRemove = [];
            for (var _0xi = 0; _0xi < _0xall.length; _0xi++) {
                var _0xnode = _0xall[_0xi];
                if (_0xisPreserved(_0xnode, _0xopts)) continue;
                if (_0xopts.removeHidden) {
                    var _0xstyle = _0xnode.getAttribute('style') || '';
                    var _0xcomputed = '';
                    try { _0xcomputed = window.getComputedStyle(_0xnode).display; } catch (_0xe) {}
                    if ((_0xstyle.indexOf('display:none') !== -1 || _0xstyle.indexOf('display: none') !== -1 || _0xcomputed === 'none') &&
                        _0xnode.tagName !== 'INPUT' && _0xnode.tagName !== 'META') {
                        _0xtoRemove.push(_0xnode);
                        continue;
                    }
                }
                if (_0xisEmptyElement(_0xnode)) {
                    _0xtoRemove.push(_0xnode);
                }
            }
            for (var _0xi = 0; _0xi < _0xtoRemove.length; _0xi++) {
                if (_0xremoveNode(_0xtoRemove[_0xi])) {
                    _0xchanged = true;
                }
            }
        }
    }

    function _0xpassFlatten(_0xroot, _0xopts) {
        if (!_0xopts.flattenNested) return;
        var _0xall = _0xroot.getElementsByTagName('*');
        var _0xtoFlatten = [];
        for (var _0xi = 0; _0xi < _0xall.length; _0xi++) {
            var _0xnode = _0xall[_0xi];
            if (_0xisPreserved(_0xnode, _0xopts)) continue;
            if (_0xgetDepth(_0xnode) > _0xopts.maxNestedDepth) {
                var _0xchildren = Array.prototype.slice.call(_0xnode.children);
                if (_0xchildren.length === 1 && _0xemptyTags.indexOf(_0xchildren[0].tagName) !== -1 &&
                    !_0xisPreserved(_0xchildren[0], _0xopts) && _0xnode.attributes.length === 0) {
                    _0xtoFlatten.push({ parent: _0xnode, child: _0xchildren[0] });
                }
            }
        }
        for (var _0xi = 0; _0xi < _0xtoFlatten.length; _0xi++) {
            var _0xf = _0xtoFlatten[_0xi];
            var _0xparent = _0xf.parent;
            var _0xchild = _0xf.child;
            while (_0xchild.firstChild) {
                _0xparent.insertBefore(_0xchild.firstChild, _0xchild);
            }
            _0xremoveNode(_0xchild);
        }
    }

    function _0xpassBr(_0xroot) {
        var _0xbrs = _0xroot.querySelectorAll('br');
        var _0xtoRemove = [];
        for (var _0xi = 0; _0xi < _0xbrs.length; _0xi++) {
            var _0xbr = _0xbrs[_0xi];
            var _0xnext = _0xbr.nextSibling;
            if (_0xnext && _0xnext.nodeType === 1 && _0xnext.tagName === 'BR') {
                var _0xcount = 1;
                var _0xn = _0xnext;
                while (_0xn && _0xn.nodeType === 1 && _0xn.tagName === 'BR') {
                    _0xcount++;
                    if (_0xcount > 2) _0xtoRemove.push(_0xn);
                    _0xn = _0xn.nextSibling;
                }
            }
        }
        for (var _0xi = 0; _0xi < _0xtoRemove.length; _0xi++) {
            _0xremoveNode(_0xtoRemove[_0xi]);
        }
    }

    function _0xpassAttributes(_0xroot) {
        var _0xall = _0xroot.querySelectorAll('*');
        for (var _0xi = 0; _0xi < _0xall.length; _0xi++) {
            var _0xnode = _0xall[_0xi];
            if (_0xisPreserved(_0xnode, _0xdefaults)) continue;
            var _0xattrs = Array.prototype.slice.call(_0xnode.attributes);
            for (var _0xj = 0; _0xj < _0xattrs.length; _0xj++) {
                var _0xa = _0xattrs[_0xj];
                if (_0xa.name === 'style' && (!_0xa.value || _0xa.value.trim() === '')) {
                    _0xnode.removeAttribute('style');
                }
                if (_0xa.name === 'class' && (!_0xa.value || _0xa.value.trim() === '')) {
                    _0xnode.removeAttribute('class');
                }
            }
        }
    }

    function _0xrun(_0xopts) {
        var _0xoptions = {};
        for (var _0xk in _0xdefaults) _0xoptions[_0xk] = _0xdefaults[_0xk];
        if (_0xopts) {
            for (var _0xk in _0xopts) _0xoptions[_0xk] = _0xopts[_0xk];
        }

        var _0xroot = document.documentElement;

        _0xpassPreconnect(_0xroot, _0xoptions);
        _0xpassDeduplicate(_0xroot, _0xoptions);
        _0xpassFontSwap(_0xroot, _0xoptions);
        _0xpassAsyncScripts(_0xroot, _0xoptions);
        _0xpassRemoveUnusedCSS(_0xroot, _0xoptions);
        _0xpassComments(_0xroot, _0xoptions);
        _0xpassMinifyInline(_0xroot, _0xoptions);
        _0xpassWhitespace(_0xroot, _0xoptions);
        _0xpassBr(_0xroot);
        _0xpassAttributes(_0xroot);
        _0xpassLazyImages(_0xroot, _0xoptions);
        _0xpassFlatten(_0xroot, _0xoptions);
        _0xpassEmpty(_0xroot, _0xoptions);
    }

    function _0xreset() {
        _0xseenScripts.clear();
        _0xseenStyles.clear();
        _0xseenMeta.clear();
    }

    var _0xapi = {
        run: _0xrun,
        reset: _0xreset,
        defaults: _0xdefaults
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = _0xapi;
    } else {
        _0xroot.JSFasting = _0xapi;
        _0xroot['js-fasting@privateshift'] = _0xapi;
    }

    if (typeof document !== 'undefined') {
        var _0xinit = function() {
            if (document.readyState === 'interactive' || document.readyState === 'complete') {
                setTimeout(function() { _0xapi.run(); }, 0);
            } else {
                document.addEventListener('DOMContentLoaded', function() {
                    setTimeout(function() { _0xapi.run(); }, 0);
                });
            }
        };
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', _0xinit);
        } else {
            _0xinit();
        }
    }

})(typeof window !== 'undefined' ? window : this);
