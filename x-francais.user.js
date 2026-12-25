// ==UserScript==
// @name         X en français seulement
// @namespace    x-francais
// @version      1.2.2
// @author       Olivier Hirsch
// @license      MIT
// @homepageURL  https://github.com/olivierhirsch2-art/x-francais
// @supportURL   https://github.com/olivierhirsch2-art/x-francais/issues
// @updateURL    https://raw.githubusercontent.com/olivierhirsch2-art/x-francais/main/x-francais.user.js
// @downloadURL  https://raw.githubusercontent.com/olivierhirsch2-art/x-francais/main/x-francais.user.js
// @description  Retire du fil d'accueil et des réponses de X les posts écrits dans une autre langue, même traduits, ainsi que les publicités. Les comptes suivis sont conservés.
// @match        https://x.com/*
// @match        https://twitter.com/*
// @run-at       document-start
// @inject-into  page
// @noframes
// @grant        none
// ==/UserScript==
(function () {
  'use strict';
  // Langues conservées. Pour garder aussi l'anglais : ['fr', 'en']
  const LANGUES = ['fr'];
  // Publicités : mettre false pour les laisser
  const SANS_PUB = true;
  const API = /\/graphql\/[^/?]+\/\w+/;
  const FIL = /\/graphql\/[^/?]+\/(HomeTimeline|HomeLatestTimeline|TweetDetail)(Query)?(\?|$)/;
  // Repère du fil d'accueil et des réponses dans les données livrées avec la page
  const MARQUE = /"(home_timeline_urt|threaded_conversation_with_injections\w*|promoted_?[mM]etadata)"/;
  let masques = 0, vus = 0, pubs = 0;

  const analyser = JSON.parse;

  function posts(o, acc, prof) {
    if (!o || typeof o !== 'object' || prof > 12) return acc;
    const t = o.__typename === 'TweetWithVisibilityResults' ? o.tweet : o;
    if (t && t.rest_id && t.core && (t.legacy || t.details)) { acc.push(t); return acc; }
    for (const k in o) posts(o[k], acc, prof + 1);
    return acc;
  }
  function aGarder(t) {
    const l = t.legacy || {}, rt = l.retweeted_status_results || l.retweeted_status_result || t.retweeted_status_results;
    const r = rt && rt.result;
    if (r) t = r.tweet || r;
    const langue = t.legacy && t.legacy.lang;
    if (!langue || LANGUES.includes(langue)) return true;
    const u = (t.core && t.core.user_results && t.core.user_results.result) || {};
    return !!((u.relationship_perspectives && u.relationship_perspectives.following) ||
              (u.legacy && u.legacy.following) || u.is_following);
  }
  // X étiquette ses publicités par promotedMetadata ; on ne descend pas dans le post lui-même
  function estPub(o, prof) {
    if (!o || typeof o !== 'object' || prof > 5) return false;
    if (o.promotedMetadata || o.promoted_metadata) return true;
    for (const k in o) if (!/^(tweet_results|items|user_results)$/.test(k) && estPub(o[k], prof + 1)) return true;
    return false;
  }
  function retirerPub(liste, i, id) {
    const e = liste[i], items = e && e.content && e.content.items;
    if (/^promoted/i.test(id) || estPub(e, 0)) { liste.splice(i, 1); pubs++; return true; }
    if (!Array.isArray(items) || !items.length) return false;
    const reste = items.filter(x => !estPub(x, 0)), n = items.length - reste.length;
    if (!n) return false;
    pubs += n;
    if (reste.length) items.splice(0, items.length, ...reste); else liste.splice(i, 1);
    return true;
  }
  function trier(o, mode, prof) {
    if (!o || typeof o !== 'object' || prof > 8) return 0;
    let n = 0;
    for (const k in o) {
      const v = o[k];
      if (k === 'entries' && Array.isArray(v)) {
        for (let i = v.length - 1; i >= 0; i--) {
          const id = String((v[i] && (v[i].entryId || v[i].entry_id)) || '');
          if (/^cursor-/.test(id)) continue;
          if (SANS_PUB && retirerPub(v, i, id)) { n++; if (!v[i] || String(v[i].entryId || v[i].entry_id || '') !== id) continue; }
          if (mode === 'pub' || (mode === 'detail' && !/^conversationthread-/.test(id))) continue;
          let p = posts(v[i], [], 0);
          if (mode === 'detail') p = p.slice(0, 1);
          if (p.length) vus++;
          if (p.length && !p.some(aGarder)) { v.splice(i, 1); n++; masques++; }
        }
      } else n += trier(v, mode, prof + 1);
    }
    return n;
  }
  function filtrer(donnees, url) {
    const n = trier(donnees, /TweetDetail/.test(url) ? 'detail' : FIL.test(url) ? 'fil' : 'pub', 0);
    compteur();
    return n;
  }
  // Petit compteur en bas à gauche : un clic le retire jusqu'au prochain chargement de X
  let etiquette = null;
  function compteur() {
    if (etiquette === false) return;
    if (!document.body) { document.addEventListener('DOMContentLoaded', compteur, { once: true }); return; }
    if (!etiquette) {
      etiquette = document.createElement('div');
      etiquette.id = 'x-francais-compteur';
      etiquette.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:2147483647;padding:2px 7px;border-radius:9px;background:#1d5fd1;color:#fff;font:11px sans-serif;cursor:pointer;opacity:.75';
      etiquette.onclick = () => { etiquette.remove(); etiquette = false; };
    }
    etiquette.textContent = !vus && !pubs ? 'FR : actif' : 'FR : ' + masques + ' masqués sur ' + vus + (SANS_PUB ? ' · pubs : ' + pubs : '');
    if (!etiquette.isConnected) document.body.append(etiquette);
  }
  // Visible dès l'ouverture ; X reconstruit parfois sa page, on replace alors l'étiquette
  compteur();
  const veille = setInterval(() => { if (etiquette === false) clearInterval(veille); else if (!etiquette || !etiquette.isConnected) compteur(); }, 2000);
  function filtrerTexte(texte, url) {
    if (!FIL.test(url) && !/promoted_?metadata/i.test(texte)) return texte;
    try {
      const d = analyser(texte);
      return filtrer(d, url) ? JSON.stringify(d) : texte;
    } catch (e) { return texte; }
  }

  // Premier écran : X le livre dans la page, sous forme de texte lu par JSON.parse
  JSON.parse = function (texte, ...reste) {
    const d = analyser.call(this, texte, ...reste);
    if (typeof texte === 'string' && texte.length > 500) {
      const m = MARQUE.exec(texte);
      if (m) { try { filtrer(d, /"threaded_conversation/.test(texte) ? 'TweetDetail' : /"home_timeline_urt"/.test(texte) ? '/graphql/x/HomeTimeline' : ''); } catch (e) { /* données laissées intactes */ } }
    }
    return d;
  };

  // Ancienne version de X : XMLHttpRequest
  const P = XMLHttpRequest.prototype, faits = new WeakMap();
  for (const nom of ['responseText', 'response']) {
    const d = Object.getOwnPropertyDescriptor(P, nom);
    Object.defineProperty(P, nom, { ...d, get() {
      const brut = d.get.call(this);
      if (!brut || this.readyState !== 4 || !API.test(this.responseURL)) return brut;
      const vu = faits.get(this);
      if (vu && vu.brut === brut) return vu.net;
      let net = brut;
      if (typeof brut === 'string') net = filtrerTexte(brut, this.responseURL);
      else if (this.responseType === 'json') { try { filtrer(brut, this.responseURL); } catch (e) { /* réponse laissée intacte */ } }
      faits.set(this, { brut, net });
      return net;
    } });
  }

  // Nouvelle version de X : fetch
  const lire = window.fetch;
  window.fetch = async function (entree, options) {
    const rep = await lire.call(this, entree, options);
    const url = rep.url;
    if (!rep.ok || !API.test(url) || !/json/.test(rep.headers.get('content-type') || '')) return rep;
    try {
      const texte = await rep.clone().text(), net = filtrerTexte(texte, url);
      if (net === texte) return rep;
      const h = new Headers(rep.headers);
      h.delete('content-length'); h.delete('content-encoding');
      const neuf = new Response(net, { status: rep.status, statusText: rep.statusText, headers: h });
      Object.defineProperty(neuf, 'url', { value: url });
      return neuf;
    } catch (e) { return rep; }
  };
})();
