// /p/<id>: página real de cada artigo (com título, descrição e conteúdo para o Google).
const { rest, esc, site } = require('../lib/supabase');

const SITE = 'As Curiosidades Aleatórias de NPM';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fmt = d => new Date(d + 'T12:00:00').toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
const mins = t => Math.max(1, Math.round(String(t).split(/\s+/).length / 200));
const paras = t => String(t).split(/\n\s*\n/).map(p => '<p>' + esc(p) + '</p>').join('');
const plain = t => String(t).replace(/\s+/g, ' ').trim();

function shell(o) {
  const nav = '<a href="/">Início</a>' + (o.cats || []).map(c => '<a href="/#/c/' + esc(c.slug) + '">' + esc(c.name) + '</a>').join('');
  return '<!doctype html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + esc(o.title) + '</title>' +
    (o.noindex ? '<meta name="robots" content="noindex">' : '<meta name="description" content="' + esc(o.desc) + '"><link rel="canonical" href="' + esc(o.url) + '">' +
      '<meta property="og:type" content="article"><meta property="og:site_name" content="' + esc(SITE) + '"><meta property="og:title" content="' + esc(o.title) + '"><meta property="og:description" content="' + esc(o.desc) + '"><meta property="og:url" content="' + esc(o.url) + '"><meta property="og:image" content="' + esc(o.image) + '">') +
    '<link rel="icon" href="/assets/img/logo.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
    '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700;800&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet">' +
    '<link rel="stylesheet" href="/assets/css/style.css">' + (o.ld ? '<script type="application/ld+json">' + o.ld + '</script>' : '') + '</head><body>' +
    '<header class="mast"><a href="/"><img src="/assets/img/logo.png" alt="' + esc(SITE) + '"></a></header>' +
    '<div class="bar"><div><nav id="nav" aria-label="Categorias">' + nav + '</nav><form class="search" role="search"><input id="q" type="search" placeholder="Pesquisar" aria-label="Pesquisar artigos"></form></div></div>' +
    o.body +
    '<footer><b>' + esc(SITE) + '</b><span>Textos e fotografias do grupo.</span></footer>' +
    '<script>document.querySelector(".search").onsubmit=function(e){e.preventDefault();var v=document.getElementById("q").value.trim();if(v)location.href="/#/q/"+encodeURIComponent(v)}</script></body></html>';
}

module.exports = async (req, res) => {
  const base = site(req);
  const id = String((req.query && req.query.id) || '');
  const send = (code, html, cache) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', cache || 'no-store');
    res.status(code).send(html);
  };
  const notFound = cats => send(404, shell({ title: 'Artigo não encontrado | ' + SITE, noindex: true, cats,
    body: '<main><div class="head"><h1>Artigo não encontrado</h1></div><p><a href="/">Voltar ao início</a></p></main>' }));

  if (!UUID.test(id)) return notFound([]);
  try {
    const [rows, cats] = await Promise.all([
      rest('posts?id=eq.' + id + '&select=*'),
      rest('categories?select=slug,name,is_members&order=position')
    ]);
    const p = rows[0];
    if (!p) return notFound(cats);
    const cn = s => (cats.find(c => c.slug === s) || {}).name || s;
    const rel = await rest('posts?cat=eq.' + encodeURIComponent(p.cat) + '&id=neq.' + id + '&order=published_at.desc&limit=3&select=id,cat,title,excerpt,body,published_at,image_url');
    const im = x => '<span class="im">' + (x.image_url ? '<img src="' + esc(x.image_url) + '" alt="" loading="lazy">' : '<span class="ph">' + esc(cn(x.cat)) + '</span>') + '</span>';
    const card = x => '<a class="card k-' + esc(x.cat) + '" href="/p/' + esc(x.id) + '">' + im(x) + '<span class="tag">' + esc(cn(x.cat)) + '</span><h3>' + esc(x.title) + '</h3><p>' + esc(x.excerpt) + '</p><span class="meta">' + fmt(x.published_at) + ', ' + mins(x.body) + ' min de leitura</span></a>';
    const url = base + '/p/' + id;
    const desc = plain(p.excerpt || p.body).slice(0, 160);
    const image = p.image_url || base + '/assets/img/logo.png';
    const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: desc, image: [image], datePublished: p.published_at, author: { '@type': 'Person', name: p.author }, mainEntityOfPage: url, publisher: { '@type': 'Organization', name: SITE } }).replace(/</g, '\\u003c');
    const body = '<main><article class="post k-' + esc(p.cat) + '"><span class="tag">' + esc(cn(p.cat)) + '</span><h1>' + esc(p.title) + '</h1>' +
      '<p class="byline">Por ' + esc(p.author) + ', ' + fmt(p.published_at) + ', ' + mins(p.body) + ' min de leitura</p>' + im(p) + '<div class="body">' + paras(p.body) + '</div>' +
      '<div class="share"><button class="alt" onclick="navigator.clipboard.writeText(location.href).then(()=>this.textContent=\'Ligação copiada\')">Copiar ligação</button>' +
      '<a class="btn alt" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(p.title + ' ' + url) + '">Partilhar no WhatsApp</a></div></article>' +
      (rel.length ? '<section class="rel"><h2 class="sec">Mais em ' + esc(cn(p.cat)) + '</h2><div class="grid">' + rel.map(card).join('') + '</div></section>' : '') + '</main>';
    send(200, shell({ title: p.title + ' | ' + SITE, desc, url, image, ld, body, cats }), 'public, s-maxage=300, stale-while-revalidate=86400');
  } catch (e) {
    send(502, shell({ title: 'Erro | ' + SITE, noindex: true, cats: [], body: '<main><p class="empty">Não foi possível carregar o artigo. Tente outra vez dentro de instantes.</p></main>' }));
  }
};
