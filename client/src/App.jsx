import { useEffect } from "react";
import { initHero } from "./heroInit";
import "./App.css";

const HERO_HTML = `
<div class="code-cursor" id="codeCursor" aria-hidden="true">
  <span class="code-cursor__glow"></span>
  <span class="code-cursor__text">&lt;/&gt;</span>
</div>
<div class="stage" id="stage">
  <div class="bg-glow bg-glow-a" aria-hidden="true"></div>
  <div class="bg-glow bg-glow-b" aria-hidden="true"></div>
  <div class="frame" id="frame">
    <div class="frame-3d" id="frame3d">
      <div class="depth-glow" id="depthGlow" aria-hidden="true"></div>
      <img class="layer plate" id="plate" data-depth="0.018" alt="Hassan on the phone with a laptop in a green studio">
      <svg class="wm pre" id="wm" data-depth="0.04" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="wmg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f6fcf9" stop-opacity="0.96"/>
          <stop offset=".55" stop-color="#d9ece3" stop-opacity="0.78"/>
          <stop offset="1" stop-color="#9fc5b2" stop-opacity="0.20"/>
        </linearGradient></defs>
        <text x="10" y="218" textLength="1420" lengthAdjust="spacingAndGlyphs" fill="url(#wmg)">HASSAN</text>
      </svg>
      <img class="layer cut" id="cut" data-depth="0.065" alt="">
      <div class="script pre" id="script" data-depth="0.085">software-eng</div>
      <div class="badge pre" id="badge">
        <img id="badgeImg" alt="">
        <div class="card">
          <h4>DEVELOPER<br>CARD</h4><span class="yr">2027</span>
          <div class="role">SOFTWARE ENGINEER // FULL-STACK</div>
          <div class="ph"></div>
          <div class="row"><span>NAME</span><b>HASSAN</b></div>
          <div class="row"><span>FOCUS</span><b>SOFTWARE ENGINEERING</b></div>
          <div class="row"><span>GITHUB</span><b>@HASSAN</b></div>
          <div class="row"><span>EMAIL</span><b>HELLO@HASSAN.DEV</b></div>
        </div>
        <div class="hit" id="badgeHit"></div>
      </div>
      <video class="trans" id="trans" muted playsinline preload="auto"></video>
      <img class="layer caseplate" id="caseplate" alt="">
      <div class="screen" id="screen">
        <div class="flash" id="flash"></div>
        <video
          class="case-video"
          id="caseVideo"
          src="/projects/resto-qr.mp4"
          autoplay
          loop
          muted
          playsinline
          preload="auto"
        ></video>
      </div>
    </div>
  </div>
</div>

<div class="ui" id="ui">
  <svg class="m-only m-wm pre" id="mwm" viewBox="0 0 1440 240" aria-hidden="true">
    <defs><linearGradient id="wmg2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f6fcf9" stop-opacity="0.96"/><stop offset=".55" stop-color="#d9ece3" stop-opacity="0.78"/><stop offset="1" stop-color="#9fc5b2" stop-opacity="0.20"/>
    </linearGradient></defs>
    <text x="10" y="218" textLength="1420" lengthAdjust="spacingAndGlyphs" fill="url(#wmg2)">HASSAN</text>
  </svg>
  <div class="m-only m-script pre" id="mscript">software-eng</div>
  <div class="m-only m-badge pre" id="mbadge"></div>

  <button class="tag t1 pre" id="navStudio">my studio</button>
  <button class="tag t2 pre" id="navWork">portfolio</button>
  <a class="tag t3 pre" href="#contacts" id="navContacts">contacts</a>
  <a class="tag t4 pre" href="#discuss" id="navDiscuss">discuss a project</a>
  <button class="logo" id="logo">HASSAN</button>
  <div class="hint pre" id="hint"><i></i>scroll into the work</div>

  <div class="case" id="caseUI">
    <div class="ticket" id="ticket">
      <span class="hole h1"></span><span class="hole h2"></span><span class="hole h3"></span><span class="hole h4"></span>
      <h2 id="tTitle">VELL LOOKBOOK</h2>
      <div class="rows"><div id="tR1">STUDIO VELL</div><div id="tR2">E-COMMERCE</div><div id="tR3">2026</div></div>
    </div>
    <div class="desc" id="desc">
      <div class="k" id="dKey">// vell lookbook</div>
      <p id="dText">�?" a runway lookbook where every look steps forward on scroll and the cart follows along.</p>
      <div class="num" id="dNum">01 / 03</div>
    </div>
    <button class="nav-case prev dim" id="prev" aria-label="Previous case">
      <span class="c"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></span>
      <span>previous <br>case</span>
    </button>
    <button class="nav-case next" id="next" aria-label="Next case">
      <span class="c"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
      <span>next <br>case</span>
    </button>
  </div>
</div>
`;

function initBadge3D() {
  const badge = document.getElementById("badge");
  const hit = document.getElementById("badgeHit");
  if (!badge) return;

  let rx = 0, ry = 0, rz = 0;
  let trx = 0, try_ = 0, trz = 0;
  let mx = 50, my = 35;
  let hovering = false;
  let rafId = 0;

  const onMove = (e) => {
    const rect = (hit || badge).getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));

    if (hovering) {
      trx = -ny * 18; // strong 3D vertical tilt on card hover
      try_ = nx * 22; // strong 3D horizontal turn on card hover
      trz = -nx * 4.5; // realistic lanyard swing angle
      mx = (nx * 0.5 + 0.5) * 100;
      my = (ny * 0.5 + 0.5) * 100;
    } else {
      // Subtle ambient 3D reaction to global cursor movement
      const gx = (e.clientX / window.innerWidth - 0.5) * 2;
      const gy = (e.clientY / window.innerHeight - 0.5) * 2;
      trx = -gy * 4;
      try_ = gx * 6;
      trz = -gx * 1.5;
    }
  };

  const target = hit || badge;
  const onEnter = () => {
    hovering = true;
    badge.style.setProperty("--b-sheen", "0.75");
  };

  const onLeave = () => {
    hovering = false;
    trx = 0;
    try_ = 0;
    trz = 0;
    badge.style.setProperty("--b-sheen", "0.25");
  };

  target.addEventListener("pointerenter", onEnter);
  target.addEventListener("pointerleave", onLeave);
  window.addEventListener("pointermove", onMove, { passive: true });

  const tick = (t) => {
    // Gentle continuous 3D pendulum sway when idle
    const idleSwing = Math.sin(t * 0.0016) * (hovering ? 0.35 : 1.35);
    const idleTiltY = Math.cos(t * 0.0012) * (hovering ? 0.6 : 2.8);

    rx += (trx - rx) * 0.12;
    ry += (try_ + idleTiltY - ry) * 0.12;
    rz += (trz + idleSwing - rz) * 0.1;

    badge.style.setProperty("--b-rx", `${rx.toFixed(2)}deg`);
    badge.style.setProperty("--b-ry", `${ry.toFixed(2)}deg`);
    badge.style.setProperty("--b-rz", `${rz.toFixed(2)}deg`);
    badge.style.setProperty("--b-mx", `${mx.toFixed(1)}%`);
    badge.style.setProperty("--b-my", `${my.toFixed(1)}%`);
    badge.style.setProperty("--b-sx", `${(-ry * 0.9).toFixed(1)}px`);

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener("pointermove", onMove);
    target.removeEventListener("pointerenter", onEnter);
    target.removeEventListener("pointerleave", onLeave);
  };
}

export default function App() {
  useEffect(() => {
    initHero();
    const cleanupBadge = initBadge3D();
    return cleanupBadge;
  }, []);

  return <div dangerouslySetInnerHTML={{ __html: HERO_HTML }} />;
}
