// v30.35: conta com e-mail e senha, para quem não quer usar o Google. Uma tela só (#contaScr) com cinco passos:
// entrar, criar, codigo (confirma o e-mail), esqueci (manda o código) e nova (senha nova).
// O e-mail leva um código e um link: o código serve para quem está com o jogo aberto; o link abre o jogo já dentro da conta.
const CONTA = (() => {
  const st = { passo: "", email: "", senha: "", tipo: "signup", ocupado: 0, espera: 0 };
  const ERRO = {
    invalid_credentials: "E-mail ou senha não conferem. Se a conta foi criada com o Google, toque em ESQUECI A SENHA para criar uma.",
    otp_expired: "Código errado ou vencido. Confira os números ou peça outro.",
    weak_password: "Senha fraca. Use 8 caracteres ou mais, misturando letras e números.",
    same_password: "Essa já é a sua senha. Escolha outra ou entre com ela.",
    email_address_invalid: "Esse e-mail não parece certo. Confira a escrita.",
    validation_failed: "Esse e-mail não parece certo. Confira a escrita.",
    over_email_send_rate_limit: "Muitos e-mails pedidos agora. Espere alguns minutos e tente de novo.",
    over_request_rate_limit: "Muitas tentativas seguidas. Espere alguns minutos.",
    user_already_exists: "Já existe conta com esse e-mail. Toque em JÁ TENHO CONTA.",
    email_exists: "Já existe conta com esse e-mail. Toque em JÁ TENHO CONTA.",
    email_address_not_authorized: "O envio de e-mail está fora do ar. Tente mais tarde ou entre com o Google.",
    email_provider_disabled: "O cadastro por e-mail está desligado agora. Entre com o Google.",
    signup_disabled: "O cadastro está desligado agora.",
    user_banned: "Esta conta está bloqueada."
  };
  const erro = (e) => ERRO[e && e.message] || ACCT_ERR[e && e.message] || "Não deu certo agora. Tente de novo daqui a pouco.";
  const v = (id) => ($(id).value || "").trim();
  const emailOk = (t) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t);
  /** (21) 98765-4321 vira +5521987654321; vazio continua vazio; torto vira null */
  function fone(t) {
    let d = t.replace(/\D/g, "");
    if (!d) return "";
    if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
    d = d.replace(/^0/, "");
    return /^[1-9]\d9\d{8}$|^[1-9]\d[2-5]\d{7}$/.test(d) ? "+55" + d : null;
  }
  const campo = (id, nome, attr) => '<label class="ctC"><span>' + nome + '</span><input id="' + id + '" ' + attr + "></label>";
  const EMAIL = () => campo("ctEmail", "E-MAIL", 'type="email" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="120"');
  const SENHA = (nova) => '<div class="ctC"><label for="ctSenha"><span>' + (nova ? "SENHA (8 OU MAIS)" : "SENHA") + '</span></label><div class="ctS"><input id="ctSenha" type="password" autocomplete="' + (nova ? "new" : "current") + '-password" maxlength="72"><button type="button" id="ctVer" aria-label="Mostrar a senha" aria-pressed="false">VER</button></div></div>';
  const PASSOS = {
    entrar: { t: "ENTRAR COM E-MAIL", ok: "ENTRAR", h: () => EMAIL() + SENHA(), b: [["ESQUECI A SENHA", () => abre("esqueci")], ["CRIAR CONTA", () => abre("criar")]], f: entrar },
    criar: { t: "CRIAR CONTA", ok: "CRIAR CONTA", b: [["JÁ TENHO CONTA", () => abre("entrar")]], f: criar, h: () =>
      campo("ctLogin", "LOGIN (SEU NOME NO JOGO)", 'type="text" autocomplete="nickname" spellcheck="false" maxlength="16"') + campo("ctIdade", "SUA IDADE", 'type="text" inputmode="numeric" autocomplete="off" maxlength="3"') + EMAIL() +
      campo("ctFone", "TELEFONE COM DDD (OPCIONAL)", 'type="tel" autocomplete="tel-national" maxlength="20"') + SENHA(1) +
      '<label class="ctAc"><input id="ctAceito" type="checkbox"><span>Li e aceito os <a href="termos.html" target="_blank" rel="noopener">Termos</a> e a <a href="privacidade.html" target="_blank" rel="noopener">Privacidade</a>. Se tenho menos de 18 anos, meu responsável autorizou.</span></label>' },
    codigo: { t: "CONFIRME SEU E-MAIL", ok: "CONFIRMAR", b: [["MANDAR DE NOVO", reenviar]], f: confirmar, h: () => '<p class="ctP"></p>' + campo("ctCod", "CÓDIGO", 'type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10"') },
    esqueci: { t: "ESQUECI A SENHA", ok: "MANDAR CÓDIGO", b: [], f: esqueci, h: () => '<p class="ctP">Mandamos um código para você criar outra senha. Serve também para quem entrou com o Google e quer passar a usar senha.</p>' + EMAIL() },
    nova: { t: "CRIAR SENHA NOVA", ok: "SALVAR SENHA", b: [], f: salvar, h: () => SENHA(1) }
  };
  function diz(t, ruim) { const m = $("ctMsg"); m.textContent = t || ""; m.classList.toggle("ruim", !!ruim); if (t) m.scrollIntoView({ block: "nearest" }); }
  function abre(p, msg) {
    if ($("ctEmail")) st.email = v("ctEmail") || st.email;
    const P = PASSOS[p]; st.passo = p;
    $("ctT").textContent = P.t;
    $("ctF").className = "ct-" + p;
    $("ctF").innerHTML = P.h();
    $("ctOk").textContent = P.ok;
    $("ctB").innerHTML = "";
    for (const [t, f] of P.b) { const b = document.createElement("button"); b.type = "button"; b.className = "ctL"; b.textContent = t; b.onclick = f; $("ctB").append(b); }
    if ($("ctEmail")) $("ctEmail").value = st.email;
    if ($("ctVer")) $("ctVer").onclick = () => { const i = $("ctSenha"), on = i.type === "password"; i.type = on ? "text" : "password"; $("ctVer").textContent = on ? "ESCONDER" : "VER"; $("ctVer").setAttribute("aria-pressed", on); };
    if (p === "codigo") $("ctF").querySelector(".ctP").textContent = "Mandamos um e-mail para " + st.email + ". Digite o código que está nele, ou toque no link do e-mail. Não chegou? Olhe também no spam.";
    diz(msg || "");
    if ($("contaScr").classList.contains("hidden")) UI.show("contaScr");
    $("contaScr").querySelector(".panel").scrollTop = 0;
    // no celular o teclado só abre quando a pessoa toca no campo: aberto sozinho ele esconde metade da tela
    if (!matchMedia("(pointer:coarse)").matches) { const i = [...$("ctF").querySelectorAll("input")].find((x) => !x.value); if (i) i.focus(); }
  }
  /** um pedido por vez, com o botão travado enquanto espera */
  function faz(txt, f) {
    if (st.ocupado) return Promise.resolve();
    st.ocupado = 1; $("ctOk").disabled = true; diz(txt);
    const solta = () => { st.ocupado = 0; $("ctOk").disabled = false; };
    return f().then((r) => { solta(); return r; }, (e) => { solta(); if (e !== PARA) diz(erro(e), 1); });
  }
  const PARA = {}; // erro que já foi explicado na tela
  const nao = (t, id) => { diz(t, 1); if ($(id)) $(id).focus(); };
  function dentro(j) {
    NET.sessao(j);
    st.senha = "";
    $("ctF").innerHTML = ""; // a senha não fica na página
    acctBoot();
  }
  function entrar() {
    const e = v("ctEmail"), s = $("ctSenha").value;
    if (!emailOk(e)) return nao("Escreva o seu e-mail.", "ctEmail");
    if (!s) return nao("Escreva a sua senha.", "ctSenha");
    st.email = e; st.senha = s;
    return faz("Entrando...", () => NET.auth("token?grant_type=password", { email: e, password: s }).then(dentro, (x) => {
      if (x.message !== "email_not_confirmed") throw x;
      // conta criada e ainda não confirmada: manda outro código, porque o primeiro pode ter vencido
      st.tipo = "signup"; abre("codigo");
      return NET.auth("resend", { type: "signup", email: e }).then(() => { st.espera = Date.now() + 60e3; diz("Falta confirmar o e-mail. Mandamos outro código agora."); }, (y) => { diz("Falta confirmar o e-mail. " + erro(y), 1); throw PARA; });
    }));
  }
  function criar() {
    const n = v("ctLogin"), i = v("ctIdade"), e = v("ctEmail"), t = fone(v("ctFone")), s = $("ctSenha").value;
    if (n.length < 3) return nao("O login precisa de 3 a 16 letras ou números.", "ctLogin");
    if (!/^\d{1,3}$/.test(i) || +i < 1 || +i > 110) return nao("Escreva a sua idade em números.", "ctIdade");
    if (+i < 12) return nao("Para criar conta é preciso ter 12 anos ou mais. Sem conta você pode jogar com a autorização de um responsável.", "ctIdade");
    if (!emailOk(e)) return nao("Escreva um e-mail que você consiga abrir: a confirmação vai para ele.", "ctEmail");
    if (t === null) return nao("Telefone com DDD, por exemplo 21 98765-4321. Se preferir, deixe vazio.", "ctFone");
    if (s.length < 8) return nao("A senha precisa de 8 caracteres ou mais.", "ctSenha");
    if (!$("ctAceito").checked) return nao("Para criar a conta, marque que leu e aceita os Termos e a Privacidade.", "ctAceito");
    st.email = e; st.senha = s; st.tipo = "signup";
    return faz("Criando sua conta...", () => NET.rpcLivre("login_livre", { p_nome: n }).then((r) => {
      if (r && r !== "OK") { nao(ACCT_ERR[r] || "Esse login não pode. Tente outro.", "ctLogin"); throw PARA; }
      const data = { login: n, idade: +i };
      if (t) data.telefone = t;
      return NET.auth("signup?redirect_to=" + encodeURIComponent(NET.casa()), { email: e, password: s, data });
    }).then((j) => {
      if (j && j.access_token) return dentro(j);
      const u = j && (j.user || j);
      // e-mail que já tem conta: o servidor responde igual, só que sem identidade, e não manda nada
      if (u && Array.isArray(u.identities) && !u.identities.length) return abre("entrar", "Já existe conta com esse e-mail. Entre com a senha dela. Se era com o Google, toque em ESQUECI A SENHA para criar uma.");
      st.espera = Date.now() + 60e3;
      abre("codigo");
    }));
  }
  function confirmar() {
    const c = v("ctCod").replace(/\s/g, "");
    if (!/^\d{6,10}$/.test(c)) return nao("Digite os números que chegaram no e-mail.", "ctCod");
    return faz("Conferindo...", () => NET.auth("verify", { type: st.tipo, email: st.email, token: c }).then((j) => {
      if (st.tipo !== "recovery") return dentro(j);
      NET.sessao(j); NET.st.nova = 1;
      abre("nova", "Pronto. Agora escolha a senha nova.");
    }));
  }
  function reenviar() {
    const f = Math.ceil((st.espera - Date.now()) / 1e3);
    if (f > 0) return diz("Espere " + f + " s para pedir outro e-mail.");
    return faz("Mandando outro e-mail...", () => (st.tipo === "recovery" ? NET.auth("recover?redirect_to=" + encodeURIComponent(NET.casa()), { email: st.email }) : NET.auth("resend?redirect_to=" + encodeURIComponent(NET.casa()), { type: "signup", email: st.email })).then(() => { st.espera = Date.now() + 60e3; diz("Mandamos outro código. Vale só o mais novo."); }));
  }
  function esqueci() {
    const e = v("ctEmail");
    if (!emailOk(e)) return nao("Escreva o seu e-mail.", "ctEmail");
    st.email = e; st.senha = ""; st.tipo = "recovery";
    return faz("Mandando o código...", () => NET.auth("recover?redirect_to=" + encodeURIComponent(NET.casa()), { email: e }).then(() => {
      st.espera = Date.now() + 60e3;
      abre("codigo");
      $("ctT").textContent = "CÓDIGO DA SENHA";
      $("ctF").querySelector(".ctP").textContent = "Se " + e + " tem conta no jogo, o código chega em instantes. Digite aqui, ou toque no link do e-mail. Olhe também no spam.";
    }));
  }
  function salvar() {
    const s = $("ctSenha").value;
    if (s.length < 8) return nao("A senha precisa de 8 caracteres ou mais.", "ctSenha");
    return faz("Salvando...", () => NET.token().then((at) => NET.auth("user", { password: s }, "PUT", at)).then(() => {
      NET.st.nova = 0; $("ctF").innerHTML = "";
      acctBoot();
      setTimeout(() => ONL.toastMenu("Senha nova salva."), 1500);
    }));
  }
  function volta() {
    st.senha = "";
    $("ctF").innerHTML = "";
    // desistiu no meio da senha nova: a conta já está aberta (o código provou que o e-mail é da pessoa)
    if (NET.st.nova) { NET.st.nova = 0; return acctBoot(); }
    acctLoginScreen("");
  }
  // confirmou pelo link em outra aba ou no aplicativo de e-mail: ao voltar para cá, entra sozinho
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || st.ocupado || st.passo !== "codigo" || st.tipo !== "signup" || !st.senha || $("contaScr").classList.contains("hidden")) return;
    st.ocupado = 1;
    NET.auth("token?grant_type=password", { email: st.email, password: st.senha }).then((j) => { st.ocupado = 0; dentro(j); }, () => { st.ocupado = 0; });
  });
  $("ctForm").addEventListener("submit", (e) => { e.preventDefault(); PASSOS[st.passo].f(); });
  // o jogo escuta o teclado inteiro: aqui as letras são só do formulário
  addEventListener("keydown", (e) => {
    if ($("contaScr").classList.contains("hidden")) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); return volta(); }
    if (/^(INPUT|BUTTON|A)$/.test(e.target.tagName)) e.stopImmediatePropagation();
  }, true);
  $("ctX").onclick = volta;
  return {
    abre, st, fone,
    /** o login escolhido no cadastro, que vira o nome do personagem na primeira entrada */
    login() {
      try {
        const m = JSON.parse(decodeURIComponent(Array.from(atob(NET.crua().split(".")[1].replace(/-/g, "+").replace(/_/g, "/")), (c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0")).join(""))).user_metadata || {};
        return typeof m.login === "string" ? m.login.trim().slice(0, 16) : "";
      } catch (e) { return ""; }
    }
  };
})();
