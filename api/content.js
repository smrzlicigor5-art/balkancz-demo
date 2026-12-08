// Public content from the admin panel (CMS): published items, text overrides and portal settings.
// Read with the publishable key; Row Level Security allows only published items and public tables.
// Cached at the edge for 30 s, so a change in the admin panel appears on the site within about a minute.
const { sendJson } = require('./_auth');
const { env, rest } = require('./_db');

const SETTINGS_PUBLIC = ['contact', 'features', 'services', 'prices', 'home', 'retention_note', 'hidden_cards'];

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { ok: false, code: 'method' });
  const { url, anon } = env();
  if (!url || !anon) return sendJson(res, 503, { ok: false, code: 'not_configured' });
  try {
    const [settings, overrides, items] = await Promise.all([
      rest('site_settings?select=key,value', { as: 'anon' }),
      rest('content_overrides?select=lang,key,value&limit=5000', { as: 'anon' }),
      rest('cms_items?select=id,kind,sort,filter,legal_status,source_url,content,legacy_id,updated_at&status=eq.published&order=kind.asc,sort.asc,updated_at.desc&limit=1000', { as: 'anon' })
    ]);
    const settingsObject = {};
    if (settings.ok) for (const row of settings.data || []) if (SETTINGS_PUBLIC.includes(row.key)) settingsObject[row.key] = row.value;
    res.status(200);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=300');
    return res.end(JSON.stringify({
      ok: true,
      settings: settingsObject,
      overrides: overrides.ok ? overrides.data || [] : [],
      items: items.ok ? items.data || [] : [],
      available: { settings: settings.ok, overrides: overrides.ok, items: items.ok }
    }));
  } catch {
    return sendJson(res, 502, { ok: false, code: 'database' });
  }
};
