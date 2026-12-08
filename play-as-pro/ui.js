// Play as a Pro - game window part. Runs in the game page, like the game's own renderer/app.js.
// New-career screen, player career: a "Play as" row with "A new player" and each pro of the club picked.
(function () {
  "use strict";
  var ID = "play-as-pro";
  var pick = null;      // name of the pro picked, or null for a new player
  var pickClub = null;  // club that pick belongs to

  function club() { try { return preClubNow(); } catch (e) { return null; } }
  function playerMode() { try { return preMode === "player"; } catch (e) { return false; } }
  function current() {
    var c = club();
    if (!c || pickClub !== c.name) return null;
    return pick;
  }

  // Beta 37 asks for your name, country, pronouns and age before a career starts, and Play as a Pro hides the name,
  // country and age (they are the pro's). So when a pro is picked, those are filled in from him: his name, his
  // country (or "a country from your region" when it is not in the list) and his age. Picking "A new player" again
  // puts back what was there. The pronouns stay yours to choose. Older game versions have none of these: skipped.
  var saved = null;
  function has(name) { try { return typeof eval(name) !== "undefined"; } catch (e) { return false; } }
  function fillFromPro(c) {
    var now = current();
    var p = now && c ? (c.players || []).filter(function (x) { return x && x.name === now; })[0] : null;
    if (!p) { restore(); return; }
    try {
      if (!saved) saved = { name: has("preName") ? preName : null, nation: has("preNation") ? preNation : null,
        nationSet: has("preNationSet") ? preNationSet : null, age: has("preAge") ? preAge : null };
      if (has("preName")) preName = String(p.name);
      if (has("preNationSet") && has("preNation")) {
        var list = typeof preNationsList === "function" ? preNationsList() : [];
        preNation = p.nation && list.indexOf(p.nation) >= 0 ? p.nation : "";
        preNationSet = true;
      }
      if (has("preAge") && p.age != null) preAge = typeof preAgeFrom === "function" ? preAgeFrom(p.age) : Number(p.age);
    } catch (e) { console.error("[play-as-pro] fill", e); }
  }
  function restore() {
    if (!saved) return;
    try {
      if (saved.name != null && has("preName")) preName = saved.name;
      if (saved.nation != null && has("preNation")) preNation = saved.nation;
      if (saved.nationSet != null && has("preNationSet")) preNationSet = saved.nationSet;
      if (has("preAge")) preAge = saved.age;
    } catch (e) { console.error("[play-as-pro] restore", e); }
    saved = null;
  }

  function rowHtml(c) {
    var now = current();
    var pros = (c.players || []).filter(function (p) { return p && p.name; });
    var btn = function (name, k, v) {
      var on = (name || null) === now;
      return '<button class="pre-diff' + (on ? " on" : "") + '" data-action="pap-pick" data-name="' + esc(name || "") + '" aria-pressed="' + on + '">' +
        '<span class="pre-diff-k">' + esc(k) + "</span>" + (v ? '<span class="pre-diff-v">' + esc(v) + "</span>" : "") + "</button>";
    };
    return '<div class="pre-field pap-field"><span id="pap-label">' + esc(tl("Play as")) + "</span>" +
      '<div class="pre-series" role="group" aria-labelledby="pap-label">' +
      btn(null, tl("A new player"), tl("Make your own")) +
      pros.map(function (p) { return btn(p.name, p.name, tl("Pro of {club}", { club: c.name })); }).join("") +
      "</div>" +
      '<div class="pre-note" aria-live="polite">' + esc(now
        ? tl("You start as {name}: his rating, age, country, contract, followers and stats. {club} keep their other players.", { name: now, club: c.name })
        : tl("Or start as one of the pros of {club}, instead of a new player.", { club: c.name })) + "</div></div>";
  }

  var css = document.createElement("style");
  css.textContent =
    ".pre-start-screen.pap-on label.pre-field:has(#pre-player)," +
    ".pre-start-screen.pap-on label.pre-field:has(#pre-nation)," +
    ".pre-start-screen.pap-on label.pre-field:has(#pre-age)," +
    ".pre-start-screen.pap-on .pre-field:has(#pre-rating){display:none}" +
    ".pap-field .pre-series{flex-wrap:wrap}";
  document.head.appendChild(css);

  try {
    var origStart = preStartHtml;
    preStartHtml = function () {
      try { var c0 = club(); if (playerMode() && c0) fillFromPro(c0); } catch (e) { /* draw as it is */ }
      var html = origStart.apply(this, arguments);
      try {
        var c = club();
        if (!playerMode() || !c || !(c.players || []).length) return html;
        // The form: <div class="pre-form"> (beta 36) or <div class="pre-form pre-form-two"> with two columns
        // (beta 37), where the row goes at the top of the first column.
        var m = /<div class="pre-form(?: [^"]*)?">/.exec(html);
        if (!m) return html;
        var at = m.index + m[0].length;
        var col = '<div class="pre-col">';
        if (html.substr(at, col.length) === col) at += col.length;
        html = html.slice(0, at) + rowHtml(c) + html.slice(at);
        if (current()) html = html.replace('<div class="pre pre-start-screen">', '<div class="pre pre-start-screen pap-on">');
      } catch (e) { console.error("[play-as-pro]", e); }
      return html;
    };
  } catch (e) { console.error("[play-as-pro] new-career screen", e); }

  // After the career starts as a pro: put the pro's photo on your profile once (the game's own "Change your
  // picture"), so every place that shows your picture uses it: Socials, the drill overlay in Rocket League, ...
  var busy = false;
  function proPhotoUrl() {
    var id = S && S.career ? S.career.userPlayerId : null;
    var ph = id == null ? null : (S.photoById || {})[id];
    if (!ph) return null;
    return { src: ph.src || "players/" + encodeURI(ph.file), x: ph.x == null ? 50 : ph.x, y: ph.y == null ? 50 : ph.y };
  }
  function squareFace(ph) {
    return new Promise(function (done) {
      var img = new Image();
      img.onerror = function () { done(null); };
      img.onload = function () {
        try {
          var side = Math.min(img.width, img.height);
          var sx = Math.max(0, Math.min(img.width - side, img.width * ph.x / 100 - side / 2));
          var sy = Math.max(0, Math.min(img.height - side, img.height * ph.y / 100 - side / 2));
          var cv = document.createElement("canvas");
          cv.width = 256; cv.height = 256;
          cv.getContext("2d").drawImage(img, sx, sy, side, side, 0, 0, 256, 256);
          var url = cv.toDataURL("image/webp", 0.85);
          if (url.indexOf("data:image/webp") !== 0) url = cv.toDataURL("image/jpeg", 0.85);
          done(url);
        } catch (e) { done(null); }
      };
      img.src = ph.src;
    });
  }
  async function giveProFace() {
    if (busy) return;
    var pro = S && S.playAsPro;
    if (!pro || pro.avatar) return;
    busy = true;
    try {
      var prof = S.social && S.social.profile;
      if (!(prof && prof.avatar)) {          // never replace a picture you chose yourself
        var ph = proPhotoUrl();
        var url = ph ? await squareFace(ph) : null;
        if (url) S = await window.hub.setProfileImage("avatar", url);
      }
      var res = await hubPlus.call(ID, "avatar-done", {});
      if (res && res.ok && res.snapshot) S = res.snapshot;
      render();
    } catch (e) { console.error("[play-as-pro] profile picture", e); }
    busy = false;
  }
  try {
    var origRender = render;
    render = function () {
      var out = origRender.apply(this, arguments);
      try { if (S && S.playAsPro && !S.playAsPro.avatar && !busy) setTimeout(giveProFace, 0); } catch (e) {}
      return out;
    };
  } catch (e) { console.error("[play-as-pro] render", e); }

  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-action="pap-pick"]') : null;
    if (el) {
      ev.preventDefault();
      ev.stopPropagation();
      var c = club();
      pick = el.dataset.name || null;
      pickClub = c ? c.name : null;
      if (pick) fillFromPro(c); else restore();
      render();
      return;
    }
    // Start the career: tell the main process who you play as (nothing for a manager career or a new player).
    var go = ev.target && ev.target.closest ? ev.target.closest('[data-action="pre-start"]') : null;
    if (go) {
      var c2 = club();
      var name = playerMode() ? current() : null;
      try { hubPlus.call(ID, "set-pro", { club: c2 ? c2.name : "", name: name }); } catch (e) { console.error("[play-as-pro]", e); }
    }
  }, true);
})();
