const fs = require('fs');
const path = require('path');

const OUT_DIR = __dirname;
const ENV_PATH = path.resolve(__dirname, '../../.env.local');

function getStripeTestKey() {
  let key = process.env.STRIPE_SECRET_KEY || '';
  if (!key && fs.existsSync(ENV_PATH)) {
    const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      if (line.startsWith('STRIPE_SECRET_KEY=')) {
        key = line.slice('STRIPE_SECRET_KEY='.length).trim().replace(/^['"]|['"]$/g, '');
        break;
      }
    }
  }
  if (!key.startsWith('sk_test_')) {
    throw new Error('STRIPE_SECRET_KEY is missing or NOT a TEST key (sk_test_). Aborting.');
  }
  return key;
}

async function stripeGetAll(endpoint, key) {
  const items = [];
  let startingAfter = null;
  while (true) {
    const url = new URL(`https://api.stripe.com/v1/${endpoint}`);
    url.searchParams.set('limit', '100');
    if (startingAfter) url.searchParams.set('starting_after', startingAfter);

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${key}`
      }
    });
    const data = await res.json();
    if (!res.ok) {
      return { status: 'ERROR', httpStatus: res.status, error: data.error?.message || 'Stripe API error', items: [] };
    }
    if (Array.isArray(data.data)) {
      items.push(...data.data);
    }
    if (!data.has_more || !data.data || data.data.length === 0) break;
    startingAfter = data.data[data.data.length - 1].id;
  }
  return { status: items.length === 0 ? 'VERIFIED_EMPTY' : 'POPULATED', httpStatus: 200, items };
}

function toCsv(products, prices) {
  const esc = v => {
    if (v === null || v === undefined) return '';
    const s = String(v).replace(/"/g, '""');
    return /[",\n\r]/.test(s) ? `"${s}"` : s;
  };
  const headers = ['product_id', 'product_name', 'product_active', 'price_id', 'unit_amount_eur', 'currency', 'billing_type', 'recurring_interval', 'price_active', 'images_count'];
  const lines = [headers.join(',')];
  const pricesByProd = new Map();
  for (const p of prices) {
    const list = pricesByProd.get(p.product) || [];
    list.push(p);
    pricesByProd.set(p.product, list);
  }
  for (const prod of products) {
    const pList = pricesByProd.get(prod.id) || [null];
    for (const pr of pList) {
      lines.push([
        prod.id,
        prod.name,
        prod.active,
        pr ? pr.id : '',
        pr && pr.unit_amount != null ? (pr.unit_amount / 100).toFixed(2) : '',
        pr ? pr.currency : '',
        pr ? pr.type : '',
        pr && pr.recurring ? pr.recurring.interval : '',
        pr ? pr.active : '',
        Array.isArray(prod.images) ? prod.images.length : 0
      ].map(esc).join(','));
    }
  }
  return lines.join('\n') + '\n';
}

async function main() {
  const key = getStripeTestKey();
  const [productsRes, pricesRes, webhooksRes] = await Promise.all([
    stripeGetAll('products', key),
    stripeGetAll('prices', key),
    stripeGetAll('webhook_endpoints', key)
  ]);

  const sanitizedWebhooks = webhooksRes.items.map(w => ({
    id: w.id,
    url: w.url,
    status: w.status,
    enabled_events: w.enabled_events,
    api_version: w.api_version,
    description: w.description || null
  }));

  const output = {
    mission: 'MISSION_11D',
    mode: 'TEST_SANDBOX',
    extracted_at: new Date().toISOString(),
    products: { status: productsRes.status, count: productsRes.items.length, error: productsRes.error || null, items: productsRes.items },
    prices: { status: pricesRes.status, count: pricesRes.items.length, error: pricesRes.error || null, items: pricesRes.items },
    webhooks: { status: webhooksRes.status, count: sanitizedWebhooks.length, error: webhooksRes.error || null, items: sanitizedWebhooks }
  };

  fs.writeFileSync(path.join(OUT_DIR, 'MISSION_11D_STRIPE_SANDBOX_CATALOG.json'), JSON.stringify(output, null, 2));
  fs.writeFileSync(path.join(OUT_DIR, 'MISSION_11D_STRIPE_SANDBOX_CATALOG.csv'), toCsv(productsRes.items, pricesRes.items));

  console.log(`Products: ${productsRes.status} (${productsRes.items.length})`);
  console.log(`Prices: ${pricesRes.status} (${pricesRes.items.length})`);
  console.log(`Webhooks: ${webhooksRes.status} (${sanitizedWebhooks.length})`);
}

main().catch(err => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
