/* Private storage for the training log.
   This repo holds app code only. Everything Rich logs is saved to a private repo, with a GitHub key
   pasted once on the phone and kept in this browser. Gives the app the calls it expects from window.claude. */
(() => {
const REPO = { owner: "empwrfast", name: "rich-training-data", branch: "main" }, KEY = "rt.key";
const get = () => { try { return localStorage.getItem(KEY) || "" } catch { return "" } };
const put = v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY) } catch {} };
let docs = {}, head = null, sub = null, loaded = false, queue = new Map(), waiting = [], timer = 0, running = false;
window.RT = true;

async function gql(query, variables, keepalive) {
  const r = await fetch("https://api.github.com/graphql", { method: "POST", keepalive: !!keepalive, headers: { authorization: "bearer " + get(), "content-type": "application/json" }, body: JSON.stringify({ query, variables }) });
  if (r.status === 401) throw { code: "auth" };
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw { code: "http" };
  if (j.errors?.length) throw { code: j.errors.some(e => e.type === "NOT_FOUND" || e.type === "FORBIDDEN") ? "noaccess" : "gql", message: j.errors[0].message };
  return j.data;
}
const vars = { o: REPO.owner, n: REPO.name, q: "refs/heads/" + REPO.branch };
async function pull() {
  const d = await gql(`query($o:String!,$n:String!,$q:String!){repository(owner:$o,name:$n){ref(qualifiedName:$q){target{oid}} data:object(expression:"${REPO.branch}:data"){...on Tree{entries{name object{...on Blob{text}}}}}}}`, vars);
  if (!d.repository) throw { code: "noaccess" };
  const next = {};
  for (const e of d.repository.data?.entries || []) if (/\.json$/.test(e.name)) next[e.name.slice(0, -5)] = JSON.parse(e.object.text);
  return { next, oid: d.repository.ref?.target.oid || null };
}
const tell = () => sub?.({ metadata: { fromCache: false }, docs: Object.entries(docs).map(([id, v]) => ({ id, data: () => structuredClone(v) })) });
async function sync() {
  if (running || queue.size) return;
  const r = await pull();
  if (running || queue.size) return;
  docs = r.next; head = r.oid; loaded = true; gate(null); tell();
}
const b64 = s => { let b = ""; for (const c of new TextEncoder().encode(s)) b += String.fromCharCode(c); return btoa(b) };
async function commit(changes, keepalive) {
  for (let i = 0; ; i++) {
    if (!head) head = (await gql(`query($o:String!,$n:String!,$q:String!){repository(owner:$o,name:$n){ref(qualifiedName:$q){target{oid}}}}`, vars)).repository.ref.target.oid;
    const additions = [], deletions = [];
    for (const [id, v] of changes) v ? additions.push({ path: `data/${id}.json`, contents: b64(JSON.stringify(v, null, 1)) }) : docs[id] && deletions.push({ path: `data/${id}.json` });
    if (!additions.length && !deletions.length) return;
    try {
      const d = await gql("mutation($i:CreateCommitOnBranchInput!){createCommitOnBranch(input:$i){commit{oid}}}", { i: { branch: { repositoryNameWithOwner: REPO.owner + "/" + REPO.name, branchName: REPO.branch }, message: { headline: "Save " + [...changes.keys()].join(", ") }, expectedHeadOid: head, fileChanges: { additions, deletions } } }, keepalive);
      head = d.createCommitOnBranch.commit.oid;
      for (const [id, v] of changes) v ? docs[id] = v : delete docs[id];
      return;
    } catch (e) { head = null; if (e.code === "auth" || e.code === "noaccess" || i > 2) throw e }
  }
}
async function pump(keepalive) {
  clearTimeout(timer);
  if (running) return;
  running = true;
  while (queue.size) {
    const q = queue, w = waiting; queue = new Map(); waiting = [];
    try { await commit(q, keepalive); w.forEach(x => x[0]()) }
    catch (e) { w.forEach(x => x[1](e)); if (e?.code === "auth" || e?.code === "noaccess") gate(e.code) }
  }
  running = false;
}
// Saves are grouped every few seconds. The phone keeps its own copy the instant you type.
const save = (id, v) => new Promise((ok, no) => { queue.set(id, v); waiting.push([ok, no]); clearTimeout(timer); timer = setTimeout(pump, document.hidden ? 0 : 2500) });

function gate(why) {
  let g = document.getElementById("gate");
  if (why === null) { g?.remove(); return }
  if (g) { if (why) g.querySelector("[role=status]").textContent = MSG[why] || MSG.http; return }
  g = document.createElement("div"); g.id = "gate";
  g.innerHTML = '<form><h2>Open Your Log</h2><p>Paste your private key once. This phone remembers it.</p><label for="gk">GitHub key</label><input id="gk" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="big">Open my log</button><p role="status"></p></form>';
  const logo = document.querySelector("header svg[aria-label^=EMPWR]"); if (logo) { const l = logo.cloneNode(true); l.style.cssText = "width:130px;height:auto;display:block;margin-bottom:10px"; g.querySelector("form").prepend(l) }
  document.body.append(g);
  if (why) g.querySelector("[role=status]").textContent = MSG[why] || MSG.http;
  g.querySelector("form").onsubmit = async e => {
    e.preventDefault(); const k = g.querySelector("input").value.trim(), s = g.querySelector("[role=status]"), was = get();
    if (!k) return; put(k); s.textContent = "Checking the key.";
    try { await sync(); if (!loaded) throw { code: "http" } } catch (x) { put(was); s.textContent = MSG[x?.code] || MSG.http }
  };
}
const MSG = { auth: "That key didn't work or has expired. Paste a new one.", noaccess: "That key can't open rich-training-data. Check the repo and that Contents is set to Read and write.", http: "Couldn't reach GitHub. Check your signal and try again." };
const again = () => { if (get() && !document.hidden) sync().catch(e => { if (e?.code === "auth" || e?.code === "noaccess") gate(e.code) }) };
const col = { onSnapshot(f) { sub = f; if (loaded) tell(); return () => { sub = null } }, doc: id => ({ set: v => save(id, v), delete: () => save(id, null) }) };
window.claude = { use: async n => n === "user" ? { id: async () => "rich" } : n === "db" ? { collection: () => col } : null };
document.addEventListener("visibilitychange", () => document.hidden ? setTimeout(() => pump(true), 0) : again());
addEventListener("online", again);
setInterval(again, 60000);
addEventListener("DOMContentLoaded", () => get() ? again() : gate(""));
if (!get()) setTimeout(() => document.body && gate(""), 0);
navigator.serviceWorker?.register("sw.js").catch(() => {});
})();
