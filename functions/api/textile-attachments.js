const fileLimit = 8 * 1024 * 1024;
const chunkSize = 32 * 1024;
const maxFiles = 12;
const mimeByKind = { proof: ['image/png', 'image/jpeg'], quote: ['application/pdf'] };
const extensions = { 'image/png': '.png', 'image/jpeg': '.jpg', 'application/pdf': '.pdf' };
const json = (value, status = 200) => Response.json(value, { status, headers: { 'cache-control': 'no-store' } });
const problem = (error, status) => json({ error }, status);

async function init(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS textile_attachments (
      organization_id INTEGER NOT NULL, order_id TEXT NOT NULL, id TEXT NOT NULL,
      kind TEXT NOT NULL, name TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (organization_id, order_id, id)
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS textile_attachment_chunks (
      organization_id INTEGER NOT NULL, order_id TEXT NOT NULL, attachment_id TEXT NOT NULL,
      part INTEGER NOT NULL, data TEXT NOT NULL,
      PRIMARY KEY (organization_id, order_id, attachment_id, part),
      FOREIGN KEY (organization_id, order_id, attachment_id)
        REFERENCES textile_attachments (organization_id, order_id, id) ON DELETE CASCADE
    )`)
  ]);
}

async function readFile(request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks = [];
  let received = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > fileLimit) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const file = new Uint8Array(received);
  let offset = 0;
  for (const part of chunks) {
    file.set(part, offset);
    offset += part.byteLength;
  }
  return file;
}

function hasSignature(file, mime) {
  const bytes = {
    'image/png': [137, 80, 78, 71, 13, 10, 26, 10],
    'image/jpeg': [255, 216, 255],
    'application/pdf': [37, 80, 68, 70, 45]
  };
  return bytes[mime].every((value, index) => file[index] === value);
}

function disposition(file, download) {
  const fallback = file.name.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\w. -]/g, '_');
  const encoded = encodeURIComponent(file.name).replace(/['()*]/g, character =>
    '%' + character.charCodeAt(0).toString(16).toUpperCase()
  );
  return (download ? 'attachment' : 'inline') + '; filename="' + fallback + '"; filename*=UTF-8\'\'' + encoded;
}

export async function handleTextileAttachments(request, db, org, orderId, attachmentId) {
  const url = new URL(request.url);
  const method = request.method;
  if (!(method === 'GET' || (method === 'POST' && !attachmentId) || (method === 'DELETE' && attachmentId))) {
    return problem('Méthode non autorisée.', 405);
  }
  if (method !== 'GET' && request.headers.get('origin') !== url.origin) {
    return problem('Requête non autorisée.', 403);
  }
  const order = await db.prepare('SELECT 1 FROM textile_orders WHERE organization_id=? AND id=?').bind(org, orderId).first();
  if (!order) return problem('Fiche introuvable.', 404);
  await init(db);

  if (method === 'GET' && !attachmentId) {
    const { results = [] } = await db.prepare(`
      SELECT id,kind,name,mime,size FROM textile_attachments
      WHERE organization_id=? AND order_id=? ORDER BY created_at,id
    `).bind(org, orderId).all();
    return json({ files: results });
  }
  if (method === 'POST') {
    const kind = url.searchParams.get('kind');
    const mime = request.headers.get('content-type');
    if (!Object.hasOwn(mimeByKind, kind) || !mimeByKind[kind].includes(mime)) {
      return problem('Choisis une épreuve PNG ou JPEG, ou une soumission PDF.', 415);
    }
    if (Number(request.headers.get('content-length')) > fileLimit) return problem('Limite de 8 Mo par fichier.', 413);
    const file = await readFile(request);
    if (!file) return problem('Limite de 8 Mo par fichier.', 413);
    if (!hasSignature(file, mime)) return problem('Le contenu ne correspond pas au format du fichier.', 415);
    const originalName = (url.searchParams.get('name') || '').split(/[/\\]/).pop();
    const basename = Array.from(originalName.replace(/\.[^.]*$/, '').replace(/\p{C}/gu, '').trim()).slice(0, 100).join('');
    const name = (basename || (kind === 'proof' ? 'Épreuve' : 'Soumission')) + extensions[mime];
    const id = crypto.randomUUID();
    const queries = [db.prepare(`
      INSERT INTO textile_attachments (organization_id,order_id,id,kind,name,mime,size)
      SELECT ?,?,?,?,?,?,? WHERE
        (SELECT COUNT(*) FROM textile_attachments WHERE organization_id=? AND order_id=?) < ?
    `).bind(org, orderId, id, kind, name, mime, file.byteLength, org, orderId, maxFiles)];

    // D1 limite la taille d’une ligne. Les morceaux sont écrits avec leur fiche dans la même transaction.
    const statement = db.prepare(`
      INSERT INTO textile_attachment_chunks (organization_id,order_id,attachment_id,part,data)
      SELECT ?,?,?,?,? WHERE EXISTS (
        SELECT 1 FROM textile_attachments WHERE organization_id=? AND order_id=? AND id=?
      )
    `);
    // Encode une tranche bornée par appel et regroupe les tranches encodées en lignes de 512 Kio.
    const rowSize = chunkSize * 16;
    for (let start = 0; start < file.length; start += rowSize) {
      let data = '';
      const end = Math.min(start + rowSize, file.length);
      for (let offset = start; offset < end; offset += chunkSize) {
        data += String.fromCharCode(...file.subarray(offset, Math.min(end, offset + chunkSize)));
      }
      queries.push(statement.bind(org, orderId, id, start / rowSize, btoa(data), org, orderId, id));
    }
    const [created] = await db.batch(queries);
    if (created.meta.changes !== 1) return problem('Cette fiche contient déjà 12 fichiers.', 409);
    return json({ id, kind, name, mime, size: file.byteLength }, 201);
  }

  const metadata = await db.prepare(`
    SELECT name,mime,size,kind FROM textile_attachments WHERE organization_id=? AND order_id=? AND id=?
  `).bind(org, orderId, attachmentId).first();
  if (!metadata) return problem('Fichier introuvable.', 404);

  if (method === 'DELETE') {
    await db.batch([
      db.prepare('DELETE FROM textile_attachment_chunks WHERE organization_id=? AND order_id=? AND attachment_id=?').bind(org, orderId, attachmentId),
      db.prepare('DELETE FROM textile_attachments WHERE organization_id=? AND order_id=? AND id=?').bind(org, orderId, attachmentId)
    ]);
    return json({ ok: true });
  }

  const { results = [] } = await db.prepare(`
    SELECT data FROM textile_attachment_chunks
    WHERE organization_id=? AND order_id=? AND attachment_id=? ORDER BY part
  `).bind(org, orderId, attachmentId).all();
  const file = new Uint8Array(metadata.size);
  let offset = 0;
  for (const part of results) {
    const binary = atob(part.data);
    for (let i = 0; i < binary.length; i++) file[offset++] = binary.charCodeAt(i);
  }
  if (offset !== metadata.size) return problem('Le fichier est temporairement indisponible.', 503);
  return new Response(file, { headers: {
    'content-type': metadata.mime,
    'content-disposition': disposition(metadata, metadata.kind === 'quote' || url.searchParams.has('download')),
    'cache-control': 'private, no-store',
    'content-security-policy': "sandbox; default-src 'none'",
    'cross-origin-resource-policy': 'same-origin',
    'x-content-type-options': 'nosniff',
    'x-robots-tag': 'noindex, nofollow'
  } });
}
