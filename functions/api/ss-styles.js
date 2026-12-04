import { ssExport, ssExportDate } from './ss-styles-export.js';

const endpoint = 'https://api-ca.ssactivewear.com/v2/styles';
const cacheDuration = 15 * 60 * 1000;
const maxResults = 40;
const cache = new Map();
let unavailableUntil = 0;
const normalize = value => value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
const json = value => Response.json(value, { headers: { 'cache-control': 'no-store' } });

function indexStyles(styles) {
  const distinct = new Map();
  for (const { brand, model, description } of styles) {
    if (!brand || !model || brand.length + model.length + 1 > 250) continue;
    const key = normalize(brand + ' ' + model);
    if (!distinct.has(key)) distinct.set(key, { brand, model, description });
  }
  return distinct;
}

const exportIndex = indexStyles(ssExport.flatMap(([brand, models]) =>
  models.map(([model, description]) => ({ brand, model, description }))
));

function results(index, terms) {
  const exactModel = style => Number(terms.includes(normalize(style.model)));
  const matchesCode = style => Number(terms.every(term => normalize(style.brand + ' ' + style.model).includes(term)));
  const matches = [...index.entries()]
    .filter(([key, style]) => {
      const product = key + ' ' + normalize(style.description || '');
      return terms.every(term => product.includes(term));
    })
    .map(([, style]) => style)
    .sort((a, b) => exactModel(b) - exactModel(a) || matchesCode(b) - matchesCode(a) || a.brand.localeCompare(b.brand, 'fr-CA') ||
      a.model.localeCompare(b.model, 'fr-CA', { numeric: true }));
  return { styles: matches.slice(0, maxResults), hasMore: matches.length > maxResults };
}

async function fetchStyles(query, account, apiKey) {
  const url = new URL(endpoint);
  url.searchParams.set('search', query);
  const options = {
    headers: { authorization: 'Basic ' + btoa(account + ':' + apiKey), accept: 'application/json' },
    redirect: 'manual',
    signal: AbortSignal.timeout(5000)
  };
  let response = await fetch(url, options);
  if ([301, 302, 303, 307, 308].includes(response.status)) {
    const location = response.headers.get('location');
    if (!location) throw new Error('missing_redirect');
    const target = new URL(location, url);
    if (target.origin !== url.origin || !/^\/v2\/styles\/?$/i.test(target.pathname)) {
      throw new Error('unexpected_redirect');
    }
    target.search = url.search;
    response = await fetch(target, options);
  }
  if (!response.ok) throw new Error('http_' + response.status);
  const raw = await response.json();
  if (!Array.isArray(raw)) throw new Error('unexpected_format');
  return indexStyles(raw.map(row => {
    const brand = typeof row?.brandName === 'string' ? row.brandName.trim() : '';
    const model = typeof row?.styleName === 'string' ? row.styleName.trim() : '';
    const translated = exportIndex.get(normalize(brand + ' ' + model))?.description;
    const title = typeof row?.title === 'string' ? row.title.trim().slice(0, 300) : '';
    return { brand, model, description: translated || title };
  }));
}

export async function searchSSStyles(request, env) {
  const query = new URL(request.url).searchParams.get('q')?.trim().slice(0, 80) ?? '';
  if (query.length < 2) return json({ styles: [], hasMore: false });
  const terms = normalize(query)
    .replace(/\bcotons? ouates?\b/g, 'molleton')
    .replace(/\bhoodies?\b/g, 'capuchon')
    .replace(/\bcrewnecks?\b/g, 'col rond')
    .replace(/\bt[ -]?shirts?\b/g, 't-shirt')
    .split(/\s+/);
  const { SS_ACCOUNT_NUMBER: account, SS_API_KEY: apiKey } = env;
  const key = account + ':' + terms.join(' ');
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return json(cached.result);

  if (account && apiKey && unavailableUntil <= Date.now()) {
    try {
      const live = results(await fetchStyles(query, account, apiKey), terms);
      if (live.styles.length) {
        if (cache.size >= 64) cache.delete(cache.keys().next().value);
        cache.set(key, { result: live, expires: Date.now() + cacheDuration });
        return json(live);
      }
    } catch (error) {
      unavailableUntil = Date.now() + 45 * 1000;
      const reason = /^(http_\d{3}|unexpected_redirect|missing_redirect|unexpected_format)$/.test(error?.message)
        ? error.message : error?.name === 'TimeoutError' ? 'timeout' : 'network_error';
      console.warn('S&S styles: catalogue de secours utilisé', reason);
    }
  }

  return json({ ...results(exportIndex, terms), source: 'export', exportDate: ssExportDate });
}
