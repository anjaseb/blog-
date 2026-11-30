// /sitemap.xml gerado automaticamente a partir dos artigos no Supabase.
const { rest, esc, site } = require('../lib/supabase');

module.exports = async (req, res) => {
  const base = site(req);
  try {
    const posts = await rest('posts?select=id,published_at&order=published_at.desc');
    const urls = ['<url><loc>' + base + '/</loc></url>'].concat(
      posts.map(p => '<url><loc>' + base + '/p/' + esc(p.id) + '</loc><lastmod>' + esc(p.published_at) + '</lastmod></url>')
    );
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>');
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).send('Nao foi possivel ler a base de dados.');
  }
};
