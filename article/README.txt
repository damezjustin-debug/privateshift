ARTICLE PAGE
Fungsi article pindah ke sini: showArticle, showArticleInline, showArticleListInline, parseArticleQuery, psIsArticleAdPath, dll + plugin/article@privateshift.js
Link output TETAP: /?=article dan /?=article&slug=... / /?=article&name=...
Root index.html: route() view=article -> redirect 302-style (location.replace) ke /article/index.html + query asli.
Vercel: /article dan /article/:slug sudah di-rewrite ke /article/index.html di vercel.json.
