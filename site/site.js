// Página do Quebrada Z. Sem biblioteca: abertura, cenas com volume, bestiário e o trilho dos capítulos.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var raiz = document.documentElement, calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var emPe = function () { return innerHeight > innerWidth; };
  var poupa = !!(navigator.connection && navigator.connection.saveData);
  var perto = function (el, folga, fn) { if (!("IntersectionObserver" in window)) return fn(true); new IntersectionObserver(function (e) { fn(e[e.length - 1].isIntersecting); }, { rootMargin: folga }).observe(el); };

  // ---------- fundo do topo ----------
  var fundo = $("#topo-video"), topoVisivel = true;
  function ligaFundo() {
    if (calmo || poupa) return;
    if (!fundo.src) { fundo.src = "video/" + (emPe() ? "fundo-vertical" : "fundo") + ".mp4"; fundo.addEventListener("playing", function () { fundo.classList.add("pronto"); }, { once: true }); }
    if (topoVisivel && !raiz.classList.contains("abrindo")) { var p = fundo.play(); if (p) p.catch(function () {}); }
  }
  perto($("#topo"), "0px", function (v) { topoVisivel = v; if (v) ligaFundo(); else fundo.pause(); });

  // ---------- abertura ----------
  var ab = $("#abertura"), av = $("#abre-video"), som = $("#abre-som"), foco = null, relogio = 0;
  function fecha() {
    if (!raiz.classList.contains("abrindo") || ab.classList.contains("saindo")) return;
    try { sessionStorage.setItem("qz-site-abertura", "1"); } catch (e) {}
    clearTimeout(relogio); ab.classList.add("saindo");
    // o fundo do topo começa no mesmo quadro em que a abertura termina
    raiz.classList.remove("abrindo"); ab.style.display = "block"; ligaFundo();
    setTimeout(function () { ab.style.display = ""; ab.classList.remove("saindo"); av.pause(); av.removeAttribute("src"); av.load(); if (foco) foco.focus({ preventScroll: true }); foco = null; }, calmo ? 0 : 900);
  }
  function abre(comSom) {
    raiz.classList.add("abrindo"); fundo.pause();
    av.src = "video/" + (emPe() ? "abertura-vertical" : "abertura") + ".mp4"; av.muted = !comSom; av.currentTime = 0; diz();
    var p = av.play(); if (p) p.catch(function () { fecha(); });
    // internet ruim não prende ninguém na porta
    clearTimeout(relogio); relogio = setTimeout(function () { if (av.currentTime < 0.1) fecha(); }, 6000);
    $("#abre-pula").focus({ preventScroll: true });
  }
  function diz() { som.textContent = av.muted ? "Ligar o som" : "Desligar o som"; }
  som.addEventListener("click", function () { av.muted = !av.muted; if (!av.muted && av.currentTime > 4 && !som.dataset.ja) av.currentTime = 0; som.dataset.ja = 1; diz(); });
  $("#abre-pula").addEventListener("click", fecha);
  av.addEventListener("ended", fecha); av.addEventListener("error", function () { if (av.getAttribute("src")) fecha(); });
  av.addEventListener("timeupdate", function () { if (av.duration) $("#abre-tempo").style.transform = "scaleX(" + av.currentTime / av.duration + ")"; });
  addEventListener("keydown", function (e) {
    if (!raiz.classList.contains("abrindo")) return;
    if (e.key === "Escape") fecha();
    if (e.key === "Tab") { e.preventDefault(); (document.activeElement === som ? $("#abre-pula") : som).focus(); }
  });
  $("#rever").addEventListener("click", function (e) { e.preventDefault(); foco = this; scrollTo(0, 0); som.dataset.ja = 1; abre(true); });
  if (raiz.classList.contains("abrindo")) abre(false);

  // ---------- barra ----------
  var barra = $("#barra");
  function rola() { barra.classList.toggle("cheia", scrollY > innerHeight * 0.6); }

  // ---------- história: ilustração com volume que segue a rolagem ----------
  var passos = $$(".passos article"), quadros = $(".quadros"), tela = $("#cena"), secao = $("#historia");
  var CENAS = passos.map(function (p) { return { n: p.dataset.img, foco: +p.dataset.foco }; });
  CENAS.forEach(function (c, i) {
    var im = document.createElement("img"); im.alt = ""; im.loading = "lazy"; im.src = "img/historia/" + c.n + ".webp"; im.style.objectPosition = c.foco * 100 + "% 50%"; if (!i) im.className = "on"; quadros.appendChild(im);
  });
  var FS = "precision highp float;varying vec2 v;uniform sampler2D a,az,b,bz;uniform vec2 ea,eb,ca,cb;uniform float m,t;uniform vec2 cam;" +
    "vec3 le(sampler2D i,sampler2D z,vec2 e,vec2 c,float s){vec2 o=c+(vec2(v.x,1.-v.y)-.5)*e;vec2 u=o;for(int k=0;k<5;k++){float d=texture2D(z,clamp(u,.003,.997)).r;u=o-(cam+vec2(s,0.))*(d-.35);}return texture2D(i,clamp(u,.003,.997)).rgb;}" +
    "void main(){vec3 x=le(a,az,ea,ca,(t-.5)*.02);if(m>0.){float d=texture2D(bz,cb+(vec2(v.x,1.-v.y)-.5)*eb).r;vec3 y=le(b,bz,eb,cb,-.01);" +
    // a cena seguinte acende do fundo para a frente, passando pelo escuro
    "float k=smoothstep(d*.45,d*.45+.5,m);x=mix(x*(1.-smoothstep(0.,.55,m)*.85),y,k);}gl_FragColor=vec4(x,1.);}";
  var gl, U = {}, TX = [], cam = [0, 0], alvo = [0, 0], vendo = false, laco = 0;
  function prepara() {
    if (gl || calmo) return;
    gl = tela.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!gl) { gl = null; return; }
    var pr = gl.createProgram();
    [[gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}"], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(pr, s); });
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; return; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var p = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    ["a", "az", "b", "bz", "ea", "eb", "ca", "cb", "m", "t", "cam"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    ["a", "az", "b", "bz"].forEach(function (n, i) { gl.uniform1i(U[n], i); });
  }
  tela.addEventListener("webglcontextlost", function (e) { e.preventDefault(); tela.classList.remove("on"); gl = null; calmo = true; });
  function textura(i) {
    if (i < 0 || i >= CENAS.length || TX[i]) return; TX[i] = { ok: 0 };
    ["", "_z"].forEach(function (s) {
      var im = new Image(); im.onload = function () {
        if (!gl) return; var x = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        TX[i][s || "i"] = x; TX[i].ok++;
      }; im.src = "img/historia/" + CENAS[i].n + s + ".webp";
    });
  }
  function onde() { // cena da vez e quanto da passagem para a próxima já andou
    var meio = innerHeight / 2, i = 0, m = 0;
    for (var k = 0; k < passos.length; k++) { var r = passos[k].getBoundingClientRect(); if (r.top <= meio) i = k; }
    var q = passos[i + 1]; if (q) { var fim = passos[i].getBoundingClientRect().bottom, ini = q.getBoundingClientRect().top; m = Math.max(0, Math.min(1, (innerHeight * 0.62 - fim) / (ini - fim + innerHeight * 0.12))); }
    var b = passos[i].getBoundingClientRect(); return { i: i, m: m, t: Math.max(0, Math.min(1, (meio - b.top) / b.height)) };
  }
  var marcado = 0;
  function pinta() {
    laco = 0; if (!vendo) return;
    var o = onde(), mostra = o.m > 0.5 ? o.i + 1 : o.i;
    if (mostra !== marcado) { quadros.children[marcado].className = ""; quadros.children[mostra].className = "on"; marcado = mostra; }
    if (gl) {
      textura(o.i); textura(o.i + 1);
      var A = TX[o.i], B = TX[o.i + 1], dpr = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(tela.clientWidth * dpr), h = Math.round(tela.clientHeight * dpr);
      if (A && A.ok > 1) {
        if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; gl.viewport(0, 0, w, h); }
        cam[0] += (alvo[0] - cam[0]) * 0.06; cam[1] += (alvo[1] - cam[1]) * 0.06;
        var tp = w / h, ip = 16 / 9, e = tp > ip ? [0.95, 0.95 * ip / tp] : [0.95 * tp / ip, 0.95], c = function (f) { return Math.min(1 - e[0] / 2 - 0.012, Math.max(e[0] / 2 + 0.012, f)); }, temB = B && B.ok > 1;
        [A.i, A._z, temB ? B.i : A.i, temB ? B._z : A._z].forEach(function (x, k) { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, x); });
        gl.uniform2f(U.ea, e[0], e[1]); gl.uniform2f(U.eb, e[0], e[1]); gl.uniform2f(U.ca, c(CENAS[o.i].foco), 0.5); gl.uniform2f(U.cb, c((CENAS[o.i + 1] || CENAS[o.i]).foco), 0.5);
        var s = performance.now() / 1000; gl.uniform2f(U.cam, cam[0] + Math.sin(s * 0.35) * 0.006, cam[1] + Math.cos(s * 0.27) * 0.003); gl.uniform1f(U.m, temB ? o.m : 0); gl.uniform1f(U.t, o.t);
        gl.drawArrays(gl.TRIANGLES, 0, 3); tela.classList.add("on");
      } else tela.classList.remove("on");
    }
    if (gl) laco = requestAnimationFrame(pinta);
  }
  perto(secao, "100% 0px", function (v) { if (v) { prepara(); if (gl) textura(0); } });
  perto(secao, "0px", function (v) { vendo = v; if (v && !laco) laco = requestAnimationFrame(pinta); });
  addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") alvo = [(e.clientX / innerWidth - 0.5) * -0.018, (e.clientY / innerHeight - 0.5) * -0.01]; }, { passive: true });
  addEventListener("scroll", function () { rola(); if (vendo && !laco) laco = requestAnimationFrame(pinta); }, { passive: true }); rola();

  // ---------- a conta: trinta e sete riscos, e o último some ----------
  (function () {
    var s = 11, R = function () { return (s = (s * 16807) % 2147483647) / 2147483647 - 0.5; }, h = "";
    for (var i = 0; i < 37; i++) {
      var g = Math.floor(i / 5), k = i % 5, x = 14 + (g % 4) * 140, y = 16 + Math.floor(g / 4) * 164, d;
      if (k < 4) d = "M" + (x + k * 24 + R() * 5) + " " + (y + R() * 8) + "L" + (x + k * 24 - 5 + R() * 6) + " " + (y + 118 + R() * 9);
      else d = "M" + (x - 18) + " " + (y + 92 + R() * 10) + "L" + (x + 92) + " " + (y + 24 + R() * 10);
      h += '<path pathLength="1" style="--i:' + i + '"' + (i === 36 ? ' class="ultimo"' : "") + ' d="' + d + '"/>';
    }
    $("#riscos").innerHTML = h; perto($(".conta"), "-25% 0px", function (v) { if (v) $(".conta").classList.add("vai"); });
  })();

  // ---------- trailer ----------
  var tv = $("#trailer-video"); tv.controls = false;
  $("#trailer-toca").addEventListener("click", function () { $(".tela").classList.add("toca"); tv.controls = true; tv.focus({ preventScroll: true }); var p = tv.play(); if (p) p.catch(function () {}); });
  tv.addEventListener("play", function () { $(".tela").classList.add("toca"); });

  // ---------- bestiário ----------
  var palco = $("#palco"), ficha = $("#ficha"), fila = $("#fila"), bicho = $(".bicho"), foto = $(".palco .foto"), aba = "z", vez = 0;
  var arte = function (b) { return "img/bestiario/" + b.id + ".webp"; };
  var medida = function (el, b) { el.style.setProperty("--w", b.t[0]); el.style.setProperty("--h", b.t[1]); el.style.setProperty("--n", b.t[2]); el.style.setProperty("--tira", 'url("' + new URL(arte(b), document.baseURI).href + '")'); };
  var num = function (n) { return String(n).replace(".", ","); };
  function mostra(i, sem) {
    var L = window.BICHOS[aba]; vez = (i + L.length) % L.length; var b = L[vez];
    palco.classList.toggle("vulto", !!b.vulto); palco.classList.toggle("retrato", !!b.foto);
    foto.hidden = !b.foto; bicho.style.display = b.foto ? "none" : "";
    if (b.foto) $("img", foto).src = arte(b); else { medida(bicho, b); bicho.style.setProperty("--dur", (b.id === "cao" || b.id === "corredor" || b.id === "selvagem" ? 0.62 : b.t[2] === 6 ? 0.95 : 1.15) + "s"); }
    ficha.innerHTML = "<h3>" + b.nome + "</h3>" + (b.lema ? '<p class="lema">' + b.lema + "</p>" : "") +
      '<div class="dados">' + (b.onda ? "<p>Aparece<b>na onda " + b.onda + "</b></p><p>Aguenta<b>" + (b.vida === 1 ? "o normal" : num(b.vida) + " vez" + (b.vida >= 2 ? "es" : "") + " o normal") + "</b></p>" : "<p>Onde<b>" + b.onde + "</b></p>") + "</div>" +
      "<p>" + b.faz + '</p><p class="dica">' + b.dica + "</p>";
    $$("button", fila).forEach(function (x, k) { if (k === vez) { x.setAttribute("aria-current", "true"); if (!sem) { var li = x.parentNode; fila.scrollTo({ left: li.offsetLeft - fila.clientWidth / 2 + li.offsetWidth / 2, behavior: calmo ? "auto" : "smooth" }); } } else x.removeAttribute("aria-current"); });
    if (!sem) { var ap = $(".apaga"); ap.classList.remove("pisca"); void ap.offsetWidth; ap.classList.add("pisca"); }
    [1, -1].forEach(function (d) { new Image().src = arte(L[(vez + d + L.length) % L.length]); });
  }
  function monta() {
    fila.innerHTML = ""; fila.dataset.aba = aba;
    window.BICHOS[aba].forEach(function (b, i) {
      var li = document.createElement("li"), bt = document.createElement("button"); bt.type = "button"; bt.setAttribute("aria-label", b.nome); if (b.vulto) bt.className = "vulto";
      if (b.foto) bt.innerHTML = '<img alt="" src="' + arte(b) + '">'; else { bt.innerHTML = "<i></i>"; medida(bt, b); }
      bt.addEventListener("click", function () { mostra(i); }); li.appendChild(bt); fila.appendChild(li);
    });
  }
  $$(".abas button").forEach(function (b) { b.addEventListener("click", function () { aba = b.dataset.aba; $$(".abas button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); monta(); fila.scrollLeft = 0; mostra(0); }); });
  $(".seta.ant").addEventListener("click", function () { mostra(vez - 1); }); $(".seta.prox").addEventListener("click", function () { mostra(vez + 1); });
  $("#bestiario").addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); mostra(vez + (e.key === "ArrowRight" ? 1 : -1)); if (fila.contains(document.activeElement)) $$("button", fila)[vez].focus({ preventScroll: true }); } });
  var x0 = null; palco.addEventListener("pointerdown", function (e) { x0 = e.target.closest("button") ? null : e.clientX; });
  palco.addEventListener("pointerup", function (e) { if (x0 != null && Math.abs(e.clientX - x0) > 40) mostra(vez + (e.clientX < x0 ? 1 : -1)); x0 = null; });
  palco.addEventListener("pointercancel", function () { x0 = null; });
  var feito = false; perto($("#bestiario"), "100% 0px", function (v) { if (v && !feito) { feito = true; monta(); mostra(0, true); } });

  // ---------- trilho dos capítulos: um fio de lâmpadas que acende conforme a pessoa anda ----------
  var trilho = $("#trilho"), fio = $("#fio"), paradas = $$("li", trilho), luzes = [];
  var barriga = function (u) { var p = u * 3, f = p - Math.floor(p); return 10 + 4 * f * (1 - f) * 26; };
  (function () {
    var d = ""; for (var i = 0; i <= 90; i++) d += (i ? "L" : "M") + i / 90 * 1000 + " " + barriga(Math.min(0.99999, i / 90));
    fio.innerHTML = '<svg viewBox="0 0 1000 74" preserveAspectRatio="none"><path d="' + d + '" fill="none" stroke="#4a4358" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
    paradas.forEach(function (p, i) { var u = (i + 0.5) / paradas.length, b = document.createElement("button"); b.type = "button"; b.tabIndex = -1; b.style.left = u * 100 + "%"; b.style.setProperty("--y", barriga(u) + "px"); b.addEventListener("click", function () { vai(i); }); fio.appendChild(b); luzes.push(b); });
  })();
  function vai(i) { trilho.scrollTo({ left: paradas[i].offsetLeft - paradas[0].offsetLeft, behavior: calmo ? "auto" : "smooth" }); }
  function acende() {
    var folga = trilho.scrollWidth - trilho.clientWidth, x = trilho.scrollLeft, i = 0, m = 1e9;
    paradas.forEach(function (p, k) { var d = Math.abs(Math.min(folga, p.offsetLeft - paradas[0].offsetLeft) - x); if (d < m - 1) { m = d; i = k; } });
    if (folga > 0 && x > folga - 4) i = paradas.length - 1;
    var fimVis = x + trilho.clientWidth;
    paradas.forEach(function (p, k) { p.classList.toggle("on", k === i || (p.offsetLeft - trilho.offsetLeft >= x - 4 && p.offsetLeft - trilho.offsetLeft + p.offsetWidth <= fimVis + 4)); luzes[k].classList.toggle("on", k <= i); });
    return i;
  }
  var atual = acende(); trilho.addEventListener("scroll", function () { atual = acende(); }, { passive: true }); addEventListener("resize", acende);
  trilho.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); vai(Math.max(0, Math.min(paradas.length - 1, atual + (e.key === "ArrowRight" ? 1 : -1)))); } });
  var puxa = null;
  trilho.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse" && e.button === 0) puxa = { x: e.clientX, s: trilho.scrollLeft }; });
  addEventListener("pointermove", function (e) { if (!puxa) return; if (Math.abs(e.clientX - puxa.x) > 5) trilho.classList.add("puxa"); trilho.scrollLeft = puxa.s + (puxa.x - e.clientX); });
  addEventListener("pointerup", function (e) { if (!puxa) return; var d = puxa.x - e.clientX, s = puxa.s; puxa = null; if (!trilho.classList.contains("puxa")) return; trilho.classList.remove("puxa"); if (Math.abs(d) > 60) { trilho.scrollLeft = s + d; vai(acende()); } });
})();
