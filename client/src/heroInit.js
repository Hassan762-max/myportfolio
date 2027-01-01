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
    // const trans = document.getElementById("trans"); // #trans scroll-transition video disabled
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

  // --- Scroll transition video (#trans) commented out (re-enable by uncommenting) ---
  // let transReady = false;
  // trans.preload = "auto";
  // trans.muted = true;
  // trans.playsInline = true;
  // fetch(A.trans)
  //   .then((r) => r.blob())
  //   .then((b) => {
  //     trans.src = URL.createObjectURL(b);
  //     trans.load();
  //     trans.addEventListener(
  //       "loadeddata",
  //       () => {
  //         transReady = true;
  //         try {
  //           trans.pause();
  //         } catch {}
  //       },
  //       { once: true }
  //     );
  //   })
  //   .catch(() => {
  //     trans.src = A.trans;
  //     transReady = true;
  //   });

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
        try {
          caseVideo.pause();
        } catch {}
        caseVideo.removeAttribute("src");
        caseVideo.load();
      }
    }
    if (src) {
      try {
        caseVideo.currentTime = 0;
      } catch {}
      const p = caseVideo.play();
      if (p) p.catch(() => {});
    } else {
      try {
        caseVideo.pause();
      } catch {}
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
    if (caseSettled) {
      place("case");
    } else if (currentProgress <= 0.001 && targetProgress <= 0) {
      place("hero");
    } else {
      placeForProgress(currentProgress);
    }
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
    [$("badge"), $("mbadge")].forEach((el) => {
      show(el);
      el.style.transform = "";
    });
    anim($("hint"), [{ opacity: 0 }, { opacity: 0.85 }], { duration: 600, delay: 1800 });
  }
  // badge should remain still
  function sway(el) {
    if (!el) return;
    if (el._sway) {
      el._sway.cancel();
      el._sway = null;
    }
    el.getAnimations().forEach((a) => {
      try {
        a.cancel();
      } catch {}
    });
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
  let idx = 0;
  let busyCase = false;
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
    ta.finished
      .then(() => {
        if (t.getAnimations().includes(ta)) {
          ta.commitStyles();
          ta.cancel();
          t.style.transform = "";
        }
      })
      .catch(() => {});
    [...$("desc").children].forEach((el, k) => {
      el.getAnimations().forEach((a) => a.cancel());
      const a = el.animate(
        [
          { opacity: 0, transform: "perspective(900px) translate3d(-10px,18px,-40px) rotateX(10deg)" },
          { opacity: 1, transform: "perspective(900px) translate3d(0,0,0) rotateX(0deg)" },
        ],
        { duration: 620 * D, delay: (first ? 250 : 90) * D + k * 70 * D, easing: ease, fill: "both" }
      );
      a.finished
        .then(() => {
          if (el.getAnimations().includes(a)) {
            a.commitStyles();
            a.cancel();
            el.style.transform = "";
          }
        })
        .catch(() => {});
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
      el.getAnimations().forEach((a2) => a2.cancel());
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
    if (busyCase || !caseSettled) return;
    const ni = idx + dir;
    if (ni < 0) return rewindToHero();
    if (ni >= CASES.length) {
      return swapTo(0, dir);
    }
    swapTo(ni, dir);
  }
  async function swapTo(ni, dir = 1) {
    busyCase = true;
    const D = RM ? 0 : 1;
    const d = dir >= 0 ? 1 : -1;
    try {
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
      try {
        $("flash").animate([{ opacity: 0 }, { opacity: 0.12 }, { opacity: 0 }], { duration: 420 * D });
      } catch {}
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
      await new Promise((r) => setTimeout(r, 640 * D));
    } finally {
      busyCase = false;
    }
  }
  /* ---------- scroll-driven video scrub + camera glide ---------- */
  let targetProgress = 0;
  let currentProgress = 0;
  let rafId = 0;
  let caseSettled = false;
  let heroSettled = true;
  let arrivedOnce = false;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth01 = (t) => t * t * (3 - 2 * t);
  const easeOutSpring = (t) => {
    t = clamp01(t);
    const c = 1.70158 * 1.15;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  };

  function clearHeroAnims() {
    ["wm", "mwm", "script", "mscript", "hint"].forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.getAnimations().forEach((a) => {
        try {
          a.cancel();
        } catch {}
      });
    });
  }

  function clearCaseUIAnims() {
    const t = $("ticket");
    if (t)
      t.getAnimations().forEach((a) => {
        try {
          a.cancel();
        } catch {}
      });
    [...$("desc").children].forEach((el) =>
      el.getAnimations().forEach((a) => {
        try {
          a.cancel();
        } catch {}
      })
    );
    [$("prev"), $("next")].forEach((el) => {
      if (!el) return;
      el.getAnimations().forEach((a) => {
        try {
          a.cancel();
        } catch {}
      });
    });
    if (caseVideo)
      caseVideo.getAnimations().forEach((a) => {
        try {
          a.cancel();
        } catch {}
      });
  }

  function heroUIStyles(opacity) {
    const o = clamp01(opacity);
    ["wm", "mwm"].forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.style.opacity = String(o);
      el.style.transform = o >= 0.999 ? "" : `translateY(${(1 - o) * 40}px)`;
      el.style.clipPath = "";
    });
    ["script", "mscript"].forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.style.opacity = String(o);
      el.style.clipPath = o >= 0.999 ? "" : `inset(0 ${(1 - o) * 100}% 0 0)`;
    });
    [$("badge"), $("mbadge")].forEach((el) => {
      if (!el) return;
      el.style.opacity = String(o);
    });
    const h = $("hint");
    if (h) h.style.opacity = String(o * 0.85);
  }

  function snapCaseUIVisible() {
    const t = $("ticket");
    if (t) {
      t.getAnimations().forEach((a) => {
        try {
          a.cancel();
        } catch {}
      });
      t.style.opacity = "1";
      t.style.transform = "";
      t.style.rotate = "";
      t.style.translate = "";
      t.style.boxShadow = "";
      t.style.animation = "";
    }
    [...$("desc").children].forEach((el) => {
      el.getAnimations().forEach((a) => {
        try {
          a.cancel();
        } catch {}
      });
      el.style.opacity = "1";
      el.style.transform = "";
    });
    [$("prev"), $("next")].forEach((el) => {
      if (!el) return;
      el.getAnimations().forEach((a) => {
        try {
          a.cancel();
        } catch {}
      });
      el.style.opacity = el.classList.contains("dim") ? "0.45" : "1";
      el.style.transform = "";
    });
  }

  function applyCaseUI(revealP) {
    // ticket
    const tt = clamp01((revealP - 0.0) / 0.72);
    const te = easeOutSpring(tt);
    const ticket = $("ticket");
    ticket.style.opacity = String(clamp01(tt * 1.25));
    ticket.style.transform = `perspective(1200px) translate3d(0, ${lerp(-70, 0, te)}px, ${lerp(-120, 0, te)}px) rotateX(${lerp(-18, 0, te)}deg) rotate(${lerp(-6, 0, te)}deg)`;

    // desc children staggered
    const kids = [...$("desc").children];
    kids.forEach((el, k) => {
      const dt = clamp01((revealP - 0.1 - k * 0.08) / 0.62);
      const de = easeOutSpring(dt);
      el.style.opacity = String(clamp01(dt * 1.25));
      el.style.transform = `perspective(900px) translate3d(${lerp(-10, 0, de)}px, ${lerp(18, 0, de)}px, ${lerp(-40, 0, de)}px) rotateX(${lerp(10, 0, de)}deg)`;
    });

    // nav arrows staggered
    [$("prev"), $("next")].forEach((el, k) => {
      const nt = clamp01((revealP - 0.18 + k * 0.05) / 0.62);
      const ne = easeOutSpring(nt);
      const dim = el.classList.contains("dim") ? 0.45 : 1;
      el.style.opacity = String(clamp01(nt * 1.25) * dim);
      el.style.transform = `perspective(900px) translate3d(0, ${lerp(24, 0, ne)}px, ${lerp(-40, 0, ne)}px) rotateX(${lerp(-12, 0, ne)}deg)`;
    });
  }

  function lerpPose(a, b, t) {
    return { s: lerp(a.s, b.s, t), x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
  }

  function placeForProgress(p) {
    const t = smooth01(clamp01((p - 0.1) / (0.82 - 0.1)));
    const hp = pose("hero");
    const cp = pose("case");
    const fp = lerpPose(hp, cp, t);
    frame.style.transform = `translate(${fp.x}px,${fp.y}px) scale(${fp.s})`;
    if (!isMobile()) fitHero(fp);
    const caseish = p > 0.5;
    frame.classList.toggle("m-case", caseish);
    $("stage").classList.toggle("m-case", caseish);
    if (isMobile()) {
      const r = document.documentElement.style;
      r.setProperty("--mbs", $("mbadge").clientWidth / 582 || 0.18);
      r.setProperty("--th", $("ticket").offsetHeight + "px");
    }
  }

  function applyProgress(p) {
    p = clamp01(p);
    // --- Scroll transition video (#trans) scrub commented out (re-enable by uncommenting) ---
    // const vDur = transReady && trans.duration ? trans.duration : 5.04;
    //
    // // 0.0 -> 0.78 maps directly to the transition video timeline
    // const videoP = clamp01(p / 0.78);
    // if (transReady) {
    //   try {
    //     trans.pause();
    //   } catch {}
    //   const t = videoP * Math.max(0, vDur - 0.04);
    //   if (Math.abs(trans.currentTime - t) > 0.025) {
    //     try {
    //       trans.currentTime = Math.max(0, t);
    //     } catch {}
    //   }
    // }

    // 0.00-0.15: hero UI fades out
    const uiOut = 1 - smooth01(clamp01(p / 0.15));
    // const transIn = smooth01(clamp01(p / 0.15)); // #trans disabled
    heroUIStyles(uiOut);
    // trans.style.opacity = String(transIn); // #trans disabled

    // --- #trans disabled: transition directly to caseplate/screen ---
    // Keep the hero photo visible until the caseplate has cross-faded in.
    // const heroVisible = p < 0.02;
    // $("plate").style.visibility = heroVisible ? "" : "hidden";
    // cut.style.opacity = heroVisible ? "1" : "0";
    const directReveal = smooth01(clamp01((p - 0.12) / (0.88 - 0.12)));
    const heroVisible = directReveal < 0.55;
    $("plate").style.visibility = heroVisible ? "" : "hidden";
    cut.style.opacity = heroVisible ? String(1 - smooth01(clamp01((directReveal - 0.18) / 0.72))) : "0";

    // 0.15-0.78: subtle matching scale glide on the transition
    // const glideP = smooth01(clamp01((p - 0.15) / (0.78 - 0.15))); // #trans disabled
    // const transScale = 1 + glideP * 0.03; // #trans disabled
    // trans.style.transform = `scale(${transScale})`; // #trans disabled

    // Direct cross-fade to caseplate + screen (no #trans wait)
    const revealP = directReveal;
    caseplate.style.opacity = String(revealP);
    screen.style.opacity = String(revealP);

    // case UI choreography (only while scrubbing / not handed off to WAAPI)
    if (!caseSettled) {
      applyCaseUI(revealP);
    }

    // stage/body case styling
    if (p > 0.78) body.classList.add("is-case");
    else body.classList.remove("is-case");

    placeForProgress(p);
  }

  function tickProgress() {
    rafId = 0;
    const diff = targetProgress - currentProgress;
    if (Math.abs(diff) < 0.0008) {
      currentProgress = targetProgress;
    } else {
      currentProgress += diff * 0.1;
    }
    applyProgress(currentProgress);

    if (currentProgress >= 0.999 && targetProgress >= 1) {
      currentProgress = 1;
      applyProgress(1);
      settleCase();
      return;
    }
    if (currentProgress <= 0.001 && targetProgress <= 0) {
      currentProgress = 0;
      applyProgress(0);
      settleHero();
      return;
    }

    rafId = requestAnimationFrame(tickProgress);
  }

  // function resetTransitionToStart() {
  //   try {
  //     trans.pause();
  //     trans.currentTime = 0;
  //   } catch {}
  // }

  function ensureTick() {
    if (heroSettled && targetProgress > 0) {
      heroSettled = false;
      clearHeroAnims();
      // // always start the transition video scrub from 00:00 on a fresh hero -> case entry
      // resetTransitionToStart();
    }
    if (!rafId) rafId = requestAnimationFrame(tickProgress);
  }

  function settleCase() {
    if (caseSettled) return;
    caseSettled = true;
    mode = "case";
    body.classList.add("is-case");
    body.classList.remove("busy");
    if (!arrivedOnce) {
      idx = 0;
      fillCase(0);
      setCaseVideo(0);
      arrivedOnce = true;
    } else {
      playOnly(idx);
    }
    $("plate").style.visibility = "hidden";
    cut.style.opacity = "0";
    // --- #trans disabled ---
    // try {
    //   trans.pause();
    // } catch {}
    // trans.style.opacity = "0";
    // trans.style.transform = "scale(1.03)";
    caseplate.style.opacity = "1";
    screen.style.opacity = "1";
    heroUIStyles(0);
    snapCaseUIVisible();
    place("case");
    frame.classList.remove("glide");
  }

  function settleHero() {
    if (heroSettled) return;
    heroSettled = true;
    caseSettled = false;
    arrivedOnce = false;
    mode = "hero";
    body.classList.remove("is-case");
    body.classList.remove("busy");
    busyCase = false;
    try {
      if (caseVideo) caseVideo.pause();
    } catch {}
    $("plate").style.visibility = "";
    $("plate").style.transform = "";
    $("plate").style.filter = "";
    cut.style.opacity = "1";
    cut.style.transform = "";
    cut.style.filter = "";
    cut.getAnimations().forEach((a) => {
      try {
        a.cancel();
      } catch {}
    });
    // --- #trans disabled ---
    // trans.style.opacity = "0";
    // trans.style.transform = "";
    // try {
    //   trans.pause();
    //   trans.currentTime = 0;
    // } catch {}
    caseplate.style.opacity = "0";
    caseplate.style.transform = "";
    caseplate.style.filter = "";
    caseplate.getAnimations().forEach((a) => {
      try {
        a.cancel();
      } catch {}
    });
    screen.style.opacity = "0";
    screen.getAnimations().forEach((a) => {
      try {
        a.cancel();
      } catch {}
    });
    heroUIStyles(1);

    const ticket = $("ticket");
    ticket.getAnimations().forEach((a) => {
      try {
        a.cancel();
      } catch {}
    });
    ticket.style.opacity = "0";
    ticket.style.transform = "";
    ticket.style.rotate = "";
    ticket.style.translate = "";
    ticket.style.boxShadow = "";
    [...$("desc").children].forEach((el) => {
      el.getAnimations().forEach((a) => {
        try {
          a.cancel();
        } catch {}
      });
      el.style.opacity = "0";
      el.style.transform = "";
    });
    [$("prev"), $("next")].forEach((el) => {
      if (!el) return;
      el.style.opacity = "0";
      el.style.transform = "";
    });
    place("hero");
    frame.classList.remove("glide");
  }

  function rewindToHero() {
    if (busyCase) return;
    clearCaseUIAnims();
    try {
      if (caseVideo) caseVideo.pause();
    } catch {}
    caseSettled = false;
    arrivedOnce = false;
    mode = "hero";
    body.classList.remove("busy");
    targetProgress = 0;
    ensureTick();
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
      if (busyCase) return;
      const dy = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;

      if (caseSettled) {
        const now = Date.now();
        if (now < wheelLock || Math.abs(dy) < 18) return;
        wheelLock = now + 900;
        if (dy > 0) switchCase(1);
        else switchCase(-1);
        return;
      }

      // scroll-driven scrub
      const delta = Math.max(-160, Math.min(160, e.deltaY));
      targetProgress = clamp01(targetProgress + delta * 0.0009);
      ensureTick();
    },
    { passive: false }
  );

  let ty = null;
  let tx = null;
  addEventListener(
    "touchstart",
    (e) => {
      ty = e.touches[0].clientY;
      tx = e.touches[0].clientX;
    },
    { passive: true }
  );
  addEventListener(
    "touchmove",
    (e) => {
      if (ty == null) return;
      if (caseSettled || busyCase) return;
      const ny = e.touches[0].clientY;
      const nx = e.touches[0].clientX;
      const dy = ty - ny;
      const dx = tx - nx;
      if (Math.abs(dy) > Math.abs(dx)) {
        e.preventDefault();
      }
      ty = ny;
      tx = nx;
      targetProgress = clamp01(targetProgress + dy * 0.0024);
      ensureTick();
    },
    { passive: false }
  );
  addEventListener(
    "touchend",
    (e) => {
      if (ty == null) return;
      const dy = ty - e.changedTouches[0].clientY;
      const dx = (tx ?? e.changedTouches[0].clientX) - e.changedTouches[0].clientX;
      ty = null;
      tx = null;

      if (caseSettled) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 40) return;
        if (Math.abs(dx) > Math.abs(dy)) switchCase(dx > 0 ? 1 : -1);
        else switchCase(dy > 0 ? 1 : -1);
        return;
      }
      // non-settled: touchmove already handled continuous scrubbing
    },
    { passive: true }
  );

  addEventListener("keydown", (e) => {
    if (["ArrowDown", "PageDown", " "].includes(e.key)) {
      e.preventDefault();
      if (caseSettled) switchCase(1);
      else {
        targetProgress = 1;
        ensureTick();
      }
    }
    if (["ArrowUp", "PageUp"].includes(e.key)) {
      e.preventDefault();
      if (caseSettled) switchCase(-1);
      else {
        targetProgress = 0;
        ensureTick();
      }
    }
    if (e.key === "ArrowRight" && caseSettled) switchCase(1);
    if (e.key === "ArrowLeft" && caseSettled) switchCase(-1);
  });

  $("navWork").onclick = () => {
    if (!caseSettled) {
      targetProgress = 1;
      ensureTick();
    }
  };
  $("navStudio").onclick = () => {
    if (caseSettled || targetProgress > 0 || currentProgress > 0) rewindToHero();
  };
  $("logo").onclick = () => {
    if (caseSettled || targetProgress > 0 || currentProgress > 0) rewindToHero();
  };
  $("next").onclick = () => switchCase(1);
  $("prev").onclick = () => switchCase(-1);
  ["navContacts", "navDiscuss"].forEach((id) => ($(id).onclick = (e) => e.preventDefault()));
}
