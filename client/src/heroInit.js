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
    plate: HX(
      CF + "hf_20261111_001031_a09dc558-2c69-4e05-83a4-5f01ebdd1363.png"
    ),
    casePlate: HX(
      CF + "hf_20261111_001031_4a7c3fd9-2168-4219-9736-096a17bbb0e2.png"
    ),
    cut: HX(
      CF + "hf_20261111_001143_ec356b1a-50a2-4b50-82fc-e346c914a406.png"
    ),
    badge:
      "https://images.higgs.ai/?default=1&output=webp&url=" +
      encodeURIComponent(
        CF + "hf_20261111_001143_65c037e6-0768-4b12-9f17-17be132ce16b.png"
      ) +
      "&w=1200&q=85",
    trans:
      CF + "hf_20261111_001144_2b054228-95af-41d5-922d-b02979fe485b.mp4",
  };
  const R2 = "https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/";
  const CASES = [
    {
      v: R2 + "vell-lookbook.mp4",
      title: "VELL LOOKBOOK",
      r: ["STUDIO VELL", "E-COMMERCE", "2026"],
      k: "// vell lookbook",
      d: "— a runway lookbook where every look steps forward on scroll and the cart follows along.",
    },
    {
      v: R2 + "vasari-vhs-hero.mp4",
      title: "VASARI SHELF",
      r: ["VASARI ARCHIVE", "PORTFOLIO", "2026"],
      k: "// vasari shelf",
      d: "— a director's archive told as a shelf of tapes: pull one out and its story plays.",
    },
    {
      v: R2 + "living-portrait-hero.mp4",
      title: "MINA PORTRAIT",
      r: ["MINA 3D", "PERSONAL SITE", "2025"],
      k: "// mina portrait",
      d: "— a 3D creator's homepage where the portrait follows your cursor and pulls faces.",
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
  document.querySelector(".card .ph").style.backgroundImage =
    'url("' + A.cut + '")';
  // mobile badge = clone of the frame badge
  const mb = $("badge").cloneNode(true);
  mb.id = "";
  mb.classList.remove("pre");
  mb.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
  $("mbadge").appendChild(mb);

  // transition clip: fetch whole into memory (single keyframe → no seeking)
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

  // screen videos (only one ever plays)
  const vids = CASES.map((c, i) => {
    const v = document.createElement("video");
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = i === 0 ? "auto" : "metadata";
    v.crossOrigin = "anonymous";
    v.src = c.v;
    screen.insertBefore(v, $("flash"));
    return v;
  });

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
      // case: the whole laptop (top 79 → base 762) must fit between the nav and the bottom edge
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
    const bl = Math.min(986, vr - pad - 417);
    $("badge").style.left = bl + "px";
    // keep the whole card visible with a gap below it (card bottom ≈ 935 in badge units)
    const vb = Math.min(810, (innerHeight - p.y) / p.s);
    $("badge").style.top = Math.min(-165, vb - 56 / p.s - 935) + "px";
    $("script").style.left = vl + pad + 70 + "px";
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
    vids.forEach((v, j) => {
      if (j !== i) {
        v.pause();
      }
    });
    const v = vids[i];
    v.currentTime = 0;
    const p = v.play();
    if (p) p.catch(() => {});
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
    const old = vids[idx],
      nv = vids[ni];
    const D = RM ? 0 : 1;
    const d = dir >= 0 ? 1 : -1;
    try {
      await Promise.all([
        caseOut(),
        old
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
          .finished.catch(() => {}),
      ]);
    } catch {}
    try { old.pause(); } catch {}
    idx = ni;
    nv.currentTime = 0;
    nv.preload = "auto";
    try { $("flash").animate([{ opacity: 0 }, { opacity: 0.35 }, { opacity: 0 }], { duration: 420 * D }); } catch {}
    try {
      nv.animate(
        [
          {
            opacity: 0,
            transform: `perspective(1200px) translate3d(${52 * d}px,0,-90px) rotateY(${12 * d}deg) scale(1.03)`,
          },
          { opacity: 1, transform: "perspective(1200px) translate3d(0,0,0) rotateY(0deg) scale(1)" },
        ],
        { duration: 620 * D, easing: ease, fill: "both" }
      );
    } catch {}
    playOnly(ni);
    caseIn(ni, false);
    vids.forEach((v, j) => {
      if (j === (ni + 1) % vids.length) v.preload = "auto";
    });
    setTimeout(() => (busy = false), 640 * D);
  }

  /* ---------- hero → laptop dive ---------- */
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
      vids[0].preload = "auto";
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
      caseplate.style.opacity = 1;
      caseplate.getAnimations().forEach((a) => a.cancel());
      cut.getAnimations().forEach((a) => a.cancel());
      cut.style.opacity = 0;
      $("plate").style.visibility = "hidden";
      trans.style.opacity = 0;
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
      vids.forEach((v, j) => {
        v.getAnimations().forEach((a) => a.cancel());
        v.style.opacity = j === 0 ? "1" : "0";
      });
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
    $("flash").animate([{ opacity: 0 }, { opacity: 0.55 }, { opacity: 0 }], { duration: 600 * D, easing: "ease-out" });
    vids.forEach((v) => {
      v.style.opacity = 0;
      v.getAnimations().forEach((a) => a.cancel());
    });
    vids[0].animate(
      [
        { opacity: 0, transform: "perspective(1200px) translate3d(0,24px,-80px) rotateX(6deg) scale(1.04)" },
        { opacity: 1, transform: "perspective(1200px) translate3d(0,0,0) rotateX(0deg) scale(1)" },
      ],
      { duration: 760 * D, easing: ease, fill: "both" }
    );
    playOnly(0);
    caseIn(0, true);
    vids[1].preload = "auto";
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
    vids.forEach((v) => v.pause());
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

  /* ---------- 3D hover motion for components ---------- */
  function attach3D(el, opts = {}) {
    if (!el) return;
    const max = opts.max ?? 10;
    const lift = opts.lift ?? 10;
    const scale = opts.scale ?? 1.03;
    const active = opts.active ?? (() => true);
    const preserve = opts.preserve ?? "";
    const resetExtra = opts.resetExtra ?? null;
    let rect = null;
    const base = () => preserve || "";
    const onEnter = () => {
      if (!active()) return;
      rect = el.getBoundingClientRect();
      el.style.transition = "transform 120ms ease-out, box-shadow .28s ease, filter .28s ease";
      el.style.willChange = "transform";
      if (el._hoverPause) el._hoverPause();
    };
    const onMove = (e) => {
      if (!active()) return;
      if (e.pointerType && e.pointerType === "touch") return;
      if (!rect) rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = (-y * max).toFixed(2);
      const ry = (x * max).toFixed(2);
      el.style.transition = "transform 90ms ease-out, box-shadow .28s ease, filter .28s ease";
      el.style.transform = `${base()} perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(${lift}px) scale(${scale})`;
    };
    const onLeave = () => {
      rect = null;
      el.style.transition = "transform 320ms cubic-bezier(.2,.8,.2,1), box-shadow .28s ease, filter .28s ease";
      el.style.transform = base();
      el.style.willChange = "";
      if (resetExtra) resetExtra();
      if (el._hoverResume) el._hoverResume();
    };
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
  }

  // nav tags
  ["navStudio", "navWork", "navContacts", "navDiscuss"].forEach((id) => {
    attach3D($(id), { max: 12, lift: 12, scale: 1.04 });
  });

  // logo (keep centered)
  attach3D($("logo"), {
    max: 8, lift: 8, scale: 1.04,
    preserve: "translateX(-50%)",
    active: () => body.classList.contains("is-case"),
  });

  // case ticket
  const ticketEl = $("ticket");
  if (ticketEl) {
    ticketEl._hoverPause = () => { ticketEl.style.animationPlayState = "paused"; };
    ticketEl._hoverResume = () => { ticketEl.style.animationPlayState = ""; };
    attach3D(ticketEl, { max: 10, lift: 14, scale: 1.02, active: () => mode === "case" && !busy });
  }

  // case nav buttons
  attach3D($("next"), { max: 10, lift: 10, scale: 1.06, active: () => mode === "case" && !busy });
  attach3D($("prev"), { max: 10, lift: 10, scale: 1.06, active: () => mode === "case" && !busy });

  // designer badge (card area) - 3D tilt on hover
  const badgeEl = $("badge");
  if (badgeEl) {
    let hoverRect = null;
    const badgeHitEl = () => badgeEl.querySelector(".hit") || $("badgeHit");
    const getBaseRect = () => {
      // use the hit area rect; capture once on enter to avoid feedback loop from transformed bounds
      const hit = badgeHitEl();
      return hit ? hit.getBoundingClientRect() : badgeEl.getBoundingClientRect();
    };
    const applyBadgeTilt = (e) => {
      if (!hoverRect) hoverRect = getBaseRect();
      const x = (e.clientX - hoverRect.left) / hoverRect.width - 0.5;
      const y = (e.clientY - hoverRect.top) / hoverRect.height - 0.5;
      const clamp = (v, m) => Math.max(-m, Math.min(m, v));
      const ry = clamp(x * 18, 14);
      const rx = clamp(-y * 14, 10);
      badgeEl.style.transition = "transform 120ms ease-out, filter .28s ease";
      badgeEl.style.transformOrigin = "50% 10%";
      badgeEl.style.willChange = "transform";
      badgeEl.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(0)`;
    };
    const resetBadgeTilt = () => {
      hoverRect = null;
      badgeEl.style.transition = "transform 450ms cubic-bezier(.2,.8,.2,1), filter .28s ease";
      badgeEl.style.transform = "";
      badgeEl.style.willChange = "";
    };
    const bindBadgeHit = () => {
      const hit = badgeHitEl();
      if (!hit || hit._tiltBound) return;
      hit._tiltBound = true;
      hit.addEventListener("pointerenter", (e) => { hoverRect = getBaseRect(); applyBadgeTilt(e); });
      hit.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; applyBadgeTilt(e); });
      hit.addEventListener("pointerleave", resetBadgeTilt);
    };
    bindBadgeHit();
    // fallback: coordinate-based hover (uses stable rect while hovering)
    addEventListener("pointermove", (e) => {
      if (mode !== "hero" || busy) { if (hoverRect) resetBadgeTilt(); return; }
      if (e.clientX === 0 && e.clientY === 0) return;
      const hit = badgeHitEl();
      if (!hit) return;
      const r = hoverRect || hit.getBoundingClientRect();
      const over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (over) applyBadgeTilt(e);
      else if (hoverRect) resetBadgeTilt();
    }, { passive: true });
    document.addEventListener("pointerleave", () => { if (hoverRect) resetBadgeTilt(); });
  }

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
  $("screenHit").onclick = () => switchCase(1);
  ["navContacts", "navDiscuss"].forEach((id) => ($(id).onclick = (e) => e.preventDefault()));
}
