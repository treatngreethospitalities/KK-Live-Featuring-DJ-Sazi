/* =====================================================================
   Kanika Kapoor Live in Concert · Personalised Invitation
   All content paths come from config.js (window.INVITE_CONFIG).
   ===================================================================== */
(function () {
  "use strict";

  var CFG = window.INVITE_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Look up "a.b.c" inside an object */
  function pick(obj, path) {
    return String(path).split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  function store(key, val) {
    try { if (val === undefined) return window.localStorage.getItem(key); window.localStorage.setItem(key, val); } catch (e) { return null; }
  }

  /* ------------------------------------------------------------------
     1. RECIPIENT NAME  (?to=Mr%20Piyush)
     Decoded, cleaned and only ever written with textContent, so no
     HTML or script in the URL can run.
     ------------------------------------------------------------------ */
  function readGuestName() {
    var raw = "";
    try {
      var params = new URLSearchParams(window.location.search);
      raw = params.get("to") || params.get("name") || "";
      // Handle links that were encoded twice (Mr%2520Piyush)
      if (/%[0-9a-f]{2}/i.test(raw)) { try { raw = decodeURIComponent(raw); } catch (e) { /* keep as is */ } }
    } catch (e) { raw = ""; }
    raw = raw
      .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E\uFFFD<>]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!/[\p{L}\p{N}]/u.test(raw)) raw = "";
    if (raw.length > 60) raw = raw.slice(0, 60).trim() + "…";
    return raw;
  }

  var guest = readGuestName();

  function applyGuestName(name) {
    $$("[data-guest-or-default]").forEach(function (el) { el.textContent = name || "You're Invited!"; });
    $$("[data-guest-or-honoured]").forEach(function (el) {
      if (name) el.textContent = name;
      else if (!el.textContent.trim()) el.textContent = "Honoured Guest";
    });
    var introFor = $("#introFor");
    if (introFor) introFor.hidden = !name;
    if (name) document.title = "An Exclusive Invitation for " + name + " · Kanika Kapoor Live in Concert";

    // RSVP: ask for a name only when the link has none
    var field = $("#rsvpNameField"), as = $("#rsvpAs");
    if (field && as) { field.hidden = !!name; as.hidden = !name; }
  }

  /* ------------------------------------------------------------------
     2. ASSETS  – bind config paths, graceful fallbacks
     ------------------------------------------------------------------ */
  function placeholder(el, label) {
    var ph = document.createElement("div");
    ph.className = "ph";
    ph.setAttribute("role", "img");
    ph.setAttribute("aria-label", label || "Image coming soon");
    ph.textContent = (label || "Asset") + " · coming soon";
    if (el && el.parentNode) el.parentNode.replaceChild(ph, el);
    return ph;
  }

  function bindImage(img, src, label) {
    if (!src) { placeholder(img, label); return; }
    img.addEventListener("error", function () { placeholder(img, label); }, { once: true });
    img.decoding = "async";
    img.src = src;
  }

  function bindAssets() {
    var A = CFG.assets || {};

    $$("img[data-asset]").forEach(function (img) {
      bindImage(img, pick(A, img.getAttribute("data-asset")), img.alt || "Image");
    });

    $$("[data-text]").forEach(function (el) {
      var v = pick(CFG, el.getAttribute("data-text"));
      if (typeof v === "string") el.textContent = v;
    });

    var dir = $("#directionsBtn");
    if (dir) {
      var q = (CFG.venue && CFG.venue.mapQuery) || "India Expo Centre & Mart, Greater Noida";
      dir.href = (CFG.venue && CFG.venue.directionsUrl) || ("https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(q));
    }

    $$("a[data-insta]").forEach(function (a) {
      var ig = pick(CFG, "instagram." + a.getAttribute("data-insta"));
      if (!ig || !ig.url) { a.hidden = true; return; }
      a.href = ig.url;
      $("span", a).textContent = ig.handle || "Instagram";
      a.setAttribute("aria-label", "Instagram " + (ig.handle || ""));
    });

    buildReels(A.videos || {});
    buildPartners(A.partners || []);
    $$(".slideshow").forEach(function (el) { buildSlideshow(el, pick(A, el.getAttribute("data-gallery")) || []); });
  }

  /* ------------------------------------------------------------------
     3. SLIDESHOWS (artist galleries)
     ------------------------------------------------------------------ */
  function buildSlideshow(host, list) {
    var alt = host.getAttribute("data-alt") || "";
    if (!list.length) { var p = document.createElement("div"); host.appendChild(p); placeholder(p, alt + " photos"); return; }

    var imgs = [], dots = document.createElement("div"), idx = 0, timer = null;
    dots.className = "slideshow__dots";
    list.forEach(function (src, i) {
      var img = document.createElement("img");
      img.alt = alt + (list.length > 1 ? " — photo " + (i + 1) : "");
      img.loading = i === 0 ? "eager" : "lazy";
      img.decoding = "async";
      img.addEventListener("error", function () { img.remove(); imgs = imgs.filter(function (x) { return x !== img; }); });
      img.src = src;
      host.appendChild(img); imgs.push(img);
      var d = document.createElement("i"); dots.appendChild(d);
    });
    if (list.length > 1) host.appendChild(dots);

    function show(n) {
      if (!imgs.length) return;
      idx = (n + imgs.length) % imgs.length;
      imgs.forEach(function (im, i) { im.classList.toggle("on", i === idx); });
      $$("i", dots).forEach(function (d, i) { d.classList.toggle("on", i === idx); });
    }
    show(0);
    if (list.length < 2 || reduceMotion) return;

    // Only cycle while visible
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && !timer) timer = setInterval(function () { show(idx + 1); }, (CFG.slideshow && CFG.slideshow.intervalMs) || 3700);
        if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
      });
    }, { threshold: 0.2 });
    io.observe(host);
  }

  /* ------------------------------------------------------------------
     4. BACKGROUND MUSIC
     ------------------------------------------------------------------ */
  var audio = $("#bgAudio");
  var musicUI = $("#music"), musicBtn = $("#musicToggle"), volInput = $("#musicVolume");
  var music = { wanted: false, ducked: false, ok: true, target: (CFG.music && CFG.music.volume) || 0.6 };

  function setupAudio() {
    var src = pick(CFG, "assets.audio.theme");
    if (!src) { music.ok = false; return; }
    audio.src = src;
    audio.volume = 0;
    if (volInput) volInput.value = music.target;
    audio.addEventListener("error", function () {
      music.ok = false;
      if (musicUI) musicUI.hidden = true;
    });
  }

  function fadeTo(vol, ms, done) {
    var start = audio.volume, t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / ms);
      try { audio.volume = Math.max(0, Math.min(1, start + (vol - start) * k)); } catch (e) {}
      if (k < 1) requestAnimationFrame(step); else if (done) done();
    })(t0);
  }

  function updateMusicUI() {
    if (!musicUI) return;
    var playing = !audio.paused;
    musicUI.classList.toggle("is-paused", !playing);
    musicUI.classList.toggle("is-ducked", music.ducked && music.wanted);
    musicBtn.setAttribute("aria-pressed", String(music.wanted));
    musicBtn.setAttribute("aria-label", music.wanted ? "Pause music" : "Play music");
  }

  // Must be called directly inside a click handler (browser autoplay rules)
  function playMusic() {
    if (!music.ok) return;
    music.wanted = true;
    if (music.ducked) { updateMusicUI(); return; }
    var p = audio.play();
    if (p && p.then) p.then(function () { fadeTo(music.target, 1800); updateMusicUI(); })
                    .catch(function () { music.wanted = false; updateMusicUI(); });
    updateMusicUI();
  }
  function pauseMusic(byUser) {
    if (byUser) music.wanted = false;
    fadeTo(0, 400, function () { audio.pause(); updateMusicUI(); });
  }
  // Videos with sound "duck" the music; it resumes afterwards
  function duck(on) {
    music.ducked = on;
    if (on && !audio.paused) pauseMusic(false);
    if (!on && music.wanted && audio.paused) { var p = audio.play(); if (p && p.then) p.then(function () { fadeTo(music.target, 1200); updateMusicUI(); }).catch(function () {}); }
    updateMusicUI();
  }

  function setupMusicControls() {
    if (!musicBtn) return;
    musicBtn.addEventListener("click", function () {
      if (music.wanted) pauseMusic(true);
      else { if (music.ducked) { muteAllReels(); duck(false); } playMusic(); }
    });
    if (volInput) volInput.addEventListener("input", function () {
      music.target = parseFloat(volInput.value);
      try { audio.volume = music.target; } catch (e) {}
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { if (!audio.paused) audio.pause(); }
      else if (music.wanted && !music.ducked) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
      updateMusicUI();
    });
  }

  /* ------------------------------------------------------------------
     5. VIDEO REELS
     ------------------------------------------------------------------ */
  var reels = [];
  var ICON = {
    play: '<svg viewBox="0 0 24 24" class="i-play"><path d="M8 5v14l11-7z"/></svg><svg viewBox="0 0 24 24" class="i-pause"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
    sound: '<svg viewBox="0 0 24 24" class="i-off"><path d="M3 9v6h4l5 4V5L7 9H3zm13.1.5 1.4-1.4 2 2 2-2 1.4 1.4-2 2 2 2-1.4 1.4-2-2-2 2-1.4-1.4 2-2z"/></svg><svg viewBox="0 0 24 24" class="i-on"><path d="M4 9v6h4l5 4V5L8 9H4zm11.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM13 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>'
  };

  function buildReels(videos) {
    var grid = $("#reelsGrid");
    if (!grid) return;
    var keys = Object.keys(videos);
    if (!keys.length) { $("#reels").hidden = true; return; }

    keys.forEach(function (key) {
      var v = videos[key] || {};
      var card = document.createElement("div");
      card.className = "reel reveal";
      var vid = document.createElement("video");
      vid.muted = true; vid.defaultMuted = true; vid.loop = true; vid.playsInline = true;
      vid.setAttribute("playsinline", ""); vid.setAttribute("muted", "");
      vid.preload = "none";
      if (v.poster) vid.poster = v.poster;
      vid.setAttribute("aria-label", (v.label || "Concert") + " video");

      var tap = document.createElement("button");
      tap.className = "reel__tap"; tap.type = "button"; tap.setAttribute("aria-label", "Play or pause " + (v.label || "video"));

      var label = document.createElement("p");
      label.className = "reel__label";
      var sm = document.createElement("small"); sm.textContent = key === "djSazi" ? "Opening Act" : (key === "kanika" ? "Headliner" : "Watch");
      var nm = document.createElement("span"); nm.textContent = v.label || "";
      label.appendChild(sm); label.appendChild(nm);

      var badge = document.createElement("span"); badge.className = "reel__badge"; badge.textContent = "Live";

      var ctr = document.createElement("div"); ctr.className = "reel__controls";
      var bPlay = document.createElement("button"); bPlay.type = "button"; bPlay.className = "reel__btn reel__btn--play"; bPlay.setAttribute("aria-label", "Play / pause"); bPlay.innerHTML = ICON.play;
      var bSound = document.createElement("button"); bSound.type = "button"; bSound.className = "reel__btn reel__btn--sound"; bSound.setAttribute("aria-label", "Turn sound on"); bSound.innerHTML = ICON.sound;
      ctr.appendChild(bPlay); ctr.appendChild(bSound);

      card.appendChild(vid); card.appendChild(tap); card.appendChild(badge); card.appendChild(label); card.appendChild(ctr);
      grid.appendChild(card);

      var r = { card: card, vid: vid, src: v.src, loaded: false, userPaused: false, label: v.label };
      reels.push(r);

      vid.addEventListener("play", function () { card.classList.add("is-playing"); });
      vid.addEventListener("pause", function () { card.classList.remove("is-playing"); });
      vid.addEventListener("error", function () { placeholder(vid, (v.label || "Video")); badge.remove(); ctr.remove(); tap.remove(); });

      function togglePlay() {
        ensureLoaded(r);
        if (vid.paused) { r.userPaused = false; safePlay(vid); }
        else { r.userPaused = true; vid.pause(); if (!vid.muted) setReelSound(r, false); }
      }
      tap.addEventListener("click", togglePlay);
      bPlay.addEventListener("click", togglePlay);
      bSound.addEventListener("click", function () { ensureLoaded(r); setReelSound(r, vid.muted); });
    });

    // Muted autoplay only while on screen
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var r = reels.filter(function (x) { return x.card === e.target; })[0];
        if (!r) return;
        if (e.isIntersecting && e.intersectionRatio > 0.45) {
          ensureLoaded(r);
          if (!r.userPaused && document.body.classList.contains("is-open")) safePlay(r.vid);
        } else if (!r.vid.paused) {
          r.vid.pause();
          if (!r.vid.muted) setReelSound(r, false);
        }
      });
    }, { threshold: [0, 0.45, 0.8] });
    reels.forEach(function (r) { io.observe(r.card); });
  }

  function ensureLoaded(r) {
    if (r.loaded) return;
    r.loaded = true;
    if (!r.src) { placeholder(r.vid, r.label || "Video"); return; }
    r.vid.preload = "auto";
    r.vid.src = r.src;
  }
  function safePlay(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  function setReelSound(r, on) {
    if (on) {
      reels.forEach(function (o) { if (o !== r && !o.vid.muted) { o.vid.muted = true; o.card.classList.remove("is-unmuted"); } });
      r.vid.muted = false;
      r.userPaused = false;
      safePlay(r.vid);
      duck(true);
    } else {
      r.vid.muted = true;
      if (!reels.some(function (o) { return !o.vid.muted; })) duck(false);
    }
    r.card.classList.toggle("is-unmuted", !r.vid.muted);
    $(".reel__btn--sound", r.card).setAttribute("aria-label", r.vid.muted ? "Turn sound on" : "Mute video");
  }
  function muteAllReels() { reels.forEach(function (r) { r.vid.muted = true; r.card.classList.remove("is-unmuted"); }); }

  /* ------------------------------------------------------------------
     6. PARTNERS
     ------------------------------------------------------------------ */
  function buildPartners(list) {
    var host = $("#partners");
    if (!host) return;
    list.forEach(function (p) {
      var wrap = document.createElement("div"); wrap.className = "partner reveal";
      var lab = document.createElement("p"); lab.className = "partner__label"; lab.textContent = p.label || "";
      var box = document.createElement("div"); box.className = "partner__logo";
      var img = document.createElement("img"); img.alt = (p.name || "Partner") + " logo"; img.loading = "lazy";
      box.appendChild(img); wrap.appendChild(lab); wrap.appendChild(box); host.appendChild(wrap);
      bindImage(img, p.logo, p.name || "Partner logo");
    });

    // Compact strip on the opening screen
    var intro = $("#introSponsors");
    if (!intro) return;
    list.forEach(function (p) {
      var w = document.createElement("div"); w.className = "intro__sponsor";
      var l = document.createElement("span"); l.className = "intro__sponsor-label"; l.textContent = (p.label || "").replace(/\s*Partner$/i, "");
      var b = document.createElement("div"); b.className = "intro__sponsor-logo";
      var i = document.createElement("img"); i.alt = (p.name || "Partner") + " logo";
      b.appendChild(i); w.appendChild(l); w.appendChild(b); intro.appendChild(w);
      bindImage(i, p.logo, p.name || "Partner");
    });
  }

  /* ------------------------------------------------------------------
     7. OPENING SEQUENCE
     ------------------------------------------------------------------ */
  function setupIntro() {
    var btn = $("#openBtn"), intro = $("#intro"), env = $("#envelope"), main = $("#main");
    var opened = false;

    function open() {
      if (opened) return;
      opened = true;
      playMusic();                      // inside the click = allowed by browsers
      intro.classList.add("is-opening");
      env.classList.add("is-open");
      var delay = reduceMotion ? 200 : 2300;
      setTimeout(function () {
        document.body.classList.remove("is-locked");
        document.body.classList.add("is-open");
        main.removeAttribute("aria-hidden");
        main.classList.add("is-visible");
        intro.classList.add("is-gone");
        if (musicUI && music.ok) musicUI.hidden = false;
        window.scrollTo(0, 0);
        revealAll();
        setTimeout(function () { intro.setAttribute("aria-hidden", "true"); }, 1300);
      }, delay);
    }
    btn.addEventListener("click", open);
    btn.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------
     8. SCROLL EFFECTS
     ------------------------------------------------------------------ */
  var revealIO;
  function revealAll() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    if (!revealIO) {
      revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    }
    // Stagger siblings inside the hero
    $$(".hero .reveal").forEach(function (el, i) { el.style.setProperty("--d", (0.25 + i * 0.14) + "s"); });
    els.forEach(function (e) { revealIO.observe(e); });
  }

  function setupScrollFx() {
    var bar = $("#progress"), inter = $(".interlude img"), ticking = false;
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        if (bar) bar.style.transform = "scaleX(" + (h > 0 ? window.scrollY / h : 0) + ")";
        inter = inter && inter.isConnected ? inter : $(".interlude img");
        if (inter && !reduceMotion) {
          var r = inter.parentNode.getBoundingClientRect();
          if (r.bottom > 0 && r.top < window.innerHeight) {
            var k = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
            inter.style.transform = "translate3d(0," + (k * -60).toFixed(1) + "px,0)";
          }
        }
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ------------------------------------------------------------------
     9. PARTICLES (gold dust)
     ------------------------------------------------------------------ */
  function setupParticles() {
    var c = $("#particles");
    if (!c || reduceMotion || !c.getContext) return;
    var ctx = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2), W, H, parts = [], running = true;
    var count = window.innerWidth < 700 ? 34 : 70;
    function size() { W = c.width = Math.floor(innerWidth * dpr); H = c.height = Math.floor(innerHeight * dpr); }
    function spawn(y) {
      return { x: Math.random() * W, y: y == null ? Math.random() * H : y, r: (Math.random() * 1.6 + .4) * dpr,
               vy: -(Math.random() * .25 + .05) * dpr, vx: (Math.random() - .5) * .15 * dpr,
               a: Math.random() * .6 + .15, tw: Math.random() * Math.PI * 2, red: Math.random() < .18 };
    }
    size(); for (var i = 0; i < count; i++) parts.push(spawn());
    window.addEventListener("resize", size);
    document.addEventListener("visibilitychange", function () { running = !document.hidden; if (running) requestAnimationFrame(tick); });
    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx; p.y += p.vy; p.tw += .03;
        if (p.y < -10) parts[i] = p = spawn(H + 10);
        var a = p.a * (.6 + .4 * Math.sin(p.tw));
        ctx.beginPath();
        ctx.fillStyle = p.red ? "rgba(220,60,80," + a * .8 + ")" : "rgba(244,214,150," + a + ")";
        ctx.shadowBlur = 8 * dpr; ctx.shadowColor = p.red ? "rgba(200,22,47,.8)" : "rgba(212,175,106,.9)";
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------
     10. MAP + CALENDAR
     ------------------------------------------------------------------ */
  function setupMapAndCalendar() {
    var load = $("#mapLoad"), frame = $("#mapFrame");
    function loadMap() {
      if (!frame || frame.querySelector("iframe")) return;
      var q = (CFG.venue && CFG.venue.mapQuery) || "India Expo Centre & Mart, Greater Noida";
      var f = document.createElement("iframe");
      f.src = "https://www.google.com/maps?q=" + encodeURIComponent(q) + "&z=15&output=embed";
      f.title = "Map: " + q; f.loading = "lazy"; f.referrerPolicy = "no-referrer-when-downgrade";
      frame.appendChild(f);
      if (load) load.remove();
    }
    if (load) load.addEventListener("click", loadMap);
    // Load automatically when the section gets close
    if (frame && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { loadMap(); io.disconnect(); } }, { rootMargin: "300px" });
      io.observe(frame);
    }

    var cal = $("#calendarBtn");
    if (cal) cal.addEventListener("click", function () {
      var E = CFG.event || {};
      var d = (E.dateISO || "2026-12-26").replace(/-/g, "");
      var next = new Date((E.dateISO || "2026-12-26") + "T00:00:00Z"); next.setUTCDate(next.getUTCDate() + 1);
      var d2 = next.toISOString().slice(0, 10).replace(/-/g, "");
      var esc = function (s) { return String(s || "").replace(/([,;\\])/g, "\\$1"); };
      var ics = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ojas Occasion//Concert Invitation//EN", "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        "UID:kanika-kapoor-live-" + d + "@ojasoccasion",
        "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""),
        "DTSTART;VALUE=DATE:" + d, "DTEND;VALUE=DATE:" + d2,
        "SUMMARY:" + esc((E.title || "Kanika Kapoor Live in Concert") + (E.timeNote ? " (" + E.timeNote + ")" : "")),
        "LOCATION:" + esc((E.venueName || "") + ", " + (E.venueArea || "")),
        "DESCRIPTION:" + esc("With opening act " + (E.openingAct || "DJ Sazi") + ". Organised by " + (E.organiser || "") + " in association with " + (E.associate || "") + "."),
        "END:VEVENT", "END:VCALENDAR"
      ].join("\r\n");
      var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "Kanika-Kapoor-Live-26-Dec-2026.ics";
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    });
  }

  /* ------------------------------------------------------------------
     11. RSVP
     Sends to the Google Apps Script URL in config.js. If none is set,
     the guest is told plainly that the response was NOT recorded.
     ------------------------------------------------------------------ */
  function setupRSVP() {
    var form = $("#rsvpForm"), done = $("#rsvpDone"), card = $(".rsvp__card");
    if (!form) return;
    var endpoint = (CFG.rsvp && CFG.rsvp.endpoint || "").trim();
    var nameInput = $("#rsvpName"), err = $("#rsvpError");
    var storeKey = "kk-rsvp:" + (guest || "guest").toLowerCase();
    var lastClicked = "yes";

    $$("button[data-answer]", form).forEach(function (b) {
      b.addEventListener("click", function () { lastClicked = b.getAttribute("data-answer"); });
    });

    function showDone(answer, recorded, name) {
      $("#rsvpDoneTitle").textContent = answer === "yes"
        ? "Wonderful" + (name ? ", " + name : "") + "!"
        : "We'll miss you" + (name ? ", " + name : "");
      $("#rsvpDoneText").textContent = answer === "yes"
        ? "Your seat is reserved for Saturday Night, 26 December, starting from 5 PM onwards. We look forward to celebrating with you at India Expo Centre & Mart."
        : "Thank you for letting us know. We hope to welcome you at a future celebration.";
      $("#rsvpPreview").hidden = recorded;
      form.hidden = true; done.hidden = false;
    }

    // Returning visitor
    var prev = store(storeKey);
    // Ignore answers saved while RSVP storage wasn't connected (or isn't now)
    if (prev) { try { var o = JSON.parse(prev); if (o.recorded && endpoint) showDone(o.answer, true, o.name); } catch (e) {} }

    $("#rsvpChange").addEventListener("click", function () { done.hidden = true; form.hidden = false; });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var submitter = ev.submitter && ev.submitter.getAttribute("data-answer");
      var answer = submitter || lastClicked;
      var name = guest || (nameInput && nameInput.value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim()) || "";
      err.hidden = true;
      if (!name) { err.textContent = "Please enter your name so the organisers know who is responding."; err.hidden = false; nameInput && nameInput.focus(); return; }

      var payload = {
        name: name,
        response: answer === "yes" ? "Attending" : "Not attending",
        invitedAs: guest || "(no name in link)",
        link: window.location.href,
        userAgent: navigator.userAgent,
        submittedAt: new Date().toISOString()
      };

      function finish(recorded) {
        card.classList.remove("is-sending");
        store(storeKey, JSON.stringify({ answer: answer, recorded: recorded, name: name }));
        showDone(answer, recorded, name);
      }

      if (!endpoint) { finish(false); return; }

      card.classList.add("is-sending");
      // text/plain avoids a CORS pre-flight with Google Apps Script
      fetch(endpoint, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), redirect: "follow" })
        .then(function (res) { return res.json().catch(function () { return { ok: res.ok }; }); })
        .then(function (data) {
          if (data && (data.ok || data.result === "success")) finish(true);
          else throw new Error("Server did not confirm");
        })
        .catch(function () {
          card.classList.remove("is-sending");
          err.textContent = "We couldn't save your response just now. Please check your connection and try again.";
          err.hidden = false;
        });
    });
  }

  /* ------------------------------------------------------------------
     INIT
     ------------------------------------------------------------------ */
  applyGuestName(guest);
  bindAssets();
  setupAudio();
  setupMusicControls();
  setupIntro();
  setupScrollFx();
  setupParticles();
  setupMapAndCalendar();
  setupRSVP();

  // Debug helper for testing: window.__invite
  window.__invite = { guest: guest, music: music, reels: reels };
})();
