/**
 * Full-Web Roaming 3D Mascot Engine (Shimeji-style Three.js Overlay)
 *
 * - Single transparent WebGL canvas fixed across the entire viewport (pointer-events: none).
 * - OrthographicCamera mapped 1:1 to viewport pixels (x: 0..W, y: 0..H bottom-up) so
 *   Zhongli Chibi & Wakamo stand and run PIXEL-EXACTLY along:
 *     * Bottom edge of the screen (floor)
 *     * Top edges of visible `.card` containers
 *     * Bottom edge of the top navigation bar / toolbar edges
 * - Smooth parabolic hops between ledges, turn-to-run direction, cursor head-tracking,
 *   GPU vertex-zone procedural deformation, Wakamo halo + eye blink, Santa hats & props,
 *   and a tiny transparent 3D Christmas tree + gifts tucked cleanly in the bottom-left corner.
 * - Zero layout space occupied; never blocks clicks on buttons, links, or questions.
 */

import * as THREE from "../node_modules/three/build/three.module.js";
import { GLTFLoader } from "../node_modules/three/examples/jsm/loaders/GLTFLoader.js";

const ZHONGLI_TEX = {
  "acce.001": "./assets/models/zhongli/acce_BaseColor_sRGB.1001.png",
  "hair.001": "./assets/models/zhongli/hair_BaseColor_sRGB.1001.png",
  "rop1.001": "./assets/models/zhongli/rop1_BaseColor_sRGB.1001.png",
  "rop2": "./assets/models/zhongli/rop2_BaseColor_sRGB.1001.png",
  "toonix.001": "./assets/models/zhongli/toonix_BaseColor_sRGB.1001.png"
};

const WAKAMO_TEX = {
  "Body": "./assets/models/wakamo/ch0175_body.png",
  "Outline": "./assets/models/wakamo/outline.png",
  "Mouth": "./assets/models/wakamo/mouth.png",
  "Face": "./assets/models/wakamo/ch0175_face.png",
  "Eyes": "./assets/models/wakamo/ch0175_eyes.png",
  "Material_1": "./assets/models/wakamo/ch0175_umbrella.png",
  "Body_Trans_2": "./assets/models/wakamo/ch0175_umbrella_alpha2.png",
  "Body_Trans": "./assets/models/wakamo/ch0175_umbrella_alpha.png",
  "Hair": "./assets/models/wakamo/ch0175_hair.png",
  "Halo": "./assets/models/wakamo/ch0175_halo.png"
};

function createDeformUniforms(headStartY = 0.88) {
  return {
    uHeadStartY: { value: headStartY },
    uBreath: { value: 0 },
    uHeadRot: { value: new THREE.Vector3(0, 0, 0) },
    uBodyLean: { value: new THREE.Vector3(0, 0, 0) },
    uSquash: { value: 0 }
  };
}

function applyProceduralRigShader(material, uniforms) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uHeadStartY = uniforms.uHeadStartY;
    shader.uniforms.uBreath = uniforms.uBreath;
    shader.uniforms.uHeadRot = uniforms.uHeadRot;
    shader.uniforms.uBodyLean = uniforms.uBodyLean;
    shader.uniforms.uSquash = uniforms.uSquash;

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uHeadStartY;
        uniform float uBreath;
        uniform vec3 uHeadRot;
        uniform vec3 uBodyLean;
        uniform float uSquash;
        mat2 rot2d(float a) {
          float s = sin(a);
          float c = cos(a);
          return mat2(c, -s, s, c);
        }`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        float h = max(transformed.y, 0.0);
        float sqY = 1.0 - uSquash * 0.14;
        float sqXZ = 1.0 + uSquash * 0.08;
        transformed.y *= sqY;
        transformed.xz *= sqXZ;

        float chestW = smoothstep(0.25, 0.55, h) * (1.0 - smoothstep(0.65, 1.05, h));
        transformed.xz *= (1.0 + uBreath * 0.025 * chestW);
        transformed.y += uBreath * 0.015 * smoothstep(0.15, 0.65, h);

        float headW = smoothstep(uHeadStartY - 0.18, uHeadStartY + 0.14, h);
        if (headW > 0.001) {
          vec3 pivot = vec3(0.0, uHeadStartY, 0.0);
          vec3 rel = transformed - pivot;
          rel.yz = rot2d(uHeadRot.x * headW) * rel.yz;
          rel.xz = rot2d(uHeadRot.y * headW) * rel.xz;
          rel.xy = rot2d(uHeadRot.z * headW) * rel.xy;
          transformed = pivot + rel;
        }

        float bodyW = smoothstep(0.08, 0.85, h);
        transformed.xz = rot2d(uBodyLean.y * bodyW) * transformed.xz;
        transformed.x += uBodyLean.x * bodyW * h * 0.14;
        transformed.z += uBodyLean.z * bodyW * h * 0.14;
        `
      );
  };
  material.customProgramCacheKey = () => "cozy_roam_rig_v2";
  material.needsUpdate = true;
}

function createSantaHat(scale = 1) {
  const group = new THREE.Group();
  const fluffMat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.9 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xd63646, roughness: 0.72 });

  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.22 * scale, 0.062 * scale, 10, 20), fluffMat);
  trim.rotation.x = Math.PI / 2;
  group.add(trim);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.21 * scale, 0.42 * scale, 16), redMat);
  cone.position.set(0.03 * scale, 0.2 * scale, -0.02 * scale);
  cone.rotation.z = -0.22;
  group.add(cone);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.072 * scale, 10, 10), fluffMat);
  pom.position.set(0.12 * scale, 0.41 * scale, -0.04 * scale);
  group.add(pom);

  return group;
}

function createHotCocoaProp() {
  const group = new THREE.Group();
  const mugMat = new THREE.MeshStandardMaterial({ color: 0xd64550, roughness: 0.45 });
  const cocoaMat = new THREE.MeshStandardMaterial({ color: 0x4a2c1d, roughness: 0.35 });
  const foamMat = new THREE.MeshStandardMaterial({ color: 0xfff7e8, roughness: 0.85 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.2, 14), mugMat);
  body.position.y = 0.1;
  group.add(body);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 12, Math.PI), mugMat);
  handle.position.set(0.11, 0.1, 0);
  handle.rotation.z = -Math.PI / 2;
  group.add(handle);

  const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.098, 12), cocoaMat);
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.y = 0.185;
  group.add(liquid);

  const steamGroup = new THREE.Group();
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 });
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.03 + i * 0.008, 8, 8), steamMat.clone());
    puff.userData.phase = i * 2.1;
    steamGroup.add(puff);
  }
  steamGroup.position.y = 0.22;
  group.add(steamGroup);
  group.userData.steamGroup = steamGroup;

  return group;
}

function createGiftBox(boxColor = 0xc93b4b, ribbonColor = 0xf2be63, size = 0.28) {
  const group = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.55 });
  const ribMat = new THREE.MeshStandardMaterial({ color: ribbonColor, roughness: 0.35, metalness: 0.2 });

  const box = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.88, size), boxMat);
  box.position.y = size * 0.44;
  group.add(box);

  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(size * 1.04, size * 0.92, size * 0.18), ribMat);
  rib1.position.y = size * 0.44;
  group.add(rib1);

  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.18, size * 0.92, size * 1.04), ribMat);
  rib2.position.y = size * 0.44;
  group.add(rib2);

  return group;
}

function createMiniCornerTree() {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x1d6b52, roughness: 0.78 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xeef6ff, roughness: 0.85 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.32, 10), trunkMat);
  trunk.position.y = 0.16;
  tree.add(trunk);

  const tiers = [
    { r: 0.58, h: 0.72, y: 0.62 },
    { r: 0.45, h: 0.64, y: 1.08 },
    { r: 0.31, h: 0.52, y: 1.48 }
  ];
  tiers.forEach(t => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 12), pineMat);
    cone.position.y = t.y;
    tree.add(cone);

    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(t.r * 0.55, t.h * 0.34, 10), snowMat);
    snowCap.position.y = t.y + t.h * 0.32;
    tree.add(snowCap);
  });

  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.13, 0),
    new THREE.MeshStandardMaterial({ color: 0xffd573, emissive: 0xf2b441, emissiveIntensity: 0.9, roughness: 0.25 })
  );
  star.position.y = 1.85;
  tree.add(star);
  tree.userData.star = star;

  const ornaments = [];
  const ornColors = [0xf2be63, 0xe05260, 0x8ad4f8, 0xfff2c6];
  for (let i = 0; i < 10; i++) {
    const tierIdx = i < 4 ? 0 : i < 8 ? 1 : 2;
    const t = tiers[tierIdx];
    const angle = i * 2.4 + tierIdx;
    const radius = t.r * 0.74;
    const mat = new THREE.MeshStandardMaterial({
      color: ornColors[i % ornColors.length],
      emissive: ornColors[i % ornColors.length],
      emissiveIntensity: 0.5,
      roughness: 0.25
    });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), mat);
    ball.position.set(Math.cos(angle) * radius, t.y - t.h * 0.16 + (i % 2) * 0.12, Math.sin(angle) * radius);
    ball.userData.phase = i * 0.85;
    tree.add(ball);
    ornaments.push(ball);
  }
  tree.userData.ornaments = ornaments;

  // Mini gift next to corner tree
  const gift = createGiftBox(0xc93b4b, 0xf2be63, 0.34);
  gift.position.set(0.48, 0, 0.18);
  gift.rotation.y = 0.35;
  tree.add(gift);

  return tree;
}

export function createMascotEngine({ controller, onMascotClick, onMascotDrag, onPositionsUpdate }) {
  let canvasEl = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let clock = new THREE.Clock();
  let rafId = null;
  let isLoaded = false;
  let webglAvailable = true;

  let vw = window.innerWidth;
  let vh = window.innerHeight;

  let config = {
    mascotMode: "both", // both | zhongli | wakamo | hidden
    accessory: "santa", // santa | cocoa | gift | none
    quality: "auto",
    paused: false,
    minimized: false,
    isDark: true,
    isChristmas: true,
    focusMode: false,
    isPracticeView: false
  };

  let fpsFrames = 0;
  let fpsLastCheck = performance.now();
  let currentFps = 60;

  // Mouse in screen pixels
  const mousePx = { x: vw * 0.5, y: vh * 0.5 };
  const raycaster = new THREE.Raycaster();

  // Corner mini tree (bottom-left)
  let cornerTree = null;
  let ambientLight = null;
  let warmLight = null;

  // Discovered DOM ledges (updated periodically & on scroll/resize)
  // Each ledge: { id, minX, maxX, screenY, priority } where screenY is CSS top px (feet sit at screenY)
  let ledges = [];
  let lastLedgeScan = 0;

  function charScalePx() {
    if (vw < 640) return 46; // ~72-78px tall on mobile
    if (config.isPracticeView) return 54; // compact ~86px during practice
    return 62; // cute ~98-105px Shimeji height on desktop
  }

  const actors = {
    zhongli: {
      id: "zhongli",
      group: null,
      model: null,
      uniforms: createDeformUniforms(0.76),
      santaHat: null,
      cocoaProp: null,
      giftProp: null,
      // Roaming physics in CSS screen coords (x: 0..vw, y: 0..vh top-down where feet rest)
      x: Math.max(120, vw * 0.22),
      y: vh - 2,
      targetX: Math.max(120, vw * 0.28),
      targetY: vh - 2,
      ledgeId: "floor",
      jumping: false,
      jumpStartX: 0,
      jumpStartY: 0,
      jumpT: 0,
      jumpDur: 0.65,
      facing: 1, // 1 right, -1 left, 0 front
      nextWanderAt: 3.5,
      walking: false,
      dragging: false,
      falling: false,
      vx: 0,
      vy: 0,
      dragTilt: 0,
      landSquash: 0
    },
    wakamo: {
      id: "wakamo",
      group: null,
      model: null,
      uniforms: createDeformUniforms(1.12),
      haloMesh: null,
      eyesMesh: null,
      santaHat: null,
      cocoaProp: null,
      giftProp: null,
      x: Math.min(vw - 120, vw * 0.78),
      y: vh - 2,
      targetX: Math.min(vw - 120, vw * 0.72),
      targetY: vh - 2,
      ledgeId: "floor",
      jumping: false,
      jumpStartX: 0,
      jumpStartY: 0,
      jumpT: 0,
      jumpDur: 0.58,
      facing: -1,
      nextWanderAt: 2.2,
      walking: false,
      dragging: false,
      falling: false,
      vx: 0,
      vy: 0,
      dragTilt: 0,
      landSquash: 0,
      nextBlinkAt: 2.5
    }
  };

  // Drag & Drop state
  const dragState = {
    activeId: null,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    moved: false,
    notifiedDrag: false
  };

  function getTargetDpr() {
    const raw = window.devicePixelRatio || 1;
    if (config.quality === "low") return 1;
    if (config.quality === "medium") return Math.min(raw, 1.35);
    if (config.quality === "high") return Math.min(raw, 2);
    return Math.min(raw, 1.65);
  }

  /**
   * Scan every visible functional panel on the page so each panel acts as a walkable platform/road:
   * - Viewport bottom floor
   * - Main cards, collapsible panels, daily goal strip, stat boxes, alerts, remarks, reading/question panes
   */
  function scanLedges() {
    const found = [
      { id: "floor", minX: 90, maxX: Math.max(180, vw - 60), screenY: vh - 2, kind: "floor", autoSafe: true }
    ];

    const selector = [
      "main#app-root .card",
      "main#app-root .clean-details",
      "main#app-root .daily-goal-strip",
      "main#app-root .stat-box",
      "main#app-root .weak-alert",
      "main#app-root .remarks-box",
      "main#app-root .passage-pane",
      "main#app-root .question-pane"
    ].join(", ");

    const els = document.querySelectorAll(selector);
    let idx = 0;
    els.forEach((el) => {
      if (idx >= 18) return;
      const r = el.getBoundingClientRect();
      if (r.width < 140 || r.height < 36) return;
      if (r.top < 92 || r.top > vh - 36) return;

      const minX = Math.max(36, r.left + 32);
      const maxX = Math.min(vw - 36, r.right - 32);
      if (maxX - minX < 60) return;

      const screenY = Math.round(r.top) + 3;
      const dup = found.some(l => Math.abs(l.screenY - screenY) < 16 && Math.abs(l.minX - minX) < 35 && Math.abs(l.maxX - maxX) < 35);
      if (dup) return;

      // On practice views, keep autonomous roaming on outer toolbar/card/floor,
      // while manual Drag & Drop can still land on ANY functional panel!
      const isOuter = el.matches("main#app-root > .card.compact-bar") || !config.isPracticeView;
      found.push({
        id: `panel-${idx}`,
        minX,
        maxX,
        screenY,
        kind: "panel",
        autoSafe: isOuter
      });
      idx++;
    });

    found.sort((a, b) => a.screenY - b.screenY);
    ledges = found;

    for (const id of ["zhongli", "wakamo"]) {
      const a = actors[id];
      if (!a.jumping && !a.dragging && !a.falling) {
        const cur = ledges.find(l => l.id === a.ledgeId) || ledges.find(l => l.id === "floor") || ledges[0];
        if (cur) {
          a.ledgeId = cur.id;
          a.y = cur.screenY;
          a.targetY = cur.screenY;
          a.x = THREE.MathUtils.clamp(a.x, cur.minX, cur.maxX);
          a.targetX = THREE.MathUtils.clamp(a.targetX, cur.minX, cur.maxX);
        }
      }
    }
  }

  function pickNextRoamTarget(actor, nowSec) {
    if (ledges.length === 0) scanLedges();
    const isWakamo = actor.id === "wakamo";
    const other = actor.id === "wakamo" ? actors.zhongli : actors.wakamo;

    const autoLedges = ledges.filter(l => l.autoSafe);
    const pool = autoLedges.length > 0 ? autoLedges : ledges;
    const hopChance = config.isPracticeView ? 0.25 : 0.45;
    let nextLedge = ledges.find(l => l.id === actor.ledgeId) || pool[0];

    if (pool.length > 1 && Math.random() < hopChance) {
      const candidates = pool.filter(l => l.id !== actor.ledgeId);
      if (candidates.length > 0) {
        nextLedge = candidates[Math.floor(Math.random() * candidates.length)];
      }
    }

    // Pick a clean X on that ledge, avoiding overlapping the other mascot too closely
    let tx = nextLedge.minX + Math.random() * Math.max(10, nextLedge.maxX - nextLedge.minX);
    if (Math.abs(tx - other.x) < 75 && Math.abs(nextLedge.screenY - other.y) < 40) {
      tx = tx < vw * 0.5 ? Math.min(nextLedge.maxX, tx + 110) : Math.max(nextLedge.minX, tx - 110);
    }

    if (nextLedge.id !== actor.ledgeId) {
      // Smooth parabolic hop to the new ledge!
      actor.jumping = true;
      actor.jumpStartX = actor.x;
      actor.jumpStartY = actor.y;
      actor.targetX = tx;
      actor.targetY = nextLedge.screenY;
      actor.ledgeId = nextLedge.id;
      actor.jumpT = 0;
      actor.jumpDur = isWakamo ? 0.58 : 0.68;
      actor.facing = tx >= actor.x ? 1 : -1;
      actor.walking = false;
    } else {
      actor.targetX = tx;
      actor.targetY = nextLedge.screenY;
      actor.facing = tx >= actor.x ? 1 : -1;
      actor.walking = Math.abs(tx - actor.x) > 12;
    }

    actor.nextWanderAt = nowSec + (isWakamo ? 4.2 + Math.random() * 4.5 : 5.8 + Math.random() * 5.5);
  }

  function initRenderer(targetCanvas) {
    if (renderer) return true;
    canvasEl = targetCanvas;
    if (!canvasEl) return false;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        antialias: config.quality !== "low",
        alpha: true,
        powerPreference: "high-performance"
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      renderer.setPixelRatio(getTargetDpr());
      renderer.setSize(vw, vh, false);

      scene = new THREE.Scene();

      // Pixel-exact OrthographicCamera: X = 0..vw (left->right), Y = 0..vh (bottom->top)
      camera = new THREE.OrthographicCamera(0, vw, vh, 0, -400, 400);
      camera.position.set(0, 0, 220);
      camera.lookAt(0, 0, 0);

      ambientLight = new THREE.HemisphereLight(0xd8ecff, 0x2d3a55, 1.35);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xfff3dc, 1.35);
      keyLight.position.set(180, 340, 280);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x88ccff, 0.72);
      rimLight.position.set(-220, 180, -160);
      scene.add(rimLight);

      warmLight = new THREE.PointLight(0xffbe66, 0.9, 900);
      warmLight.position.set(vw * 0.5, vh * 0.5, 220);
      scene.add(warmLight);

      // Tiny transparent 3D Christmas tree tucked in bottom-left corner (zero frame!)
      cornerTree = createMiniCornerTree();
      scene.add(cornerTree);

      scanLedges();
      loadMascotModels();

      window.addEventListener("pointermove", onGlobalPointerMove, { passive: true });
      window.addEventListener("pointerdown", onGlobalPointerDown);
      window.addEventListener("pointerup", onGlobalPointerUp, { passive: true });
      window.addEventListener("pointercancel", onGlobalPointerUp, { passive: true });
      window.addEventListener("resize", handleResize, { passive: true });
      window.addEventListener("scroll", () => scanLedges(), { passive: true });

      startLoop();
      return true;
    } catch (err) {
      console.warn("WebGL unavailable for roaming mascots:", err);
      webglAvailable = false;
      return false;
    }
  }

  function loadTexture(loader, url) {
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = true;
    return tex;
  }

  async function loadMascotModels() {
    const gltfLoader = new GLTFLoader();
    const texLoader = new THREE.TextureLoader();

    // 1. Zhongli Chibi
    try {
      const zGltf = await gltfLoader.loadAsync("./assets/models/zhongli/zhongli.glb");
      const zGroup = new THREE.Group();
      zGroup.name = "actor_zhongli";

      const zModel = zGltf.scene;
      zModel.traverse((obj) => {
        if (obj.isMesh) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          const nextMats = mats.map((m) => {
            const texUrl = ZHONGLI_TEX[m.name];
            const mat = new THREE.MeshStandardMaterial({
              name: m.name,
              color: 0xffffff,
              roughness: 0.68,
              metalness: 0.05
            });
            if (texUrl) mat.map = loadTexture(texLoader, texUrl);
            else mat.color.setHex(m.name === "Material.004" ? 0x3b2c26 : 0xcfa45a);
            applyProceduralRigShader(mat, actors.zhongli.uniforms);
            return mat;
          });
          obj.material = nextMats.length === 1 ? nextMats[0] : nextMats;
          obj.userData.mascotId = "zhongli";
        }
      });

      zModel.rotation.y = Math.PI; // Face forward!
      zGroup.add(zModel);

      const zHat = createSantaHat(1.04);
      zHat.position.set(0.02, 1.44, 0.04);
      zHat.rotation.z = -0.14;
      zGroup.add(zHat);
      actors.zhongli.santaHat = zHat;

      const zCocoa = createHotCocoaProp();
      zCocoa.position.set(0.52, 0.48, 0.25);
      zGroup.add(zCocoa);
      actors.zhongli.cocoaProp = zCocoa;

      const zGift = createGiftBox(0xd49a3a, 0xc93b4b, 0.28);
      zGift.position.set(-0.52, 0, 0.25);
      zGroup.add(zGift);
      actors.zhongli.giftProp = zGift;

      scene.add(zGroup);
      actors.zhongli.group = zGroup;
      actors.zhongli.model = zModel;
    } catch (err) {
      console.warn("Failed to load Zhongli GLB:", err);
    }

    // 2. Wakamo
    try {
      const wGltf = await gltfLoader.loadAsync("./assets/models/wakamo/wakamo.glb");
      const wGroup = new THREE.Group();
      wGroup.name = "actor_wakamo";

      const wModel = wGltf.scene;
      wModel.traverse((obj) => {
        if (obj.isMesh) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          const matName = mats[0]?.name || "";
          if (matName === "Mask_Toggle" || obj.name.includes("Mask")) {
            obj.visible = false;
            return;
          }

          const nextMats = mats.map((m) => {
            const texUrl = WAKAMO_TEX[m.name];
            const isOutline = m.name === "Outline";
            const isMouth = m.name === "Mouth";
            const isEyes = m.name === "Eyes";
            const isTrans = m.name === "Body_Trans" || m.name === "Body_Trans_2" || m.name === "Halo" || isMouth || isEyes;
            const mat = new THREE.MeshStandardMaterial({
              name: m.name,
              color: isOutline ? 0x2a1b24 : 0xffffff,
              roughness: m.name === "Halo" ? 0.2 : 0.64,
              metalness: 0.04,
              transparent: isTrans,
              alphaTest: isMouth ? 0.35 : (isTrans ? 0.15 : 0),
              side: isTrans ? THREE.DoubleSide : THREE.FrontSide
            });
            if (texUrl) mat.map = loadTexture(texLoader, texUrl);
            if (isMouth) {
              mat.polygonOffset = true;
              mat.polygonOffsetFactor = -2;
            }
            if (m.name === "Halo") {
              mat.emissive = new THREE.Color(0xff5c7c);
              mat.emissiveIntensity = 0.55;
            }
            applyProceduralRigShader(mat, actors.wakamo.uniforms);
            return mat;
          });
          obj.material = nextMats.length === 1 ? nextMats[0] : nextMats;
          obj.userData.mascotId = "wakamo";

          if (obj.name.includes("Halo")) actors.wakamo.haloMesh = obj;
          if (obj.name.includes("Eyes")) actors.wakamo.eyesMesh = obj;
        }
      });

      wGroup.add(wModel);

      const wHat = createSantaHat(0.56);
      wHat.position.set(0.03, 1.38, 0.05);
      wHat.rotation.z = -0.18;
      wGroup.add(wHat);
      actors.wakamo.santaHat = wHat;

      const wCocoa = createHotCocoaProp();
      wCocoa.position.set(-0.46, 0.56, 0.25);
      wGroup.add(wCocoa);
      actors.wakamo.cocoaProp = wCocoa;

      const wGift = createGiftBox(0xe05260, 0xfff0c2, 0.26);
      wGift.position.set(0.48, 0, 0.25);
      wGroup.add(wGift);
      actors.wakamo.giftProp = wGift;

      scene.add(wGroup);
      actors.wakamo.group = wGroup;
      actors.wakamo.model = wModel;
    } catch (err) {
      console.warn("Failed to load Wakamo GLB:", err);
    }

    isLoaded = true;
    scanLedges();
    // Place Zhongli on top border of the first visible card (if any) and Wakamo on the bottom floor!
    if (ledges.length > 1) {
      const topCard = ledges[1];
      actors.zhongli.ledgeId = topCard.id;
      actors.zhongli.x = topCard.maxX - 75;
      actors.zhongli.y = topCard.screenY;
      actors.zhongli.targetX = actors.zhongli.x;
      actors.zhongli.targetY = topCard.screenY;
    }
    actors.wakamo.ledgeId = "floor";
    actors.wakamo.x = Math.min(vw - 120, vw * 0.82);
    actors.wakamo.y = vh - 2;
    actors.wakamo.targetX = actors.wakamo.x;
    actors.wakamo.targetY = vh - 2;

    syncVisibilityAndLayout();
  }

  function hitTestMascot(clientX, clientY) {
    if (!renderer || !camera || !scene || config.mascotMode === "hidden" || config.focusMode || config.minimized) {
      return null;
    }
    const ndc = new THREE.Vector2((clientX / vw) * 2 - 1, -(clientY / vh) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const targets = [];
    if (actors.wakamo.group?.visible) targets.push(actors.wakamo.group);
    if (actors.zhongli.group?.visible) targets.push(actors.zhongli.group);

    const hits = raycaster.intersectObjects(targets, true);
    if (hits.length > 0) {
      let cur = hits[0].object;
      while (cur) {
        if (cur.userData?.mascotId) return cur.userData.mascotId;
        cur = cur.parent;
      }
    }

    // Forgiving 2D screen-space bounding hit fallback for easy grabbing
    const s = charScalePx();
    for (const id of ["wakamo", "zhongli"]) {
      const a = actors[id];
      if (!a.group?.visible) continue;
      if (Math.abs(clientX - a.x) <= s * 0.8 && clientY >= a.y - s * 1.85 && clientY <= a.y + 12) {
        return id;
      }
    }
    return null;
  }

  function onGlobalPointerDown(e) {
    if (e.button !== 0) return;
    // Don't grab while interacting inside an open modal dialog or the corner control pill
    if (e.target?.closest?.("dialog, #mascot-quick-pill")) return;

    const hitId = hitTestMascot(e.clientX, e.clientY);
    if (!hitId) return;

    const a = actors[hitId];
    dragState.activeId = hitId;
    dragState.pointerId = e.pointerId;
    dragState.startX = e.clientX;
    dragState.startY = e.clientY;
    dragState.lastX = e.clientX;
    dragState.lastY = e.clientY;
    dragState.lastTime = performance.now();
    dragState.moved = false;
    dragState.notifiedDrag = false;

    a.jumping = false;
    a.walking = false;
    a.falling = false;
    a.vx = 0;
    a.vy = 0;
  }

  function onGlobalPointerMove(e) {
    mousePx.x = e.clientX;
    mousePx.y = e.clientY;

    if (dragState.activeId) {
      const a = actors[dragState.activeId];
      const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
      if (dist >= 6) {
        dragState.moved = true;
        if (!a.dragging) {
          a.dragging = true;
          document.body.style.userSelect = "none";
          document.body.style.cursor = "grabbing";
          if (!dragState.notifiedDrag) {
            dragState.notifiedDrag = true;
            onMascotDrag?.(dragState.activeId);
          }
        }
      }

      if (a.dragging) {
        const now = performance.now();
        const dt = Math.max(0.008, (now - dragState.lastTime) / 1000);
        const rawVx = (e.clientX - dragState.lastX) / dt;
        a.vx = THREE.MathUtils.clamp(a.vx * 0.55 + rawVx * 0.45, -460, 460);
        a.dragTilt = THREE.MathUtils.clamp(-a.vx / 520, -0.55, 0.55);

        const s = charScalePx();
        a.x = THREE.MathUtils.clamp(e.clientX, 34, vw - 34);
        a.y = THREE.MathUtils.clamp(e.clientY + s * 0.85, s * 1.1, vh - 2);
        a.targetX = a.x;
        a.targetY = a.y;

        dragState.lastX = e.clientX;
        dragState.lastY = e.clientY;
        dragState.lastTime = now;
      }
      return;
    }

    const interactive = e.target?.closest?.("a, button, input, select, textarea, label, dialog, summary");
    if (!interactive && hitTestMascot(e.clientX, e.clientY)) {
      if (document.body.style.cursor !== "grab") document.body.style.cursor = "grab";
    } else if (document.body.style.cursor === "grab") {
      document.body.style.cursor = "";
    }
  }

  function onGlobalPointerUp() {
    if (!dragState.activeId) return;
    const id = dragState.activeId;
    const a = actors[id];
    const wasDragged = dragState.moved && a.dragging;

    dragState.activeId = null;
    dragState.pointerId = null;
    document.body.style.userSelect = "";
    document.body.style.cursor = "";

    if (!wasDragged) {
      a.dragging = false;
      onMascotClick?.(id);
      return;
    }

    a.dragging = false;
    a.falling = true;
    a.vy = 40;
    a.vx *= 0.45;
    scanLedges();
  }

  function handleResize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    if (!renderer || !camera) return;
    camera.left = 0;
    camera.right = vw;
    camera.top = vh;
    camera.bottom = 0;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(getTargetDpr());
    renderer.setSize(vw, vh, false);
    scanLedges();
    syncVisibilityAndLayout();
  }

  function syncVisibilityAndLayout() {
    if (!scene) return;
    const hideAll = config.mascotMode === "hidden" || config.focusMode || config.minimized;
    const showZ = !hideAll && (config.mascotMode === "both" || config.mascotMode === "zhongli");
    const showW = !hideAll && (config.mascotMode === "both" || config.mascotMode === "wakamo");
    const s = charScalePx();

    if (actors.zhongli.group) {
      actors.zhongli.group.visible = showZ;
      actors.zhongli.group.scale.setScalar(s);
    }
    if (actors.wakamo.group) {
      actors.wakamo.group.visible = showW;
      actors.wakamo.group.scale.setScalar(s);
    }

    const acc = config.isChristmas ? config.accessory : "none";
    for (const id of ["zhongli", "wakamo"]) {
      const a = actors[id];
      if (a.santaHat) a.santaHat.visible = acc === "santa";
      if (a.cocoaProp) a.cocoaProp.visible = acc === "cocoa";
      if (a.giftProp) a.giftProp.visible = acc === "gift";
    }

    if (cornerTree) {
      cornerTree.visible = config.isChristmas && !config.focusMode && vw >= 768;
      cornerTree.scale.setScalar(48);
      cornerTree.position.set(44, 2, -30);
    }

    if (ambientLight && warmLight) {
      ambientLight.intensity = config.isDark ? 1.3 : 1.55;
      warmLight.intensity = config.isDark ? 1.0 : 0.65;
    }

    if (canvasEl) {
      canvasEl.style.opacity = hideAll && !(cornerTree?.visible) ? "0" : "1";
    }
  }

  function animateActor(id, t, dt) {
    const a = actors[id];
    if (!a.group || !a.group.visible) return;
    const ctrlState = controller?.getState(id) || { state: "idle" };
    const st = ctrlState.state || "idle";
    const isWakamo = id === "wakamo";
    const energy = isWakamo ? 1.2 : 0.85;
    const phaseOffset = isWakamo ? 1.8 : 0;
    const s = charScalePx();

    // Autonomous roaming along web ledges when idle / walking (paused while dragged or falling)
    const canRoam = !a.dragging && !a.falling && (st === "idle" || st === "walking" || st === "playing_snow");
    if (canRoam && !a.jumping && t >= a.nextWanderAt) {
      pickNextRoamTarget(a, t);
    }

    a.landSquash *= Math.max(0, 1 - dt * 9);
    if (!a.dragging) a.dragTilt *= Math.max(0, 1 - dt * 8);

    // Update position (dragged OR gravity fall OR parabolic hop OR smooth walk along ledge)
    let hopArcPx = 0;
    if (a.dragging) {
      // Driven by pointermove
    } else if (a.falling) {
      const prevY = a.y;
      a.vy += 1650 * dt;
      a.x = THREE.MathUtils.clamp(a.x + a.vx * dt, 36, vw - 36);
      a.y += a.vy * dt;
      a.vx *= Math.max(0, 1 - dt * 2.5);

      let landed = null;
      for (const l of ledges) {
        if (a.x >= l.minX - 18 && a.x <= l.maxX + 18 && prevY <= l.screenY + 12 && a.y >= l.screenY) {
          landed = l;
          break;
        }
      }
      if (!landed && a.y >= vh - 2) {
        landed = ledges.find(l => l.id === "floor") || { id: "floor", minX: 40, maxX: vw - 40, screenY: vh - 2 };
      }

      if (landed) {
        a.falling = false;
        a.y = landed.screenY;
        a.x = THREE.MathUtils.clamp(a.x, landed.minX, landed.maxX);
        a.targetX = a.x;
        a.targetY = a.y;
        a.ledgeId = landed.id;
        a.vx = 0;
        a.vy = 0;
        a.landSquash = 0.55;
        a.nextWanderAt = t + 3.2 + Math.random() * 3.0;
      }
    } else if (a.jumping) {
      a.jumpT += dt / a.jumpDur;
      if (a.jumpT >= 1) {
        a.jumpT = 1;
        a.jumping = false;
        a.x = a.targetX;
        a.y = a.targetY;
      } else {
        const p = a.jumpT;
        const ease = p * p * (3 - 2 * p);
        a.x = a.jumpStartX + (a.targetX - a.jumpStartX) * ease;
        a.y = a.jumpStartY + (a.targetY - a.jumpStartY) * ease;
        // Parabolic upward arc in pixels
        hopArcPx = Math.sin(p * Math.PI) * 68;
      }
    } else if (a.walking) {
      const dx = a.targetX - a.x;
      const speed = isWakamo ? 95 : 68; // Wakamo trots faster; Zhongli strolls calmly
      if (Math.abs(dx) <= speed * dt + 2) {
        a.x = a.targetX;
        a.walking = false;
      } else {
        a.x += Math.sign(dx) * speed * dt;
        a.facing = Math.sign(dx);
      }
    }

    // Map CSS screen coords -> Orthographic world coords (bottom-up Y)
    const worldX = a.x;
    const worldY = vh - a.y + hopArcPx;

    // Look toward mouse cursor relative to character's head
    const headScreenY = a.y - s * 1.1;
    const relMouseX = THREE.MathUtils.clamp((mousePx.x - a.x) / 360, -1, 1);
    const relMouseY = THREE.MathUtils.clamp((mousePx.y - headScreenY) / 300, -1, 1);

    let breath = Math.sin(t * (isWakamo ? 2.4 : 1.75) + phaseOffset);
    let headPitch = relMouseY * 0.16;
    let headYaw = relMouseX * 0.34;
    let headRoll = 0;
    let leanX = 0;
    let twistY = 0;
    let leanZ = 0;
    let squash = 0;
    let bouncePx = 0;
    let rotY = a.walking || a.jumping ? a.facing * 0.52 : relMouseX * 0.18;

    if (a.dragging) {
      squash = -0.18 + Math.sin(t * 14) * 0.06;
      leanX = a.dragTilt * 1.4 + Math.sin(t * 10) * 0.14;
      headRoll = a.dragTilt * 0.9 + Math.sin(t * 8) * 0.16;
      twistY = Math.sin(t * 9) * 0.25;
      rotY = Math.sin(t * 5) * 0.35;
    } else if (a.falling) {
      squash = -0.22;
      headPitch = -0.18;
      headRoll = Math.sin(t * 12) * 0.14;
    } else if (a.jumping) {
      squash = a.jumpT < 0.25 ? -0.26 : a.jumpT > 0.8 ? 0.26 : -0.1;
      headPitch = -0.14;
    } else if (a.walking) {
      bouncePx = Math.abs(Math.sin(t * (isWakamo ? 9.5 : 7.2))) * 7;
      leanX = Math.sin(t * (isWakamo ? 9.5 : 7.2)) * 0.18;
      twistY = Math.sin(t * (isWakamo ? 9.5 : 7.2)) * 0.22;
      headRoll = Math.sin(t * 4.2) * 0.07;
    } else {
      switch (st) {
        case "greeting":
          bouncePx = Math.abs(Math.sin(t * 5.0)) * 9 * energy;
          headPitch = Math.sin(t * 5.2) * 0.14;
          headRoll = Math.sin(t * 4.0) * 0.14;
          squash = Math.sin(t * 9.0) * 0.16;
          break;
        case "happy":
          bouncePx = Math.abs(Math.sin(t * 6.8)) * 14 * energy;
          squash = Math.cos(t * 6.8) * 0.22;
          headRoll = Math.sin(t * 4.5) * 0.14;
          break;
        case "celebrating":
          bouncePx = Math.abs(Math.sin(t * 8.0)) * 20 * energy;
          squash = Math.cos(t * 8.0) * 0.28;
          rotY = Math.sin(t * 5.0) * 0.65;
          headRoll = Math.sin(t * 6.4) * 0.18;
          break;
        case "encouraging":
          headPitch = Math.sin(t * 3.4) * 0.16;
          headRoll = 0.12;
          leanZ = 0.14;
          break;
        case "thinking":
        case "studying":
          headRoll = isWakamo ? -0.16 : 0.14;
          headPitch = 0.1;
          break;
        case "sitting":
          bouncePx = -8;
          squash = 0.22;
          headRoll = Math.sin(t * 1.2 + phaseOffset) * 0.08;
          break;
        case "sleeping":
          bouncePx = -10;
          squash = 0.28;
          breath = Math.sin(t * 1.05 + phaseOffset) * 1.3;
          headPitch = 0.26 + Math.sin(t * 1.05) * 0.05;
          headYaw = 0;
          headRoll = isWakamo ? 0.18 : -0.16;
          break;
        case "interacting":
          bouncePx = Math.abs(Math.sin(t * 6.2)) * 12;
          headRoll = Math.sin(t * 6.2) * 0.18;
          twistY = Math.sin(t * 6.2) * 0.24;
          break;
        default:
          headRoll = Math.sin(t * 0.9 + phaseOffset) * 0.055;
          leanX = Math.sin(t * 0.8 + phaseOffset) * 0.04;
          break;
      }
    }

    const lerpK = Math.min(1, dt * 7.5);
    a.uniforms.uBreath.value = breath;
    a.uniforms.uHeadRot.value.x += (headPitch - a.uniforms.uHeadRot.value.x) * lerpK;
    a.uniforms.uHeadRot.value.y += (headYaw - a.uniforms.uHeadRot.value.y) * lerpK;
    a.uniforms.uHeadRot.value.z += (headRoll - a.uniforms.uHeadRot.value.z) * lerpK;
    a.uniforms.uBodyLean.value.x += (leanX - a.uniforms.uBodyLean.value.x) * lerpK;
    a.uniforms.uBodyLean.value.y += (twistY - a.uniforms.uBodyLean.value.y) * lerpK;
    a.uniforms.uBodyLean.value.z += (leanZ - a.uniforms.uBodyLean.value.z) * lerpK;
    a.uniforms.uSquash.value += (squash + a.landSquash - a.uniforms.uSquash.value) * lerpK;

    a.group.position.set(worldX, worldY + bouncePx, isWakamo ? 20 : 10);
    a.group.rotation.y += (rotY - a.group.rotation.y) * lerpK;

    if (a.santaHat && a.santaHat.visible) {
      a.santaHat.rotation.x = a.uniforms.uHeadRot.value.x * 0.7;
      a.santaHat.rotation.y = a.uniforms.uHeadRot.value.y * 0.7;
      a.santaHat.rotation.z = (isWakamo ? -0.18 : -0.14) + a.uniforms.uHeadRot.value.z * 0.8;
    }

    if (a.cocoaProp?.visible && a.cocoaProp.userData.steamGroup) {
      a.cocoaProp.userData.steamGroup.children.forEach((puff) => {
        const p = (t * 0.8 + puff.userData.phase) % 1;
        puff.position.y = p * 0.28;
        puff.position.x = Math.sin(t * 2 + puff.userData.phase) * 0.03;
        puff.scale.setScalar(0.7 + p * 0.9);
        puff.material.opacity = (1 - p) * 0.45;
      });
    }

    if (isWakamo) {
      if (a.haloMesh) {
        a.haloMesh.position.y = Math.sin(t * 2.6) * 0.024;
        a.haloMesh.rotation.y = Math.sin(t * 1.1) * 0.22 + (st === "celebrating" ? t * 2.5 : 0);
      }
      if (a.eyesMesh) {
        if (st === "sleeping") {
          a.eyesMesh.scale.y = 0.15;
        } else if (t >= a.nextBlinkAt) {
          const blinkElapsed = t - a.nextBlinkAt;
          if (blinkElapsed < 0.14) {
            a.eyesMesh.scale.y = 0.15 + Math.abs(blinkElapsed - 0.07) * 12;
          } else {
            a.eyesMesh.scale.y = 1;
            a.nextBlinkAt = t + 3.2 + Math.random() * 3.0;
          }
        }
      }
    }
  }

  function renderFrame() {
    rafId = requestAnimationFrame(renderFrame);

    const hideAll = config.mascotMode === "hidden" || config.focusMode || config.minimized;
    const shouldSkip = document.hidden || config.paused || (hideAll && !cornerTree?.visible) || !renderer;

    if (shouldSkip) {
      clock.getDelta();
      return;
    }

    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    // Rescan DOM ledges every 1.2s in case layout changed
    if (t - lastLedgeScan > 1.2) {
      lastLedgeScan = t;
      scanLedges();
    }

    if (isLoaded) {
      animateActor("zhongli", t, dt);
      animateActor("wakamo", t, dt);
    }

    if (cornerTree?.visible) {
      if (cornerTree.userData.star) {
        cornerTree.userData.star.rotation.y = t * 0.9;
        cornerTree.userData.star.scale.setScalar(0.95 + Math.sin(t * 3.1) * 0.08);
      }
      if (cornerTree.userData.ornaments) {
        cornerTree.userData.ornaments.forEach((ball) => {
          ball.material.emissiveIntensity = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.6 + ball.userData.phase));
        });
      }
    }

    renderer.render(scene, camera);

    // Report live screen positions so speech bubbles follow mascots anywhere on the page!
    if (onPositionsUpdate) {
      const s = charScalePx();
      onPositionsUpdate({
        zhongli: { x: actors.zhongli.x, topY: actors.zhongli.y - s * 1.68, visible: Boolean(actors.zhongli.group?.visible) },
        wakamo: { x: actors.wakamo.x, topY: actors.wakamo.y - s * 1.76, visible: Boolean(actors.wakamo.group?.visible) }
      });
    }

    fpsFrames++;
    const now = performance.now();
    if (now - fpsLastCheck >= 1000) {
      currentFps = Math.round((fpsFrames * 1000) / (now - fpsLastCheck));
      fpsFrames = 0;
      fpsLastCheck = now;
    }
  }

  function startLoop() {
    if (rafId) return;
    clock = new THREE.Clock();
    rafId = requestAnimationFrame(renderFrame);
  }

  function mountOverlay(targetCanvas) {
    if (!webglAvailable) return;
    if (!renderer) initRenderer(targetCanvas);
    scanLedges();
    syncVisibilityAndLayout();
  }

  function configure(next = {}) {
    config = { ...config, ...next };
    scanLedges();
    syncVisibilityAndLayout();
  }

  return {
    mountOverlay,
    configure,
    rescanLedges: scanLedges,
    getPerfStats: () => ({
      fps: currentFps,
      webglAvailable,
      loaded: isLoaded,
      drawCalls: renderer?.info?.render?.calls ?? 0,
      triangles: renderer?.info?.render?.triangles ?? 0
    }),
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onGlobalPointerMove);
      window.removeEventListener("pointerdown", onGlobalPointerDown);
      window.removeEventListener("pointerup", onGlobalPointerUp);
      window.removeEventListener("pointercancel", onGlobalPointerUp);
      window.removeEventListener("resize", handleResize);
      if (renderer) renderer.dispose();
    }
  };
}
