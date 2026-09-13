/**
 * GraphQL operation matching, using the REAL operation names captured from a
 * live device on 2026-09-13:
 *
 *   usePolarisLikeMediaXIGLikeMutation      doc 27182485238052618
 *   usePolarisLikeMediaXIGUnlikeMutation    doc 27345296031770102
 *
 * The case that matters most is the UNLIKE. Its name contains the like name as a
 * near-substring, so a careless matcher treats an undo as a completed action and
 * pays for work that was reversed a second later.
 */
const fs = require('fs');
const path = require('path');

let src = fs.readFileSync(path.join(__dirname, 'src/services/webviewReceipt.js'), 'utf8');
src = src.replace(/export default[\s\S]*$/, '').replace(/export /g, '');
const { parseMessage, buildReceipt } = new Function(
  src + '\nreturn { parseMessage: parseMessage, buildReceipt: buildReceipt };')();

let fail = 0;
const check = (label, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`
    + (ok ? '' : `\n        expected ${JSON.stringify(expected)}\n        actual   ${JSON.stringify(actual)}`));
  if (!ok) fail++;
};

const gql = (op, status) => JSON.stringify({ __ig: true, url: '/api/graphql', status, op });
const okOf = (r) => (r === null ? null : r.ok);

// ── the observed names ─────────────────────────────────────────────────────
check('real LIKE op is accepted',
  okOf(parseMessage(gql('usePolarisLikeMediaXIGLikeMutation', 200), 'like')), true);
check('real UNLIKE op is a confident NO',
  okOf(parseMessage(gql('usePolarisLikeMediaXIGUnlikeMutation', 200), 'like')), false);

// ── a mutation that failed is not a completed action ───────────────────────
check('like op with 400 is a NO',
  okOf(parseMessage(gql('usePolarisLikeMediaXIGLikeMutation', 400), 'like')), false);
check('like op with 429 is INCONCLUSIVE, never a denial',
  parseMessage(gql('usePolarisLikeMediaXIGLikeMutation', 429), 'like'), null);
check('like op with 500 is INCONCLUSIVE',
  parseMessage(gql('usePolarisLikeMediaXIGLikeMutation', 500), 'like'), null);

// ── unrelated GraphQL traffic must not count ───────────────────────────────
check('an unrelated GraphQL op is ignored',
  parseMessage(gql('PolarisPostRouteQuery', 200), 'like'), null);
check('a like op does not satisfy a COMMENT task',
  parseMessage(gql('usePolarisLikeMediaXIGLikeMutation', 200), 'comment'), null);

// ── combo aliasing ─────────────────────────────────────────────────────────
// A combo contains a like, so a like op must COUNT for it. The previous alias
// mapped like_comment to comment-only, and a real like produced a null receipt.
check('like_comment ACCEPTS a like op (it contains one)',
  okOf(parseMessage(gql('usePolarisLikeMediaXIGLikeMutation', 200), 'like_comment')), true);
// ...but it must say WHICH component, so the caller knows the combo is only
// half done. Accepting a like as a finished like_comment paid 14 coins for half
// the work on the very first real payout.
check('a like on like_comment reports component=like, NOT completion',
  parseMessage(gql('usePolarisLikeMediaXIGLikeMutation', 200), 'like_comment').component, 'like');
check('a plain like task reports component=like',
  parseMessage(gql('usePolarisLikeMediaXIGLikeMutation', 200), 'like').component, 'like');
check('like_comment still rejects an unlike',
  okOf(parseMessage(gql('usePolarisLikeMediaXIGUnlikeMutation', 200), 'like_comment')), false);
check('full accepts a like op too',
  okOf(parseMessage(gql('usePolarisLikeMediaXIGLikeMutation', 200), 'full')), true);

// ── legacy REST path still works when no op is present ─────────────────────
const rest = JSON.stringify({ __ig: true, url: '/web/likes/99/like', status: 200 });
check('legacy REST 200 still accepted', okOf(parseMessage(rest, 'like')), true);

// ── the receipt carries the op ─────────────────────────────────────────────
const obs = parseMessage(gql('usePolarisLikeMediaXIGLikeMutation', 200), 'like');
const receipt = buildReceipt(obs);
check('receipt carries the operation name', receipt.op, 'usePolarisLikeMediaXIGLikeMutation');
check('receipt is ok', receipt.ok, true);

console.log(fail ? `\n${fail} FAILURE(S)` : '\nALL GRAPHQL MATCHING CHECKS PASSED');
process.exit(fail ? 1 : 0);
