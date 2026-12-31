/* Medição do site (Google Analytics 4). Mede desde a entrada, com faixa de aviso;
   quem clica em "Recusar" deixa de ser medido e o Google não carrega mais.
   Fora do domínio oficial (prévia, teste local) nada é enviado: os eventos vão para o console. */
(function () {
  var ID = "G-436XHXG6NH", CHAVE = "vc-medicao";
  var oficial = /^(www\.)?studiovitorcampos\.com\.br$/.test(location.hostname);
  var ligado = false, aviso = null;

  function ler() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function gravar(v) { try { localStorage.setItem(CHAVE, v); } catch (e) {} }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function ligar() {
    if (ligado) return;
    ligado = true;
    window["ga-disable-" + ID] = false;
    if (!oficial) { console.log("[medicao] ligada (prévia, nada enviado)"); return; }
    gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    gtag("js", new Date());
    gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(s);
  }

  function desligar() {
    ligado = false;
    window["ga-disable-" + ID] = true;
    document.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if (n.indexOf("_ga") !== 0) return;
      ["", ";domain=" + location.hostname, ";domain=.studiovitorcampos.com.br"].forEach(function (d) {
        document.cookie = n + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/" + d;
      });
    });
  }

  function evento(nome, dados) {
    if (!ligado) return;
    if (!oficial) { console.log("[medicao] " + nome + " " + JSON.stringify(dados)); return; }
    gtag("event", nome, dados);
  }

  function fechar() { if (aviso) { aviso.remove(); aviso = null; document.body.classList.remove("com-medicao"); } }

  function perguntar() {
    if (aviso) return;
    if (!document.getElementById("medicao-css")) {
      var css = document.createElement("style");
      css.id = "medicao-css";
      css.textContent =
        ".medicao{position:fixed;left:0;right:0;bottom:0;z-index:40;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:6px 14px;padding:4px 16px;background:#fff;color:#0b2430;box-shadow:0 -4px 20px rgba(0,51,70,.18);font:500 13px/1.35 Montserrat,system-ui,sans-serif}" +
        ".medicao p{margin:0;font-size:13px;line-height:1.35;color:#0b2430}.medicao a{color:#003346;text-decoration:underline}" +
        ".medicao div{display:flex;gap:6px;flex:none}.medicao button{min-height:44px;padding:0 10px;border:0;background:none;color:#003346;font:700 13px Montserrat,system-ui,sans-serif;text-decoration:underline;cursor:pointer}" +
        ".medicao button:focus-visible{outline:3px solid #ff6a3d;outline-offset:-3px}" +
        "body.com-medicao .whats-flutuante{bottom:72px}" +
        "@media(max-width:600px){.medicao{justify-content:space-between;padding:4px 6px 4px 14px;gap:6px}.medicao p{font-size:12px}.medicao div{gap:0}}";
      document.head.appendChild(css);
    }
    aviso = document.createElement("section");
    aviso.className = "medicao";
    aviso.setAttribute("aria-label", "Aviso de cookies");
    aviso.innerHTML = '<p>Este site usa cookies para medir visitas. <a href="/privacidade/#cookies">Saiba mais</a></p>' +
      '<div><button type="button" data-v="nao">Recusar</button><button type="button" data-v="sim">Ok</button></div>';
    aviso.addEventListener("click", function (e) {
      var v = e.target.getAttribute && e.target.getAttribute("data-v");
      if (!v) return;
      gravar(v); fechar();
      if (v === "sim") ligar(); else desligar();
    });
    document.body.appendChild(aviso);
    document.body.classList.add("com-medicao");
  }

  // cliques que importam: WhatsApp e planos (captura: roda antes de a página trocar)
  document.addEventListener("click", function (e) {
    var alvo = e.target;
    if (!alvo || !alvo.closest) return;
    if (alvo.closest("[data-cookies]")) { e.preventDefault(); perguntar(); return; }
    var a = alvo.closest("a[href]");
    if (!a) return;
    var u;
    try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.hostname === "wa.me" || u.hostname === "api.whatsapp.com") {
      evento("clique_whatsapp", { pagina: location.pathname, local: a.classList.contains("whats-flutuante") ? "botao_flutuante" : "link" });
    } else if (u.pathname.indexOf("/contratar/") === 0) {
      evento("clique_plano", { pagina: location.pathname, plano: u.searchParams.get("plano") || "geral" });
    }
  }, true);

  // diagnóstico enviado: só o fato, nunca o que a pessoa escreveu
  document.addEventListener("submit", function (e) {
    if (e.target && e.target.id === "form-diagnostico") evento("diagnostico_enviado", { pagina: location.pathname });
  }, true);

  var escolha = ler();
  if (escolha !== "nao") ligar();
  if (!escolha) perguntar();
})();
