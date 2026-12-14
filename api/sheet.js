// Vercel function: proxies the page to your Google Apps Script web app.
// The Apps Script URL, its token and the edit passcode stay server-side.
const URL_ = process.env.APPS_SCRIPT_URL;
const TOKEN = process.env.APPS_SCRIPT_TOKEN;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'not_configured' });

  try {
    let r;
    if (req.method === 'GET') {
      r = await fetch(`${URL_}?token=${encodeURIComponent(TOKEN)}`, { redirect: 'follow' });
    } else if (req.method === 'POST') {
      // Editing is locked unless EDIT_PASSCODE is set AND the request sends it.
      const pass = process.env.EDIT_PASSCODE;
      if (!pass) return res.status(503).json({ error: 'passcode_not_set' });
      if (req.headers['x-passcode'] !== pass) return res.status(401).json({ error: 'passcode' });
      const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      if (b.action === 'verify') return res.status(200).json({ ok: true });
      if (!['cell', 'append', 'delete'].includes(b.action)) return res.status(400).json({ error: 'unknown_action' });
      r = await fetch(URL_, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ ...b, token: TOKEN }),
      });
    } else {
      res.setHeader('Allow', 'GET, POST');
      return res.status(405).json({ error: 'method_not_allowed' });
    }
    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch { return res.status(502).json({ error: 'bad_response_from_apps_script' }); }
    if (data.error) return res.status(data.error === 'unauthorized' ? 502 : 400).json({ error: data.error });
    return res.status(200).json(data);
  } catch (e) {
    return res.status(500).json({ error: e.message || 'server_error' });
  }
};
