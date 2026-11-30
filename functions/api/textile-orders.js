import { handleTextileAttachments } from './textile-attachments.js';

const endpoint = '/api/cms/textile-orders';
const maxBytes = 96 * 1024;
const pageSize = 30;
const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const styles = new Set(['T-shirt','T-shirt manches longues','Crewneck (col rond)','Hoodie (coton ouaté à capuchon)','Hoodie à fermeture éclair','Polo','Manteau','Casquette','Tuque','Autre']);
const sizes = ['TP','P','M','G','TG','2TG','3TG','4TG','5TG','Unique'];
const positions = ['cap_front','cap_back','cap_left','cap_right','beanie_front','beanie_back','beanie_left','beanie_right','chest_r','chest_l','chest','hood','under_hood','nape','back','back_low','sleeve_l','sleeve_r','forearm_l','forearm_r','cuff_l','cuff_r'];
const json = (value, status = 200) => Response.json(value, { status, headers: { 'cache-control': 'no-store' } });
const error = (message, status) => json({ error: message }, status);
const normalized = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const isRecord = value => value && typeof value === 'object' && !Array.isArray(value);

function strings(value, keys, max = 250) {
  if (!isRecord(value)) return {};
  return Object.fromEntries(keys.flatMap(key =>
    typeof value[key] === 'string' ? [[key, value[key].slice(0, max)]] : []
  ));
}

function cleanFiche(fiche) {
  if (!isRecord(fiche) || !Array.isArray(fiche.garments) || !fiche.garments.length ||
      fiche.garments.length > 40 || !fiche.garments.every(item => isRecord(item) && styles.has(item.type))) {
    return null;
  }
  return {
    order: strings(fiche.order, ['number','client','contact','email','supplier','supplierRef','date','due']),
    approval: {
      ...strings(fiche.approval, ['status','revision','approvedBy','approvedOn','production']),
      ...strings(fiche.approval, ['instructions'], 3000)
    },
    garments: fiche.garments.map(item => ({
      ...strings(item, ['type','model','color','variant','extraSize','extraQty']),
      ...strings(item, ['description','notes'], 3000),
      size: strings(item.size, sizes, 9),
      zones: Object.fromEntries(positions.filter(key => isRecord(item.zones?.[key])).map(key => [
        key,
        { ...strings(item.zones[key], ['tech','art','width','height']), ...strings(item.zones[key], ['note'], 3000) }
      ]))
    }))
  };
}

async function readBody(request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      length += value.byteLength;
      if (length > maxBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function handleTextileOrders(request, db, organizationId) {
  const url = new URL(request.url);
  const parts = url.pathname === endpoint ? [] : url.pathname.slice(endpoint.length + 1).split('/');
  const [id, collection, attachmentId] = parts;
  const attachmentsRoute = collection === 'attachments' && parts.length <= 3 &&
    (parts.length === 2 || idPattern.test(attachmentId));
  if (parts.length && (!idPattern.test(id) || (parts.length > 1 && !attachmentsRoute))) {
    return error('Fiche introuvable.', 404);
  }
  const method = request.method;
  if (!attachmentsRoute && !(method === 'GET' || (method === 'POST' && !id) || (method === 'PUT' && id))) {
    return error('Méthode non autorisée.', 405);
  }
  if (!attachmentsRoute && method !== 'GET' && (request.headers.get('origin') !== url.origin ||
      request.headers.get('content-type')?.split(';')[0] !== 'application/json')) {
    return error('Requête non autorisée.', 403);
  }

  // Les autres outils du CMS initialisent aussi leurs tables D1 au premier accès.
  await db.prepare(`CREATE TABLE IF NOT EXISTS textile_orders (
    organization_id INTEGER NOT NULL, id TEXT NOT NULL,
    order_number TEXT NOT NULL, client TEXT NOT NULL, search_text TEXT NOT NULL,
    fiche TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (organization_id, id)
  )`).run();
  if (attachmentsRoute) return handleTextileAttachments(request, db, organizationId, id, attachmentId);
  await db.prepare('CREATE INDEX IF NOT EXISTS textile_orders_history ON textile_orders (organization_id, updated_at DESC, id DESC)').run();

  if (method === 'GET' && !id) {
    const search = normalized((url.searchParams.get('q') || '').trim().slice(0, 250));
    const page = Number(url.searchParams.get('page') || 0);
    if (!Number.isSafeInteger(page) || page < 0 || page > 100000) return error('Page invalide.', 400);
    const { results = [] } = await db.prepare(`
      SELECT id, order_number, client, updated_at FROM textile_orders
      WHERE organization_id=? AND (?='' OR instr(search_text,?)>0)
      ORDER BY updated_at DESC, id DESC LIMIT ? OFFSET ?
    `).bind(organizationId, search, search, pageSize + 1, page * pageSize).all();
    return json({ orders: results.slice(0, pageSize), hasMore: results.length > pageSize });
  }

  const find = orderId => db.prepare('SELECT id, fiche, version FROM textile_orders WHERE organization_id=? AND id=?')
    .bind(organizationId, orderId).first();

  if (method === 'GET') {
    const saved = await find(id);
    return saved ? json({ ...saved, fiche: JSON.parse(saved.fiche) }) : error('Fiche introuvable.', 404);
  }

  const body = await readBody(request);
  const fiche = cleanFiche(body?.fiche);
  if (!fiche) return error('Fiche invalide ou trop volumineuse.', 400);
  const client = (fiche.order.client || '').trim();
  const number = (fiche.order.number || '').trim();
  if (!client && !number) return error('Inscris le client ou le numéro de commande.', 400);
  const data = JSON.stringify(fiche);
  const search = normalized(client + '\n' + number);

  if (method === 'POST') {
    if (!idPattern.test(body.id)) return error('Identifiant de fiche invalide.', 400);
    const created = await db.prepare(`
      INSERT INTO textile_orders (organization_id,id,order_number,client,search_text,fiche)
      VALUES (?,?,?,?,?,?) ON CONFLICT(organization_id,id) DO NOTHING RETURNING version
    `).bind(organizationId, body.id, number, client, search, data).first();
    if (created) return json({ id: body.id, version: created.version }, 201);
    const existing = await find(body.id);
    return existing?.fiche === data
      ? json({ id: body.id, version: existing.version })
      : error('Cette fiche existe déjà. Rouvre-la depuis l’historique.', 409);
  }

  if (!Number.isSafeInteger(body.version) || body.version < 1) return error('Version de fiche invalide.', 400);
  const updated = await db.prepare(`
    UPDATE textile_orders
    SET order_number=?,client=?,search_text=?,fiche=?,version=version+1,updated_at=CURRENT_TIMESTAMP
    WHERE organization_id=? AND id=? AND version=? RETURNING version
  `).bind(number, client, search, data, organizationId, id, body.version).first();
  if (updated) return json({ id, version: updated.version });
  const existing = await find(id);
  if (!existing) return error('Fiche introuvable.', 404);
  if (existing.fiche === data) return json({ id, version: existing.version });
  return error('Cette fiche a été modifiée ailleurs. Rouvre la commande pour voir la dernière version.', 409);
}
