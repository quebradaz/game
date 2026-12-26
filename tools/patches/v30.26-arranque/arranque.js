/* ARRANQUE: o jogo só aparece inteiro e de uma versão só. O index.html é a base; quem veste menu, HUD e telas são os arquivos de noir/.
   Se um deles não chega, ou vem de outra versão, o que se via era a base sem roupa: o "menu antigo". Agora a capa fica até tudo chegar;
   faltou arquivo, ou a página é velha e os arquivos são novos, abre de novo sozinho; depois de 5 tentativas, avisa e dá o botão.
   ES5 de propósito: roda antes de tudo. noir/versao.js (feito por tools/noir/monta.js) diz a versão dos arquivos e quantos são. */
window.ARRANQUE = (function () {
  var K = "qz_arranque", MAX = 5, PARADO = 45000, parou = 0, pronto = 0, arte = 0, lido = 0, foi = 0, total = 0, ultimo = Date.now(), nossa = /(^|\/)noir\/[^?]+\.(js|css)/;
  function vezes(n) { try { if (n === undefined) return +sessionStorage.getItem(K) || 0; if (n) sessionStorage.setItem(K, n); else sessionStorage.removeItem(K); return n; } catch (e) { return MAX; } }
  function $(i) { return document.getElementById(i); }
  function endereco(t) { return t && (t.tagName === "SCRIPT" ? t.src : t.tagName === "LINK" ? t.href : "") || ""; }
  /** a mesma página, com o endereço trocado para o navegador não devolver a guardada. O # fica: é por ele que o login do Google volta */
  function deNovo() { var q = location.search.replace(/[?&](v|t)=[^&]*/g, "").replace(/^[?&]/, ""); location.replace(location.pathname + "?" + (q ? q + "&" : "") + "t=" + Date.now() + location.hash);
    setTimeout(deNovo, 20000); // a troca de página pode ficar parada quando o service worker troca no mesmo instante: a página ainda está viva, pede outra vez
  }
  /** traz da rede os arquivos do jogo por cima do que o navegador guardou */
  function refresca(fim) {
    var L = [].slice.call(document.querySelectorAll("script[src],link[rel=stylesheet]")).map(endereco).filter(function (u) { return nossa.test(u); }), n = L.length, t = setTimeout(vai, 15000), ja = 0;
    function vai() { if (ja) return; ja = 1; clearTimeout(t); fim(); } if (!n || !window.fetch) return vai();
    L.forEach(function (u) { fetch(u, { cache: "reload" }).then(function (r) { return r.arrayBuffer(); }).then(menos, menos); }); function menos() { if (!--n) vai(); }
  }
  function falha(motivo) {
    if (parou || pronto) return; parou = 1; window.__denovo = 1; var n = vezes(); try { console.warn("arranque: " + motivo + ", tentativa " + (n + 1)); } catch (e) {}
    if (n >= MAX || navigator.onLine === false) return avisa(); vezes(n + 1);
    if (!n) return setTimeout(deNovo, 300); setTimeout(function () { refresca(deNovo); }, 700 * n);
  }
  function avisa() {
    var q = $("qzLoad"); if (!q) return document.addEventListener("DOMContentLoaded", avisa); q.className = "caiu"; $("qlTx").textContent = navigator.onLine === false ? "Sem internet. O jogo ainda não terminou de baixar neste aparelho." : "O jogo não terminou de baixar. Confira a internet.";
    var b = $("qlDeNovo"); b.style.display = "inline-block"; b.onclick = function () { vezes(0); deNovo(); };
  }
  function anda() { ultimo = Date.now(); var b = $("qlB"); if (b && total) b.style.width = Math.min(100, foi / total * 100) + "%"; }
  function abre() {
    if (pronto || parou || !arte || !lido) return; pronto = 1; vezes(0); clearInterval(rel);
    try { if (/[?&]t=\d{10,}/.test(location.search)) history.replaceState(history.state, "", location.pathname + location.search.replace(/[?&](v|t)=[^&]*/g, "").replace(/^&/, "?") + location.hash); } catch (e) {}
    var q = $("qzLoad"); if (q) { q.style.opacity = 0; setTimeout(function () { q.remove(); }, 450); }
  }
  addEventListener("error", function (e) { if (e.target !== window && nossa.test(endereco(e.target))) falha("faltou " + endereco(e.target).split("/").pop()); }, true);
  addEventListener("load", function (e) { if (nossa.test(endereco(e.target))) { foi++; anda(); } }, true);
  document.addEventListener("DOMContentLoaded", function () { lido = 1; abre(); });
  // pedido que não responde nem falha (acontece no iPhone): sem arquivo novo por 45 s, tenta de novo. Aba escondida não conta
  var rel = setInterval(function () { if (document.hidden || lido) ultimo = Date.now(); else if (total && Date.now() - ultimo > PARADO) falha("parado"); }, 3000);
  return {
    /** chamado por noir/versao.js: v = versão dos arquivos que estão no ar, n = quantos são */
    versao: function (v, n) { total = n; var s = document.currentScript, q = s && /[?&]v=([^&]+)/.exec(s.src); if (q && q[1] !== v) falha("página " + q[1] + ", arquivos " + v); },
    /** a arte de abrir está pronta */
    arte: function () { arte = 1; abre(); },
    get pronto() { return !!pronto; }, get parou() { return !!parou; }
  };
})();
