/**
 * The injected script must be VALID JAVASCRIPT.
 *
 * It is built inside a template literal, and the template consumes backslashes
 * before the browser ever sees them. The api-path filter regex collapsed into a
 * line beginning with two slashes, which JavaScript reads as a COMMENT. That one
 * character broke the ENTIRE script: window.__igHooked was never set, no hooks
 * were installed, and every verification silently returned a null receipt with no
 * error logged anywhere. It took a bridge probe reporting hooked=false to find.
 *
 * Plain node, no jest: this repo's jest preset does not resolve here, and a check
 * that cannot be run is worth nothing.
 *
 *   node _t-injected.js
 */
const fs = require('fs');
const path = require('path');

let src = fs.readFileSync(path.join(__dirname, 'src/services/webviewReceipt.js'), 'utf8');
src = src.replace(/export default[\s\S]*$/, '').replace(/export /g, '');
const buildInjectedJS = new Function(src + '\nreturn buildInjectedJS;')();

let fail = 0;
const check = (label, ok, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok || !detail ? '' : '\n        ' + detail}`);
  if (!ok) fail++;
};

for (const taskType of ['follow', 'like', 'comment', 'like_comment', 'full']) {
  for (const debug of [false, true]) {
    const js = buildInjectedJS(taskType, { debug });
    let ok = true, err = '';
    try { new Function(js); } catch (e) { ok = false; err = e.message; }
    check(`valid JS: ${taskType} debug=${debug}`, ok, err);
  }
}

// A regex that collapsed into a comment is the exact failure above.
const js = buildInjectedJS('follow', { debug: true });
const suspect = js.split('\n').filter(
  (l) => /\.test\(/.test(l) && /\/\//.test(l) && !/^\s*\/\//.test(l));
check('no collapsed regex turned into a comment', suspect.length === 0, suspect.join(' | '));

check('hook guard present', js.includes('__igHooked'));
check('heartbeat present', js.includes('__igHello'));

console.log(fail ? `\n${fail} FAILURE(S)` : '\nALL INJECTED SCRIPT CHECKS PASSED');
process.exit(fail ? 1 : 0);
