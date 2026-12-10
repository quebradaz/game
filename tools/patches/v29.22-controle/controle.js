/* ==== CONTROLE v29.22: joga com controle (DualSense, Xbox, genérico) no PC e no navegador do PS5 ====
   Duas entradas, a mesma navegação:
   1) Gamepad API (navigator.getGamepads): lida a cada quadro. Na partida o controle alimenta S.input como os
      dois analógicos do celular (mesma mira com ajuda e mesma corrida), sem mostrar os botões de toque.
   2) Teclado (setas, Enter, Esc/Backspace): fora da partida as setas andam pelo foco dos menus. É o caminho de
      reserva para navegadores que entregam o controle como teclas em vez de Gamepad API, e serve no PC também.
   Tela de teste: abrir o jogo com ?controle no endereço (ou segurar CREATE + OPTIONS) mostra o que chega do controle.
   Botões no padrão "standard" (mesma ordem no DualSense e no Xbox):
     0 ✕  1 ◯  2 □  3 △  4 L1  5 R1  6 L2  7 R2  8 CREATE  9 OPTIONS  10 L3  11 R3  12-15 setas  16 PS  17 touchpad */
(function () {
  const B = { X: 0, O: 1, SQ: 2, TRI: 3, L1: 4, R1: 5, L2: 6, R2: 7, CREATE: 8, OPT: 9, L3: 10, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15, PS: 16, PAD: 17 };
  const CFG = { dead: 0.25, trig: 0.35, navAt: 0.55, rep0: 340, rep: 120, aimDead: 0.22, scroll: 14, hintT: 9000 };
  const G = {
    on: false, prev: [], navDir: null, navT: 0, focus: null, wasPlay: false, pads: 0, hasApi: typeof navigator.getGamepads === 'function',
    lastPad: null, test: false, log: [], comboT: 0, hintUntil: 0, matchSeen: null, lastMode: ''
  };
  window.GPAD = G;
  const hidden = (id) => { const e = document.getElementById(id); return !e || e.classList.contains('hidden') || e.offsetParent === null && getComputedStyle(e).position !== 'fixed'; };
  const isHid = (id) => { const e = document.getElementById(id); return !e || e.classList.contains('hidden'); };

  // ---------- contexto: partida ou menu ----------
  function playMode() {
    if (typeof S === 'undefined' || S.mode !== 'play' || S.shopOpen) return false;
    if (!isHid('phone') || !isHid('perkMenu') || !isHid('chestFx') || !isHid('lootFx') || !isHid('pfOther')) return false;
    if (typeof LOOT !== 'undefined' && LOOT.on) return false;
    for (const s of document.querySelectorAll('.screen')) if (!s.classList.contains('hidden') && s.offsetWidth) return false;
    return true;
  }

  // ---------- candidatos ao foco (o que dá pra apertar e está por cima) ----------
  const SEL = 'button,a[href],input,select,textarea,[role=button],[tabindex]:not([tabindex="-1"]),.btn,.tbtn';
  function clickable(e) {
    return e.matches(SEL) || typeof e.onclick === 'function';
  }
  function scrollParent(e) {
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (/(auto|scroll)/.test(cs.overflowY + cs.overflowX) && (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2)) return p;
    }
    return null;
  }
  function onTop(e, r) {
    const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
    const h = document.elementFromPoint(x, y);
    return !!h && (h === e || e.contains(h) || h.contains(e) && h.tagName === 'LABEL');
  }
  function candidates() {
    const out = [], vw = innerWidth, vh = innerHeight;
    for (const e of document.body.querySelectorAll('*')) {
      if (e.id === 'game' || e.closest('#gpTest,#gpLeg,#gpHint,#touch')) continue;
      if (!clickable(e) || e.disabled) continue;
      const r = e.getBoundingClientRect();
      if (r.width < 6 || r.height < 6 || r.width * r.height > vw * vh * 0.6) continue;
      const cs = getComputedStyle(e);
      if (cs.visibility === 'hidden' || cs.pointerEvents === 'none' || +cs.opacity === 0) continue;
      const inView = r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh;
      if (inView && r.left >= -2 && r.right <= vw + 2 && r.top >= -2 && r.bottom <= vh + 2) { if (!onTop(e, r)) continue; }
      else {
        const sp = scrollParent(e);
        if (!sp) continue;
        const pr = sp.getBoundingClientRect();
        if (!onTop(sp, pr) && !onTop(sp, { left: pr.left + 4, top: pr.top + 4, width: 2, height: 2 })) continue;
      }
      out.push(e);
    }
    // um cartão clicável com botões dentro: fica só com os de dentro (eles é que fazem a ação)
    return out.filter((e) => e.tagName === 'BUTTON' || !out.some((o) => o !== e && e.contains(o)));
  }
  function center(r) { return [r.left + r.width / 2, r.top + r.height / 2]; }
  function pickDefault(list) {
    const pri = list.find((e) => /^(bPlay|bResume|bAgain|dyGo|dsGo|cfOk|ltGo)$/.test(e.id) || e.classList.contains('dyGo') || e.classList.contains('dsGo'));
    if (pri) return pri;
    let best = null, ba = -1;
    for (const e of list) { const r = e.getBoundingClientRect(); const a = Math.min(r.width, 420) * Math.min(r.height, 120); if (a > ba) { ba = a; best = e; } }
    return best;
  }
  function setFocus(e) {
    if (G.focus && G.focus !== e) G.focus.classList.remove('gpF');
    G.focus = e;
    if (!e) return;
    e.classList.add('gpF');
    try { if (e.matches('button,a,input,select,textarea,[tabindex]')) e.focus({ preventScroll: true }); } catch (x) {}
    try { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (x) {}
  }
  function focusValid(list) { return G.focus && G.focus.isConnected && list.includes(G.focus); }
  function move(dx, dy) {
    const list = candidates();
    if (!list.length) return setFocus(null);
    if (!focusValid(list)) return setFocus(pickDefault(list));
    const r0 = G.focus.getBoundingClientRect(), [cx, cy] = center(r0);
    let best = null, bs = 1e9;
    for (const e of list) {
      if (e === G.focus) continue;
      const r = e.getBoundingClientRect(), [x, y] = center(r);
      const along = dx ? (x - cx) * dx : (y - cy) * dy, side = dx ? Math.abs(y - cy) : Math.abs(x - cx);
      // tem que estar mesmo daquele lado (borda além do centro), não só o centro deslocado de 1 px
      const edge = dx > 0 ? r.left >= cx - 2 : dx < 0 ? r.right <= cx + 2 : dy > 0 ? r.top >= cy - 2 : r.bottom <= cy + 2;
      if (along <= 4 || !edge) continue;
      const overlap = dx ? Math.min(r.bottom, r0.bottom) - Math.max(r.top, r0.top) : Math.min(r.right, r0.right) - Math.max(r.left, r0.left);
      const s = along + side * (overlap > 0 ? 0.6 : 2.4);
      if (s < bs) { bs = s; best = e; }
    }
    if (best) { setFocus(best); try { SFX.click && SFX.click(); } catch (x) {} }
  }
  function activate() {
    const list = candidates();
    if (!focusValid(list)) {
      if (!list.length) return key('Enter');
      return setFocus(pickDefault(list));
    }
    const e = G.focus;
    if (e.matches('input[type=text],input:not([type]),input[type=email],input[type=password],input[type=number],textarea')) { e.focus(); try { e.click(); } catch (x) {} return; }
    e.click();
  }
  function key(code, up) {
    const k = { Enter: ['Enter', 13], Escape: ['Escape', 27], Space: [' ', 32] }[code] || [code, 0];
    const ev = new KeyboardEvent(up ? 'keyup' : 'keydown', { key: k[0], code, keyCode: k[1], which: k[1], bubbles: true, cancelable: true });
    ev.__gp = 1;
    (document.activeElement && document.activeElement !== document.body ? document.activeElement : window).dispatchEvent(ev);
    return ev;
  }
  const BACK_TXT = /^(✕|×|x|X|VOLTAR|‹ VOLTAR|< VOLTAR|FECHAR|SAIR|CANCELAR)$/;
  function back() {
    if (typeof S !== 'undefined' && S.mode === 'pause') { const b = document.getElementById('bResume'); if (b) return b.click(); }
    const sig = candidates().map((e) => e.id || e.className).join('|');
    key('Escape');
    requestAnimationFrame(() => {
      const now = candidates();
      if (now.map((e) => e.id || e.className).join('|') !== sig) return;
      const tx = (e) => (e.textContent || '').trim();
      let c = now.filter((e) => BACK_TXT.test(tx(e)) || /fechar|voltar|close/i.test(e.getAttribute('aria-label') || '') || /(Back|Close|X)$/.test(e.id || ''));
      // telas que fecham com um OK/VOLTAR de id ...Ok (AJUSTES, perfil, ajuda); nunca um CONFIRMAR
      if (!c.length) c = now.filter((e) => /Ok$/.test(e.id || '') && /^(OK|VOLTAR|FECHAR)$/.test(tx(e)));
      if (c.length) c.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0].click();
    });
  }
  function scrollBy(dy) {
    const t = G.focus && G.focus.isConnected ? scrollParent(G.focus) : null;
    const el = t || [...document.querySelectorAll('.screen:not(.hidden) *')].find((e) => { const cs = getComputedStyle(e); return /(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 2; });
    if (el) el.scrollTop += dy;
  }

  // ---------- partida ----------
  const I = () => S.input;
  function clearPlay() {
    if (typeof S === 'undefined') return;
    const i = I();
    i.move = 0; i.fire = false; i.jump = false; i.down = false; i.act = false; i.aimMag = 0; i.runEdge = false;
    i.touch = typeof TOUCH_DEV !== 'undefined' ? !!TOUCH_DEV : false;
  }
  function play(p, pr, dt) {
    const i = I(), b = (n) => !!(p.buttons[n] && (p.buttons[n].pressed || p.buttons[n].value > CFG.trig));
    const down = (n) => b(n) && !pr[n];
    const ax = (n) => { const v = p.axes[n] || 0; return Math.abs(v) < CFG.dead ? 0 : v; };
    i.touch = true;
    let lx = ax(0);
    if (b(B.LEFT)) lx = -1; else if (b(B.RIGHT)) lx = 1;
    i.move = lx;
    const PC = CONFIG.player, a = Math.abs(lx);
    i.runEdge = i.runEdge ? a >= PC.runOff : a >= PC.runAt;
    const dn = b(B.DOWN) || ax(1) > 0.7 && Math.abs(ax(1)) > a;
    if (dn && !i.down) i.downEdge = true;
    i.down = dn;
    if (down(B.X)) i.jumpEdge = true;
    i.jump = b(B.X);
    const rx = p.axes[2] || 0, ry = p.axes[3] || 0, m = Math.min(1, Math.hypot(rx, ry));
    if (m > CFG.aimDead) { i.aimAng = Math.atan2(ry, rx); i.aimMag = Math.max(0.3, m); } else i.aimMag = 0;
    i.fire = b(B.R2);
    if (down(B.L2)) i.melee = true;
    if (down(B.O)) i.dodge = true;
    if (down(B.SQ)) i.actEdge = true;
    i.act = b(B.SQ);
    if (down(B.R1)) i.reload = true;
    if (down(B.L1)) i.nade = true;
    if (down(B.R3)) i.kick = true;
    if (down(B.UP)) i.syr = true;
    if (down(B.L3)) try { cyclePick(); } catch (x) {}
    if (down(B.TRI)) { if (S.buyPhase && S.buyPhase.active) { try { openShop(); } catch (x) {} } else i.swap = true; }
    if (down(B.OPT)) {
      if (S.buyPhase && S.buyPhase.active) { try { skipPause(); } catch (x) {} }
      else { S.mode = 'pause'; UI.show('pause'); clearPlay(); i.touch = true; }
    }
    if (down(B.CREATE)) try { UI.perkMenu(true); } catch (x) {}
    if (down(B.PAD)) try { UI.phoneOpen(); } catch (x) {}
  }

  // ---------- menus ----------
  function menu(p, pr, now) {
    const b = (n) => !!(p.buttons[n] && (p.buttons[n].pressed || p.buttons[n].value > CFG.trig));
    const down = (n) => b(n) && !pr[n];
    const lx = p.axes[0] || 0, ly = p.axes[1] || 0;
    let d = null;
    if (b(B.UP) || ly < -CFG.navAt && Math.abs(ly) > Math.abs(lx)) d = 'U';
    else if (b(B.DOWN) || ly > CFG.navAt && Math.abs(ly) > Math.abs(lx)) d = 'D';
    else if (b(B.LEFT) || lx < -CFG.navAt) d = 'L';
    else if (b(B.RIGHT) || lx > CFG.navAt) d = 'R';
    if (d !== G.navDir) { G.navDir = d; G.navT = now + CFG.rep0; if (d) nav(d); }
    else if (d && now >= G.navT) { G.navT = now + CFG.rep; nav(d); }
    const ry = p.axes[3] || 0;
    if (Math.abs(ry) > CFG.dead) scrollBy(ry * CFG.scroll);
    const loot = typeof LOOT !== 'undefined' && LOOT.on, chest = !isHid('chestFx');
    if (down(B.X)) { if (loot || chest) key('Enter'); else activate(); }
    if (down(B.O)) { if (loot || chest) key('Escape'); else back(); }
    if (down(B.OPT) && typeof S !== 'undefined' && S.mode === 'pause') { const r = document.getElementById('bResume'); r && r.click(); }
    if (down(B.L1)) tab(-1);
    if (down(B.R1)) tab(1);
  }
  function nav(d) { move(d === 'L' ? -1 : d === 'R' ? 1 : 0, d === 'U' ? -1 : d === 'D' ? 1 : 0); }
  // L1/R1 trocam de aba quando a tela tem uma fileira de abas (botão marcado com .on)
  function tab(dir) {
    const list = candidates(), on = list.find((e) => e.classList.contains('on') && e.parentElement && [...e.parentElement.children].filter((c) => list.includes(c)).length > 1);
    if (!on) return;
    const sib = [...on.parentElement.children].filter((c) => list.includes(c)), j = sib.indexOf(on) + dir;
    if (sib[j]) { sib[j].click(); setFocus(sib[j]); }
  }

  // ---------- legenda e ajuda ----------
  const glyph = { X: '<i class="gpB x">✕</i>', O: '<i class="gpB o">○</i>', SQ: '<i class="gpB q">□</i>', TRI: '<i class="gpB t">△</i>' };
  const R_ = (t) => '<i class="gpB r">' + t + '</i>';
  const HELP = [
    [R_('L'), 'ANDA (TUDO = CORRE)'], [R_('R'), 'MIRA'], [R_('R2'), 'ATIRA'], [glyph.X, 'PULA'],
    [glyph.SQ, 'USA / COMPRA'], [glyph.TRI, 'TROCA ARMA'], [R_('R1'), 'RECARREGA'], [R_('L1'), 'GRANADA'],
    [glyph.O, 'ESQUIVA'], [R_('L2'), 'FACA'], [R_('R3'), 'CHUTE'], [R_('↑'), 'SERINGA'],
    [R_('↓'), 'DESCE'], [R_('L3'), 'ESCOLHE ITEM'], [R_('CREATE'), 'PERKS'], [R_('TOUCHPAD'), 'CELULAR'], [R_('OPTIONS'), 'PAUSA']
  ];
  function ui() {
    if (!document.getElementById('gpLeg')) {
      const l = document.createElement('div'); l.id = 'gpLeg'; l.className = 'hidden';
      l.innerHTML = '<span>' + glyph.X + 'ESCOLHE</span><span>' + glyph.O + 'VOLTA</span><span>' + R_('L1') + R_('R1') + 'ABAS</span>';
      document.body.appendChild(l);
      const h = document.createElement('div'); h.id = 'gpHint'; h.className = 'hidden'; document.body.appendChild(h);
    }
    const pz = document.querySelector('#pause .panel');
    if (pz && !document.getElementById('gpPauseHelp')) {
      const d = document.createElement('div'); d.id = 'gpPauseHelp'; d.style.display = 'none';
      d.innerHTML = '<div class="h">CONTROLE</div>' + HELP.map(([g, t]) => '<div>' + g + t + '</div>').join('');
      pz.appendChild(d);
    }
  }
  function paint(now, pm) {
    ui();
    document.body.classList.toggle('gpOn', G.on);
    const leg = document.getElementById('gpLeg'), hint = document.getElementById('gpHint'), ph = document.getElementById('gpPauseHelp');
    leg.classList.toggle('hidden', !G.on || pm);
    if (ph) ph.style.display = G.on ? '' : 'none';
    let h = '';
    if (G.on && pm) {
      if (S.buyPhase && S.buyPhase.active) h = '<span>' + glyph.TRI + 'LOJA</span><span>' + R_('OPTIONS') + 'COMEÇA A ONDA</span><span>' + glyph.SQ + 'COMPRA NA PAREDE</span>';
      else if (now < G.hintUntil) h = HELP.slice(0, 10).map(([g, t]) => '<span>' + g + t + '</span>').join('');
    }
    if (hint.dataset.h !== h) { hint.dataset.h = h; hint.innerHTML = h; }
    hint.classList.toggle('hidden', !h);
  }

  // ---------- laço ----------
  let last = performance.now();
  function loop() {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let pads = [];
    try { pads = G.hasApi ? [...navigator.getGamepads()].filter(Boolean) : []; } catch (x) { pads = []; }
    G.pads = pads.length;
    const p = pads.find((q) => q.buttons.some((b) => b.pressed) || q.axes.some((v) => Math.abs(v) > 0.5)) || (G.lastPad && pads.find((q) => q.index === G.lastPad)) || pads[0];
    const pm = playMode();
    if (p) {
      G.lastPad = p.index;
      const pr = G.prev[p.index] || [];
      const busy = p.buttons.some((b) => b.pressed || b.value > CFG.trig) || p.axes.some((v) => Math.abs(v) > 0.5);
      if (busy && !G.on) { G.on = true; G.hintUntil = now + CFG.hintT; }
      // CREATE + OPTIONS seguros juntos por 1 s abrem a tela de teste
      if (p.buttons[B.CREATE] && p.buttons[B.CREATE].pressed && p.buttons[B.OPT] && p.buttons[B.OPT].pressed) { if (!G.comboT) G.comboT = now; else if (now - G.comboT > 1000) { G.comboT = 0; openTest(); } }
      else G.comboT = 0;
      if (G.test) testPaint(pads);
      else if (G.on) {
        if (pm) { if (!G.wasPlay) { setFocus(null); G.hintUntil = now + CFG.hintT; } play(p, pr, dt); }
        else { if (G.wasPlay) clearPlay(); menu(p, pr, now); }
      }
      G.prev[p.index] = p.buttons.map((b) => b.pressed || b.value > CFG.trig);
    } else if (G.test) testPaint(pads);
    if (G.on && !pm && G.focus && !G.focus.isConnected) G.focus = null;
    if (G.on && !pm && !G.test && (!G.focus || !G.focus.offsetParent && getComputedStyle(G.focus).position !== 'fixed')) {
      if (!G._ft || now - G._ft > 250) { G._ft = now; const l = candidates(); if (l.length && !focusValid(l)) setFocus(pickDefault(l)); }
    }
    if (G.on && pm && G.focus) setFocus(null);
    G.wasPlay = pm && G.on;
    paint(now, pm);
    requestAnimationFrame(loop);
  }

  // mouse, toque ou tecla de verdade devolvem o jogo para o modo de antes
  function off(e) {
    if (!G.on || e.__gp) return;
    if (e.type === 'mousemove' && Math.abs(e.movementX) + Math.abs(e.movementY) < 4) return;
    if (e.type === 'keydown' && /^(Arrow|Enter|Escape|Backspace|Tab)/.test(e.code)) return;
    G.on = false;
    if (G.wasPlay) clearPlay();
    G.wasPlay = false;
    setFocus(null);
  }
  addEventListener('mousemove', off, true);
  addEventListener('mousedown', off, true);
  addEventListener('touchstart', off, { capture: true, passive: true });
  addEventListener('keydown', off, true);

  // setas/Enter/Esc do teclado andam pelos menus (PC, e navegadores que mandam o controle como teclas)
  addEventListener('keydown', (e) => {
    if (e.__gp || e.defaultPrevented || G.test) return;
    if (playMode()) return;
    const a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable)) return;
    const k = e.code || e.key, kc = e.keyCode;
    const d = k === 'ArrowUp' || kc === 38 ? 'U' : k === 'ArrowDown' || kc === 40 ? 'D' : k === 'ArrowLeft' || kc === 37 ? 'L' : k === 'ArrowRight' || kc === 39 ? 'R' : null;
    if (d) { e.preventDefault(); G.kb = true; nav(d); return; }
    if ((k === 'Enter' || k === 'NumpadEnter' || kc === 13) && G.focus && G.focus.isConnected && G.kb) {
      if (G.focus.matches('button,a')) return; // o navegador já clica
      e.preventDefault(); G.focus.click(); return;
    }
    if (k === 'Backspace' || kc === 8) { e.preventDefault(); back(); }
  });
  addEventListener('mousedown', (e) => { if (!e.__gp && G.kb) { G.kb = false; if (!G.on) setFocus(null); } }, true);

  addEventListener('gamepadconnected', (e) => {
    G.on = true; G.hintUntil = performance.now() + CFG.hintT;
    try { UI.toast('CONTROLE CONECTADO', '#7ad8ff'); } catch (x) {}
    if (e.gamepad) G.log.unshift('conectou: ' + e.gamepad.id + ' (' + (e.gamepad.mapping || 'sem padrão') + ')');
  });
  addEventListener('gamepaddisconnected', () => { try { UI.toast('CONTROLE DESCONECTADO', '#ff8a5a'); } catch (x) {} });

  // tremida no controle onde o celular vibraria
  if (typeof window.vibe === 'function') {
    const v0 = window.vibe;
    window.vibe = function (ms) {
      v0.apply(this, arguments);
      if (!G.on) return;
      try {
        const p = navigator.getGamepads()[G.lastPad], va = p && p.vibrationActuator;
        if (va && va.playEffect) va.playEffect('dual-rumble', { duration: Math.min(300, ms | 0 || 40), strongMagnitude: 0.55, weakMagnitude: 0.35 }).catch(() => {});
      } catch (x) {}
    };
  }

  // ---------- tela de teste ----------
  function openTest() {
    G.test = true;
    try { if (S.mode === 'play') { S.mode = 'pause'; UI.show('pause'); clearPlay(); } } catch (x) {}
    let t = document.getElementById('gpTest');
    if (!t) {
      t = document.createElement('div'); t.id = 'gpTest';
      t.innerHTML = '<h3>TESTE DO CONTROLE</h3><div id="gtApi"></div><div id="gtPads"></div><div>Últimas teclas e cliques que chegaram:</div><div class="gtLog" id="gtLog"></div><button id="gtClose">FECHAR (ou segure ○)</button>';
      document.body.appendChild(t);
      t.querySelector('#gtClose').onclick = closeTest;
    }
    t.classList.remove('hidden'); t.style.display = '';
    testPaint([]);
  }
  function closeTest() { G.test = false; const t = document.getElementById('gpTest'); if (t) t.style.display = 'none'; }
  G.openTest = openTest; G.closeTest = closeTest;
  let oT = 0;
  function testPaint(pads) {
    const api = document.getElementById('gtApi'); if (!api) return;
    api.textContent = 'Gamepad API: ' + (G.hasApi ? 'existe neste navegador' : 'NÃO existe neste navegador') + ' · controles vistos: ' + pads.length + ' · ' + navigator.userAgent;
    document.getElementById('gtPads').innerHTML = pads.length ? pads.map((p) => '<div class="gtPad"><b>' + p.index + ': ' + String(p.id).replace(/</g, '') + '</b> · mapa: ' + (p.mapping || 'sem padrão') + ' · tremida: ' + (p.vibrationActuator ? 'sim' : 'não') +
      '<div class="gtBtns">' + p.buttons.map((b, n) => '<span class="' + (b.pressed ? 'on' : '') + '">' + n + (b.value > 0 && b.value < 1 ? ' ' + b.value.toFixed(1) : '') + '</span>').join('') + '</div>' +
      '<div>eixos: ' + p.axes.map((v) => v.toFixed(2)).join('  ') + '</div></div>').join('') : '<div class="gtPad">Nenhum controle pela Gamepad API. Aperte qualquer botão do controle (alguns navegadores só mostram depois do primeiro toque).</div>';
    document.getElementById('gtLog').textContent = G.log.slice(0, 12).join('\n');
    const p = pads[0];
    if (p && p.buttons[B.O] && p.buttons[B.O].pressed) { if (!oT) oT = performance.now(); else if (performance.now() - oT > 900) { oT = 0; closeTest(); } } else oT = 0;
  }
  const logEv = (e) => { if (e.__gp) return; G.log.unshift(e.type + '  key=' + e.key + '  code=' + e.code + '  keyCode=' + e.keyCode); G.log.length = Math.min(G.log.length, 30); };
  addEventListener('keydown', logEv, true);
  addEventListener('keyup', logEv, true);
  addEventListener('pointerdown', (e) => { G.log.unshift('pointerdown  tipo=' + e.pointerType + '  x=' + Math.round(e.clientX) + ' y=' + Math.round(e.clientY)); G.log.length = Math.min(G.log.length, 30); }, true);
  if (/[?&#]controle\b/.test(location.search + location.hash)) setTimeout(openTest, 600);

  requestAnimationFrame(loop);
})();
