// Ranking e minha conta. Mesma sessão do jogo (localStorage "qz_auth"): as duas páginas ficam no mesmo endereço.
(function () {
  "use strict";
  // chave pública (anon), a mesma do jogo; quem protege os dados é o servidor
  var API = "https://wjjuuqvdttjuzsgqueuj.supabase.co", KEY = "sb_publishable_4qQQ9BLb8BsTwPv9kHa1RQ_diKNRwvY", LS = "qz_auth";
  var MAPAS = [["adega", "Adega do Marcão", "p04_adega"], ["lava", "Lava-rápido do Juninho", "l3_jurema"], ["quadra", "Quadra do Morro", "q1_torcida"], ["laje", "A Laje", "j1_paredao"], ["cristo", "Corcovado", "c2_base"], ["copa", "Copacabana", "o4_calcadao"], ["lapa", "Lapa", "a1_carnaval"]];
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var num = function (n) { return Number(n || 0).toLocaleString("pt-BR"); };
  var tempo = function (s) { s = s | 0; return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); };

  // ---------- sessão ----------
  var ses = null, avisoLogin = "";
  try { ses = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {}
  function guarda(v) { ses = v; try { if (v) localStorage.setItem(LS, JSON.stringify(v)); else localStorage.removeItem(LS); } catch (e) {} }
  (function voltaDoGoogle() {
    var q = new URLSearchParams(location.hash.slice(1));
    if (q.get("access_token")) guarda({ at: q.get("access_token"), rt: q.get("refresh_token"), exp: Date.now() + (+q.get("expires_in") || 3600) * 1000 });
    else if (q.get("error")) avisoLogin = "O login não foi concluído. Tente de novo.";
    else return;
    history.replaceState(null, "", location.pathname + "#conta");
  })();
  function cab(auth) { var h = { apikey: KEY, "Content-Type": "application/json" }; if (auth && ses) h.Authorization = "Bearer " + ses.at; return h; }
  function emDia() {
    if (!ses) return Promise.reject(new Error("SEM_LOGIN"));
    if (ses.exp - Date.now() > 60000) return Promise.resolve();
    return fetch(API + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: cab(false), body: JSON.stringify({ refresh_token: ses.rt }) })
      .then(function (r) { if (!r.ok) { guarda(null); throw new Error("SEM_LOGIN"); } return r.json(); })
      .then(function (j) { guarda({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 }); });
  }
  function pede(url, corpo, auth) {
    var vai = function () {
      return fetch(API + url, { method: corpo ? "POST" : "GET", headers: cab(auth), body: corpo ? JSON.stringify(corpo) : undefined }).then(function (r) {
        return r.text().then(function (t) { if (!r.ok) throw new Error("HTTP " + r.status); return t ? JSON.parse(t) : null; });
      });
    };
    return auth ? emDia().then(vai) : vai();
  }
  var rpc = function (fn, args, auth) { return pede("/rest/v1/rpc/" + fn, args || {}, auth); };

  // ---------- ranking ----------
  var atual = 0, visto = {};
  function rosto(r) {
    return r.photo && /^https:\/\//.test(r.photo) ? '<img class="rosto" src="' + esc(r.photo) + '" referrerpolicy="no-referrer" loading="lazy" alt="">' : '<span class="rosto" aria-hidden="true">' + esc(String(r.name || "?").charAt(0).toUpperCase()) + "</span>";
  }
  function pinta(i) {
    if (i !== atual) return;
    var a = visto[i];
    $("placar").innerHTML = !a ? '<li class="aviso">Carregando…</li>' : a === "erro" ? '<li class="aviso">Não deu para carregar o ranking agora. Toque no mapa para tentar de novo.</li>' : !a.length ? '<li class="aviso">Ninguém no ranking deste mapa ainda. O primeiro lugar está vago.</li>' :
      a.map(function (r) { return "<li" + (r.me ? ' class="eu"' : "") + '><span class="pos">' + esc(r.pos) + "</span>" + rosto(r) + '<span class="nome">' + esc(r.name) + '</span><span class="nums">onda ' + num(r.best_wave) + "<small>" + num(r.best_kills) + " abates<i>, " + tempo(r.best_seconds) + "</i></small></span></li>"; }).join("");
  }
  function mostra(i) {
    atual = i;
    [].forEach.call($("mapas").children, function (b, k) { b.setAttribute("aria-pressed", k === i); });
    $("placar-nome").textContent = MAPAS[i][1]; $("placar-foto").src = "img/capitulos/" + MAPAS[i][2] + ".webp";
    if (visto[i] === "erro") delete visto[i];
    pinta(i); if (visto[i]) return;
    var q = { p_map: MAPAS[i][0], p_limit: 20 };
    rpc("get_leaderboard", q, !!ses).catch(function () { return rpc("get_leaderboard", q, false); })
      .then(function (a) { visto[i] = a || []; }, function () { visto[i] = "erro"; }).then(function () { pinta(i); });
  }
  $("mapas").innerHTML = MAPAS.map(function (m) { return '<button type="button">' + m[1] + "</button>"; }).join("");
  [].forEach.call($("mapas").children, function (b, i) { b.addEventListener("click", function () { mostra(i); b.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }); });
  mostra(0);
  // quem veio pela conta vê a conta primeiro, sem o ranking empurrar a página enquanto carrega
  if (location.hash === "#conta") { document.body.classList.add("conta-antes"); $("conta").scrollIntoView({ behavior: "instant" }); }

  // ---------- minha conta ----------
  var caixa = $("ficha-conta");
  // a raiz do endereço é a volta que o servidor de login já aceita; index.html traz de lá para cá
  function entra() { location.href = API + "/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(location.origin + "/"); }
  function porEmail(ev) {
    ev.preventDefault(); $("cm").textContent = "Entrando…";
    fetch(API + "/auth/v1/token?grant_type=password", { method: "POST", headers: cab(false), body: JSON.stringify({ email: $("ce").value.trim(), password: $("cs").value }) })
      .then(function (r) { return r.json().then(function (j) {
        if (r.ok) { guarda({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 }); return conta(); }
        $("cm").textContent = j.error_code === "invalid_credentials" ? "E-mail ou senha não conferem." : j.error_code === "email_not_confirmed" ? "Falta confirmar o e-mail. Entre pelo jogo para receber outro código." : "Não deu para entrar agora. Tente de novo em instantes.";
      }); }).catch(function () { $("cm").textContent = "Sem conexão. Tente de novo."; });
  }
  function sai() {
    var at = ses && ses.at; guarda(null);
    if (at) fetch(API + "/auth/v1/logout", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + at } }).catch(function () {});
    conta();
  }
  function apaga() {
    if (!confirm("Excluir a conta apaga o personagem, o progresso, as estatísticas, os itens, as moedas e o seu lugar no ranking. Não dá para desfazer. Continuar?")) return;
    if (!confirm("Tem certeza? Essa é a última confirmação.")) return;
    emDia().then(function () { return fetch(API + "/functions/v1/delete-account", { method: "POST", headers: cab(true) }); })
      .then(function (r) { if (!r.ok) throw new Error(); guarda(null); caixa.innerHTML = "<p>Conta excluída.</p>"; })
      .catch(function () { alert("Não deu para excluir agora. Tente de novo ou fale com a gente pelo Contato, no fim da página."); });
  }
  function conta() {
    if (!ses) {
      caixa.innerHTML = (avisoLogin ? '<p role="alert">' + avisoLogin + "</p>" : "") + '<p>Entre na sua conta para ver suas estatísticas e saldos, escolher se a sua foto aparece no ranking ou excluir a conta. É a mesma conta do jogo.</p><p class="acoes"><button type="button" class="botao" id="entra">Entrar com o Google</button></p><form id="porEmail"><p>Ou com o e-mail e a senha que você cadastrou no jogo:</p><label>E-mail<input id="ce" type="email" autocomplete="username" required></label><label>Senha<input id="cs" type="password" autocomplete="current-password" required></label><p id="cm" role="status"></p><p class="acoes"><button type="submit" class="botao">Entrar com e-mail</button></p><p>Esqueceu a senha ou ainda não tem conta? <a href="https://quebradaz.github.io/game/">Abra o jogo</a> e toque em ENTRAR COM E-MAIL.</p></form>';
      $("entra").onclick = entra; $("porEmail").onsubmit = porEmail; return;
    }
    caixa.innerHTML = "<p>Carregando sua conta…</p>";
    Promise.all([
      pede("/rest/v1/profiles?select=name,created_at,show_photo&limit=1", null, true),
      pede("/rest/v1/player_stats?select=*&limit=1", null, true),
      pede("/rest/v1/map_stats?select=map_id,best_wave,best_kills,matches,wins", null, true),
      rpc("get_economy", {}, true).catch(function () { return null; })
    ]).then(function (r) {
      var p = r[0] && r[0][0] || {}, s = r[1] && r[1][0] || {}, ms = r[2] || [], e = r[3], L = [];
      var n = function (v, t) { L.push("<div><dt>" + t + "</dt><dd>" + v + "</dd></div>"); };
      n(num(s.matches), "partidas"); n(num(s.wins), "vitórias"); n(num(s.kills), "abates"); n(num(s.deaths), "mortes"); n(num(s.bosses), "chefes"); n(num(s.best_wave), "melhor onda");
      n(s.shots > 0 ? Math.round(s.hits / s.shots * 100) + "%" : "sem tiros", "precisão"); n(num(Math.round((s.play_seconds || 0) / 60)) + " min", "jogados");
      if (e && e.wallet) { n(num(e.wallet.chips), "chips"); n(num(e.wallet.zcoin), "Z-Coin"); }
      if (e && e.pass && e.pass.xp_per) n(Math.min(e.pass.levels, Math.floor(e.pass.xp / e.pass.xp_per)), "nível do passe");
      caixa.innerHTML = "<h3>" + esc(p.name || "Personagem sem nome") + "</h3>" + (p.created_at ? "<p>Conta desde " + new Date(p.created_at).toLocaleDateString("pt-BR") + ".</p>" : "") + '<dl class="numeros">' + L.join("") + "</dl>" +
        (ms.length ? '<div class="tabela"><table><thead><tr><th>Mapa</th><th>Melhor onda</th><th>Mais abates</th><th>Partidas</th><th>Vitórias</th></tr></thead><tbody>' + ms.map(function (m) { var x = MAPAS.filter(function (y) { return y[0] === m.map_id; })[0]; return "<tr><td>" + esc(x ? x[1] : m.map_id) + "</td><td>" + num(m.best_wave) + "</td><td>" + num(m.best_kills) + "</td><td>" + num(m.matches) + "</td><td>" + num(m.wins) + "</td></tr>"; }).join("") + "</tbody></table></div>" : "<p>Nenhuma partida registrada ainda.</p>") +
        '<label class="foto-sim"><input type="checkbox" id="foto"' + (p.show_photo !== false ? " checked" : "") + '> Mostrar a foto da minha conta Google no ranking</label><p class="acoes"><button type="button" class="ligacao" id="sai">Sair da conta</button><button type="button" class="ligacao apagar" id="apaga">Excluir minha conta</button></p>';
      $("sai").onclick = sai; $("apaga").onclick = apaga;
      $("foto").onchange = function () { var el = this, on = el.checked; rpc("set_show_photo", { p_on: on }, true).then(function () { visto = {}; mostra(atual); }).catch(function () { el.checked = !on; alert("Não deu para salvar agora."); }); };
    }).catch(function (err) {
      if (err && err.message === "SEM_LOGIN") { guarda(null); return conta(); }
      caixa.innerHTML = '<p>Não deu para carregar sua conta agora. Tente de novo em instantes.</p><p class="acoes"><button type="button" class="ligacao" id="sai">Sair da conta</button></p>';
      $("sai").onclick = sai;
    });
  }
  conta();
})();
