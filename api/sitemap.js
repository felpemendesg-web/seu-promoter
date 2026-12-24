// Sitemap com todos os eventos ativos, inclusive os já realizados: eles saem da
// agenda do site, e é por aqui que o Google continua encontrando essas páginas.
const SUPABASE_URL = 'https://ygbmjiosphwkwbvmgorm.supabase.co';
const SITE_URL = 'https://seupromoterfloripa.com.br';
const PAGES = ['/', '/genero', '/politica-privacidade', '/termos-uso'];

// Mesma anon key pública de api/evento.js e assets/js/supabase-client.js.
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlnYm1qaW9zcGh3a3didm1nb3JtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMwMTU1MzMsImV4cCI6MjA5ODU5MTUzM30.MWlbSeKa-pL4goeKmTzrANRMva6-GydkNPAyhjfHPI8';

module.exports = async (req, res) => {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/events?select=slug&active=eq.true&slug=not.is.null&order=date.desc`, {
      headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` }
    });
    if (!r.ok) throw new Error(`Supabase ${r.status}`);
    const paths = [...PAGES, ...(await r.json()).map(ev => `/evento/${encodeURIComponent(ev.slug)}`)];

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
    res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(p => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')}
</urlset>`);
  } catch (err) {
    console.error('Falha ao gerar sitemap:', err);
    res.status(503).send('Sitemap indisponível.');
  }
};
