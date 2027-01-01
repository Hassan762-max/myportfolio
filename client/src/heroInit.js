export function initHero() {
  if (window.__haldorenInit) return;
  window.__haldorenInit = true;
  document.documentElement.classList.add("js");
  const HX = (u) =>
    "https://images.higgs.ai/?default=1&output=webp&url=" +
    encodeURIComponent(u) +
    "&w=2048&q=85";
  const CF =
    "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";
  const A = {
    plate: "/hero-plate.png",
    casePlate: "/hero-caseplate.png",
    cut: "/hero-cut.png",
    badge:
      "https://images.higgs.ai/?default=1&output=webp&url=" +
      encodeURIComponent(
        CF + "hf_20261111_001143_65c037e6-0768-4b12-9f17-17be132ce16b.png"
      ) +
      "&w=1200&q=85",
    trans: "/hero-trans.mp4",
  };
  const R2 = "https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/";
  const CASES = [
    {
      v: "/projects/resto-qr.mp4",
      title: "RESTO QR SAAS",
      r: ["MULTI-TENANT SAAS", "FULL-STACK", "2026"],
      k: "// resto qr platform",
      d: "\u2014 multi-branch restaurant SaaS with table QR ordering, kitchen displays, inventory control, and real-time branch analytics.",
    },
    {
      v: "",
      title: "VASARI SHELF",
      r: ["VASARI ARCHIVE", "PORTFOLIO", "2026"],
      k: "// vasari shelf",
      d: "\u2014 a director's archive told as a shelf of tapes: pull one out and its story plays.",
    },
    {
      v: "",
      title: "MINA PORTRAIT",
      r: ["MINA 3D", "PERSONAL SITE", "2025"],
      k: "// mina portrait",
      d: "\u2014 a 3D creator's homepage where the portrait follows your cursor and pulls faces.",
    },
  ];
  const RM = false; // motion kept on; user-requested 3D/hover animations should always run
  const $ = (id) => document.getElementById(id);
  const frame = $("frame"),
    trans = $("trans"),
    screen = $("screen"),
    caseplate = $("caseplate"),
    cut = $("cut"),
    body = document.body;

  /* assets */
  $("plate").src = A.plate;
  cut.src = A.cut;
  caseplate.src = A.casePlate;
  $("badgeImg").src = A.badge;
  const cardPhoto = document.querySelector(".card .ph");
  if (cardPhoto) cardPhoto.style.backgroundImage = 'url("/hero-plate.png")';
  // mobile badge = clone of the frame badge
  const mb = $("badge").cloneNode(true);
  mb.id = "";
  mb.classList.remove("pre");
  mb.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
  $("mbadge").appendChild(mb);

  // transition clip: fetch whole into memory (single keyframe â†’ no seeking)
  let transReady = false;
  fetch(A.trans)
    .then((r) => r.blob())
    .then((b) => {
      trans.src = URL.createObjectURL(b);
      trans.load();
      trans.addEventListener(
        "loadeddata",
        () => {
          transReady = true;
        },
        { once: true }
      );
    })
    .catch(() => {
      trans.src = A.trans;
      transReady = true;
    });

  // single project demo video inside the laptop screen
  const caseVideo = $("caseVideo");
  function setCaseVideo(i) {
    if (!caseVideo) return;
    const src = (CASES[i] && CASES[i].v) || "";
    const current = caseVideo.getAttribute("src") || "";
    if (src !== current) {
      if (src) {
        caseVideo.src = src;
        caseVideo.preload = "auto";
        caseVideo.load();
      } else {
        try { caseVideo.pause(); } catch {}
        caseVideo.removeAttribute("src");
        caseVideo.load();
      }
    }
    if (src) {
      const p = caseVideo.play();
      if (p) p.catch(() => {});
    } else {
      try { caseVideo.pause(); } catch {}
    }
  }

  /* ---------- frame fitting ---------- */
  let mode = "hero";
  const isMobile = () => innerWidth <= 820;
  function pose(m) {
    const W = innerWidth,
      H = innerHeight;
    if (!isMobile()) {
      const cover = Math.max(W / 1440, H / 810),
        u = Math.min(W / 1440, H / 900);
      if (m === "hero") return { s: cover, x: (W - 1440 * cover) / 2, y: 0 };
      // case: the whole laptop (top 79 â†’ base 762) must fit between the nav and the bottom edge
      const top = 66 * u,
        fit = (H - top - 28 * u) / (762 - 79);
      if (fit >= cover) {
        const s = cover;
        return {
          s,
          x: (W - 1440 * s) / 2,
          y: Math.min(0, Math.max(H - 810 * s, top - 79 * s)),
        };
      }
      return { s: fit, x: (W - 1440 * fit) / 2, y: top - 79 * fit };
    }
    if (m === "hero") {
      const s = Math.min(W / 650, (H * 0.62) / 810),
        x = W / 2 - 805 * s,
        y = H - 790 * s;
      return { s, x, y };
    }
    // laptop sits at the bottom, just above the arrows; ticket + description own the top
    const navH = H * 0.022 + 42 + 22;
    const uiBottom =
      62 +
      ($("ticket").offsetHeight || 150) +
      18 +
      Math.max(60, $("desc").offsetHeight) +
      14;
    const s = Math.min(
      (W - 28) / 905,
      Math.max(0.2, (H - navH - uiBottom) / (762 - 95))
    ),
      x = W / 2 - 720 * s,
      y = H - navH - 762 * s;
    return { s, x, y };
  }
  function place(m) {
    const p = pose(m);
    frame.style.transform = `translate(${p.x}px,${p.y}px) scale(${p.s})`;
    if (m === "hero") fitHero(p);
    frame.classList.toggle("m-case", m === "case");
    $("stage").classList.toggle("m-case", m === "case");
    if (isMobile()) {
      const r = document.documentElement.style;
      r.setProperty("--mbs", $("mbadge").clientWidth / 582 || 0.18);
      r.setProperty("--th", $("ticket").offsetHeight + "px");
    }
  }
  function fitHero(p) {
    if (isMobile()) return;
    const vl = Math.max(0, -p.x / p.s),
      vr = Math.min(1440, (innerWidth - p.x) / p.s),
      pad = 18 / p.s;
    const wm = $("wm");
    wm.style.left = vl + pad * 0.6 + "px";
    wm.style.width = vr - vl - pad * 1.2 + "px";
    const bl = Math.min(965, vr - pad - 417);
    $("badge").style.left = bl + "px";
    // keep the whole card visible with a gap below it (scaled badge: 0.84)
    const vb = Math.min(810, (innerHeight - p.y) / p.s);
    $("badge").style.top = Math.min(-135, vb - 56 / p.s - 785) + "px";
    $("script").style.left = "88px";
  }
  function setUnit() {
    if (!isMobile())
      document.documentElement.style.setProperty(
        "--n",
        Math.min(innerWidth / 1440, innerHeight / 900) + "px"
      );
    else document.documentElement.style.removeProperty("--n");
    frame.classList.toggle("m-fade", isMobile());
    frame.classList.toggle("d-fade", !isMobile());
  }
  addEventListener("resize", () => {
    setUnit();
    frame.classList.remove("glide");
    place(mode === "case" ? "case" : "hero");
  });
  setUnit();
  place("hero");

  /* ---------- entrance (runs once) ---------- */
  const ease = "cubic-bezier(.2,.8,.2,1)";
  function entrance() {
    if (body.dataset.in) return;
    body.dataset.in = 1;
    const show = (el) => el.classList.remove("pre");
    const pre = [...document.querySelectorAll(".pre")];
    if (RM) {
      pre.forEach(show);
      return;
    }
    const anim = (el, kf, o) => {
      show(el);
      return el.animate(kf, Object.assign({ fill: "both", easing: ease }, o));
    };
    ["navStudio", "navWork", "navContacts", "navDiscuss"].forEach((id, i) =>
      anim(
        $(id),
        [
          { opacity: 0, transform: "translateY(-40px) rotate(-4deg)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 700, delay: 120 + i * 80, easing: "cubic-bezier(.3,1.5,.5,1)" }
      )
    );
    [$("wm"), $("mwm")].forEach((el) =>
      anim(
        el,
        [
          { opacity: 0, transform: "translateY(60px)", clipPath: "inset(100% 0 0 0)" },
          { opacity: 1, transform: "none", clipPath: "inset(0 0 0 0)" },
        ],
        { duration: 1100, delay: 260 }
      )
    );
    [$("script"), $("mscript")].forEach((el) =>
      anim(
        el,
        [
          { opacity: 0, clipPath: "inset(0 100% 0 0)" },
          { opacity: 1, clipPath: "inset(0 0% 0 0)" },
        ],
        { duration: 900, delay: 1050, easing: "cubic-bezier(.5,0,.3,1)" }
      )
    );
    [$("badge"), $("mbadge")].forEach((el) => { show(el); el.style.transform = ""; });
    anim($("hint"), [{ opacity: 0 }, { opacity: 0.85 }], { duration: 600, delay: 1800 });
  }
  // badge should remain still
  function sway(el) {
    if (!el) return;
    if (el._sway) { el._sway.cancel(); el._sway = null; }
    el.getAnimations().forEach((a) => { try { a.cancel(); } catch {} });
    el.style.opacity = "";
    el.style.transform = "";
  }
  // badge hover swing removed per request

  let started = false;
  function go() {
    if (started) return;
    started = true;
    requestAnimationFrame(entrance);
  }
  Promise.race([
    Promise.all([
      document.fonts.ready,
      new Promise((r) => {
        const i = $("plate");
        i.complete ? r() : (i.onload = i.onerror = r);
      }),
    ]),
    new Promise((r) => setTimeout(r, 2500)),
  ]).then(go);
  setTimeout(go, 4000); // failsafe

  /* ---------- case content ---------- */
  let idx = 0,
    busy = false;
  function fillCase(i) {
    const c = CASES[i];
    $("tTitle").textContent = c.title;
    $("tR1").textContent = c.r[0];
    $("tR2").textContent = c.r[1];
    $("tR3").textContent = c.r[2];
    $("dKey").textContent = c.k;
    $("dText").textContent = c.d;
    $("dNum").textContent =
      String(i + 1).padStart(2, "0") + " / " + String(CASES.length).padStart(2, "0");
    $("prev").classList.toggle("dim", i === 0);
  }
  function playOnly(i) {
    setCaseVideo(i);
  }
  function caseIn(i, first) {
    fillCase(i);
    const D = RM ? 0 : 1;
    const t = $("ticket");
    t.style.rotate = "";
    t.style.translate = "";
    t.style.boxShadow = "";
    t.style.transform = "";
    t.style.animation = "";
    t.getAnimations().forEach((a) => a.cancel());
    const ta = t.animate(
      [
        { opacity: 0, transform: "perspective(1200px) translate3d(0,-70px,-120px) rotateX(-18deg) rotate(-6deg)" },
        { opacity: 1, transform: "perspective(1200px) translate3d(0,6px,18px) rotateX(4deg) rotate(1.2deg)", offset: 0.7 },
        { opacity: 1, transform: "perspective(1200px) translate3d(0,0,0) rotateX(0deg) rotate(0deg)" },
      ],
      { duration: 820 * D, easing: ease, fill: "both", delay: first ? 150 * D : 0 }
    );
    ta.finished.then(() => {
      if (t.getAnimations().includes(ta)) {
        ta.commitStyles();
        ta.cancel();
        t.style.transform = "";
      }
    }).catch(() => {});
    [...$("desc").children].forEach((el, k) => {
      el.getAnimations().forEach((a) => a.cancel());
      const a = el.animate(
        [
          { opacity: 0, transform: "perspective(900px) translate3d(-10px,18px,-40px) rotateX(10deg)" },
          { opacity: 1, transform: "perspective(900px) translate3d(0,0,0) rotateX(0deg)" },
        ],
        { duration: 620 * D, delay: (first ? 250 : 90) * D + k * 70 * D, easing: ease, fill: "both" }
      );
      a.finished.then(() => {
        if (el.getAnimations().includes(a)) {
          a.commitStyles();
          a.cancel();
          el.style.transform = "";
        }
      }).catch(() => {});
    });
  }
  function caseOut() {
    const D = RM ? 0 : 1;
    const t = $("ticket");
    t.style.rotate = "";
    t.style.translate = "";
    t.style.boxShadow = "";
    t.style.transform = "";
    t.style.animation = "";
    t.getAnimations().forEach((a) => a.cancel());
    const a = t.animate(
      [
        { opacity: 1, transform: "perspective(1200px) translate3d(0,0,0) rotateX(0deg) rotate(0deg)" },
        { opacity: 0, transform: "perspective(1200px) translate3d(0,-46px,-90px) rotateX(14deg) rotate(4deg)" },
      ],
      { duration: 380 * D, easing: "cubic-bezier(.5,0,.75,0)", fill: "both" }
    );
    [...$("desc").children].forEach((el, k) => {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [
          { opacity: 1, transform: "perspective(900px) translate3d(0,0,0) rotateX(0deg)" },
          { opacity: 0, transform: "perspective(900px) translate3d(0,-12px,-30px) rotateX(-8deg)" },
        ],
        { duration: 300 * D, delay: k * 40 * D, easing: "ease-in", fill: "both" }
      );
    });
    return a.finished.catch(() => {});
  }
  async function switchCase(dir) {
    if (busy || mode !== "case") return;
    const ni = idx + dir;
    if (ni < 0) return toHero();
    if (ni >= CASES.length) {
      return swapTo(0, dir);
    }
    swapTo(ni, dir);
  }
  async function swapTo(ni, dir = 1) {
    busy = true;
    const D = RM ? 0 : 1;
    const d = dir >= 0 ? 1 : -1;
    try {
      const outAnims = [caseOut()];
      if (caseVideo) {
        outAnims.push(
          caseVideo
            .animate(
              [
                { opacity: 1, transform: "perspective(1200px) translate3d(0,0,0) rotateY(0deg) scale(1)" },
                {
                  opacity: 0,
                  transform: `perspective(1200px) translate3d(${-42 * d}px,0,-120px) rotateY(${-10 * d}deg) scale(.96)`,
                },
              ],
              { duration: 420 * D, easing: "cubic-bezier(.5,0,.75,0)", fill: "both" }
            )
            .finished.catch(() => {})
        );
      }
      await Promise.all(outAnims);
    } catch {}
    idx = ni;
    try { $("flash").animate([{ opacity: 0 }, { opacity: 0.12 }, { opacity: 0 }], { duration: 420 * D }); } catch {}
    setCaseVideo(ni);
    try {
      if (caseVideo) {
        caseVideo.getAnimations().forEach((a) => a.cancel());
        caseVideo.animate(
          [
            {
              opacity: 0,
              transform: `perspective(1200px) translate3d(${52 * d}px,0,-90px) rotateY(${12 * d}deg) scale(1.03)`,
            },
            { opacity: 1, transform: "perspective(1200px) translate3d(0,0,0) rotateY(0deg) scale(1)" },
          ],
          { duration: 620 * D, easing: ease, fill: "both" }
        );
      }
    } catch {}
    caseIn(ni, false);
    setTimeout(() => (busy = false), 640 * D);
  }

  /* ---------- hero â†’ laptop dive ---------- */
  function heroOut() {
    const D = RM ? 0 : 1,
      o = { duration: 380 * D, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" };
    [$("wm"), $("mwm")].forEach((el) =>
      el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-40px)" }], o)
    );
    [$("script"), $("mscript")].forEach((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], o));
    [$("badge"), $("mbadge")].forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "";
    });
    return new Promise((r) => setTimeout(r, 330 * D));
  }
  function heroIn() {
    const D = RM ? 0 : 1,
      o = { duration: 700 * D, easing: ease, fill: "forwards" };
    [$("wm"), $("mwm")].forEach((el) =>
      el.animate([{ opacity: 0, transform: "translateY(40px)" }, { opacity: 1, transform: "none" }], o)
    );
    [$("script"), $("mscript")].forEach((el) =>
      el.animate(
        [
          { opacity: 0, clipPath: "inset(0 100% 0 0)" },
          { opacity: 1, clipPath: "inset(0 0 0 0)" },
        ],
        Object.assign({}, o, { delay: 250 * D })
      )
    );
    [$("badge"), $("mbadge")].forEach((el) => { el.style.opacity = "1"; el.style.transform = ""; });
  }
  async function toCase() {
    if (busy || mode !== "hero") return;
    busy = true;
    body.classList.add("busy");
    const watchdog = setTimeout(() => { if (mode !== "case") forceCase(); }, 6500);
    try {
      await heroOut();
      idx = 0;
      if (caseVideo) caseVideo.preload = "auto";
      if (RM || !transReady) {
        place("case");
        caseplate.style.opacity = 1;
        clearTimeout(watchdog);
        arriveCase();
        return;
      }
      // play the Kling dive with an eased speed curve (~1.7 s for the 5 s clip)
      trans.currentTime = 0;
      trans.style.opacity = 1;
      // the hero photo must not ghost through the video's faded edges
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          $("plate").style.visibility = "hidden";
        })
      );
      // hand the crisp cutout over to the video softly instead of popping it off
      cut
        .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-out", fill: "forwards" })
        .finished.then(() => {
          cut.getAnimations().forEach((a) => a.cancel());
          cut.style.opacity = 0;
        })
        .catch(() => {});
      const dur = trans.duration || 5.04;
      frame.style.setProperty("--glide", "1.6s");
      frame.classList.add("glide");
      place("case");
      trans.playbackRate = 2;
      // never wait forever: play() can stay pending and rAF stalls in background tabs
      const played = await Promise.race([
        trans.play().then(() => true).catch(() => false),
        new Promise((r) => setTimeout(() => r(false), 2500)),
      ]);
      if (played) {
        await new Promise((res) => {
          let done = false;
          const finish = () => { if (done) return; done = true; clearTimeout(timer); res(); };
          let stuck = 0;
          let lastT = -1;
          const started = performance.now();
          const timer = setTimeout(finish, 4500);
          const tick = () => {
            if (done) return;
            const p = Math.min(trans.currentTime / dur, 1);
            trans.playbackRate = Math.max(1.2, 1.8 + 2.4 * Math.sin(Math.PI * Math.min(p * 1.08, 1)));
            if (trans.ended || p >= 0.995) { finish(); return; }
            if (trans.currentTime === lastT) stuck++; else { stuck = 0; lastT = trans.currentTime; }
            if (stuck > 90 || performance.now() - started > 5000) { finish(); return; }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          trans.onended = finish;
        });
      }
      try { trans.pause(); } catch {}
      // crossfade: reveal caseplate under the transition video, then fade video out
      caseplate.style.opacity = 1;
      caseplate.style.zIndex = "5";
      caseplate.getAnimations().forEach((a) => a.cancel());
      cut.getAnimations().forEach((a) => a.cancel());
      cut.style.opacity = 0;
      $("plate").style.visibility = "hidden";
      try {
        await trans.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: "ease-out", fill: "forwards" }).finished;
      } catch {}
      trans.style.opacity = 0;
      trans.getAnimations().forEach((a) => a.cancel());
      caseplate.style.zIndex = "";
      arriveCase();
    } catch {
      // failsafe: never leave the page stuck
      forceCase();
    } finally {
      clearTimeout(watchdog);
    }
  }
  function forceCase() {
    try { trans.pause(); } catch {}
    try { caseplate.getAnimations().forEach((a) => a.cancel()); } catch {}
    try { cut.getAnimations().forEach((a) => a.cancel()); } catch {}
    caseplate.style.opacity = 1;
    cut.style.opacity = 0;
    $("plate").style.visibility = "hidden";
    trans.style.opacity = 0;
    screen.style.opacity = 1;
    mode = "case";
    body.classList.add("is-case");
    body.classList.remove("busy");
    idx = 0;
    try { fillCase(0); } catch {}
    try {
      if (caseVideo) {
        caseVideo.getAnimations().forEach((a) => a.cancel());
        caseVideo.style.opacity = "1";
        caseVideo.style.transform = "none";
      }
    } catch {}
    try { playOnly(0); } catch {}
    try { caseIn(0, true); } catch {}
    busy = false;
    frame.classList.remove("glide");
  }
  function arriveCase() {
    if (mode === "case") { busy = false; body.classList.remove("busy"); return; }
    mode = "case";
    body.classList.add("is-case");
    body.classList.remove("busy");
    $("plate").style.visibility = "hidden";
    cut.getAnimations().forEach((a) => a.cancel());
    cut.style.opacity = 0;
    const D = RM ? 0 : 1;
    screen.style.opacity = 1;
    $("flash").animate([{ opacity: 0 }, { opacity: 0.16 }, { opacity: 0 }], { duration: 700 * D, easing: "ease-out" });
    idx = 0;
    fillCase(0);
    setCaseVideo(0);
    if (caseVideo) {
      caseVideo.getAnimations().forEach((a) => a.cancel());
      caseVideo.animate(
        [
          { opacity: 0, transform: "perspective(1200px) translate3d(0,24px,-80px) rotateX(6deg) scale(1.04)" },
          { opacity: 1, transform: "perspective(1200px) translate3d(0,0,0) rotateX(0deg) scale(1)" },
        ],
        { duration: 760 * D, easing: ease, fill: "both" }
      );
    }
    caseIn(0, true);
    setTimeout(() => {
      busy = false;
      frame.classList.remove("glide");
    }, 700 * D);
  }
  async function toHero() {
    if (busy || mode !== "case") return;
    busy = true;
    const D = RM ? 0 : 1;
    await caseOut();
    try { if (caseVideo) caseVideo.pause(); } catch {}
    screen
      .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 * D, fill: "forwards" })
      .finished.then(() => {
        screen.getAnimations().forEach((a) => a.cancel());
        screen.style.opacity = 0;
      });
    body.classList.remove("is-case");
    mode = "hero";
    frame.style.setProperty("--glide", ".9s");
    frame.classList.add("glide");
    place("hero");
    $("plate").style.visibility = "";
    cut.style.opacity = 1;
    cut.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700 * D, delay: 150 * D, easing: "ease-out", fill: "backwards" });
    caseplate
      .animate(
        [
          { opacity: 1, filter: "blur(0px)" },
          { opacity: 0, filter: "blur(12px)" },
        ],
        { duration: 800 * D, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" }
      )
      .finished.then(() => {
        caseplate.getAnimations().forEach((a) => a.cancel());
        caseplate.style.opacity = 0;
      });
    $("plate").animate(
      [
        { transform: "scale(1.12)", filter: "blur(8px)" },
        { transform: "scale(1)", filter: "blur(0)" },
      ],
      { duration: 900 * D, easing: "cubic-bezier(.2,.8,.2,1)" }
    );
    setTimeout(heroIn, 250 * D);
    setTimeout(() => {
      busy = false;
      frame.classList.remove("glide");
    }, 1000 * D);
  }

  /* ---------- custom code cursor ---------- */
  const codeCursor = $("codeCursor");
  const finePointer = matchMedia("(pointer:fine)").matches;
  if (codeCursor && finePointer) {
    body.classList.add("has-code-cursor");
    const moveCursor = (e) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      codeCursor.style.left = e.clientX + "px";
      codeCursor.style.top = e.clientY + "px";
      codeCursor.classList.add("is-visible");
    };
    addEventListener("pointermove", moveCursor, { passive: true });
    addEventListener("pointerleave", () => codeCursor.classList.remove("is-visible"));
    addEventListener("pointerenter", () => codeCursor.classList.add("is-visible"));
  }

  /* 3D hover/tilt removed: card and UI stay stable (no hover tilt). */

  /* ---------- input ---------- */
  let wheelLock = 0;
  addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const now = Date.now();
      if (now < wheelLock || Math.abs(e.deltaY) < 18) return;
      wheelLock = now + 900;
      if (mode === "hero" && e.deltaY > 0) toCase();
      else if (mode === "case") e.deltaY > 0 ? switchCase(1) : switchCase(-1);
    },
    { passive: false }
  );
  let ty = null,
    tx = null;
  addEventListener(
    "touchstart",
    (e) => {
      ty = e.touches[0].clientY;
      tx = e.touches[0].clientX;
    },
    { passive: true }
  );
  addEventListener(
    "touchend",
    (e) => {
      if (ty == null) return;
      const dy = ty - e.changedTouches[0].clientY,
        dx = tx - e.changedTouches[0].clientX;
      ty = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 40) return;
      if (mode === "hero" && dy > 0) return toCase();
      if (mode === "case") {
        if (Math.abs(dx) > Math.abs(dy)) switchCase(dx > 0 ? 1 : -1);
        else switchCase(dy > 0 ? 1 : -1);
      }
    },
    { passive: true }
  );
  addEventListener("keydown", (e) => {
    if (["ArrowDown", "PageDown", " "].includes(e.key)) {
      e.preventDefault();
      mode === "hero" ? toCase() : switchCase(1);
    }
    if (["ArrowUp", "PageUp"].includes(e.key)) {
      e.preventDefault();
      if (mode === "case") switchCase(-1);
    }
    if (e.key === "ArrowRight" && mode === "case") switchCase(1);
    if (e.key === "ArrowLeft" && mode === "case") switchCase(-1);
  });
  $("navWork").onclick = () => (mode === "hero" ? toCase() : null);
  $("navStudio").onclick = () => (mode === "case" ? toHero() : null);
  $("logo").onclick = () => toHero();
  $("next").onclick = () => switchCase(1);
  $("prev").onclick = () => switchCase(-1);
  ["navContacts", "navDiscuss"].forEach((id) => ($(id).onclick = (e) => e.preventDefault()));
}

