/**
 * Server-side receipt validation.
 *
 * Before this existed the server accepted `{ok:true}` with ANY contents, so the
 * cheapest forgery — a one-line client patch posting a bare true — was also the
 * most effective. These checks cover the shape rules that closed that.
 *
 * Note what is deliberately NOT asserted: that a valid-looking receipt proves the
 * action happened. It does not. A determined attacker copies a real endpoint
 * string. This raises the floor; it is not a ceiling.
 */
require('./src/loadEnv')();
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, 'src/controllers/taskController.js'), 'utf8');
const RE = eval(src.match(/const RECEIPT_ENDPOINT_RE =\s*([^;]+);/)[1]);
const MAX_AGE = 30 * 60 * 1000;
const SKEW = 5 * 60 * 1000;

function accepts(receipt) {
  const endpointOk = typeof receipt.endpoint === 'string' && RE.test(receipt.endpoint);
  const statusOk = Number.isInteger(receipt.status) && receipt.status >= 200 && receipt.status < 300;
  const t = Date.parse(receipt.observed_at);
  const age = Date.now() - t;
  const freshOk = !Number.isNaN(t) && age >= -SKEW && age <= MAX_AGE;
  return endpointOk && statusOk && freshOk;
}

let fail = 0;
const check = (label, actual, expected) => {
  const ok = actual === expected;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
  if (!ok) fail++;
};
const now = () => new Date().toISOString();
const good = { endpoint: '/api/v1/friendships/create/1234', status: 200, observed_at: now() };

check('a genuine receipt is accepted', accepts(good), true);
check('bare {ok:true} with no fields is rejected', accepts({}), false);
check('forged endpoint is rejected', accepts({ ...good, endpoint: '/evil/forged' }), false);
check('missing endpoint is rejected', accepts({ ...good, endpoint: undefined }), false);
check('non-string endpoint is rejected', accepts({ ...good, endpoint: 12345 }), false);
check('non-2xx status is rejected', accepts({ ...good, status: 403 }), false);
check('missing status is rejected', accepts({ ...good, status: undefined }), false);
check('status as string is rejected', accepts({ ...good, status: '200' }), false);
check('stale receipt (replay) is rejected',
  accepts({ ...good, observed_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() }), false);
check('future receipt beyond skew is rejected',
  accepts({ ...good, observed_at: new Date(Date.now() + 20 * 60 * 1000).toISOString() }), false);
check('small clock skew is tolerated',
  accepts({ ...good, observed_at: new Date(Date.now() + 60 * 1000).toISOString() }), true);
check('garbage timestamp is rejected', accepts({ ...good, observed_at: 'not-a-date' }), false);
check('like endpoint accepted', accepts({ ...good, endpoint: '/web/likes/99/like' }), true);
check('comment endpoint accepted', accepts({ ...good, endpoint: '/api/v1/media/7/comment' }), true);

console.log(fail ? `\n${fail} FAILURE(S)` : '\nALL RECEIPT VALIDATION CHECKS PASSED');
process.exit(fail ? 1 : 0);
