/* ==========================================================================
   3D "system core" — the live model behind the blueprint.
   A stack of server modules with a spine, orbit rings and data packets.
   Scroll explodes the stack and glides it between sections; the mouse
   tilts it. Built procedurally (no model file to load).
   - Reduce Motion: renders still frames on scroll only (no idle motion)
   - No WebGL: adds html.no-webgl and the page works without it
   ========================================================================== */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const canvas = document.querySelector(".scene3d");
const root = document.documentElement;

if (canvas) {
  try {
    init();
  } catch (err) {
    root.classList.add("no-webgl");
    console.warn("3D scene disabled:", err);
  }
}

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isHome = !!document.querySelector(".hero__title");
  const small = () => innerWidth < 768;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x061224, 10, 22);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 1.1, 11.5);
  camera.lookAt(0, 0, 0);

  const CYAN = 0x67e8f9;
  const AMBER = 0xffb547;
  const INK = 0x0b2a4c;
  const line = (color, opacity) => new THREE.LineBasicMaterial({ color, transparent: true, opacity });

  const core = new THREE.Group();
  scene.add(core);

  /* ---- Server modules (slabs) ---- */
  const N = 5;
  const SPACING = 0.62;
  const slabs = [];
  const leds = [];
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group();
    const w = i === 2 ? 2.9 : 2.6 - Math.abs(i - 2) * 0.12;
    const d = 1.7;
    const geo = new THREE.BoxGeometry(w, 0.34, d);
    g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.55, depthWrite: false })));
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), line(CYAN, 0.9)));

    // Front vents
    const vent = [];
    for (let k = 0; k < 7; k++) {
      const x = w / 2 - 0.95 + k * 0.12;
      vent.push(new THREE.Vector3(x, -0.09, d / 2 + 0.002), new THREE.Vector3(x, 0.09, d / 2 + 0.002));
    }
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(vent), line(CYAN, 0.45)));

    // Status LEDs
    for (let k = 0; k < 4; k++) {
      const led = new THREE.Mesh(
        new THREE.PlaneGeometry(0.07, 0.07),
        new THREE.MeshBasicMaterial({ color: k === 0 ? AMBER : CYAN, transparent: true, opacity: 1 })
      );
      led.position.set(-w / 2 + 0.22 + k * 0.14, 0, d / 2 + 0.003);
      led.userData.phase = Math.random() * Math.PI * 2;
      led.userData.speed = 0.002 + Math.random() * 0.004;
      g.add(led);
      leds.push(led);
    }

    g.userData.baseY = (i - (N - 1) / 2) * SPACING;
    g.position.y = g.userData.baseY;
    core.add(g);
    slabs.push(g);
  }

  /* ---- Spine and corner columns (dashed) ---- */
  const dashed = (pts, color, opacity) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color, dashSize: 0.09, gapSize: 0.07, transparent: true, opacity }));
    l.computeLineDistances();
    return l;
  };
  const columns = new THREE.Group();
  const COLS = [[0, 0], [1.05, 0.62], [-1.05, 0.62], [1.05, -0.62], [-1.05, -0.62]];
  COLS.forEach(([x, z], i) => columns.add(dashed([new THREE.Vector3(x, -1.6, z), new THREE.Vector3(x, 1.6, z)], CYAN, i === 0 ? 0.7 : 0.25)));
  core.add(columns);

  /* ---- Orbit rings ---- */
  const rings = [];
  [[2.35, 0.42, CYAN, 0.35], [2.95, -0.55, AMBER, 0.28]].forEach(([r, tilt, color, op]) => {
    const pts = new THREE.EllipseCurve(0, 0, r, r * 0.96).getPoints(180).map((p) => new THREE.Vector3(p.x, 0, p.y));
    const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), line(color, op));
    ring.rotation.set(tilt, 0, tilt * 0.4);
    ring.userData.r = r;
    // tick marks on the ring
    const ticks = [];
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) {
      const c = Math.cos(a), s = Math.sin(a) * 0.96;
      ticks.push(new THREE.Vector3(c * r, 0, s * r), new THREE.Vector3(c * (r + 0.12), 0, s * (r + 0.12)));
    }
    ring.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ticks), line(color, op * 0.9)));
    core.add(ring);
    rings.push(ring);
  });

  /* ---- Radar base ---- */
  const base = new THREE.Group();
  [1.5, 2.2, 3.1].forEach((r, i) => {
    const pts = new THREE.EllipseCurve(0, 0, r, r).getPoints(120).map((p) => new THREE.Vector3(p.x, 0, p.y));
    base.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), line(CYAN, 0.22 - i * 0.05)));
  });
  base.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-3.4, 0, 0), new THREE.Vector3(3.4, 0, 0), new THREE.Vector3(0, 0, -3.4), new THREE.Vector3(0, 0, 3.4),
  ]), line(CYAN, 0.15)));
  base.position.y = -2.1;
  core.add(base);

  /* ---- Dimension line (amber) beside the stack ---- */
  const dim = new THREE.Group();
  dim.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, -1.3, 0), new THREE.Vector3(0, 1.3, 0),
    new THREE.Vector3(-0.12, -1.3, 0), new THREE.Vector3(0.12, -1.3, 0),
    new THREE.Vector3(-0.12, 1.3, 0), new THREE.Vector3(0.12, 1.3, 0),
  ]), line(AMBER, 0.7)));
  dim.position.set(1.95, 0, 0.9);
  core.add(dim);

  /* ---- Data packets ---- */
  const PK = small() ? 36 : 72;
  const pkPos = new Float32Array(PK * 3);
  const pk = Array.from({ length: PK }, (_, i) => ({
    orbit: i % 3 === 0,
    col: COLS[i % COLS.length],
    ring: rings[i % 2],
    speed: 0.00012 + Math.random() * 0.00022,
    phase: Math.random(),
  }));
  const pkGeo = new THREE.BufferGeometry();
  pkGeo.setAttribute("position", new THREE.BufferAttribute(pkPos, 3));
  const packets = new THREE.Points(pkGeo, new THREE.PointsMaterial({
    color: AMBER, size: 0.075, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  core.add(packets);

  /* ---- Ambient dust ---- */
  const DU = small() ? 160 : 380;
  const duPos = new Float32Array(DU * 3);
  for (let i = 0; i < DU; i++) {
    duPos[i * 3] = (Math.random() - 0.5) * 22;
    duPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
    duPos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
  }
  const duGeo = new THREE.BufferGeometry();
  duGeo.setAttribute("position", new THREE.BufferAttribute(duPos, 3));
  const dust = new THREE.Points(duGeo, new THREE.PointsMaterial({ color: CYAN, size: 0.028, transparent: true, opacity: 0.45, depthWrite: false }));
  scene.add(dust);

  /* ---- Choreography ---- */
  // Horizontal position of the core across the page, by scroll progress
  const KX = isHome
    ? [[0, 2.1], [0.1, -3.0], [0.28, 3.1], [0.46, -3.1], [0.66, 3.0], [0.86, -2.6], [1, -3.2]]
    : [[0, 3.4], [0.2, -3.0], [0.5, 3.0], [0.8, -2.8], [1, 3.0]];
  // Visibility: full strength as the hero centrepiece, a quiet backdrop while reading,
  // rising again for the sign-off. Phones and case pages get a weaker layer behind text.
  const KO = isHome
    ? [[0, 1], [0.045, 1], [0.1, 0.2], [0.9, 0.2], [1, 0.45]]
    : [[0, 0.75], [0.12, 0.18], [0.9, 0.18], [1, 0.35]];
  let shownOpacity = -1;
  const smooth = (t) => t * t * (3 - 2 * t);
  const sample = (keys, p) => {
    for (let i = 1; i < keys.length; i++) {
      if (p <= keys[i][0]) {
        const [p0, v0] = keys[i - 1];
        const [p1, v1] = keys[i];
        return v0 + (v1 - v0) * smooth((p - p0) / (p1 - p0 || 1));
      }
    }
    return keys[keys.length - 1][1];
  };
  const band = (p, a, b) => smooth(Math.min(1, Math.max(0, (p - a) / (b - a))));
  const progress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  };

  let mx = 0, my = 0, tmx = 0, tmy = 0;
  addEventListener("pointermove", (e) => {
    tmx = e.clientX / innerWidth - 0.5;
    tmy = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  const state = { x: KX[0][1], e: 0 };
  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 768 ? 15 : w < 1100 ? 14.5 : 15;
    camera.updateProjectionMatrix();
  };
  resize();
  addEventListener("resize", () => { resize(); if (reduce) draw(performance.now(), true); });

  const v = new THREE.Vector3();
  function draw(t, snap) {
    const p = progress();
    const wide = innerWidth >= 1100 ? 1 : innerWidth >= 768 ? 0.55 : 0;
    const tx = sample(KX, p) * wide;
    const te = isHome ? band(p, 0.04, 0.2) * (1 - band(p, 0.86, 0.99)) : band(p, 0.06, 0.3) * (1 - band(p, 0.8, 0.98));
    const k = snap ? 1 : 0.06;
    state.x += (tx - state.x) * k;
    state.e += (te - state.e) * k;
    mx += (tmx - mx) * 0.05;
    my += (tmy - my) * 0.05;

    const opacity = sample(KO, p) * (innerWidth < 768 ? 0.5 : 1);
    if (Math.abs(opacity - shownOpacity) > 0.02) { shownOpacity = opacity; canvas.style.opacity = opacity.toFixed(2); }

    const e = state.e;
    slabs.forEach((s, i) => {
      s.position.y = s.userData.baseY * (1 + e * 1.7);
      s.position.x = (i - 2) * e * 0.18;
      s.rotation.y = (i % 2 ? 1 : -1) * e * 0.38;
    });
    columns.scale.y = 1 + e * 1.7;
    dim.scale.y = 1 + e * 1.7;
    base.position.y = -2.1 - e * 1.1;

    const idle = reduce ? 0 : t * 0.00012;
    core.position.x = state.x;
    core.position.y = reduce ? -0.1 : -0.1 + Math.sin(t * 0.0006) * 0.07;
    core.rotation.y = idle + p * Math.PI * 1.4 + mx * 0.5;
    core.rotation.x = 0.16 + my * 0.22;
    rings[0].rotation.y = reduce ? 0.4 : t * 0.00025;
    rings[1].rotation.y = reduce ? -0.6 : -t * 0.00018;

    if (!reduce) {
      leds.forEach((l) => { l.material.opacity = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * l.userData.speed + l.userData.phase)); });
      const span = 3.2 * (1 + e * 1.7);
      pk.forEach((q, i) => {
        const f = (q.phase + t * q.speed) % 1;
        if (q.orbit) {
          const a = f * Math.PI * 2;
          v.set(Math.cos(a) * q.ring.userData.r, 0, Math.sin(a) * q.ring.userData.r * 0.96).applyEuler(q.ring.rotation);
        } else {
          v.set(q.col[0], f * span - span / 2, q.col[1]);
        }
        pkPos[i * 3] = v.x; pkPos[i * 3 + 1] = v.y; pkPos[i * 3 + 2] = v.z;
      });
      pkGeo.attributes.position.needsUpdate = true;
      dust.rotation.y = t * 0.00002;
    } else {
      packets.visible = false;
    }

    renderer.render(scene, camera);
  }

  if (reduce) {
    // Still frames only: redraw when the page scrolls
    let queued = false;
    const redraw = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; draw(performance.now(), true); });
    };
    addEventListener("scroll", redraw, { passive: true });
    draw(performance.now(), true);
  } else {
    let running = true;
    document.addEventListener("visibilitychange", () => {
      running = !document.hidden;
      if (running) requestAnimationFrame(loop);
    });
    const loop = (t) => {
      if (!running) return;
      draw(t, false);
      requestAnimationFrame(loop);
    };
    draw(performance.now(), true);
    requestAnimationFrame(loop);
  }
  canvas.classList.add("is-ready");
}
