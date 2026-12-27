// v30.35: conta com e-mail e senha, além do Google. Cadastro com login, idade, e-mail, telefone (opcional) e senha;
// a conta só vale depois de confirmar o e-mail (código ou link). Tem ESQUECI A SENHA.
// Uso, na raiz: node tools/patches/v30.35-conta-email.js index.html [versão-nova]   e depois: node tools/noir/monta.js
// Precisa de supabase/migrations/v30_35_conta_email.sql e do SMTP ligado no Supabase (docs/EMAIL-DO-LOGIN.md).
"use strict";
const fs = require("fs"), path = require("path"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.35";
let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
s = s.replace(/const QZ_VERSION='[^']+';\nconst QZ_NOTE="[^"]*";/, () => `const QZ_VERSION='${V}';\nconst QZ_NOTE="Agora dá para criar conta com e-mail e senha, sem precisar do Google.";`);
if (!s.includes(`const QZ_VERSION='${V}'`)) throw new Error("QZ_VERSION não trocou");

// ---------- telas
rep(`Com a conta Google você joga online com os amigos`, `Com uma conta você joga online com os amigos`);
rep(`<button class="btn yo" id="bLogin">ENTRAR COM GOOGLE</button><button class="btn alt yo hidden" id="bOffline">`, `<button class="btn yo" id="bLogin">ENTRAR COM GOOGLE</button><button class="btn alt yo" id="bMail">ENTRAR COM <span>E-MAIL</span></button><button class="btn alt yo hidden" id="bOffline">`);
rep(`<div id="nameScr" class="screen shadeFull hidden">`, `<div id="contaScr" class="screen shadeFull hidden">
  <form class="panel acPanel" id="ctForm" novalidate>
    <h3 class="yo" id="ctT">ENTRAR COM E-MAIL</h3>
    <p class="segNote" id="ctMsg" role="status"></p>
    <div id="ctF"></div>
    <div id="ctGo"><button class="btn yo" id="ctOk" type="submit">ENTRAR</button><button class="btn alt yo" id="ctX" type="button">VOLTAR</button></div>
    <div id="ctB"></div>
  </form>
</div>
<div id="nameScr" class="screen shadeFull hidden">`);
rep(`#nameScr .panel>h3,#login .panel>h3{position:static}`, `#nameScr .panel>h3,#login .panel>h3,#contaScr .panel>h3{position:static}
` + fs.readFileSync(path.join(__dirname, "v30.35-conta-email/conta.css"), "utf8").trim());
rep(`"login", "nameScr", "rankScr"`, `"login", "contaScr", "nameScr", "rankScr"`);

// ---------- NET
rep(`      store({ at: q.access_token, rt: q.refresh_token, exp: Date.now() + (+q.expires_in || 3600) * 1e3 });
      clearHash();`, `      store({ at: q.access_token, rt: q.refresh_token, exp: Date.now() + (+q.expires_in || 3600) * 1e3 });
      if (q.type === "recovery") st.nova = 1; // veio do link de ESQUECI A SENHA
      clearHash();`);
rep(`      const m = h.match(/error_description=([^&]*)/);
      st.err = m`, `      const m = h.match(/error_description=([^&]*)/);
      st.err = /otp_expired/.test(h) ? "esse link do e-mail já foi usado ou venceu. Se você já confirmou, é só entrar com e-mail e senha." : m`);
rep(`  const rpc = (fn, args) => call(`, `  // login por e-mail: /auth/v1 responde o erro num código curto, que CONTA traduz
  function auth(path, body, method, at) {
    const h = hdr(false);
    if (at) h.Authorization = "Bearer " + at;
    return fetch(URL + "/auth/v1/" + path, { method: method || "POST", headers: h, body: JSON.stringify(body) }).then((r) => r.text().then((t) => {
      let j = null;
      try { j = t ? JSON.parse(t) : null; } catch (e) {}
      if (!r.ok) throw fail(j && (j.error_code || j.error) || (r.status === 429 ? "over_request_rate_limit" : "FALHOU"), r.status);
      return j;
    }), () => { throw fail("REDE"); });
  }
  const rpc = (fn, args) => call(`);
rep(`    URL, KEY,
    token: () => fresh().then((v) => v.at),`, `    URL, KEY, auth,
    /** guarda a sessão que veio de /auth/v1 */
    sessao(j) { store({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1e3 }); },
    crua: () => ses ? ses.at : "",
    casa: () => location.origin + location.pathname,
    /** função aberta, chamada antes de existir conta */
    rpcLivre: (fn, args) => fetch(URL + "/rest/v1/rpc/" + fn, { method: "POST", headers: hdr(false), body: JSON.stringify(args || {}) }).then((r) => r.ok ? r.json() : null, () => null),
    token: () => fresh().then((v) => v.at),`);

// ---------- conta
rep(`function acctUI() {
`, fs.readFileSync(path.join(__dirname, "v30.35-conta-email/conta.js"), "utf8") + `function acctUI() {
`);
rep(`  $("bLogin").classList.toggle("alt", sem);
`, `  $("bLogin").classList.toggle("alt", sem);
  $("bMail").classList.toggle("hidden", !!offline);
`);
rep(`  $("bLogin").classList.add("hidden");
  $("bOffline").classList.add("hidden");
  NET.me().then((p) => {
    if (!p) throw new Error("SEM_LOGIN");
    if (!p.name) return acctName("first");`, `  $("bLogin").classList.add("hidden");
  $("bMail").classList.add("hidden");
  $("bOffline").classList.add("hidden");
  if (NET.st.nova) return CONTA.abre("nova", "Escolha a senha nova.");
  NET.me().then((p) => {
    if (!p) throw new Error("SEM_LOGIN");
    if (!p.name) {
      // cadastro por e-mail: o login escolhido lá já é o nome. Se alguém pegou antes da confirmação, a pessoa escolhe outro
      const n = CONTA.login();
      if (!n) return acctName("first");
      return NET.claimName(n).then(() => acctSync().then(acctHome), (e) => {
        if (e && e.message === "REDE") throw e;
        acctName("first");
        $("nameIn").value = n;
        $("nameMsg").textContent = acctErr(e);
      });
    }`);
rep(`$("bEntrar").onclick = `, `$("bMail").onclick = () => { try { SFX.swap(); } catch (e) {} CONTA.abre("entrar"); };
$("bEntrar").onclick = `);
rep(`". Entre com o Google e você cai direto nela."`, `". Entre na sua conta e você cai direto nela."`);
rep(`entre com a sua conta Google."`, `entre na sua conta."`);
rep(`O Google não deixa entrar por dentro deste aplicativo. Abra o jogo no " + (and ? "Chrome" : "Safari") + " e entre por lá."`, `O Google não deixa entrar por dentro deste aplicativo. Entre com e-mail, ou abra o jogo no " + (and ? "Chrome" : "Safari") + "."`);
// a foto do ranking vem dos dados que a própria pessoa pode mudar na conta: só vale foto do Google
rep(`r.photo && /^https:\\/\\//.test(r.photo)`, `r.photo && /^https:\\/\\/[a-z0-9-]+\\.googleusercontent\\.com\\//.test(r.photo)`);
fs.writeFileSync(alvo, s); console.log("ok", V);
