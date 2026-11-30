// /robots.txt com o endereço do sitemap do domínio actual.
const { site } = require('../lib/supabase');

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=86400');
  res.status(200).send('User-agent: *\nDisallow: /admin/\n\nSitemap: ' + site(req) + '/sitemap.xml\n');
};
