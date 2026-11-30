const endpoint = 'https://api-ca.ssactivewear.com/v2/styles/';
const catalogueDuration = 15 * 60 * 1000;
const maxResults = 40;
let catalogue;
const normalize = value => value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
const json = (value, status = 200) => Response.json(value, { status, headers: { 'cache-control': 'no-store' } });

async function loadStyles(account, apiKey) {
  if (catalogue?.account === account && catalogue.expires > Date.now()) return catalogue.styles;
  const response = await fetch(endpoint, {
    headers: { authorization: 'Basic ' + btoa(account + ':' + apiKey), accept: 'application/json' },
    redirect: 'error',
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) {
    throw new Error(response.status === 401 || response.status === 403
      ? 'S&S Canada refuse les identifiants configurés pour le site.'
      : 'Le catalogue S&S Canada est temporairement indisponible.');
  }
  const raw = await response.json();
  if (!Array.isArray(raw)) throw new Error('Le catalogue S&S Canada a renvoyé une réponse inattendue.');

  const distinct = new Map();
  for (const row of raw) {
    const brand = typeof row?.brandName === 'string' ? row.brandName.trim() : '';
    const model = typeof row?.styleName === 'string' ? row.styleName.trim() : '';
    if (!brand || !model || brand.length + model.length + 1 > 250) continue;
    const key = normalize(brand + ' ' + model);
    if (!distinct.has(key)) distinct.set(key, { brand, model });
  }
  const styles = [...distinct.entries()].sort(([, a], [, b]) =>
    a.brand.localeCompare(b.brand, 'fr-CA') || a.model.localeCompare(b.model, 'fr-CA', { numeric: true })
  );
  catalogue = { account, styles, expires: Date.now() + catalogueDuration };
  return styles;
}

export async function searchSSStyles(request, env) {
  const query = new URL(request.url).searchParams.get('q')?.trim().slice(0, 80) ?? '';
  if (query.length < 2) return json({ styles: [], hasMore: false });
  const { SS_ACCOUNT_NUMBER: account, SS_API_KEY: apiKey } = env;
  if (!account || !apiKey) return json({ error: 'La connexion à S&S Canada n’est pas configurée pour ce site.' }, 503);

  try {
    const terms = normalize(query).split(/\s+/);
    const styles = await loadStyles(account, apiKey);
    const matches = styles.filter(([key]) => terms.every(term => key.includes(term)));
    return json({ styles: matches.slice(0, maxResults).map(([, style]) => style), hasMore: matches.length > maxResults });
  } catch (error) {
    const messages = [
      'S&S Canada refuse les identifiants configurés pour le site.',
      'Le catalogue S&S Canada a renvoyé une réponse inattendue.'
    ];
    const message = messages.includes(error.message) ? error.message : 'Le catalogue S&S Canada est temporairement indisponible.';
    return json({ error: message }, 502);
  }
}
