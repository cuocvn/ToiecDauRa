/**
 * Interactive 3D Mascot & Cozy Winter Diorama Engine (Three.js)
 *
 * Asset Honesty & Procedural Animation Architecture:
 * - Both Zhongli Chibi (zhh.fbx -> zhongli.glb) and Wakamo (CH0175.obj -> wakamo.glb)
 *   are static 3D meshes with 0 bones, 0 animation clips, and 0 morph targets in their source files.
 * - Rather than only bouncing/spinning the whole rigid mesh, we apply a GPU vertex-zone
 *   procedural deformation shader (onBeforeCompile) weighted smoothly by normalized Y-height:
 *     * Head zone (y > 0.56): head nod, head shake, curious head tilt, sleepy droop, mouse cursor tracking
 *     * Torso zone (0.24..0.60): chest breathing, forward study lean, walking hip sway & twist
 *     * Whole body: weighted squash-and-stretch on jumps/celebrations, stride bob, sit posture
 *   Plus independent sub-mesh animation on Wakamo's Halo (floating & rotating) and Eyes (natural blinking),
 *   and 3D Christmas accessories (Santa hat synced to head tilt, hot cocoa mug with steam, gift box).
 * - Single shared WebGLRenderer moved smoothly between Hub Window Stage and Floating Companion Dock.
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
    uHeadRot: { value: new THREE.Vector3(0, 0, 0) }, // pitch, yaw, roll
    uBodyLean: { value: new THREE.Vector3(0, 0, 0) }, // leanX, twistY, leanZ
    uSquash: { value: 0 } // >0 squash, <0 stretch
  };
}

/**
 * Injects smooth height-weighted GPU vertex deformation into MeshStandardMaterial
 * so static meshes gain organic head-tilt, nod, shake, cursor-look, breathing, and sway.
 */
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
        // 1. Weighted squash & stretch anchored at feet (y = 0)
        float sqY = 1.0 - uSquash * 0.14;
        float sqXZ = 1.0 + uSquash * 0.08;
        transformed.y *= sqY;
        transformed.xz *= sqXZ;

        // 2. Soft breathing expansion in chest region
        float chestW = smoothstep(0.25, 0.55, h) * (1.0 - smoothstep(0.65, 1.05, h));
        transformed.xz *= (1.0 + uBreath * 0.025 * chestW);
        transformed.y += uBreath * 0.015 * smoothstep(0.15, 0.65, h);

        // 3. Head-zone pitch/yaw/roll (nod, shake, tilt, cursor look)
        float headW = smoothstep(uHeadStartY - 0.18, uHeadStartY + 0.14, h);
        if (headW > 0.001) {
          vec3 pivot = vec3(0.0, uHeadStartY, 0.0);
          vec3 rel = transformed - pivot;
          rel.yz = rot2d(uHeadRot.x * headW) * rel.yz;
          rel.xz = rot2d(uHeadRot.y * headW) * rel.xz;
          rel.xy = rot2d(uHeadRot.z * headW) * rel.xy;
          transformed = pivot + rel;
        }

        // 4. Torso lean & twist (walking sway, cheerful lean, sleepy droop)
        float bodyW = smoothstep(0.08, 0.85, h);
        transformed.xz = rot2d(uBodyLean.y * bodyW) * transformed.xz;
        transformed.x += uBodyLean.x * bodyW * h * 0.14;
        transformed.z += uBodyLean.z * bodyW * h * 0.14;
        `
      );
  };
  material.customProgramCacheKey = () => "cozy_procedural_rig_v1";
  material.needsUpdate = true;
}

/** Build a cute 3D Santa Hat group */
function createSantaHat(scale = 1) {
  const group = new THREE.Group();
  const trimGeo = new THREE.TorusGeometry(0.22 * scale, 0.062 * scale, 10, 22);
  const fluffMat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.9, metalness: 0 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xd63646, roughness: 0.72, metalness: 0.04 });

  const trim = new THREE.Mesh(trimGeo, fluffMat);
  trim.rotation.x = Math.PI / 2;
  group.add(trim);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.21 * scale, 0.42 * scale, 18), redMat);
  cone.position.set(0.03 * scale, 0.2 * scale, -0.02 * scale);
  cone.rotation.z = -0.22;
  group.add(cone);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.072 * scale, 12, 12), fluffMat);
  pom.position.set(0.12 * scale, 0.41 * scale, -0.04 * scale);
  group.add(pom);

  return group;
}

/** Build a cozy 3D Hot Cocoa Mug with animated steam puffs */
function createHotCocoaProp() {
  const group = new THREE.Group();
  const mugMat = new THREE.MeshStandardMaterial({ color: 0xd64550, roughness: 0.45, metalness: 0.08 });
  const cocoaMat = new THREE.MeshStandardMaterial({ color: 0x4a2c1d, roughness: 0.35 });
  const foamMat = new THREE.MeshStandardMaterial({ color: 0xfff7e8, roughness: 0.85 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.2, 16), mugMat);
  body.position.y = 0.1;
  group.add(body);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 14, Math.PI), mugMat);
  handle.position.set(0.11, 0.1, 0);
  handle.rotation.z = -Math.PI / 2;
  group.add(handle);

  const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.098, 14), cocoaMat);
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.y = 0.185;
  group.add(liquid);

  // Cute mini marshmallows
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.025, 8), foamMat);
    m.position.set((i - 1) * 0.035, 0.195, (i % 2 === 0 ? 0.02 : -0.025));
    group.add(m);
  }

  // Steam puffs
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

/** Build a cute 3D Christmas Gift Box */
function createGiftBox(boxColor = 0xc93b4b, ribbonColor = 0xf2be63, size = 0.28) {
  const group = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.55 });
  const ribMat = new THREE.MeshStandardMaterial({ color: ribbonColor, roughness: 0.35, metalness: 0.25 });

  const box = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.88, size), boxMat);
  box.position.y = size * 0.44;
  group.add(box);

  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(size * 1.04, size * 0.92, size * 0.18), ribMat);
  rib1.position.y = size * 0.44;
  group.add(rib1);

  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.18, size * 0.92, size * 1.04), ribMat);
  rib2.position.y = size * 0.44;
  group.add(rib2);

  const bow1 = new THREE.Mesh(new THREE.TorusGeometry(size * 0.16, size * 0.04, 8, 14), ribMat);
  bow1.position.set(-size * 0.12, size * 0.92, 0);
  bow1.rotation.y = 0.4;
  group.add(bow1);

  const bow2 = new THREE.Mesh(new THREE.TorusGeometry(size * 0.16, size * 0.04, 8, 14), ribMat);
  bow2.position.set(size * 0.12, size * 0.92, 0);
  bow2.rotation.y = -0.4;
  group.add(bow2);

  return group;
}

/** Build a cozy 3D Christmas Tree with glowing star and twinkling ornaments */
function createChristmasTree() {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x1d6b52, roughness: 0.78 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xeef6ff, roughness: 0.85 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.35, 10), trunkMat);
  trunk.position.y = 0.175;
  tree.add(trunk);

  const tiers = [
    { r: 0.62, h: 0.75, y: 0.65 },
    { r: 0.48, h: 0.68, y: 1.12 },
    { r: 0.33, h: 0.56, y: 1.54 }
  ];
  tiers.forEach(t => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 14), pineMat);
    cone.position.y = t.y;
    tree.add(cone);

    // Subtle snow rim on each tier
    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(t.r * 0.58, t.h * 0.36, 12), snowMat);
    snowCap.position.y = t.y + t.h * 0.32;
    tree.add(snowCap);
  });

  // Glowing golden star on top
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffd573,
    emissive: 0xf2b441,
    emissiveIntensity: 0.9,
    roughness: 0.25
  });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), starMat);
  star.position.y = 1.92;
  tree.add(star);
  tree.userData.star = star;

  // Ornaments
  const ornaments = [];
  const ornColors = [0xf2be63, 0xe05260, 0x8ad4f8, 0xfff2c6];
  for (let i = 0; i < 12; i++) {
    const tierIdx = i < 5 ? 0 : i < 9 ? 1 : 2;
    const t = tiers[tierIdx];
    const angle = (i * 2.35) + tierIdx;
    const radius = t.r * 0.74;
    const mat = new THREE.MeshStandardMaterial({
      color: ornColors[i % ornColors.length],
      emissive: ornColors[i % ornColors.length],
      emissiveIntensity: 0.45,
      roughness: 0.25
    });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), mat);
    ball.position.set(Math.cos(angle) * radius, t.y - t.h * 0.18 + (i % 2) * 0.14, Math.sin(angle) * radius);
    ball.userData.phase = i * 0.8;
    tree.add(ball);
    ornaments.push(ball);
  }
  tree.userData.ornaments = ornaments;
  return tree;
}

export function createMascotEngine({ controller, onMascotClick }) {
  let renderer = null;
  let scene = null;
  let camera = null;
  let clock = new THREE.Clock();
  let rafId = null;
  let isLoaded = false;
  let webglAvailable = true;
  let currentMountEl = null;
  let isHubStage = true;

  let config = {
    mascotMode: "both", // both | zhongli | wakamo | hidden
    accessory: "santa", // santa | cocoa | gift | none
    quality: "auto", // auto | high | medium | low
    paused: false,
    minimized: false,
    isDark: true,
    isChristmas: true,
    focusMode: false
  };

  // Performance telemetry
  let fpsFrames = 0;
  let fpsLastCheck = performance.now();
  let currentFps = 60;

  // Mouse normalized (-1..1) for smooth cursor head-tracking
  const mouse = new THREE.Vector2(0, 0);
  const raycaster = new THREE.Raycaster();

  // Scene objects
  let dioramaGroup = null;
  let treeObj = null;
  let snowPoints = null;
  let warmLight = null;
  let ambientLight = null;

  const actors = {
    zhongli: {
      group: null,
      model: null,
      uniforms: createDeformUniforms(0.76),
      santaHat: null,
      cocoaProp: null,
      giftProp: null,
      baseX: -0.76,
      curX: -0.76,
      state: "greeting",
      hitMesh: null
    },
    wakamo: {
      group: null,
      model: null,
      uniforms: createDeformUniforms(1.12),
      haloMesh: null,
      eyesMesh: null,
      santaHat: null,
      cocoaProp: null,
      giftProp: null,
      baseX: 0.76,
      curX: 0.76,
      state: "greeting",
      nextBlinkAt: 2.5,
      hitMesh: null
    }
  };

  function getTargetDpr() {
    const raw = window.devicePixelRatio || 1;
    if (config.quality === "low") return 1;
    if (config.quality === "medium") return Math.min(raw, 1.35);
    if (config.quality === "high") return Math.min(raw, 2);
    return Math.min(raw, 1.65);
  }

  function initRenderer() {
    if (renderer) return true;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: config.quality !== "low",
        alpha: true,
        powerPreference: "high-performance"
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(getTargetDpr());

      scene = new THREE.Scene();

      camera = new THREE.PerspectiveCamera(34, 1.4, 0.1, 40);
      camera.position.set(0, 1.25, 4.35);
      camera.lookAt(0, 0.82, 0);

      // Lighting: cozy warm lantern + cool winter sky fill
      ambientLight = new THREE.HemisphereLight(0xcbe5ff, 0x263147, 1.25);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.35);
      keyLight.position.set(2.4, 4.2, 3.6);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x88ccff, 0.75);
      rimLight.position.set(-2.8, 2.4, -2.5);
      scene.add(rimLight);

      warmLight = new THREE.PointLight(0xffb85c, 1.2, 7.5);
      warmLight.position.set(0, 1.6, 1.4);
      scene.add(warmLight);

      buildWinterDiorama();
      loadMascotModels();

      // Pointer listeners for cursor tracking & mascot click
      window.addEventListener("mousemove", onGlobalMouseMove, { passive: true });
      renderer.domElement.addEventListener("click", onCanvasClick);
      window.addEventListener("resize", handleResize, { passive: true });

      startLoop();
      return true;
    } catch (err) {
      console.warn("WebGL unavailable, falling back to 2D mascot view:", err);
      webglAvailable = false;
      return false;
    }
  }

  function buildWinterDiorama() {
    dioramaGroup = new THREE.Group();

    // Snowy circular winter platform
    const snowFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(1.95, 2.08, 0.16, 32),
      new THREE.MeshStandardMaterial({ color: 0xeaf4ff, roughness: 0.88, metalness: 0.02 })
    );
    snowFloor.position.y = -0.08;
    dioramaGroup.add(snowFloor);

    // Subtle wooden windowsill rim under the snow
    const woodBase = new THREE.Mesh(
      new THREE.CylinderGeometry(2.08, 2.12, 0.1, 32),
      new THREE.MeshStandardMaterial({ color: 0x4b3428, roughness: 0.8 })
    );
    woodBase.position.y = -0.2;
    dioramaGroup.add(woodBase);

    // Christmas Tree in back-center
    treeObj = createChristmasTree();
    treeObj.position.set(0, 0, -0.82);
    treeObj.scale.setScalar(0.95);
    dioramaGroup.add(treeObj);

    // Gift boxes near tree
    const gift1 = createGiftBox(0xc93b4b, 0xf2be63, 0.30);
    gift1.position.set(-0.46, 0, -0.52);
    gift1.rotation.y = 0.4;
    dioramaGroup.add(gift1);

    const gift2 = createGiftBox(0x227c63, 0xfff2c6, 0.24);
    gift2.position.set(0.45, 0, -0.56);
    gift2.rotation.y = -0.35;
    dioramaGroup.add(gift2);

    // 3D Snow particles inside diorama
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 4.4;
      positions[i * 3 + 1] = Math.random() * 2.8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3.0;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const snowMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.048,
      transparent: true,
      opacity: 0.78
    });
    snowPoints = new THREE.Points(snowGeo, snowMat);
    dioramaGroup.add(snowPoints);

    scene.add(dioramaGroup);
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

    // 1. Load Zhongli Chibi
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
            if (texUrl) {
              mat.map = loadTexture(texLoader, texUrl);
            } else {
              // Subtle warm dark brown/gold fallback for unmapped detail sub-materials
              mat.color.setHex(m.name === "Material.004" ? 0x3b2c26 : 0xcfa45a);
            }
            applyProceduralRigShader(mat, actors.zhongli.uniforms);
            return mat;
          });
          obj.material = nextMats.length === 1 ? nextMats[0] : nextMats;
          obj.userData.mascotId = "zhongli";
        }
      });

      zModel.rotation.y = Math.PI;
      zGroup.add(zModel);

      // Santa Hat for Zhongli Chibi (chibi head is wide & adorable)
      const zHat = createSantaHat(1.06);
      zHat.position.set(0.02, 1.44, 0.04);
      zHat.rotation.z = -0.14;
      zGroup.add(zHat);
      actors.zhongli.santaHat = zHat;

      // Hot Cocoa Prop beside Zhongli
      const zCocoa = createHotCocoaProp();
      zCocoa.position.set(0.46, 0.56, 0.34);
      zGroup.add(zCocoa);
      actors.zhongli.cocoaProp = zCocoa;

      // Gift Box beside Zhongli
      const zGift = createGiftBox(0xd49a3a, 0xc93b4b, 0.28);
      zGift.position.set(-0.48, 0, 0.35);
      zGroup.add(zGift);
      actors.zhongli.giftProp = zGift;

      zGroup.position.set(actors.zhongli.baseX, 0, 0.25);
      zGroup.rotation.y = 0.22;
      scene.add(zGroup);

      actors.zhongli.group = zGroup;
      actors.zhongli.model = zModel;
    } catch (err) {
      console.warn("Failed to load Zhongli GLB:", err);
    }

    // 2. Load Wakamo
    try {
      const wGltf = await gltfLoader.loadAsync("./assets/models/wakamo/wakamo.glb");
      const wGroup = new THREE.Group();
      wGroup.name = "actor_wakamo";

      const wModel = wGltf.scene;
      wModel.traverse((obj) => {
        if (obj.isMesh) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          const matName = mats[0]?.name || "";

          // Hide Mask_Toggle (Tr 1.0 in original MTL) so Wakamo's cute face is visible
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
            if (texUrl) {
              mat.map = loadTexture(texLoader, texUrl);
            }
            if (isMouth) {
              // Ensure mouth decal sits cleanly over face without dark backing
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

      // Santa Hat for Wakamo (tucked neatly on crown below halo, between fox ears)
      const wHat = createSantaHat(0.56);
      wHat.position.set(0.03, 1.38, 0.05);
      wHat.rotation.z = -0.18;
      wGroup.add(wHat);
      actors.wakamo.santaHat = wHat;

      // Hot Cocoa Prop
      const wCocoa = createHotCocoaProp();
      wCocoa.position.set(-0.42, 0.62, 0.32);
      wGroup.add(wCocoa);
      actors.wakamo.cocoaProp = wCocoa;

      // Gift Box
      const wGift = createGiftBox(0xe05260, 0xfff0c2, 0.26);
      wGift.position.set(0.45, 0, 0.34);
      wGroup.add(wGift);
      actors.wakamo.giftProp = wGift;

      wGroup.position.set(actors.wakamo.baseX, 0, 0.25);
      wGroup.rotation.y = -0.22;
      scene.add(wGroup);

      actors.wakamo.group = wGroup;
      actors.wakamo.model = wModel;
    } catch (err) {
      console.warn("Failed to load Wakamo GLB:", err);
    }

    isLoaded = true;
    syncVisibilityAndLayout();
  }

  function onGlobalMouseMove(e) {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  function onCanvasClick(e) {
    if (!renderer || !camera || !scene) return;
    const rect = renderer.domElement.getBoundingClientRect();
    const clickPos = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(clickPos, camera);
    const targets = [];
    if (actors.zhongli.group?.visible) targets.push(actors.zhongli.group);
    if (actors.wakamo.group?.visible) targets.push(actors.wakamo.group);

    const hits = raycaster.intersectObjects(targets, true);
    let hitId = null;
    if (hits.length > 0) {
      let cur = hits[0].object;
      while (cur) {
        if (cur.userData?.mascotId) {
          hitId = cur.userData.mascotId;
          break;
        }
        cur = cur.parent;
      }
    }
    if (!hitId) {
      // Fallback: left half -> zhongli, right half -> wakamo (if both visible)
      if (config.mascotMode === "zhongli") hitId = "zhongli";
      else if (config.mascotMode === "wakamo") hitId = "wakamo";
      else hitId = clickPos.x < 0 ? "zhongli" : "wakamo";
    }
    onMascotClick?.(hitId);
  }

  function handleResize() {
    if (!renderer || !camera || !currentMountEl) return;
    const w = currentMountEl.clientWidth || 320;
    const h = currentMountEl.clientHeight || 260;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(getTargetDpr());
    renderer.setSize(w, h, false);
  }

  function syncVisibilityAndLayout() {
    if (!scene) return;
    const showZ = config.mascotMode === "both" || config.mascotMode === "zhongli";
    const showW = config.mascotMode === "both" || config.mascotMode === "wakamo";

    if (actors.zhongli.group) {
      actors.zhongli.group.visible = showZ;
      actors.zhongli.baseX = showW ? -0.74 : 0;
    }
    if (actors.wakamo.group) {
      actors.wakamo.group.visible = showW;
      actors.wakamo.baseX = showZ ? 0.74 : 0;
    }

    // Christmas accessories
    const acc = config.isChristmas ? config.accessory : "none";
    for (const id of ["zhongli", "wakamo"]) {
      const a = actors[id];
      if (a.santaHat) a.santaHat.visible = acc === "santa";
      if (a.cocoaProp) a.cocoaProp.visible = acc === "cocoa";
      if (a.giftProp) a.giftProp.visible = acc === "gift";
    }

    // Diorama elements
    if (treeObj) treeObj.visible = config.isChristmas && isHubStage;
    if (snowPoints) snowPoints.visible = config.isChristmas && !config.focusMode;

    // Camera framing: wider in Hub Window so Santa hats & speech bubble have breathing room
    if (camera) {
      if (isHubStage) {
        camera.position.set(0, 1.24, showZ && showW ? 4.75 : 3.85);
        camera.lookAt(0, 0.92, 0);
      } else {
        camera.position.set(0, 1.18, showZ && showW ? 4.45 : 3.4);
        camera.lookAt(0, 0.88, 0);
      }
    }

    // Adjust ambient light for Light vs Dark mode
    if (ambientLight && warmLight) {
      ambientLight.intensity = config.isDark ? 1.25 : 1.55;
      warmLight.intensity = config.isDark ? 1.3 : 0.8;
    }
  }

  function mountTo(containerEl, hubMode = true) {
    if (!containerEl) return;
    isHubStage = hubMode;
    currentMountEl = containerEl;

    if (!webglAvailable) {
      containerEl.innerHTML = `
        <div class="mascot-fallback-view">
          <strong>Zhongli &amp; Wakamo</strong>
          <span>Chế độ nhẹ (WebGL không khả dụng trên thiết bị này)</span>
        </div>`;
      return;
    }

    if (!initRenderer()) {
      mountTo(containerEl, hubMode);
      return;
    }

    if (renderer.domElement.parentNode !== containerEl) {
      containerEl.innerHTML = "";
      containerEl.appendChild(renderer.domElement);
    }

    syncVisibilityAndLayout();
    handleResize();
  }

  function animateActor(id, t, dt) {
    const a = actors[id];
    if (!a.group || !a.group.visible) return;
    const ctrlState = controller?.getState(id) || { state: "idle", targetX: a.baseX };
    const st = ctrlState.state || "idle";
    const isWakamo = id === "wakamo";
    const energy = isWakamo ? 1.22 : 0.82; // Wakamo is bouncier; Zhongli is calmer
    const phaseOffset = isWakamo ? 1.7 : 0;

    // Smooth horizontal wander toward targetX (or baseX when single mascot)
    const desiredX = config.mascotMode === "both"
      ? (st === "walking" && typeof ctrlState.targetX === "number" ? ctrlState.targetX : a.baseX)
      : 0;
    a.curX += (desiredX - a.curX) * Math.min(1, dt * 2.4);
    a.group.position.x = a.curX;

    // Target procedural parameters
    let breath = Math.sin(t * (isWakamo ? 2.4 : 1.75) + phaseOffset);
    let headPitch = 0;
    let headYaw = THREE.MathUtils.clamp(mouse.x * 0.28, -0.32, 0.32);
    let headRoll = 0;
    let leanX = 0;
    let twistY = 0;
    let leanZ = 0;
    let squash = 0;
    let posY = 0;
    let rotY = config.mascotMode === "both" ? (isWakamo ? -0.22 : 0.22) : 0;

    switch (st) {
      case "greeting":
        headPitch = Math.sin(t * 5.2) * 0.14;
        headRoll = Math.sin(t * 4.0) * 0.12;
        leanX = Math.sin(t * 3.8) * 0.16;
        posY = Math.abs(Math.sin(t * 4.4)) * 0.08 * energy;
        squash = Math.sin(t * 8.8) * 0.16;
        break;
      case "happy":
        posY = Math.abs(Math.sin(t * 6.5)) * 0.14 * energy;
        squash = Math.cos(t * 6.5) * 0.22;
        headPitch = -0.06 + Math.sin(t * 6.5) * 0.1;
        headRoll = Math.sin(t * 4.5) * 0.14;
        break;
      case "celebrating":
        posY = Math.abs(Math.sin(t * 7.8)) * 0.22 * energy;
        squash = Math.cos(t * 7.8) * 0.28;
        twistY = Math.sin(t * 5.2) * 0.35;
        headRoll = Math.sin(t * 6.4) * 0.18;
        rotY += Math.sin(t * 4.2) * 0.28;
        break;
      case "encouraging":
        // Warm reassuring nod
        headPitch = Math.sin(t * 3.4) * 0.16;
        headRoll = 0.1;
        leanZ = 0.14;
        break;
      case "thinking":
      case "studying":
        headRoll = isWakamo ? -0.16 : 0.14;
        headPitch = 0.08 + Math.sin(t * 1.4) * 0.04;
        leanZ = 0.1;
        break;
      case "walking":
        posY = Math.abs(Math.sin(t * 6.2)) * 0.07;
        leanX = Math.sin(t * 6.2) * 0.16;
        twistY = Math.sin(t * 6.2) * 0.18;
        headRoll = Math.sin(t * 3.1) * 0.06;
        break;
      case "sitting":
        posY = -0.14;
        squash = 0.22;
        headRoll = Math.sin(t * 1.2 + phaseOffset) * 0.08;
        break;
      case "sleeping":
        posY = -0.16;
        squash = 0.28;
        breath = Math.sin(t * 1.05 + phaseOffset) * 1.3;
        headPitch = 0.26 + Math.sin(t * 1.05) * 0.05;
        headYaw = 0;
        headRoll = isWakamo ? 0.18 : -0.16;
        break;
      case "playing_snow":
        headPitch = -0.18 + Math.sin(t * 2.2) * 0.08;
        headYaw = Math.sin(t * 1.8) * 0.32;
        posY = Math.abs(Math.sin(t * 4.2)) * 0.06;
        break;
      case "interacting":
        posY = Math.abs(Math.sin(t * 5.8)) * 0.11;
        headRoll = Math.sin(t * 5.8) * 0.16;
        twistY = Math.sin(t * 5.8) * 0.2;
        break;
      default: // idle
        headPitch = THREE.MathUtils.clamp(-mouse.y * 0.14, -0.16, 0.16) + Math.sin(t * 1.1 + phaseOffset) * 0.03;
        headRoll = Math.sin(t * 0.9 + phaseOffset) * 0.055;
        leanX = Math.sin(t * 0.8 + phaseOffset) * 0.04;
        break;
    }

    // Smooth interpolation into shader uniforms
    const lerpK = Math.min(1, dt * 6.5);
    a.uniforms.uBreath.value = breath;
    a.uniforms.uHeadRot.value.x += (headPitch - a.uniforms.uHeadRot.value.x) * lerpK;
    a.uniforms.uHeadRot.value.y += (headYaw - a.uniforms.uHeadRot.value.y) * lerpK;
    a.uniforms.uHeadRot.value.z += (headRoll - a.uniforms.uHeadRot.value.z) * lerpK;
    a.uniforms.uBodyLean.value.x += (leanX - a.uniforms.uBodyLean.value.x) * lerpK;
    a.uniforms.uBodyLean.value.y += (twistY - a.uniforms.uBodyLean.value.y) * lerpK;
    a.uniforms.uBodyLean.value.z += (leanZ - a.uniforms.uBodyLean.value.z) * lerpK;
    a.uniforms.uSquash.value += (squash - a.uniforms.uSquash.value) * lerpK;

    a.group.position.y += (posY - a.group.position.y) * lerpK;
    a.group.rotation.y += (rotY - a.group.rotation.y) * lerpK;

    // Sync Santa Hat with head tilt/nod so it sits naturally
    if (a.santaHat && a.santaHat.visible) {
      a.santaHat.rotation.x = a.uniforms.uHeadRot.value.x * 0.7;
      a.santaHat.rotation.y = a.uniforms.uHeadRot.value.y * 0.7;
      a.santaHat.rotation.z = (isWakamo ? -0.22 : -0.14) + a.uniforms.uHeadRot.value.z * 0.8;
    }

    // Animate hot cocoa steam puffs
    if (a.cocoaProp?.visible && a.cocoaProp.userData.steamGroup) {
      a.cocoaProp.userData.steamGroup.children.forEach((puff) => {
        const p = (t * 0.8 + puff.userData.phase) % 1;
        puff.position.y = p * 0.28;
        puff.position.x = Math.sin(t * 2 + puff.userData.phase) * 0.03;
        puff.scale.setScalar(0.7 + p * 0.9);
        puff.material.opacity = (1 - p) * 0.45;
      });
    }

    // Wakamo independent sub-meshes: Halo float/glow + Natural Eyes Blink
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

  function animateDiorama(t, dt) {
    if (treeObj?.visible) {
      if (treeObj.userData.star) {
        treeObj.userData.star.rotation.y = t * 0.9;
        treeObj.userData.star.scale.setScalar(0.95 + Math.sin(t * 3.1) * 0.08);
      }
      if (treeObj.userData.ornaments) {
        treeObj.userData.ornaments.forEach((ball) => {
          ball.material.emissiveIntensity = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.6 + ball.userData.phase));
        });
      }
    }

    if (snowPoints?.visible) {
      const posAttr = snowPoints.geometry.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) - dt * 0.36;
        let x = posAttr.getX(i) + Math.sin(t + i) * dt * 0.12;
        if (y < 0) {
          y = 2.6;
          x = (Math.random() - 0.5) * 4.4;
        }
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;
    }
  }

  function renderFrame() {
    rafId = requestAnimationFrame(renderFrame);

    // Pause GPU work when hidden, minimized, paused, or hidden mode
    const shouldSkip =
      document.hidden ||
      config.paused ||
      config.mascotMode === "hidden" ||
      (!isHubStage && config.minimized) ||
      !renderer ||
      !currentMountEl;

    if (shouldSkip) {
      clock.getDelta(); // keep delta clean
      return;
    }

    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    if (isLoaded) {
      animateActor("zhongli", t, dt);
      animateActor("wakamo", t, dt);
    }
    animateDiorama(t, dt);

    renderer.render(scene, camera);

    // FPS tracking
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

  function configure(next = {}) {
    config = { ...config, ...next };
    syncVisibilityAndLayout();
    handleResize();
  }

  return {
    mountTo,
    configure,
    handleResize,
    getPerfStats: () => ({
      fps: currentFps,
      webglAvailable,
      loaded: isLoaded,
      drawCalls: renderer?.info?.render?.calls ?? 0,
      triangles: renderer?.info?.render?.triangles ?? 0
    }),
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onGlobalMouseMove);
      window.removeEventListener("resize", handleResize);
      if (renderer) {
        renderer.domElement.removeEventListener("click", onCanvasClick);
        renderer.dispose();
      }
    }
  };
}
