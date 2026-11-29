/* Double authentification (code à 6 chiffres d'une application comme Google Authenticator).
   Partagé par l'application, le panel et l'admin : si la personne a activé la double authentification et que sa session n'est pas
   encore confirmée par un code, un écran plein page demande le code. Sans code valide, rien d'autre n'est utilisable. */
(function () {
  var showing = false;
  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text) e.textContent = text; return e; }
  async function needs(sb) {
    try {
      var r = await sb.auth.mfa.getAuthenticatorAssuranceLevel(); var d = r && r.data;
      return !!d && d.nextLevel === 'aal2' && d.currentLevel !== 'aal2';
    } catch (e) { return false; }
  }
  function show(sb) {
    return new Promise(function (resolve) {
      var wrap = el('div', 'position:fixed;inset:0;z-index:2147483000;background:rgba(10,12,18,.94);display:grid;place-items:center;padding:20px;font-family:system-ui,sans-serif');
      wrap.setAttribute('data-mfa-gate', '1'); wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', 'Double authentification');
      var card = el('div', 'width:100%;max-width:380px;background:#1B1F27;color:#E8EAF0;border-radius:16px;padding:26px 22px;box-shadow:0 20px 60px rgba(0,0,0,.5)');
      card.appendChild(el('div', 'font-size:34px;text-align:center;margin-bottom:6px', '🔐'));
      card.appendChild(el('div', 'font-size:19px;font-weight:700;text-align:center;margin-bottom:6px', 'Double authentification'));
      card.appendChild(el('div', 'font-size:14px;line-height:1.5;color:#A9B0BE;text-align:center;margin-bottom:16px', 'Saisissez le code à 6 chiffres affiché dans votre application d’authentification (Google Authenticator, par exemple).'));
      var input = el('input', 'width:100%;box-sizing:border-box;font-size:26px;letter-spacing:8px;text-align:center;padding:12px;border-radius:10px;border:1px solid #3A4150;background:#12151B;color:#fff');
      input.setAttribute('data-mfa-code', '1'); input.type = 'text'; input.inputMode = 'numeric'; input.autocomplete = 'one-time-code'; input.maxLength = 6; input.placeholder = '000000'; input.setAttribute('aria-label', 'Code à 6 chiffres');
      var err = el('div', 'min-height:20px;color:#FF8A80;font-size:13px;text-align:center;margin:8px 0');
      err.setAttribute('role', 'alert');
      var ok = el('button', 'width:100%;padding:12px;border:0;border-radius:10px;background:#4F8CFF;color:#fff;font-weight:700;font-size:15px;cursor:pointer', 'Valider');
      ok.type = 'button'; ok.setAttribute('data-mfa-submit', '1');
      var out = el('button', 'display:block;margin:12px auto 0;background:none;border:0;color:#A9B0BE;font-size:13px;text-decoration:underline;cursor:pointer', 'Se déconnecter');
      out.type = 'button';
      var busy = false;
      async function submit() {
        var code = String(input.value || '').replace(/\D/g, '');
        if (code.length !== 6) { err.textContent = 'Le code comporte 6 chiffres.'; return; }
        if (busy) return; busy = true; ok.disabled = true; err.textContent = '';
        try {
          var lf = await sb.auth.mfa.listFactors(); var f = lf && lf.data && lf.data.totp && lf.data.totp[0];
          if (!f) throw new Error('Aucune application d’authentification trouvée.');
          var r = await sb.auth.mfa.challengeAndVerify({ factorId: f.id, code: code });
          if (r.error) throw r.error;
          wrap.remove(); showing = false; resolve(true);
        } catch (e) {
          err.textContent = /invalid|expired|code/i.test(String(e && e.message)) ? 'Code incorrect ou expiré. Réessayez avec le code actuel.' : String((e && e.message) || 'Vérification impossible.');
          input.value = ''; input.focus();
        }
        busy = false; ok.disabled = false;
      }
      ok.onclick = submit;
      input.onkeydown = function (ev) { if (ev.key === 'Enter') submit(); };
      input.oninput = function () { input.value = input.value.replace(/\D/g, '').slice(0, 6); if (input.value.length === 6) submit(); };
      out.onclick = async function () { try { await sb.auth.signOut(); } catch (e) {} wrap.remove(); showing = false; resolve(false); };
      card.append(input, err, ok, out); wrap.appendChild(card); document.body.appendChild(wrap);
      setTimeout(function () { input.focus(); }, 50);
    });
  }
  /** À appeler quand une session existe : affiche l'écran de code si besoin. */
  async function ensure(sb) {
    if (showing) return true;
    if (!(await needs(sb))) return true;
    showing = true; return show(sb);
  }
  window.carnetMfa = { ensure: ensure };
})();
