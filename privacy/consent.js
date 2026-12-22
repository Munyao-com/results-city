/* Privacy choice for YouTube videos, shared by the Munyao family sites.
 *
 * What it does
 * - Nothing from YouTube (pictures or player) loads until the visitor says yes.
 * - The notice has two equal buttons. Saying no keeps the whole site working.
 * - After a no, one video can still be played by choosing that video.
 * - "Privacy choices" in the footer opens the notice again at any time.
 *   Changing to no takes away the pictures and any open player.
 * - The choice, its date and the policy date are kept in this browser only,
 *   for 12 months. Nothing about the choice is sent anywhere.
 *
 * How to use it
 *   <script src="privacy/consent.js" data-policy="privacy/" data-policy-date="YYYY-MM-DD"></script>
 *   <img data-yt-src="https://i.ytimg.com/...">         picture shown only after a yes
 *   <div data-yt-bg="https://i.ytimg.com/...">          the same, as a background picture
 *   <button data-privacy-choices>Privacy choices</button>
 *   MunyaoPrivacy.play(box, youtubeId, title)            puts the player in box, asking first if needed
 */
(function () {
  "use strict";

  var KEY = "munyao_privacy_v1";
  var MAX_AGE = 365 * 24 * 60 * 60 * 1000;
  var me = document.currentScript;
  var policyUrl = (me && me.getAttribute("data-policy")) || "/privacy/";
  var policyDate = (me && me.getAttribute("data-policy-date")) || "";
  var pageOnly = null; // used when the browser blocks storage

  function read() {
    var c = null;
    try { c = JSON.parse(localStorage.getItem(KEY)); } catch (e) { c = null; }
    if (!c) return pageOnly;
    var age = Date.now() - Date.parse(c.at);
    if ((c.youtube !== "yes" && c.youtube !== "no") || !(age >= 0 && age < MAX_AGE)) return null;
    if (c.policy !== policyDate) return null; // the policy changed: ask again
    return c;
  }

  function allowed() {
    var c = read();
    return !!c && c.youtube === "yes";
  }

  function choose(answer) {
    pageOnly = { youtube: answer, at: new Date().toISOString(), policy: policyDate };
    try { localStorage.setItem(KEY, JSON.stringify(pageOnly)); } catch (e) { /* this page only */ }
    close();
    apply();
    if (answer === "no") {
      document.querySelectorAll("iframe[data-yt-player]").forEach(function (f) {
        ask(f.parentNode, f.getAttribute("data-yt-player"), f.title);
      });
    }
    document.dispatchEvent(new CustomEvent("munyao-privacy", { detail: { youtube: answer } }));
  }

  // Show or take away the YouTube pictures.
  function apply() {
    var on = allowed();
    document.querySelectorAll("[data-yt-src]").forEach(function (img) {
      if (on) img.setAttribute("src", img.getAttribute("data-yt-src"));
      else if (img.getAttribute("data-yt-fallback")) img.setAttribute("src", img.getAttribute("data-yt-fallback"));
      else img.removeAttribute("src");
    });
    document.querySelectorAll("[data-yt-bg]").forEach(function (el) {
      var url = on ? el.getAttribute("data-yt-bg") : el.getAttribute("data-yt-fallback");
      el.style.backgroundImage = url ? 'url("' + url + '")' : "";
    });
  }

  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }

  function button(text, onClick) {
    var b = make("button", "mp-btn", text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  function policyLink() {
    var a = make("a", "mp-link", "Privacy policy");
    a.href = policyUrl;
    return a;
  }

  function player(box, id, title) {
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
    f.title = title || "Video";
    f.allow = "autoplay; encrypted-media; picture-in-picture";
    f.allowFullscreen = true;
    f.setAttribute("data-yt-player", id);
    box.classList.remove("mp-asking");
    box.replaceChildren(f);
  }

  // Asked in place of the player when there is no yes yet.
  function ask(box, id, title) {
    var panel = make("div", "mp-ask");
    panel.appendChild(make("p", "", "This video plays from YouTube, which belongs to Google. If you play it, YouTube gets your IP address and may store data on your device."));
    var row = make("div", "mp-row");
    var once = button("Play this video", function () { player(box, id, title); });
    row.appendChild(once);
    var out = make("a", "mp-btn", "Open on YouTube");
    out.href = "https://www.youtube.com/watch?v=" + encodeURIComponent(id);
    out.target = "_blank";
    out.rel = "noopener";
    row.appendChild(out);
    panel.appendChild(row);
    panel.appendChild(policyLink());
    box.classList.add("mp-asking");
    box.replaceChildren(panel);
    once.focus({ preventScroll: true });
  }

  function play(box, id, title) {
    if (allowed()) player(box, id, title);
    else ask(box, id, title);
  }

  var notice = null;
  var opener = null;

  function close() {
    if (!notice) return;
    notice.remove();
    notice = null;
    if (opener && opener.focus) opener.focus();
    opener = null;
  }

  function open(from) {
    if (notice) { notice.querySelector("button").focus(); return; }
    notice = make("section", "mp-notice");
    notice.setAttribute("aria-label", "Privacy choices");
    notice.appendChild(make("h2", "mp-title", "May we show YouTube videos?"));
    notice.appendChild(make("p", "", "The videos here come from YouTube, which belongs to Google. If you say yes, YouTube gets your IP address and may store data on your device. If you say no, the site still works, and you can choose to play a single video. You can change your mind any time under Privacy choices at the bottom of the page."));
    var row = make("div", "mp-row");
    row.appendChild(button("Yes, show videos", function () { choose("yes"); }));
    row.appendChild(button("No, thank you", function () { choose("no"); }));
    notice.appendChild(row);
    notice.appendChild(policyLink());
    document.body.appendChild(notice);
    if (from) { opener = from; notice.querySelector("button").focus(); }
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-privacy-choices]");
    if (!t) return;
    e.preventDefault();
    open(t);
  });

  // A choice made in another tab applies here too.
  window.addEventListener("storage", function (e) { if (e.key === KEY) { apply(); if (read()) close(); } });

  window.MunyaoPrivacy = { allowed: allowed, apply: apply, play: play, open: open };

  function start() {
    apply();
    if (!read()) open(null);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
