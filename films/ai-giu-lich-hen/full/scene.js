import {applyCamera} from '/runtime/camera/shot.mjs';
import {createHarness} from '/vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js';
import {buildAssets} from './assets.js';
import {createCardOverlay} from './cards.mjs';
import {evaluate} from './motion.mjs';

const params = new URLSearchParams(location.search);
let timeline = null;
const activeResp = await fetch(params.get('timeline') || './active-timeline.json').catch(() => null);
if (activeResp && activeResp.ok) {
  timeline = await activeResp.json();
} else {
  timeline = await (await fetch('./timeline-estimate.json')).json();
}
const effectiveProfile = await (await fetch('../effective-profile.json')).json();

const MOODS = {
  'xuong-dan-an-thu': {
    key: '#F4E6CE', ki: 1.08, fill: '#B6C9D4', fi: 0.44, sky: '#CADBD9', skyG: '#5E564C', si: 0.32, leak: '#524940', lamp: 3.5,
    post: {tint: [1.01, 0.99, 0.96], exposure: 1.03, shadowTint: '#3D4852'},
  },
  'truong-nhac': {
    key: '#F8EFE0', ki: 1.12, fill: '#C5D6DF', fi: 0.48, sky: '#D4E4E2', skyG: '#6B6258', si: 0.34, leak: '#5A524A', lamp: 3.1,
    post: {tint: [1.00, 1.00, 0.98], exposure: 1.04, shadowTint: '#44505C'},
  },
  'nha-chi-van': {
    key: '#F2DCBA', ki: 1.00, fill: '#B5B8C8', fi: 0.40, sky: '#9BAAB8', skyG: '#4E443B', si: 0.28, leak: '#473D34', lamp: 3.8,
    post: {tint: [1.02, 0.98, 0.94], exposure: 1.02, shadowTint: '#363E4A'},
  },
};

const H = createHarness({
  ground: '#8C7E6D',
  stock: '#F5EFE2',
  autoOpen: false,
  roam: true,
  heroHeight: 3.6,
  bounds: {x0: -30, x1: 30, z0: -28, z1: 24},
  view: {pitch: 18, dist: 16, target: [0, 2.3, 0], fov: 32},
  light: {
    key: '#F4E6CE', keyIntensity: 1.08, keyDir: [0.4, 1.0, -0.7],
    fill: '#B6C9D4', fillIntensity: 0.44, sky: '#CADBD9', skyIntensity: 0.32,
    ground: '#5E564C', leak: '#524940', shadowExtent: 22, mapSize: 2048, softness: 0.24, maxPenumbra: 0.55,
  },
  lens: {
    exposure: 1.03, tint: [1.01, 0.99, 0.96], contrast: 1.06, saturation: 0.93,
    focusBand: 0.58, ramp: 0.42, maxBlur: 3.2, depthWeight: 0.46,
    ao: 0.28, aoRadius: 0.6, aoBias: 0.035, hazeAmount: 0, grain: 0.004,
    shadowTint: '#3D4852', edgeLine: 0.035, vignette: 0.10,
  },
});

H.camera.near = 0.1;
H.camera.updateProjectionMatrix();
H.productionProfile = effectiveProfile.values;

// WebGL-native live-3D typography overlay attached cleanly to camera
H.scene.add(H.camera);
const overlay = createCardOverlay(H.camera);
const assets = buildAssets(H);

let current = null;
function poseAt(frame) {
  current = evaluate(Math.min(timeline.total_frames - 1, Math.max(0, frame)), timeline);

  const inXuong = current.location === 'xuong-dan-an-thu';
  const inTruong = current.location === 'truong-nhac';
  const inNha = current.location === 'nha-chi-van';

  for (const [k, env] of Object.entries(assets.environments)) env.visible = k === current.location;
  assets.xeOmPropGroup.visible = inXuong && current.showXeOm;
  assets.samplePiano24m.visible = inXuong && current.samplePiano24m;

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

  const P = assets.props;

  // 1. Workshop schedule sheet + animated ink lines
  P.scheduleSheet.visible = inXuong;
  P.duyNameLine.visible = inXuong && current.duyWriteProgress > 0.02;
  P.duyNameLine.scale.set(Math.max(0.01, current.duyWriteProgress), 1, 1);
  P.strikeLine.visible = inXuong && current.strikeProgress > 0.02;
  P.strikeLine.scale.set(Math.max(0.01, current.strikeProgress), 1, 1);

  // 2. Quote / Financial sheet (C05, C06, C09, C11)
  P.quoteSheet.visible = inXuong && current.showQuoteSheet;
  P.quoteSheet.position.set(0.68, 2.025, 0.55);

  // 3. Hand-locked Pen
  if (current.penOwner === 'an' && current.visibleChars.an) {
    P.pen.visible = true;
    const h = assets.characters.an.anchor(1);
    P.pen.position.set(h[0], h[1] - 0.12, h[2] + 0.02);
    P.pen.rotation.set(0.28, 0, -0.32);
  } else if (current.penOwner === 'duy' && current.visibleChars.duy) {
    P.pen.visible = true;
    const h = assets.characters.duy.anchor(1);
    P.pen.position.set(h[0], h[1] - 0.12, h[2] + 0.02);
    P.pen.rotation.set(0.28, 0, -0.32);
  } else if (current.penOwner === 'desk' || current.penOwner === 'home-desk') {
    P.pen.visible = true;
    P.pen.position.set(...current.penDeskPos);
    P.pen.rotation.set(0, 0.22, Math.PI / 2);
  } else {
    P.pen.visible = false;
  }

  // 4. Printer LED & Hand-locked Printed Sheet (C01)
  if (inXuong && current.printerActive) {
    const blink = Math.floor(current.tLive * 6) % 2 === 0;
    assets.printerLedMat.color.set(blink ? '#E9B949' : '#4E6E6B');
  } else {
    assets.printerLedMat.color.set('#4E6E6B');
  }

  if (inXuong && current.printedSheetOwner === 'printer') {
    P.printedSheet.visible = current.sheetEjectU > 0.02;
    P.printedSheet.position.set(4.65, 2.05, -0.02 + current.sheetEjectU * 0.42);
    P.printedSheet.rotation.set(-Math.PI / 2, 0, 0);
  } else if (inXuong && current.printedSheetOwner === 'thu' && current.visibleChars.thu) {
    P.printedSheet.visible = true;
    const hl = assets.characters.thu.anchor(-1);
    const hr = assets.characters.thu.anchor(1);
    const yaw = current.poses.thu.bodyYaw;
    P.printedSheet.position.set(
      (hl[0] + hr[0]) * 0.5 - Math.sin(yaw) * 0.04,
      (hl[1] + hr[1]) * 0.5 + 0.04,
      (hl[2] + hr[2]) * 0.5 - Math.cos(yaw) * 0.04
    );
    P.printedSheet.rotation.set(-0.18, yaw, 0);
  } else {
    P.printedSheet.visible = false;
  }

  // 5. Hand-locked Phone An (never floating!)
  if (current.phoneAnOwner === 'desk' && inXuong) {
    P.phoneAn.visible = true;
    P.phoneAn.position.set(...current.phoneAnDeskPos);
    P.phoneAn.rotation.set(-Math.PI / 2, 0, 0.15);
    assets.phoneAnScreenMat.map = null;
    assets.phoneAnScreenMat.color.set('#3A4146');
    assets.phoneAnScreenMat.needsUpdate = true;
  } else if (current.phoneAnOwner === 'an' && current.visibleChars.an) {
    P.phoneAn.visible = true;
    const hl = assets.characters.an.anchor(-1);
    const hr = assets.characters.an.anchor(1);
    P.phoneAn.position.set((hl[0] + hr[0]) * 0.5, (hl[1] + hr[1]) * 0.5 + 0.02, (hl[2] + hr[2]) * 0.5 + 0.03);
    P.phoneAn.rotation.set(-0.62, current.poses.an.bodyYaw, 0);
    if (current.phoneFlash > 0.20) {
      assets.phoneAnScreenMat.map = null;
      assets.phoneAnScreenMat.color.set('#FFFFFF');
    } else {
      assets.phoneAnScreenMat.map = assets.phoneCamTex;
      assets.phoneAnScreenMat.color.set('#FFFFFF');
    }
    assets.phoneAnScreenMat.needsUpdate = true;
  } else {
    P.phoneAn.visible = false;
  }

  // 6. Phone Duy (flat on homeDesk in C10/C12, hidden elsewhere — NEVER floating!)
  if (current.phoneDuyOwner === 'home-desk' && inNha) {
    P.phoneDuy.visible = true;
    P.phoneDuy.position.set(...current.phoneDuyDeskPos);
    P.phoneDuy.rotation.set(-Math.PI / 2, 0, -0.18);
  } else {
    P.phoneDuy.visible = false;
  }

  // 7. Duy's toolbox, notebook, and practice book
  P.toolBoxDuy.visible = inTruong || inNha || current.chapter === 'c06';
  if (inTruong) P.toolBoxDuy.position.set(-0.85, 0, 2.05);
  else if (inNha) P.toolBoxDuy.position.set(4.55, 0, -0.35);
  else P.toolBoxDuy.position.set(-3.35, 0, 2.65);

  P.duyNotebook.visible = inNha;
  P.duyNotebook.position.set(2.15, 1.97, -0.68);
  P.practiceBook.visible = inNha;
  P.practiceBook.position.set(2.98, 1.97, -0.82);

  return current;
}

H.onStep(t => poseAt(Math.round(t * (timeline.fps || 30))));

H.setCameraController((t, dt, ctx) => {
  const loc = current?.location || 'xuong-dan-an-thu';
  H.mixMood(MOODS[loc] || MOODS['xuong-dan-an-thu']);
  applyCamera(ctx, {...current.camera, fov: current.camera.fov || 32});
  overlay.render(current.overlay);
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
