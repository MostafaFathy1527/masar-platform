// SCORM 1.2 sanity check without an LMS (dev only).
//
//   node scripts/scorm-harness.mjs dist/scorm/masar-cs-01-en-scorm12.zip [--port 3210]
//
// Opens the zip the way an LMS would: reads imsmanifest.xml from its root,
// finds the launch file of the first SCO, and serves it inside a frame on a
// page that carries a fake SCORM 1.2 API (window.API). Every call the lesson
// makes is logged on the page and in this terminal, checked against the 1.2
// data model (vocabulary, read-only and write-only elements, call order), and
// anything an LMS would refuse is marked. The stored values survive "Close"
// and "Launch again", so a second visit can be checked too.
//
// It serves only what is in the zip, on 127.0.0.1, and touches no database.
// It is not an LMS: it does not prove a given LMS accepts the package.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { inflateRawSync } from 'node:zlib'

const args = process.argv.slice(2)
const zipPath = args.find((a) => !a.startsWith('--'))
const portAt = args.indexOf('--port')
const port = portAt >= 0 ? Number(args[portAt + 1]) : 3210
if (!zipPath) {
  console.error('usage: node scripts/scorm-harness.mjs <package.zip> [--port 3210]')
  process.exit(2)
}

/** Entries of a zip, read from its central directory (stored or deflated). */
export function readZip(buf) {
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))
  if (end < 0) throw new Error('not a zip: no end-of-central-directory record')
  const count = buf.readUInt16LE(end + 10)
  let p = buf.readUInt32LE(end + 16)
  const files = new Map()
  for (let i = 0; i < count; i++) {
    const method = buf.readUInt16LE(p + 10)
    const size = buf.readUInt32LE(p + 20)
    const n = buf.readUInt16LE(p + 28)
    const extra = buf.readUInt16LE(p + 30)
    const comment = buf.readUInt16LE(p + 32)
    const local = buf.readUInt32LE(p + 42)
    const name = buf.subarray(p + 46, p + 46 + n).toString('utf-8')
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28)
    const raw = buf.subarray(start, start + size)
    files.set(name, method === 0 ? raw : inflateRawSync(raw))
    p += 46 + n + extra + comment
  }
  return files
}

const files = readZip(readFileSync(zipPath))
const problems = []
if (!files.has('imsmanifest.xml')) {
  console.error('imsmanifest.xml is not at the root of the zip: an LMS would reject this package')
  process.exit(1)
}
const manifest = files.get('imsmanifest.xml').toString('utf-8')
if (!/<schemaversion>\s*1\.2\s*<\/schemaversion>/.test(manifest)) problems.push('manifest does not declare schemaversion 1.2')
const sco = manifest.match(/<resource\b[^>]*adlcp:scormtype="sco"[^>]*>/i)
const launch = sco?.[0].match(/\bhref="([^"]+)"/)?.[1]
if (!launch) {
  console.error('no <resource adlcp:scormtype="sco" href="..."> in the manifest')
  process.exit(1)
}
if (!files.has(launch)) {
  console.error(`the manifest launches ${launch}, which is not in the zip`)
  process.exit(1)
}
for (const m of manifest.matchAll(/<file\s+href="([^"]+)"/g)) {
  if (!files.has(m[1])) problems.push(`manifest lists ${m[1]}, which is not in the zip`)
}
const title = manifest.match(/<organization\b[\s\S]*?<title>([^<]*)<\/title>/)?.[1] ?? ''

const PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>SCORM 1.2 harness</title>
<style>
body{margin:0;font:14px/1.45 system-ui,sans-serif;display:grid;grid-template-columns:1fr 1fr;height:100vh}
iframe{width:100%;height:100%;border:0;border-inline-end:1px solid #ccc}
aside{overflow:auto;padding:10px 14px}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #e3e3e3;padding:3px 6px;text-align:start;vertical-align:top;font-family:ui-monospace,monospace;font-size:12px}
.bad td{background:#fde8e8}button{font:inherit;margin-inline-end:6px}h2{font-size:14px;margin:14px 0 4px}
</style></head><body>
<iframe id="sco" title="SCO"></iframe>
<aside>
<p><strong>SCORM 1.2 harness</strong> · <span id="pkg"></span></p>
<p><button id="close">Close the lesson</button><button id="again">Launch again</button></p>
<h2>Summary</h2><pre id="summary"></pre>
<h2>Problems (<span id="nbad">0</span>)</h2><ul id="bad"></ul>
<h2>Calls</h2><table><thead><tr><th>#</th><th>call</th><th>arguments</th><th>returns</th><th>error</th></tr></thead><tbody id="log"></tbody></table>
</aside>
<script>
(function () {
  var LAUNCH = ${JSON.stringify('/sco/' + launch)}, PRE = ${JSON.stringify(problems)};
  document.getElementById('pkg').textContent = ${JSON.stringify(`${title} · launch file: ${launch}`)};
  // What an LMS hands a first-time learner.
  var store = { 'cmi.core.student_id': 'learner-1', 'cmi.core.student_name': 'Learner, Test',
    'cmi.core.lesson_status': 'not attempted', 'cmi.core.entry': 'ab-initio', 'cmi.core.credit': 'credit',
    'cmi.core.lesson_mode': 'normal', 'cmi.core.total_time': '0000:00:00.00', 'cmi.core.lesson_location': '',
    'cmi.suspend_data': '', 'cmi.launch_data': '', 'cmi.interactions._count': '0' };
  var state = 'not initialized', err = '0', n = 0, bad = [], launches = 0, dirty = false, madeIn = {};
  var READ_ONLY = /^cmi\\.core\\.(student_id|student_name|credit|entry|total_time|lesson_mode|_children)$|^cmi\\.launch_data$|_count$|_children$/;
  var WRITE_ONLY = /^cmi\\.core\\.(exit|session_time)$|^cmi\\.interactions\\.\\d+\\./;
  var VOCAB = {
    'cmi.core.lesson_status': ['passed', 'completed', 'failed', 'incomplete', 'browsed'],
    'cmi.core.exit': ['time-out', 'suspend', 'logout', '']
  };
  var I_TYPE = ['true-false', 'choice', 'fill-in', 'matching', 'performance', 'sequencing', 'likert', 'numeric'];
  var I_RESULT = ['correct', 'wrong', 'unanticipated', 'neutral'];
  var ERR = { 0: 'No error', 101: 'General exception', 201: 'Invalid argument error', 301: 'Not initialized',
    401: 'Not implemented error', 403: 'Element is read only', 404: 'Element is write only', 405: 'Incorrect data type' };
  function problem(msg) { bad.push(msg); var li = document.createElement('li'); li.textContent = msg;
    document.getElementById('bad').appendChild(li); document.getElementById('nbad').textContent = bad.length; }
  PRE.forEach(problem);
  function row(fn, a, ret) {
    n++; var tr = document.createElement('tr'); if (err !== '0') tr.className = 'bad';
    [n, fn, a.map(function (x) { return JSON.stringify(x); }).join(', '), JSON.stringify(ret), err === '0' ? '' : err + ' ' + ERR[err]]
      .forEach(function (c) { var td = document.createElement('td'); td.textContent = c; tr.appendChild(td); });
    document.getElementById('log').appendChild(tr);
    if (err !== '0') problem('call ' + n + ' ' + fn + '(' + a.join(', ') + ') → error ' + err + ' ' + ERR[err]);
    summary();
    fetch('/log', { method: 'POST', body: JSON.stringify({ n: n, launch: launches, fn: fn, args: a, ret: ret, err: err }) });
    return ret;
  }
  function summary() {
    var keys = Object.keys(store).filter(function (k) { return !/^cmi\\.core\\.(student|credit|entry|lesson_mode)|launch_data|suspend_data|lesson_location/.test(k); }).sort();
    document.getElementById('summary').textContent = 'API state: ' + state + ' · launches: ' + launches +
      ' · uncommitted changes: ' + (dirty ? 'YES' : 'no') + '\\n' +
      keys.map(function (k) { return k + ' = ' + JSON.stringify(store[k]); }).join('\\n');
  }
  function checkSet(k, v) {
    if (typeof v !== 'string') return '405';
    if (READ_ONLY.test(k)) return '403';
    if (VOCAB[k]) return VOCAB[k].indexOf(v) >= 0 ? '0' : '405';
    if (/^cmi\\.core\\.score\\.(raw|min|max)$/.test(k)) return /^\\d+(\\.\\d+)?$/.test(v) && Number(v) <= 100 ? '0' : '405';
    if (k === 'cmi.core.session_time') return /^[0-9]{2,4}:[0-9]{2}:[0-9]{2}(\\.[0-9]{1,2})?$/.test(v) && Number(v.split(':')[2]) < 60 ? '0' : '405';
    if (k === 'cmi.core.lesson_location') return v.length <= 255 ? '0' : '405';
    if (k === 'cmi.suspend_data') return v.length <= 4096 ? '0' : '405';
    var m = k.match(/^cmi\\.interactions\\.(\\d+)\\.(id|type|student_response|result|time|latency|weighting)$/);
    if (m) {
      var count = Number(store['cmi.interactions._count']), i = Number(m[1]);
      if (i > count) return '201'; // indexes must be used in order, no gaps
      if (i === count) { store['cmi.interactions._count'] = String(count + 1); madeIn[i] = launches; }
      else if (madeIn[i] !== launches && m[2] === 'id')
        problem('interaction ' + i + ' from visit ' + madeIn[i] + ' is overwritten in visit ' + launches + ' (start from cmi.interactions._count)');
      if (m[2] === 'id') return /^[A-Za-z0-9_-]{1,255}$/.test(v) ? '0' : '405';
      if (m[2] === 'type') return I_TYPE.indexOf(v) >= 0 ? '0' : '405';
      if (m[2] === 'result') return I_RESULT.indexOf(v) >= 0 || /^-?\\d+(\\.\\d+)?$/.test(v) ? '0' : '405';
      if (m[2] === 'student_response' && store['cmi.interactions.' + i + '.type'] === 'choice')
        return /^[0-9a-z](,[0-9a-z])*$/.test(v) ? '0' : '405';
      return '0';
    }
    return '401';
  }
  window.API = {
    LMSInitialize: function (a) {
      if (a !== '') err = '201'; else if (state !== 'not initialized') err = '101'; else { err = '0'; state = 'running'; }
      return row('LMSInitialize', [a], err === '0' ? 'true' : 'false');
    },
    LMSFinish: function (a) {
      if (a !== '') err = '201'; else if (state !== 'running') err = '301'; else { err = '0'; state = 'finished'; }
      if (err === '0') {
        if (dirty) problem('LMSFinish with changes that were never committed');
        // What an LMS does at the end of a visit.
        store['cmi.core.entry'] = store['cmi.core.exit'] === 'suspend' ? 'resume' : '';
      }
      return row('LMSFinish', [a], err === '0' ? 'true' : 'false');
    },
    LMSGetValue: function (k) {
      if (state !== 'running') err = '301'; else if (WRITE_ONLY.test(k)) err = '404';
      else if (store[k] === undefined && !/^cmi\\.core\\.score\\./.test(k)) err = '401'; else err = '0';
      return row('LMSGetValue', [k], err === '0' ? (store[k] === undefined ? '' : store[k]) : '');
    },
    LMSSetValue: function (k, v) {
      err = state !== 'running' ? '301' : checkSet(k, v);
      if (err === '0') { store[k] = v; dirty = true; }
      return row('LMSSetValue', [k, v], err === '0' ? 'true' : 'false');
    },
    LMSCommit: function (a) {
      if (a !== '') err = '201'; else if (state !== 'running') err = '301'; else { err = '0'; dirty = false; }
      return row('LMSCommit', [a], err === '0' ? 'true' : 'false');
    },
    LMSGetLastError: function () { return err; },
    LMSGetErrorString: function (c) { return ERR[c] || ''; },
    LMSGetDiagnostic: function (c) { return ERR[c || err] || ''; }
  };
  var frame = document.getElementById('sco');
  function launchSco() {
    if (state === 'running') problem('launched again while the last visit never called LMSFinish');
    state = 'not initialized'; launches++; frame.src = LAUNCH + '?launch=' + launches; summary();
  }
  document.getElementById('close').onclick = function () {
    frame.src = 'about:blank';
    setTimeout(function () { if (state === 'running') problem('the lesson was closed and LMSFinish was never called'); summary(); }, 500);
  };
  document.getElementById('again').onclick = launchSco;
  window.harness = { store: store, problems: bad, state: function () { return state; } };
  launchSco();
})();
</script></body></html>`

const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', xml: 'application/xml', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2' }

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://x')
  if (req.method === 'POST' && url.pathname === '/log') {
    let body = ''
    req.on('data', (c) => (body += c))
    req.on('end', () => {
      try {
        const c = JSON.parse(body)
        console.log(`${String(c.n).padStart(3)} [launch ${c.launch}] ${c.fn}(${c.args.map((a) => JSON.stringify(a)).join(', ')}) -> ${JSON.stringify(c.ret)}${c.err === '0' ? '' : `  ERROR ${c.err}`}`)
      } catch {
        // a malformed log line is not worth stopping the check for
      }
      res.writeHead(204).end()
    })
    return
  }
  if (url.pathname === '/') return res.writeHead(200, { 'content-type': TYPES.html }).end(PAGE)
  if (url.pathname.startsWith('/sco/')) {
    const name = decodeURIComponent(url.pathname.slice(5))
    const data = files.get(name)
    if (data) return res.writeHead(200, { 'content-type': TYPES[name.split('.').pop() ?? ''] ?? 'application/octet-stream' }).end(data)
  }
  res.writeHead(404).end('not in the package')
}).listen(port, '127.0.0.1', () => {
  console.log(`package: ${zipPath} (${[...files.keys()].join(', ')})`)
  for (const p of problems) console.log(`PROBLEM: ${p}`)
  console.log(`open http://127.0.0.1:${port}/  (Ctrl+C to stop)`)
})
