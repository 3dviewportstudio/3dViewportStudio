// Hero 3D fotorrealista en dos capas (estilo plantillas MotionSites):
//   capa trasera  #bg3d: foto HDRI real de Poly Haven (CC0) proyectada al suelo con GroundedSkybox
//   en medio      tipografía gigante (DOM)
//   capa delantera #fg3d: modelo real iluminado con el mismo HDRI (PMREM) + sombras suaves (VSM)
// Las dos capas comparten cámara, así que el giro mueve fondo y objeto a la vez.
import * as THREE from 'three';
import { GroundedSkybox } from 'three/addons/objects/GroundedSkybox.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const D2R = Math.PI / 180;

export async function initHero(cfg) {
  const host = document.querySelector(cfg.host || '.hero');
  const bgCanvas = host.querySelector('#bg3d');
  const fgCanvas = host.querySelector('#fg3d');
  const isTouch = matchMedia('(pointer: coarse)').matches;
  const isPortrait = () => host.clientWidth / host.clientHeight < 1;
  const dpr = Math.min(devicePixelRatio, cfg.maxDpr || 1.75);

  const mk = (canvas, alpha) => {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' });
    r.setPixelRatio(dpr);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = cfg.exposure ?? 1;
    r.outputColorSpace = THREE.SRGBColorSpace;
    if (alpha) r.setClearColor(0x000000, 0);
    return r;
  };
  const bgR = mk(bgCanvas, false);
  const fgR = mk(fgCanvas, true);

  // bgCenter: columna (0-1) de la foto equirectangular que queda detrás del objeto.
  let rot = (cfg.rotation || 0) * D2R;
  if (cfg.bgCenter != null) {
    const c = cfg.desktop;
    rot = 2 * Math.PI * (cfg.bgCenter - 0.5) - Math.atan2(c.target[2] - c.pos[2], c.target[0] - c.pos[0]);
  }

  const bgScene = new THREE.Scene();
  const scene = new THREE.Scene();
  scene.environmentRotation.y = rot;
  scene.environmentIntensity = cfg.envIntensity ?? 1;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 400);

  const base = cfg.base || 'assets/';
  const big = bgR.capabilities.maxTextureSize >= 8192 && host.clientWidth > 820;
  const gltfLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [hdr, bg, ...gltfs] = await Promise.all([
    new RGBELoader().loadAsync(base + 'env.hdr'),
    new THREE.TextureLoader().loadAsync(base + (big ? 'bg_6k.jpg' : 'bg_4k.jpg')),
    ...cfg.models.map((m) => gltfLoader.loadAsync(base + m.file)),
  ]);

  // Luz: el HDRI real, prefiltrado.
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(fgR);
  scene.environment = pmrem.fromEquirectangular(hdr).texture;
  hdr.dispose(); pmrem.dispose();

  // Fondo: la foto proyectada sobre una cúpula con suelo plano.
  bg.mapping = THREE.EquirectangularReflectionMapping;
  bg.colorSpace = THREE.SRGBColorSpace;
  bg.anisotropy = bgR.capabilities.getMaxAnisotropy();
  const gh = cfg.groundHeight ?? 1.7;
  const sky = new GroundedSkybox(bg, gh, cfg.groundRadius ?? 50, 160);
  // Centramos la proyección bajo la cámara: menos deformación y el parche del trípode queda fuera de plano.
  const sp = cfg.skyPos || [cfg.desktop.pos[0], cfg.desktop.pos[2]];
  sky.position.set(sp[0], gh - 0.01, sp[1]);
  sky.rotation.y = rot;
  sky.material.toneMapped = false; // la foto ya viene revelada
  bgScene.add(sky);

  // Modelos reales a escala (metros).
  const models = new THREE.Group();
  scene.add(models);
  const spinners = [];
  gltfs.forEach((g, i) => {
    const m = cfg.models[i];
    const root = g.scene;
    (m.hide || []).forEach((n) => root.traverse((o) => { if (o.name === n) o.visible = false; }));
    root.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((mat) => {
        if (m.envIntensity) mat.envMapIntensity = m.envIntensity;
        if (m.roughnessMul && mat.roughness != null) mat.roughness = Math.min(1, mat.roughness * m.roughnessMul);
      });
      if (m.clearcoat && !o.material.isMeshPhysicalMaterial) {
        const p = new THREE.MeshPhysicalMaterial();
        THREE.MeshStandardMaterial.prototype.copy.call(p, o.material);
        p.clearcoat = m.clearcoat; p.clearcoatRoughness = m.clearcoatRoughness ?? 0.2;
        o.material = p;
      }
    });
    const box = new THREE.Box3();
    root.updateMatrixWorld(true);
    root.traverse((o) => { if (o.isMesh && o.visible) box.expandByObject(o); });
    if (m.recenter) {
      const c = box.getCenter(new THREE.Vector3());
      root.position.set(-c.x, -box.min.y, -c.z);
    }
    const holder = new THREE.Group();
    holder.add(root);
    holder.position.fromArray(m.pos || [0, 0, 0]);
    holder.rotation.set(...(m.rot || [0, 0, 0]).map((v) => v * D2R));
    if (m.scale) holder.scale.setScalar(m.scale);
    if (m.spin) spinners.push([holder, m.spin * D2R]);
    models.add(holder);
  });

  // Peana metálica opcional (como la de un modelo anatómico de consulta).
  if (cfg.stand) {
    const s = cfg.stand;
    const metal = new THREE.MeshStandardMaterial({ color: s.color || 0xd9dce0, metalness: 1, roughness: s.roughness ?? 0.22 });
    const bh = s.baseH || 0.022;
    const baseM = new THREE.Mesh(new THREE.CylinderGeometry(s.radius, s.radius * 1.04, bh, 96), metal);
    baseM.position.y = bh / 2;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(s.rod || 0.007, s.rod || 0.007, s.height, 32), metal);
    rod.position.y = s.height / 2;
    const stand = new THREE.Group(); stand.add(baseM, rod);
    stand.position.fromArray(s.pos || [0, 0, 0]);
    models.add(stand);
  }

  // Sombras reales: luces direccionales que solo proyectan sombra (VSM suave) sobre un suelo invisible.
  fgR.shadowMap.enabled = true;
  fgR.shadowMap.type = THREE.VSMShadowMap;
  models.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  const box = new THREE.Box3().setFromObject(models);
  const ctr = box.getCenter(new THREE.Vector3());
  const rad = box.getSize(new THREE.Vector3()).length() / 2;
  const sh = cfg.shadow || {};
  (sh.lights || [{ dir: [0.08, 1, 0.06], radius: 10 }, { dir: [0.35, 1, 0.25], radius: 32, map: 512 }]).forEach((l) => {
    const d = new THREE.DirectionalLight(0xffffff, l.intensity ?? 0);
    const v = new THREE.Vector3(...l.dir).normalize();
    d.position.copy(ctr).addScaledVector(v, rad * 3);
    d.target.position.copy(ctr);
    d.castShadow = true;
    d.shadow.mapSize.set(l.map || 1024, l.map || 1024);
    const e = rad * (l.extent || 2.2);
    Object.assign(d.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 0.01, far: rad * 6 });
    d.shadow.radius = l.radius; d.shadow.blurSamples = 16; d.shadow.bias = -0.0005;
    scene.add(d, d.target);
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(rad * 3.2, rad * 3.2).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: sh.opacity ?? 0.6, color: sh.color ?? 0x000000 }));
  ground.position.set(ctr.x, 0.001, ctr.z);
  ground.receiveShadow = true;
  scene.add(ground);

  // Cámara y controles (solo escritorio; en móvil no robamos el scroll).
  const target = new THREE.Vector3();
  const controls = new OrbitControls(camera, fgCanvas);
  Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, dampingFactor: 0.06, rotateSpeed: 0.5, enabled: !isTouch });
  if (isTouch) fgCanvas.style.touchAction = 'pan-y';

  function frame() {
    const w = host.clientWidth, h = host.clientHeight;
    bgR.setSize(w, h, false); fgR.setSize(w, h, false);
    const c = isPortrait() ? (cfg.mobile || cfg.desktop) : cfg.desktop;
    camera.fov = c.fov || cfg.fov || 30;
    camera.aspect = w / h;
    camera.position.fromArray(c.pos);
    target.fromArray(c.target);
    controls.target.copy(target);
    camera.updateProjectionMatrix();
    const sph = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target));
    controls.minAzimuthAngle = sph.theta - (cfg.orbit ?? 30) * D2R;
    controls.maxAzimuthAngle = sph.theta + (cfg.orbit ?? 30) * D2R;
    controls.minPolarAngle = Math.max(0.2, sph.phi - 14 * D2R);
    controls.maxPolarAngle = Math.min(1.52, sph.phi + 5 * D2R);
    controls.update();
  }
  frame();
  addEventListener('resize', frame);

  let idle = 0, lastInput = 0, visible = true, raf = 0, frames = 0;
  controls.addEventListener('start', () => { lastInput = performance.now(); host.classList.add('touched'); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(); }).observe(host);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();
  function loop() {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!reduce && performance.now() - lastInput > 4000) {
      idle += dt;
      controls.autoRotate = true;
      controls.autoRotateSpeed = Math.sin(idle * 0.16) * (cfg.sway ?? 0.4);
    } else controls.autoRotate = false;
    if (!reduce) spinners.forEach(([o, sp]) => (o.rotation.y += sp * dt));
    controls.update();
    bgR.render(bgScene, camera);
    fgR.render(scene, camera);
    if (++frames === 2) {
      host.classList.add('is-ready');
      document.documentElement.dataset.hero = 'ready';
      window.__hero = { meshes: countMeshes(models), calls: fgR.info.render.calls, bg: big ? '6k' : '4k' };
    }
    raf = requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) { clock.getDelta(); loop(); } });
  loop();
  return { camera, controls, scene, THREE };
}

function countMeshes(o) { let n = 0; o.traverse((c) => { if (c.isMesh && c.visible) n++; }); return n; }

