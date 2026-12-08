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
  'pho-quan-ca-phe': {
    key: '#F9E9C8', ki: 1.18, fill: '#BFD4DE', fi: 0.48, sky: '#D2E2E6', skyG: '#6A6156', si: 0.38, leak: '#585046', lamp: 2.8,
    post: {tint: [1.01, 0.99, 0.96], exposure: 1.05, saturation: 0.96, contrast: 1.05, grain: 0.003, vignette: 0.08, shadowTint: '#3B484E'},
  },
  'quay-bar-quan': {
    key: '#FAE8C6', ki: 1.14, fill: '#C2D2DA', fi: 0.46, sky: '#D4E2E4', skyG: '#6A5B4B', si: 0.34, leak: '#56493D', lamp: 3.3,
    post: {tint: [1.02, 0.99, 0.95], exposure: 1.04, saturation: 0.96, contrast: 1.05, grain: 0.003, vignette: 0.09, shadowTint: '#3E494F'},
  },
  'xuong-rang-anh-thanh': {
    key: '#F5DFB8', ki: 1.12, fill: '#BAC8D0', fi: 0.44, sky: '#CED8DC', skyG: '#635344', si: 0.32, leak: '#524438', lamp: 3.1,
    post: {tint: [1.02, 0.98, 0.94], exposure: 1.03, saturation: 0.94, contrast: 1.06, grain: 0.004, vignette: 0.10, shadowTint: '#3B3D42'},
  },
  'quan-cu-nha-linh': {
    key: '#F6E5C6', ki: 1.12, fill: '#C0D0D8', fi: 0.46, sky: '#D0DEE2', skyG: '#655749', si: 0.34, leak: '#55483C', lamp: 3.2,
    post: {tint: [1.01, 0.99, 0.95], exposure: 1.04, saturation: 0.95, contrast: 1.05, grain: 0.003, vignette: 0.09, shadowTint: '#3D484E'},
  },
  'ban-thu-ca-phe-chieu': {
    key: '#FFD99E', ki: 1.24, fill: '#C8B8A4', fi: 0.44, sky: '#E5D4BA', skyG: '#6A5644', si: 0.34, leak: '#5A4838', lamp: 3.4,
    post: {tint: [1.04, 0.99, 0.92], exposure: 1.06, saturation: 0.98, contrast: 1.06, grain: 0.003, vignette: 0.09, shadowTint: '#483D35'},
  },
  'bw-flashback': {
    key: '#F0F0F0', ki: 1.18, fill: '#C8C8C8', fi: 0.52, sky: '#DCDCDC', skyG: '#5E5E5E', si: 0.36, leak: '#4E4E4E', lamp: 3.0,
    post: {tint: [1.00, 1.00, 1.00], exposure: 1.04, saturation: 0.0, contrast: 1.16, grain: 0.015, vignette: 0.17, shadowTint: '#262A2E'},
  },
};

const H = createHarness({
  ground: '#8C7E6D', stock: '#F6F0E4', autoOpen: false, roam: true, heroHeight: 3.6,
  bounds: {x0: -60, x1: 60, z0: -45, z1: 45},
  view: {pitch: 14, dist: 18, target: [0, 2.5, 0], fov: 34},
  light: {
    key: '#F9E9C8', keyIntensity: 1.15, keyDir: [0.45, 1.0, 0.55],
    fill: '#BFD4DE', fillIntensity: 0.48, sky: '#D2E2E6', skyIntensity: 0.38,
    ground: '#6A6156', leak: '#585046', shadowExtent: 36, mapSize: 2048, softness: 0.24, maxPenumbra: 0.55,
  },
  lens: {
    exposure: 1.04, tint: [1.01, 0.99, 0.96], contrast: 1.05, saturation: 0.96,
    focusBand: 0.72, ramp: 0.45, maxBlur: 2.0, depthWeight: 0.36,
    ao: 0.24, aoRadius: 0.55, aoBias: 0.035, hazeAmount: 0, grain: 0.003,
    shadowTint: '#3B484E', edgeLine: 0.035, vignette: 0.08,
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
  const moodKey = current?.monochrome ? 'bw-flashback' : (current?.location || 'pho-quan-ca-phe');
  H.mixMood(MOODS[moodKey] || MOODS['pho-quan-ca-phe']);
  applyCamera(ctx, {...current.camera, fov: current.camera.fov || 34});
  H.camera.updateMatrixWorld(true);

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
  snapshot() { return current; },
};
window.pilotSeek = frame => {
  window.__papercraft.restart();
  window.__papercraft.step(frame / (timeline.fps || 30), (timeline.fps || 30) / Math.max(1, frame));
  return current;
};
