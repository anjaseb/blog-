// Ligação de leitura ao Supabase para as funções do servidor (chave pública anon).
// Pode ser trocada por variáveis de ambiente na Vercel: SUPABASE_URL, SUPABASE_KEY, SITE_URL.
const URL_ = process.env.SUPABASE_URL || 'https://bdwpvjhsobknybyebhcd.supabase.co';
const KEY = process.env.SUPABASE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJkd3B2amhzb2JrbnlieWViaGNkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3ODQ4MDMsImV4cCI6MjExMTM2MDgwM30.XVPTphhKCYuOYAN52NXC7f4kfkma2yvAyhY2saV5sj8';

async function rest(path) {
  const r = await fetch(URL_ + '/rest/v1/' + path, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } });
  if (!r.ok) throw new Error('Supabase ' + r.status);
  return r.json();
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const site = req => (process.env.SITE_URL || 'https://' + (req.headers['x-forwarded-host'] || req.headers.host)).replace(/\/+$/, '');

module.exports = { rest, esc, site };
