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
    [$("badge"), $("mbadge")].forEach((el) =>
      anim(
        el,
        [
          { opacity: 0, transform: "translateY(-120%) rotate(8deg)" },
          { opacity: 1, transform: "translateY(0) rotate(-3deg)", offset: 0.6 },
          { transform: "rotate(1.6deg)", offset: 0.8 },
          { opacity: 1, transform: "rotate(0deg)" },
        ],
        { duration: 1500, delay: 700 }
      ).finished.then(() => sway(el))
    );
    anim($("hint"), [{ opacity: 0 }, { opacity: 0.85 }], { duration: 600, delay: 1800 });
  }
  // idle sway + hover swing on the lanyard badge
  function sway(el) {
    if (RM) return;
    el._sway = el.animate(
      [{ transform: "rotate(-1.1deg)" }, { transform: "rotate(1.1deg)" }],
      { duration: 3200, iterations: Infinity, direction: "alternate", easing: "ease-in-out" }
    );
  }
  $("badgeHit").addEventListener("pointerenter", () => {
    const b = $("badge");
    if (RM || mode !== "hero") return;
    b.animate(
      [
        { transform: "rotate(0)" },
        { transform: "rotate(-6deg)" },
        { transform: "rotate(4deg)" },
        { transform: "rotate(-2deg)" },
        { transform: "rotate(0)" },
      ],
      { duration: 1400, easing: "ease-out", composite: "add" }
    );
  });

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
    return a.finished;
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
        .finished,
    ]);
    old.pause();
    idx = ni;
    nv.currentTime = 0;
    nv.preload = "auto";
    $("flash").animate([{ opacity: 0 }, { opacity: 0.35 }, { opacity: 0 }], { duration: 420 * D });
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
      el._sway && el._sway.cancel();
      el.animate(
        [
          { opacity: 1, transform: "translateY(0)" },
          { opacity: 0, transform: "translateY(-110%) rotate(-6deg)" },
        ],
        o
      );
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
    [$("badge"), $("mbadge")].forEach((el) =>
      el
        .animate(
          [
            { opacity: 0, transform: "translateY(-110%) rotate(6deg)" },
            { opacity: 1, transform: "translateY(0) rotate(-2deg)", offset: 0.7 },
            { opacity: 1, transform: "rotate(0)" },
          ],
          Object.assign({}, o, { duration: 1100 * D })
        )
        .finished.then(() => sway(el))
    );
  }
  async function toCase() {
    if (busy || mode !== "hero") return;
    busy = true;
    body.classList.add("busy");
    await heroOut();
    idx = 0;
    vids[0].preload = "auto";
    if (RM || !transReady) {
      place("case");
      caseplate.animate([{ opacity: 0 }, { opacity: 1 }], { duration: RM ? 0 : 500, fill: "forwards" });
      return arriveCase();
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
      });
    const dur = trans.duration || 5.04;
    frame.style.setProperty("--glide", "1.6s");
    frame.classList.add("glide");
    place("case");
    trans.playbackRate = 2;
    await trans.play().catch(() => {});
    await new Promise((res) => {
      const tick = () => {
        const p = Math.min(trans.currentTime / dur, 1);
        trans.playbackRate = Math.max(1.2, 1.8 + 2.4 * Math.sin(Math.PI * Math.min(p * 1.08, 1)));
        if (trans.ended || p >= 0.995) {
          res();
          return;
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      trans.onended = res;
    });
    trans.pause();
    caseplate.style.opacity = 1;
    caseplate.getAnimations().forEach((a) => a.cancel());
    trans.style.opacity = 0;
    arriveCase();
  }
  function arriveCase() {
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

  /* ---------- 3D motion / parallax ---------- */
  const frame3d = $("frame3d");
  const depthGlow = $("depthGlow");
  const parallaxEls = frame3d ? [...frame3d.querySelectorAll("[data-depth]")] : [];
  parallaxEls.forEach((el) => {
    const d = parseFloat(el.dataset.depth || "0");
    if (d) el.style.setProperty("--depth", String(d));
  });
  let ppx = 0, ppy = 0, ptx = 0, ptyTarget = 0, pRaf = 0;
  function renderParallax() {
    pRaf = 0;
    ppx += (ptx - ppx) * 0.085;
    ppy += (ptyTarget - ppy) * 0.085;
    if (frame3d) {
      frame3d.style.setProperty("--px", ppx.toFixed(2) + "px");
      frame3d.style.setProperty("--py", ppy.toFixed(2) + "px");
      const rx = (-ppy / 26).toFixed(3);
      const ry = (ppx / 26).toFixed(3);
      const lift = mode === "case" ? 0 : 6;
      frame3d.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(${lift}px)`;
    }
    if (depthGlow) {
      depthGlow.style.translate = `${(-ppx * 0.8).toFixed(1)}px ${(-ppy * 0.8).toFixed(1)}px`;
      depthGlow.style.opacity = (0.55 + Math.min(0.25, (Math.abs(ppx) + Math.abs(ppy)) / 120)).toFixed(3);
    }
    if (Math.abs(ptx - ppx) > 0.04 || Math.abs(ptyTarget - ppy) > 0.04) pRaf = requestAnimationFrame(renderParallax);
  }
  function queueParallax() {
    if (!pRaf) pRaf = requestAnimationFrame(renderParallax);
  }
  function setParallaxTarget(clientX, clientY) {
    const nx = (clientX / innerWidth - 0.5) * 2;
    const ny = (clientY / innerHeight - 0.5) * 2;
    const amp = mode === "case" ? 11 : 20;
    ptx = nx * amp;
    ptyTarget = ny * amp;
    queueParallax();
  }
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    setParallaxTarget(e.clientX, e.clientY);
  });
  addEventListener("pointerleave", () => {
    ptx = 0;
    ptyTarget = 0;
    queueParallax();
  });

  /* ---------- 3D hover motion for components ---------- */
  const ticket = $("ticket");
  function attachHover3D(el, opts = {}) {
    if (!el) return;
    const max = opts.max ?? 10;
    const lift = opts.lift ?? 10;
    const scale = opts.scale ?? 1.02;
    const active = opts.active ?? (() => true);
    const press = opts.press ?? true;
    const shadow = opts.shadow ?? false;
    const base = opts.base ?? "";
    const onEnter = opts.onEnter ?? null;
    const onLeaveCb = opts.onLeave ?? null;
    let hovering = false;

    const onMove = (e) => {
      if (!active()) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!hovering) {
        hovering = true;
        if (onEnter) onEnter(el);
      }
      el.style.transform = `${base} perspective(900px) rotateX(${(-ny * max).toFixed(2)}deg) rotateY(${(nx * max).toFixed(2)}deg) translate3d(0px, ${(-lift).toFixed(1)}px, ${Math.max(0, lift).toFixed(1)}px) scale(${scale})`;
      if (shadow) {
        el.style.boxShadow = `${(-nx * 18).toFixed(1)}px ${(18 - ny * 10).toFixed(1)}px 46px rgba(0,0,0,.22), 0 2px 0 rgba(255,255,255,.95) inset`;
      }
      el.classList.add("is-hover3d");
    };

    const onLeave = () => {
      hovering = false;
      el.style.transform = base;
      if (shadow) el.style.boxShadow = "";
      el.classList.remove("is-hover3d");
      if (onLeaveCb) onLeaveCb(el);
    };

    const onDown = () => {
      if (!active()) return;
      el.style.transform = `${base} perspective(900px) translate3d(0px, ${(-Math.max(2, lift - 4)).toFixed(1)}px, 0px) scale(${Math.max(0.96, scale - 0.03)})`;
    };
    const onUp = () => {};

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    if (press) {
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointerup", onUp);
    }
  }

  attachHover3D(ticket, {
    max: 8,
    lift: 8,
    scale: 1.01,
    active: () => mode === "case",
    shadow: true,
    onEnter: (el) => { el.style.animation = "none"; },
    onLeave: (el) => { el.style.animation = ""; el.style.transform = ""; },
  });

  const hoverTargets = [
    ...document.querySelectorAll(".tag"),
    $("logo"),
    $("hint"),
    $("prev"),
    $("next"),
    $("script"),
    $("wm"),
    $("mwm"),
    $("mscript"),
    ...document.querySelectorAll(".desc .k, .desc p, .desc .num"),
  ].filter(Boolean);

  hoverTargets.forEach((el) => {
    if (el.id === "ticket") return;
    const isNav = el.classList.contains("nav-case");
    const isTag = el.classList.contains("tag");
    const isBadge = el.id === "badge";
    const isDesc = el.closest(".desc");
    const isLogo = el.id === "logo";
    const isHint = el.id === "hint";
    attachHover3D(el, {
      max: isNav ? 12 : isTag ? 12 : isBadge ? 8 : isDesc ? 7 : 9,
      lift: isNav ? 10 : isTag ? 8 : isDesc ? 4 : 8,
      scale: isBadge ? 1.01 : 1.03,
      active: () => {
        if (isNav || isDesc) return mode === "case";
        if (isBadge || isHint) return mode === "hero";
        if (isLogo) return mode === "case";
        return true;
      },
      shadow: false,
      press: true,
      base: (isLogo || isHint) ? "translateX(-50%)" : "",
      onEnter: isBadge ? (node) => { if (node._sway) { node._sway.cancel(); node._sway = null; } } : null,
      onLeave: isBadge ? (node) => { node.style.transform = ""; if (mode === "hero") sway(node); } : null,
    });
  });

  const screenHit = $("screenHit");
  const screenEl = $("screen");
  if (screenHit && screenEl) {
    const onMove = (e) => {
      if (mode !== "case") return;
      const r = screenEl.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      screenEl.style.transform = `perspective(900px) rotateX(${(-ny * 4).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg) translate3d(0px, -4px, 6px) scale(1.008)`;
    };
    const onLeave = () => {
      screenEl.style.transform = "";
    };
    screenHit.addEventListener("pointermove", onMove);
    screenHit.addEventListener("pointerleave", onLeave);
  }

  const badgeEl = $("badge");
  const badgeHit = $("badgeHit");
  if (badgeEl && badgeHit) {
    const onMove = (e) => {
      if (mode !== "hero") return;
      const r = badgeEl.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (badgeEl._sway) { badgeEl._sway.cancel(); badgeEl._sway = null; }
      badgeEl.style.transform = `perspective(900px) rotateX(${(-ny * 8).toFixed(2)}deg) rotateY(${(nx * 10).toFixed(2)}deg) translate3d(0px, -6px, 8px) scale(1.01)`;
    };
    const onLeave = () => {
      badgeEl.style.transform = "";
      if (mode === "hero") sway(badgeEl);
    };
    badgeHit.addEventListener("pointermove", onMove);
    badgeHit.addEventListener("pointerleave", onLeave);
  }

  /* ---------- custom 3D cursor (</>) ---------- */
  const cursor = $("cursor3d");
  const cursorRing = $("cursorRing");
  const cursorCore = $("cursorCore");
  const cursorTrail = $("cursorTrail");
  const finePointer = matchMedia("(pointer:fine)").matches;
  if (cursor && cursorRing && cursorCore && cursorTrail && finePointer) {
    body.classList.add("has-cursor");
    let mx = innerWidth / 2, my = innerHeight / 2;
    let rx = mx, ry = my, cxp = mx, cyp = my, txp = mx, typ = my;
    let rafId = 0;
    let vx = 0, vy = 0, lastX = mx, lastY = my;
    cursorRing.style.left = rx + "px"; cursorRing.style.top = ry + "px";
    cursorCore.style.left = cxp + "px"; cursorCore.style.top = cyp + "px";
    cursorTrail.style.left = txp + "px"; cursorTrail.style.top = typ + "px";

    const renderCursor = () => {
      rafId = 0;
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      cxp += (mx - cxp) * 0.28;
      cyp += (my - cyp) * 0.28;
      txp += (mx - txp) * 0.10;
      typ += (my - typ) * 0.10;

      vx = mx - lastX;
      vy = my - lastY;
      lastX = mx;
      lastY = my;

      const rotY = Math.max(-28, Math.min(28, vx * 1.4));
      const rotX = Math.max(-22, Math.min(22, -vy * 1.2));
      const stretch = 1 + Math.min(0.22, Math.hypot(vx, vy) / 90);

      cursorRing.style.left = rx + "px";
      cursorRing.style.top = ry + "px";
      cursorRing.style.transform = `translate(-50%,-50%) perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${stretch.toFixed(3)})`;

      cursorCore.style.left = cxp + "px";
      cursorCore.style.top = cyp + "px";

      cursorTrail.style.left = txp + "px";
      cursorTrail.style.top = typ + "px";

      const moving = Math.abs(mx - rx) + Math.abs(my - ry) + Math.abs(mx - txp) + Math.abs(my - typ);
      if (moving > 0.2) rafId = requestAnimationFrame(renderCursor);
    };
    const ensureCursor = () => { if (!rafId) rafId = requestAnimationFrame(renderCursor); };

    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      mx = e.clientX;
      my = e.clientY;
      cursor.classList.add("is-visible");
      ensureCursor();
    }, { passive: true });

    addEventListener("pointerdown", () => cursor.classList.add("is-down"));
    addEventListener("pointerup", () => cursor.classList.remove("is-down"));
    addEventListener("pointerleave", () => cursor.classList.remove("is-visible"));
    addEventListener("pointerenter", () => cursor.classList.add("is-visible"));

    const interactiveSelector = "button, a, .screen-hit, .hit, .tag, .nav-case, [role='button']";
    document.addEventListener("pointerover", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      cursor.classList.toggle("is-link", !!t.closest(interactiveSelector));
    });
    document.addEventListener("pointerout", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest(interactiveSelector)) cursor.classList.toggle("is-link", !!(e.relatedTarget instanceof Element && e.relatedTarget.closest(interactiveSelector)));
    });

    // sync cursor mode with scene mode
    const syncCursorMode = () => {
      cursor.classList.toggle("is-case", body.classList.contains("is-case"));
    };
    new MutationObserver(syncCursorMode).observe(body, { attributes: true, attributeFilter: ["class"] });
    syncCursorMode();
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
