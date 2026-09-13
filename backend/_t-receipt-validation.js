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
const OP_RE = eval(src.match(/const RECEIPT_OP_RE =\s*([^;]+);/)[1]);
const OP_NEG_RE = eval(src.match(/const RECEIPT_OP_NEGATIVE_RE =\s*([^;]+);/)[1]);
const MAX_AGE = 30 * 60 * 1000;
const SKEW = 5 * 60 * 1000;

function accepts(receipt) {
  const endpointOk = typeof receipt.endpoint === 'string' && RE.test(receipt.endpoint);
  const isGraphql = typeof receipt.endpoint === 'string' && /graphql/i.test(receipt.endpoint);
  const op = typeof receipt.op === 'string' ? receipt.op : '';
  const opOk = isGraphql ? (OP_RE.test(op) && !OP_NEG_RE.test(op)) : true;
  const statusOk = Number.isInteger(receipt.status) && receipt.status >= 200 && receipt.status < 300;
  const t = Date.parse(receipt.observed_at);
  const age = Date.now() - t;
  const freshOk = !Number.isNaN(t) && age >= -SKEW && age <= MAX_AGE;
  return endpointOk && opOk && statusOk && freshOk;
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


// ── GraphQL receipts ───────────────────────────────────────────────────────
// Instagram's web client performs every action as POST /api/graphql, so the
// endpoint alone is worthless -- it is satisfied by any page load. The operation
// name is what carries the information.
const gqlGood = { endpoint: '/api/graphql', op: 'usePolarisLikeMediaXIGLikeMutation',
                  status: 200, observed_at: now() };
check('real GraphQL like receipt accepted', accepts(gqlGood), true);
check('GraphQL with NO op rejected (a page load would pass otherwise)',
  accepts({ ...gqlGood, op: undefined }), false);
check('GraphQL with an unrelated op rejected',
  accepts({ ...gqlGood, op: 'PolarisPostRouteQuery' }), false);
check('GraphQL UNLIKE rejected -- an undo is not a completion',
  accepts({ ...gqlGood, op: 'usePolarisLikeMediaXIGUnlikeMutation' }), false);
check('GraphQL unfollow rejected',
  accepts({ ...gqlGood, op: 'PolarisUnfollowMutation' }), false);
check('stale GraphQL receipt still rejected',
  accepts({ ...gqlGood, observed_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString() }), false);
// The REAL comment operation, captured from a device. Every guess was wrong
// (PolarisCommentMutation / XIGCommentMutation / AddCommentMutation), which is
// why these are captured rather than reasoned about.
check('real comment op accepted',
  accepts({ endpoint: '/api/graphql', op: 'PolarisPostCommentInputRevampedMutation',
            status: 200, observed_at: now() }), true);
check('the comments QUERY is not a comment action',
  accepts({ endpoint: '/api/graphql', op: 'PolarisPostCommentsContainerQuery',
            status: 200, observed_at: now() }), false);
check('deleting a comment is rejected',
  accepts({ endpoint: '/api/graphql', op: 'PolarisDeleteCommentMutation',
            status: 200, observed_at: now() }), false);

check('legacy REST receipt needs no op',
  accepts({ endpoint: '/api/v1/friendships/create/1234', status: 200, observed_at: now() }), true);


// ── Combo completeness ─────────────────────────────────────────────────────
// The bug the user caught on the first real payout: a like_comment task paid its
// full 14 coins for a bare like. Half the work, full price.
// Mirrors TASK_COMPONENTS in taskController. Inlined rather than parsed out of
// the source: extracting it with a regex was itself a source of breakage.
const TASK_COMPONENTS = {
  follow: ['follow'], like: ['like'], comment: ['comment'],
  like_comment: ['like', 'comment'], full: ['follow', 'like', 'comment'],
};
const complete = (taskType, claimed) => {
  const required = TASK_COMPONENTS[taskType] || [];
  return required.filter((c) => !claimed.includes(c)).length === 0;
};

check('like_comment with ONLY a like is INCOMPLETE', complete('like_comment', ['like']), false);
check('like_comment with ONLY a comment is INCOMPLETE', complete('like_comment', ['comment']), false);
check('like_comment with BOTH is complete', complete('like_comment', ['like', 'comment']), true);
check('full needs all three', complete('full', ['like', 'comment']), false);
check('full with all three is complete', complete('full', ['follow', 'like', 'comment']), true);
check('a plain like task needs only a like', complete('like', ['like']), true);
check('a plain like task with no components is incomplete', complete('like', []), false);
check('extra components do not break completeness', complete('like', ['like', 'comment']), true);

console.log(fail ? `\n${fail} FAILURE(S)` : '\nALL RECEIPT VALIDATION CHECKS PASSED');
process.exit(fail ? 1 : 0);
