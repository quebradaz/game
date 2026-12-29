// QA da conta por e-mail (v30.35): cadastro, código, link, login, senha errada, conta não confirmada, esqueci a senha, voltar sem gravar nada.
// Uso: node tools/qa/conta-email.js <saida> [--celular] [--tam=568x320]. O servidor de login é falso e responde como o do Supabase.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), OUT = args.find((a) => !a.startsWith('--')) || 'out', CEL = args.includes('--celular'), tam = (args.find((a) => a.startsWith('--tam=')) || '').split('=')[1] || '';
const [W, H] = (tam || (CEL ? '844x390' : '1366x768')).split('x').map(Number), ROOT = path.join(__dirname, '../..');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok     ' : 'FALHOU ') + m); if (!c) bad++; };
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const JA = { created: true, matches: 4, level: 5, xp: 10, coins: 700, name: 'VISITA', eu: 1, tut: 1, tutDone: 1, won: { adega: 1 } };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function aparelho(save, sv, ua) {
    Object.assign(sv, { auth: [], rpc: [], patch: [], nome: sv.nome || null, contas: sv.contas || {} });
    const ses = (e) => { sv.quem = e; const c = sv.contas[e]; return { access_token: b64({ alg: 'x' }) + '.' + b64({ sub: 'u1', email: e, user_metadata: c.data || {} }) + '.s', refresh_token: 'r', expires_in: 3600, user: { id: 'u1' } }; };
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: CEL, isMobile: CEL, ...(ua ? { userAgent: ua } : {}) });
    await ctx.addInitScript((s) => { if (location.protocol === 'about:') return; localStorage.setItem('qz_entry_test', '1'); if (s && !localStorage.getItem('qz_save')) { localStorage.setItem('qz_save', JSON.stringify(s)); localStorage.setItem('qz_visita', '1'); } window.confirm = (t) => { window.PERGUNTOU = t; return false; }; try { navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} }, save || null);
    await ctx.routeWebSocket(/realtime/, () => {});
    await ctx.route('**/*', (r) => {
      const q = r.request(), u = new URL(q.url()), J = (x, s = 200) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(x) }), E = (c, s = 400) => J({ code: s, error_code: c, msg: c }, s);
      if (u.hostname === 'localhost') { const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); }
      if (u.pathname.includes('/auth/v1/')) {
        const rota = u.pathname.split('/auth/v1/')[1], d = q.postDataJSON() || {}; sv.auth.push([rota, d, u.searchParams.get('redirect_to'), q.headers().authorization || '']);
        const c = sv.contas[d.email];
        if (sv.limite && /signup|recover|resend/.test(rota)) return E('over_email_send_rate_limit', 429);
        if (rota === 'signup') { if (c) return J({ id: 'x', identities: [] }); sv.contas[d.email] = { senha: d.password, data: d.data, ok: 0 }; return J({ id: 'u1', identities: [{ id: 'i' }] }); }
        if (rota === 'verify') { if (d.token !== '123456') return E('otp_expired', 403); c.ok = 1; return J(ses(d.email)); }
        if (rota === 'token') { if (!c || c.senha !== d.password) return E('invalid_credentials'); return c.ok ? J(ses(d.email)) : E('email_not_confirmed'); }
        if (rota === 'user') { sv.contas[sv.quem].senha = d.password; return J({ id: 'u1' }); }
        return J({});
      }
      const fn = (u.pathname.match(/\/rpc\/(\w+)/) || [])[1];
      if (fn) { sv.rpc.push([fn, q.postDataJSON()]); if (fn === 'login_livre') return J(/^zeca$/i.test(q.postDataJSON().p_nome) ? 'NOME_EM_USO' : 'OK'); if (fn === 'claim_name') { if (sv.tomado) return J({ message: 'NOME_EM_USO' }, 400); sv.nome = q.postDataJSON().new_name; return J(sv.nome); } if (fn === 'lobby_join') return J({ id: 'L1', code: 'ABCDE', slot: 1 }); if (fn === 'lobby_state') return J({ id: 'L1', code: 'ABCDE', state: 'closed' }); if (fn === 'get_economy') return J({ wallet: { chips: 0, zcoin: 0 }, items: [], skills: {}, shop: [], missions: [] }); return J(null); }
      if (u.pathname.endsWith('/profiles')) return J([{ id: 'u1', name: sv.nome }]);
      if (u.pathname.endsWith('/progress')) { if (q.method() === 'PATCH') { sv.patch.push(q.postDataJSON()); return J(null); } return J([{ data: {}, ts: 5, imported_local: false }]); }
      return J([]);
    });
    const p = await ctx.newPage(); p.setDefaultTimeout(20000);
    p.on('pageerror', (e) => { if (/reading 'items'/.test(e.message)) return; bad++; console.log('ERRO', e.message, (e.stack || '').split('\n')[1]); });
    p.vai = async (u) => { await p.goto('about:blank'); await p.goto('http://localhost/' + (u || ''), { waitUntil: 'load' }); await p.waitForFunction(() => window.PONTE && PONTE.pronto && window.PROVADOR, null, { timeout: 120000 }); await p.waitForTimeout(500); await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} const e = document.getElementById('qmEntry'); if (e) e.click(); }); await p.waitForTimeout(1300); if (await p.tela() === 'title' && !await p.evaluate(() => NET.logged)) { await p.evaluate(() => document.getElementById('bEntrar').click()); await p.waitForTimeout(300); } };
    p.foto = (n) => p.screenshot({ path: path.join(OUT, (CEL ? 'celular-' : 'pc-') + (tam ? tam + '-' : '') + n + '.png') });
    p.tela = () => p.evaluate(() => [...document.querySelectorAll('.screen')].filter((e) => !e.classList.contains('hidden')).map((e) => e.id).join());
    p.msg = () => p.evaluate(() => document.getElementById('ctMsg').textContent);
    p.manda = async () => { await p.click('#ctOk'); await p.waitForTimeout(450); };
    p.link = async (t) => { await p.evaluate((t) => [...document.querySelectorAll('#ctB button')].find((b) => b.textContent === t).click(), t); await p.waitForTimeout(300); };
    p.cabe = (sels) => p.evaluate((sels) => sels.filter((s) => { const e = document.querySelector(s), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(r.width && r.top >= 0 && r.bottom <= innerHeight + 1 && t && (e === t || e.contains(t))); }), sels);
    return p;
  }
  async function preenche(p, o) { for (const [k, v] of Object.entries(o)) await p.fill('#' + k, v); }
  const BOM = { ctLogin: 'WASD Mano', ctIdade: '15', ctEmail: 'mano@teste.com', ctFone: '(21) 98765-4321', ctSenha: 'segredo-88' };

  const criar = async () => {
    const sv = {}, p = await aparelho(JA, sv); await p.vai();
    ok(!(await p.cabe(['#bLogin', '#bMail', '#bOffline'])).length, 'os três botões de entrar à vista'); await p.foto('1-entrar');
    await p.click('#bMail'); await p.waitForTimeout(400); ok(await p.tela() === 'contaScr' && !(await p.cabe(['#ctEmail', '#ctSenha', '#ctOk', '#ctX'])).length, 'entrar com e-mail inteiro na tela'); await p.foto('2-email');
    await p.link('CRIAR CONTA'); await p.foto('3-criar'); console.log('       fora da tela no cadastro (rola): ' + (await p.cabe(['#ctLogin', '#ctIdade', '#ctEmail', '#ctFone', '#ctSenha', '#ctAceito', '#ctOk'])).join(' '));
    await p.click('#ctLogin'); await p.keyboard.type('WASD Mano me'); ok(await p.inputValue('#ctLogin') === 'WASD Mano me', 'as teclas do jogo escrevem no campo');
    for (const [o, re] of [[{ ctLogin: 'a' }, /login precisa/], [{ ctLogin: 'WASD Mano', ctIdade: 'x' }, /idade em números/], [{ ctIdade: '11' }, /12 anos/], [{ ctIdade: '15', ctEmail: 'mano' }, /e-mail/], [{ ctEmail: BOM.ctEmail, ctFone: '123' }, /DDD/], [{ ctFone: BOM.ctFone, ctSenha: 'curta' }, /8 caracteres/], [{ ctSenha: BOM.ctSenha }, /aceita os Termos/]]) { await preenche(p, o); await p.manda(); ok(re.test(await p.msg()), 'avisa: ' + await p.msg()); }
    ok(!sv.auth.length, 'nada foi mandado antes de estar certo'); await p.foto('4-aviso');
    await p.check('#ctAceito'); await p.fill('#ctLogin', 'zeca'); await p.manda(); ok(/já tem dono/.test(await p.msg()) && !sv.auth.length, 'login em uso avisa antes do e-mail');
    await p.fill('#ctLogin', BOM.ctLogin); await p.manda(); for (let i = 0; i < 40 && !sv.auth.length; i++) await p.waitForTimeout(100); await p.waitForTimeout(300);
    const s = sv.auth[0]; ok(s && s[0] === 'signup' && s[2] === 'http://localhost/' && JSON.stringify(s[1].data) === JSON.stringify({ login: 'WASD Mano', idade: 15, telefone: '+5521987654321' }), 'cadastro mandado: ' + JSON.stringify(s && s[1].data));
    ok(/mano@teste.com/.test(await p.textContent('#ctF')) && !(await p.cabe(['#ctCod', '#ctOk'])).length, 'pede o código'); await p.foto('5-codigo');
    await p.fill('#ctCod', '999999'); await p.manda(); ok(/errado ou vencido/.test(await p.msg()), 'código errado avisa');
    await p.link('MANDAR DE NOVO'); ok(/Espere \d+ s/.test(await p.msg()), 'espera para mandar de novo');
    await p.fill('#ctCod', '123456'); await p.manda(); await p.waitForFunction(() => !document.getElementById('title').classList.contains('hidden'), null, { timeout: 20000 }).catch(() => 0);
    const r = await p.evaluate(() => ({ n: NET.st.name, m: SAVE.d.matches, o: SAVE.d.owner, q: window.PERGUNTOU || '', f: document.getElementById('ctF').innerHTML }));
    ok(await p.tela() === 'title' && r.n === 'WASD Mano' && r.m === 4 && r.o === 'u1' && !r.f, 'entra com o login escolhido e leva o progresso ' + JSON.stringify(r)); await p.foto('6-menu');
    ok(!sv.rpc.some((x) => JSON.stringify(x).includes(BOM.ctSenha)) && !await p.evaluate((s) => JSON.stringify(localStorage).includes(s), BOM.ctSenha), 'a senha não fica guardada no aparelho'); await p.context().close();
  };
  const entrar = async () => {
    const sv = { nome: 'MANO', contas: { 'a@b.com': { senha: 'certa-123', ok: 1 }, 'c@d.com': { senha: 'certa-123', ok: 0 } } }, p = await aparelho(JA, sv); await p.vai('?sala=ABCDE');
    await p.click('#bMail'); await preenche(p, { ctEmail: 'a@b.com', ctSenha: 'errada-123' }); await p.manda(); ok(/não conferem/.test(await p.msg()), 'senha errada avisa'); await p.foto('7-errada');
    await p.click('#ctVer'); ok(await p.getAttribute('#ctSenha', 'type') === 'text', 'VER mostra a senha');
    await preenche(p, { ctEmail: 'c@d.com', ctSenha: 'certa-123' }); await p.manda(); await p.waitForTimeout(300); ok(/Falta confirmar/.test(await p.msg()) && sv.auth.some((x) => x[0] === 'resend'), 'conta sem confirmar vai para o código e recebe outro');
    sv.contas['c@d.com'].ok = 1; await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(2500); ok(await p.evaluate(() => NET.logged) && sv.rpc.some((x) => x[0] === 'lobby_join' && x[1].p_code === 'ABCDE'), 'confirmou pelo link e voltou: entra sozinho e cai na sala do convite'); await p.context().close();
    const s2 = { contas: { 'a@b.com': { senha: 'certa-123', ok: 1, data: { login: 'Tomado' } } }, tomado: 1 }, q = await aparelho(JA, s2); await q.vai(); await q.click('#bMail'); await preenche(q, { ctEmail: 'a@b.com', ctSenha: 'certa-123' }); await q.keyboard.press('Enter'); await q.waitForTimeout(1500);
    ok(await q.tela() === 'nameScr' && await q.inputValue('#nameIn') === 'Tomado', 'login tomado antes da confirmação: escolhe outro'); await q.context().close();
    const s3 = { contas: { 'a@b.com': { senha: 'x', ok: 1 } } }, t = await aparelho(JA, s3); await t.vai(); await t.click('#bMail'); await t.link('CRIAR CONTA'); await preenche(t, Object.assign({}, BOM, { ctEmail: 'a@b.com', ctFone: '' })); await t.check('#ctAceito'); await t.manda(); ok(/Já existe conta/.test(await t.msg()) && await t.evaluate(() => CONTA.st.passo) === 'entrar' && !('telefone' in s3.auth[0][1].data), 'e-mail com conta vai para o entrar; sem telefone também vale');
    s3.limite = 1; await t.link('ESQUECI A SENHA'); await t.manda(); ok(/Espere alguns minutos/.test(await t.msg()), 'limite de envio explicado');
    await t.click('#ctX'); ok(await t.tela() === 'login', 'VOLTAR'); await t.click('#bMail'); await t.keyboard.press('Escape'); ok(await t.tela() === 'login', 'Esc volta'); await t.context().close();
  };
  const senha = async () => {
    const sv = { nome: 'MANO', contas: { 'a@b.com': { senha: 'velha-123', ok: 1 } } }, p = await aparelho(JA, sv); await p.vai(); await p.click('#bMail'); await p.fill('#ctEmail', 'a@b.com'); await p.link('ESQUECI A SENHA'); ok(await p.inputValue('#ctEmail') === 'a@b.com', 'leva o e-mail já escrito'); await p.foto('8-esqueci');
    await p.manda(); await p.fill('#ctCod', '123456'); await p.manda(); ok(sv.auth.some((x) => x[0] === 'verify' && x[1].type === 'recovery') && await p.evaluate(() => CONTA.st.passo) === 'nova', 'código abre a senha nova'); await p.foto('9-nova');
    await p.fill('#ctSenha', 'novinha-55'); await p.manda(); await p.waitForTimeout(1500); ok(sv.contas['a@b.com'].senha === 'novinha-55' && sv.auth.find((x) => x[0] === 'user')[3].startsWith('Bearer ') && await p.tela() === 'title', 'senha trocada e já dentro');
    await p.context().close();
    const s2 = { nome: 'MANO', contas: { 'a@b.com': { senha: 'v', ok: 1 } }, quem: 'a@b.com' }, q = await aparelho(JA, s2); s2.quem = 'a@b.com'; await q.vai('#access_token=a.b.c&refresh_token=r&expires_in=3600&type=recovery'); ok(await q.evaluate(() => CONTA.st.passo) === 'nova' && await q.tela() === 'contaScr', 'o link do e-mail abre a senha nova'); await q.context().close();
    const r = await aparelho(JA, {}); await r.vai('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid'); ok(/já foi usado ou venceu/.test(await r.textContent('#loginMsg')), 'link vencido explicado em português'); await r.foto('10-link-vencido'); await r.context().close();
    const n = await aparelho(null, {}); await n.vai(); ok(!(await n.cabe(['#bLogin', '#bMail', '#bOffline'])).length, 'aparelho novo: os três botões à vista'); await n.foto('0-novo'); await n.context().close();
    const s3 = await aparelho(null, {}, 'Mozilla/5.0 (Linux; Android 14; SM-A055M; wv) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36 Instagram 350.0'); await s3.vai(); await s3.click('#bLogin'); await s3.waitForTimeout(300); ok(!(await s3.cabe(['#bMail', '#bOffline'])).length, 'dentro do Instagram dá para entrar com e-mail'); await s3.foto('11-instagram'); await s3.context().close();
  };
  await Promise.all([criar(), entrar(), senha()].map((x) => x.catch((e) => { bad++; console.log('PAROU', e.message.slice(0, 400)); })));
  console.log(bad ? bad + ' falhas' : 'tudo ok'); await b.close(); process.exit(bad ? 1 : 0);
})();
