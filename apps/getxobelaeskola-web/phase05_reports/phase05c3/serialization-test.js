// Local serialization test. NO database connection. Uses the same pg version (8.19.0) as the VPS.
const fs = require('fs');
const path = require('path');
const { prepareValue } = require('pg/lib/utils');

const dir = __dirname;
const orig = fs.readFileSync(path.join(dir, 'sync-environmental-data.ORIGINAL.js'), 'utf8');

// 1) Build the proposed fix: ONLY the euskalmet_alerts parameter is serialized explicitly.
const target = "['euskalmet_alerts', alerts]";
const count = orig.split(target).length - 1;
if (count !== 1) throw new Error('expected exactly 1 occurrence, found ' + count);
const fixed = orig.replace(target, "['euskalmet_alerts', JSON.stringify(alerts)]");
fs.writeFileSync(path.join(dir, 'sync-environmental-data.PROPOSED.js'), fixed);

// 2) Behaviour of pg parameter preparation (what is actually sent to PostgreSQL as text for $2)
const cases = {
  'empty array': [],
  'array of alert objects': [{ level: 'amarillo', phenomenon: 'viento', text: 'Rachas "fuertes" \\ test' }, { level: 'verde' }],
  'non-array object (control)': { knots: 12.3, station: 'Getxo' },
};
let failures = 0;
const check = (name, cond, detail) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (detail ? ' :: ' + detail : '')); if (!cond) failures++; };
const isValidJson = (s) => { try { JSON.parse(s); return true; } catch { return false; } };

for (const [name, val] of Object.entries(cases)) {
  const before = prepareValue(val);                 // ORIGINAL behaviour
  const after = prepareValue(Array.isArray(val) ? JSON.stringify(val) : val); // PROPOSED for arrays only
  console.log('\n== ' + name);
  console.log('original  ->', before.slice(0, 120), '| valid JSON:', isValidJson(before));
  console.log('proposed  ->', after.slice(0, 120), '| valid JSON:', isValidJson(after));
  if (Array.isArray(val)) {
    check(name + ': ORIGINAL form is not the JSON array', before !== JSON.stringify(val));
    check(name + ': PROPOSED is valid JSON', isValidJson(after));
    check(name + ': PROPOSED round-trips to identical data', JSON.stringify(JSON.parse(after)) === JSON.stringify(val));
    check(name + ': PROPOSED keeps Array.isArray after parse (route.ts filter)', Array.isArray(JSON.parse(after)));
  } else {
    check(name + ': object already serialized as valid JSON by pg (no change needed)', isValidJson(before));
  }
}

// 3) The proposed file differs from the original in exactly one line
const a = orig.split(/\r?\n/), b = fixed.split(/\r?\n/);
const diffs = a.map((l, i) => (l !== b[i] ? i + 1 : 0)).filter(Boolean);
check('PROPOSED differs from ORIGINAL on exactly 1 line', diffs.length === 1 && a.length === b.length, 'line ' + diffs.join(','));
console.log('\n' + (failures === 0 ? 'ALL LOCAL TESTS PASSED' : failures + ' TEST(S) FAILED'));
console.log('Limitation: jsonb parsing by PostgreSQL itself is approximated with JSON.parse; no database was contacted.');
process.exit(failures ? 1 : 0);
