import {applyCamera} from '/runtime/camera/shot.mjs';
import {createHarness} from '/vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js';
import {buildAssets} from './assets.js';
import {createCardOverlay} from './cards.mjs';
import {evaluate} from './motion.mjs';

const params = new URLSearchParams(location.search);
const activeResp = await fetch(params.get('timeline') || './active-timeline.json');
const timeline = await activeResp.json();
const effectiveProfile = await (await fetch('../effective-profile.json')).json();

const MOODS = {
  'hien-vuon-ngo': {
    key: '#F8E9CA', ki: 1.18, fill: '#BBD2DC', fi: 0.48, sky: '#CEE0E4', skyG: '#67745B', si: 0.40, leak: '#5A554A', lamp: 2.8,
    post: {tint: [1.01, 1.00, 0.96], exposure: 1.05, saturation: 0.96, contrast: 1.05, grain: 0.003, vignette: 0.09, shadowTint: '#3D504E'},
  },
  'bep-phong-khach': {
    key: '#F9E6C4', ki: 1.12, fill: '#BDD0D8', fi: 0.46, sky: '#D2E2E4', skyG: '#6A5D4D', si: 0.34, leak: '#584B3E', lamp: 3.4,
    post: {tint: [1.02, 0.99, 0.95], exposure: 1.04, saturation: 0.96, contrast: 1.05, grain: 0.003, vignette: 0.09, shadowTint: '#3F4B52'},
  },
  'phong-ngu-homestay': {
    key: '#F6E5C6', ki: 1.10, fill: '#C0D2DC', fi: 0.46, sky: '#D4E4E8', skyG: '#6B5E4E', si: 0.34, leak: '#564B40', lamp: 3.3,
    post: {tint: [1.01, 0.99, 0.96], exposure: 1.04, saturation: 0.96, contrast: 1.05, grain: 0.003, vignette: 0.09, shadowTint: '#3E4B52'},
  },
  'phong-sat-vuon-am': {
    key: '#CFDCE0', ki: 0.92, fill: '#9BB0BC', fi: 0.44, sky: '#9FB3BC', skyG: '#4E5450', si: 0.34, leak: '#424A4D', lamp: 2.6,
    post: {tint: [0.96, 0.99, 1.02], exposure: 1.00, saturation: 0.88, contrast: 1.06, grain: 0.004, vignette: 0.11, shadowTint: '#32404A'},
  },
  // TRUE BLACK-AND-WHITE SILVER-MONOCHROME FLASHBACK MOOD!
  'khach-san-nha-trang': {
    key: '#F0F0F0', ki: 1.18, fill: '#C8C8C8', fi: 0.52, sky: '#DCDCDC', skyG: '#5E5E5E', si: 0.36, leak: '#4E4E4E', lamp: 3.0,
    post: {tint: [1.00, 1.00, 1.00], exposure: 1.04, saturation: 0.0, contrast: 1.16, grain: 0.015, vignette: 0.17, shadowTint: '#262A2E'},
  },
};

const H = createHarness({
  ground: '#8C7E6D',
  stock: '#F5EFE2',
  autoOpen: false,
  roam: true,
  heroHeight: 3.6,
  bounds: {x0: -60, x1: 60, z0: -45, z1: 45},
  view: {pitch: 14, dist: 18, target: [0, 2.5, 0], fov: 34},
  light: {
    key: '#F8E9CA', keyIntensity: 1.15, keyDir: [0.45, 1.0, 0.55],
    fill: '#BBD2DC', fillIntensity: 0.48, sky: '#CEE0E4', skyIntensity: 0.38,
    ground: '#6A6256', leak: '#5A5248', shadowExtent: 34, mapSize: 2048, softness: 0.24, maxPenumbra: 0.55,
  },
  lens: {
    exposure: 1.04, tint: [1.01, 0.99, 0.96], contrast: 1.05, saturation: 0.96,
    focusBand: 0.72, ramp: 0.45, maxBlur: 2.2, depthWeight: 0.38,
    ao: 0.26, aoRadius: 0.55, aoBias: 0.035, hazeAmount: 0, grain: 0.003,
    shadowTint: '#3D4C52', edgeLine: 0.035, vignette: 0.09,
  },
});

H.camera.near = 0.1;
H.camera.updateProjectionMatrix();
H.productionProfile = effectiveProfile.values;

H.scene.add(H.camera);
const overlay = createCardOverlay(H.camera);
const assets = buildAssets(H);

let current = null;
function poseAt(frame) {
  current = evaluate(Math.min(timeline.total_frames - 1, Math.max(0, frame)), timeline);
  if (assets.setChapterProps) assets.setChapterProps(current.chapter);

  for (const [k, env] of Object.entries(assets.environments)) env.visible = k === current.location;

  for (const [id, c] of Object.entries(assets.characters)) {
    const vis = Boolean(current.visibleChars[id]);
    c.g.visible = vis;
    if (!vis) continue;
    const p = current.poses[id];
    c.g.position.set(...p.pos);
    c.g.rotation.y = p.bodyYaw;
    c.g.updateMatrixWorld(true);
    const localPose = {...p};
    for (const hand of ['left', 'right']) {
      localPose[hand] = c.g.worldToLocal(new H.THREE.Vector3(...p[hand])).toArray();
    }
    c.pose(localPose);
    if (current.expressions?.[id] && c.setExpression) c.setExpression(current.expressions[id]);
    c.g.updateMatrixWorld(true);
  }

  return current;
}

H.onStep(t => poseAt(Math.round(t * (timeline.fps || 30))));

H.setCameraController((t, dt, ctx) => {
  const moodKey = current?.monochrome ? 'khach-san-nha-trang' : (current?.location || 'hien-vuon-ngo');
  H.mixMood(MOODS[moodKey] || MOODS['hien-vuon-ngo']);
  applyCamera(ctx, {...current.camera, fov: current.camera.fov || 34});
  H.camera.updateMatrixWorld(true);

  // Project live 3D head coordinates of first-appearance character callout into 1920x1080 screen space!
  let overlaySpec = current.overlay;
  if (current.calloutTarget && assets.characters[current.calloutTarget.id]) {
    const ch = assets.characters[current.calloutTarget.id];
    const headWorld = new H.THREE.Vector3(0, 3.22, 0.1);
    ch.g.localToWorld(headWorld);
    headWorld.project(H.camera);
    const screenX = Math.round((headWorld.x * 0.5 + 0.5) * 1920);
    const screenY = Math.round((-headWorld.y * 0.5 + 0.5) * 1080);
    overlaySpec = {
      ...overlaySpec,
      callout: {
        name: current.calloutTarget.name,
        role: current.calloutTarget.role,
        side: current.calloutTarget.side || 'right',
        alpha: current.calloutTarget.alpha,
        progress: current.calloutTarget.progress,
        screenX,
        screenY,
      },
    };
  }
  overlay.render(overlaySpec);
});

poseAt(0);
H.start();
window.__papercraft.restart();
window.__papercraft.step(0);
window.pilotAssets = assets;
window.pilotHarness = H;

let captureFrame = -1;
window.__pilotCapture = {
  ready: true,
  hasHero: false,
  restart() {
    window.__papercraft.restart();
    window.__papercraft.step(0);
    captureFrame = -1;
  },
  step(seconds, fps = 30) {
    captureFrame += Math.round(seconds * fps);
    window.__papercraft.restart();
    window.__papercraft.step(Math.max(0, captureFrame) / fps, fps / Math.max(1, captureFrame));
    return captureFrame / fps;
  },
  snapshot() {
    return current;
  },
};
window.pilotSeek = frame => {
  window.__papercraft.restart();
  window.__papercraft.step(frame / (timeline.fps || 30), (timeline.fps || 30) / Math.max(1, frame));
  return current;
};
