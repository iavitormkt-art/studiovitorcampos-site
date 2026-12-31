/* Medição do site (Google Analytics 4). Só carrega o Google depois do "Aceitar".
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

  function fechar() { if (aviso) { aviso.remove(); aviso = null; } }

  function perguntar() {
    if (aviso) return;
    if (!document.getElementById("medicao-css")) {
      var css = document.createElement("style");
      css.id = "medicao-css";
      css.textContent =
        ".medicao{position:fixed;left:20px;bottom:20px;z-index:40;width:min(400px,calc(100vw - 40px));box-sizing:border-box;padding:18px 20px;border-radius:16px;background:#fff;color:#0b2430;box-shadow:0 12px 40px rgba(0,51,70,.28);font:500 14px/1.5 Montserrat,system-ui,sans-serif}" +
        ".medicao p{margin:0 0 14px;font-size:14px;line-height:1.5;color:#0b2430}.medicao a{color:#003346;text-decoration:underline}" +
        ".medicao div{display:flex;gap:10px}.medicao button{flex:1;min-height:44px;border-radius:999px;border:2px solid #003346;background:#fff;color:#003346;font:700 14px Montserrat,system-ui,sans-serif;cursor:pointer}" +
        ".medicao button[data-v=sim]{background:#003346;color:#fff}.medicao button:focus-visible{outline:3px solid #ff6a3d;outline-offset:2px}" +
        "@media(max-width:600px){.medicao{left:16px;bottom:92px;width:calc(100vw - 32px)}}";
      document.head.appendChild(css);
    }
    aviso = document.createElement("section");
    aviso.className = "medicao";
    aviso.setAttribute("aria-label", "Aviso de cookies");
    aviso.innerHTML = '<p>Posso usar cookies do Google Analytics para saber quais páginas ajudam mais? Sem anúncios. <a href="/privacidade/#cookies">Saiba mais</a></p>' +
      '<div><button type="button" data-v="nao">Recusar</button><button type="button" data-v="sim">Aceitar</button></div>';
    aviso.addEventListener("click", function (e) {
      var v = e.target.getAttribute && e.target.getAttribute("data-v");
      if (!v) return;
      gravar(v); fechar();
      if (v === "sim") ligar(); else desligar();
    });
    document.body.appendChild(aviso);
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
  if (escolha === "sim") ligar();
  else if (escolha !== "nao") perguntar();
})();
