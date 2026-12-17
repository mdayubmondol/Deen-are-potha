// Dashboard → Mobile App: reads and edits the app's MySQL tables listed in config/app-admin.js.
import { appDb, appDbConfigured } from '@/lib/app-db';
import { appResources, getAppResource, can, validateAppRow } from '@/config/app-admin';
import { HttpError } from '@/server/http';

const PAGE_SIZE = 25;
const USERS = appResources.users.table;

// SQL that belongs to one resource (never built from user input)
const COMPUTED = { users: "t.FCM_Token <> '' AS hasPush" };
const FLAGS = { quiz: 't.Right_answer NOT IN (t.Answer_1, t.Answer_2, t.Answer_3, t.Answer_4)' };
const SORTS = {
  users: {
    quiz: 'CAST(t.My_Quiz_Point AS DECIMAL(20,2)) DESC, t.id DESC',
    coins: 'CAST(t.Purchase_Coin AS DECIMAL(20,2)) DESC, t.id DESC',
  },
};

const UNREACHABLE = new Set(['ETIMEDOUT', 'ECONNREFUSED', 'ECONNRESET', 'ENOTFOUND', 'EAI_AGAIN', 'PROTOCOL_CONNECTION_LOST']);

async function run(sql, params = []) {
  if (!appDbConfigured()) throw new HttpError(503, 'The app database is not set up. Add the APP_DB_… values to .env.');
  try {
    const [result] = await appDb().query(sql, params);
    return result;
  } catch (error) {
    if (error.code === 'ER_ACCESS_DENIED_ERROR' || error.code === 'ER_HOST_NOT_PRIVILEGED') {
      console.error('App database refused the login:', error.message);
      const ip = error.message.match(/@'([^']+)'/)?.[1];
      throw new HttpError(503, `The app database refused the connection. In Hostinger → Databases → External connections, allow this server’s IP${ip ? ` (${ip})` : ''}, or check APP_DB_PASS.`);
    }
    if (UNREACHABLE.has(error.code)) throw new HttpError(503, 'The app database can’t be reached right now. Please try again.');
    if (error.code === 'ER_DATA_TOO_LONG') throw new HttpError(400, 'One of the values is too long.');
    throw error;
  }
}

function resourceOf(slug) {
  const resource = getAppResource(slug);
  if (!resource) throw new HttpError(404, 'Not found.');
  return resource;
}

function idOf(value) {
  if (!/^\d{1,10}$/.test(String(value))) throw new HttpError(400, 'Invalid id.');
  return Number(value);
}

const columnsOf = (resource) => resource.fields.map((f) => f.key);
const likeTerm = (s) => `%${s.replace(/[\\%_]/g, '\\$&')}%`;

// SELECT … FROM for one resource, with the app user's name and email where the table points to a user
function selectFrom(slug, resource) {
  const join = resource.userColumn;
  const select = ['t.id', ...columnsOf(resource).map(() => 't.??')];
  if (COMPUTED[slug]) select.push(COMPUTED[slug]);
  if (join) select.push('t.?? AS userId', 'u.Name AS userName', 'u.Email AS userEmail');
  return {
    select: `SELECT ${select.join(', ')}`,
    selectParams: [...columnsOf(resource), ...(join ? [join] : [])],
    from: `FROM ?? t${join ? ' LEFT JOIN ?? u ON u.id = t.??' : ''}`,
    fromParams: [resource.table, ...(join ? [USERS, join] : [])],
  };
}

export async function listAppRows(slug, { page = 1, search = '', filter = '', sort = '', flagged = false } = {}) {
  const resource = resourceOf(slug);
  const { select, selectParams, from, fromParams } = selectFrom(slug, resource);
  const where = [];
  const params = [];
  const term = String(search).trim().slice(0, 100);
  if (term) {
    const columns = resource.search || columnsOf(resource);
    const parts = columns.map(() => 't.?? LIKE ?');
    columns.forEach((c) => params.push(c, likeTerm(term)));
    if (resource.userColumn) {
      parts.push('u.Name LIKE ?', 'u.Email LIKE ?');
      params.push(likeTerm(term), likeTerm(term));
    }
    if (/^\d{1,10}$/.test(term)) {
      parts.push('t.id = ?');
      params.push(Number(term));
    }
    where.push(`(${parts.join(' OR ')})`);
  }
  const filterField = resource.fields.find((f) => f.filter);
  if (filter && filterField) {
    where.push('t.?? = ?');
    params.push(filterField.key, String(filter));
  }
  if (flagged && FLAGS[slug]) where.push(FLAGS[slug]);
  const whereSql = where.length ? ` WHERE ${where.join(' AND ')}` : '';
  const sorts = SORTS[slug] || {};
  const order = Object.hasOwn(sorts, sort) ? sorts[sort] : `t.id ${resource.order === 'asc' ? 'ASC' : 'DESC'}`;

  const [items, [{ total }], flaggedRows] = await Promise.all([
    run(`${select} ${from}${whereSql} ORDER BY ${order} LIMIT ? OFFSET ?`, [...selectParams, ...fromParams, ...params, PAGE_SIZE, (page - 1) * PAGE_SIZE]),
    run(`SELECT COUNT(*) AS total ${from}${whereSql}`, [...fromParams, ...params]),
    FLAGS[slug] ? run(`SELECT COUNT(*) AS total FROM ?? t WHERE ${FLAGS[slug]}`, [resource.table]) : null,
  ]);
  return { items, total, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)), ...(flaggedRows && { flagged: flaggedRows[0].total }) };
}

async function getRow(slug, resource, id) {
  const { select, selectParams, from, fromParams } = selectFrom(slug, resource);
  const [row] = await run(`${select} ${from} WHERE t.id = ?`, [...selectParams, ...fromParams, id]);
  if (!row) throw new HttpError(404, `This ${resource.item} no longer exists.`);
  return row;
}

// Only known, editable columns, as trimmed strings (every app column is text)
function cleanValues(resource, input) {
  const out = {};
  if (!input || typeof input !== 'object') return out;
  for (const f of resource.fields) {
    if (f.readOnly || !Object.hasOwn(input, f.key)) continue;
    const v = input[f.key];
    if (typeof v !== 'string' && typeof v !== 'number') throw new HttpError(400, `${f.label} is not valid.`);
    out[f.key] = String(v).trim();
  }
  return out;
}

function check(resource, values, keys) {
  const problem = validateAppRow(resource, values, keys);
  if (problem) throw new HttpError(400, problem);
}

export async function createAppRow(slug, body) {
  const resource = resourceOf(slug);
  if (!can.create(resource)) throw new HttpError(403, `A new ${resource.item} can’t be added here.`);
  const values = cleanValues(resource, body.values);
  for (const key of columnsOf(resource)) values[key] ??= ''; // columns are NOT NULL without a default
  check(resource, values);
  const { insertId } = await run('INSERT INTO ?? SET ?', [resource.table, values]);
  return getRow(slug, resource, insertId);
}

// body = { changes, original }: only the changed columns are written, and only if they still hold the value
// the admin saw — the app keeps changing points and coins, and a stale form must not overwrite them.
export async function updateAppRow(slug, rawId, body) {
  const resource = resourceOf(slug);
  if (!can.update(resource)) throw new HttpError(403, `This ${resource.item} can’t be edited.`);
  const id = idOf(rawId);
  const changes = cleanValues(resource, body.changes);
  const keys = Object.keys(changes);
  const row = await getRow(slug, resource, id);
  if (!keys.length) return row;
  check(resource, { ...row, ...changes }, keys);
  const guards = keys.map((key) => {
    if (typeof body.original?.[key] !== 'string') throw new HttpError(400, 'The original values are missing. Reload the page and try again.');
    return [key, body.original[key]];
  });
  const result = await run(`UPDATE ?? SET ? WHERE id = ?${guards.map(() => ' AND BINARY ?? = BINARY ?').join('')}`, [resource.table, changes, id, ...guards.flat()]);
  if (!result.affectedRows) throw new HttpError(409, `This ${resource.item} was changed in the meantime. Close it, check the new values and try again.`);
  return getRow(slug, resource, id);
}

export async function deleteAppRow(slug, rawId) {
  const resource = resourceOf(slug);
  if (!can.remove(resource)) throw new HttpError(403, `This ${resource.item} can’t be deleted.`);
  const id = idOf(rawId);
  const result = await run('DELETE FROM ?? WHERE id = ?', [resource.table, id]);
  if (!result.affectedRows) throw new HttpError(404, `This ${resource.item} no longer exists.`);
}

const monthKey = (d) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;

export async function getAppOverview() {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1))));
  const purchases = appResources.purchases.table;
  const slugs = Object.keys(appResources);

  const [users, sales, byMonth, feedbackTypes, counts, quizIssues, recentFeedback, recentPurchases] = await Promise.all([
    run("SELECT COUNT(*) AS total, SUM(FCM_Token <> '') AS push FROM ??", [USERS]),
    run(
      "SELECT SUM(Status = 'SUCCESS') AS paid, SUM(Status = 'REFUNDED') AS refunded, SUM(IF(Status = 'SUCCESS', CAST(How_Much_Point AS DECIMAL(20,2)), 0)) AS credits FROM ??",
      [purchases]
    ),
    run("SELECT LEFT(purchaseDate, 7) AS month, COUNT(*) AS count FROM ?? WHERE Status = 'SUCCESS' AND purchaseDate >= ? GROUP BY month", [purchases, months[0]]),
    run('SELECT Type AS type, COUNT(*) AS count FROM ?? GROUP BY Type ORDER BY count DESC', [appResources.feedback.table]),
    run(slugs.map(() => 'SELECT ? AS slug, COUNT(*) AS count FROM ??').join(' UNION ALL '), slugs.flatMap((s) => [s, appResources[s].table])),
    run(`SELECT COUNT(*) AS total FROM ?? t WHERE ${FLAGS.quiz}`, [appResources.quiz.table]),
    listAppRows('feedback'),
    listAppRows('purchases'),
  ]);
  const monthCounts = Object.fromEntries(byMonth.map((m) => [m.month, m.count]));
  return {
    users: users[0].total,
    push: Number(users[0].push || 0),
    purchases: { paid: Number(sales[0].paid || 0), refunded: Number(sales[0].refunded || 0), credits: Number(sales[0].credits || 0) },
    monthlyPurchases: months.map((month) => ({ month, count: monthCounts[month] || 0 })),
    feedbackTypes,
    counts: Object.fromEntries(counts.map((c) => [c.slug, c.count])),
    quizIssues: quizIssues[0].total,
    recentFeedback: recentFeedback.items.slice(0, 5),
    recentPurchases: recentPurchases.items.slice(0, 6),
  };
}
