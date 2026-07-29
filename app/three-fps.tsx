"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const specs = [
  { mag: 12, auto: false, rate: 260, color: 0x303735, name: "전술 권총" },
  { mag: 30, auto: true, rate: 85, color: 0x293634, name: "기관단총" },
  { mag: 30, auto: true, rate: 115, color: 0x3f4938, name: "돌격 소총" },
  { mag: 8, auto: false, rate: 720, color: 0x624834, name: "펌프 샷건" },
  { mag: 12, auto: false, rate: 360, color: 0x665b45, name: "지정 사수총" },
  { mag: 75, auto: true, rate: 95, color: 0x4e5039, name: "경기관총" },
  { mag: 6, auto: false, rate: 650, color: 0x1d879f, name: "레일 블래스터" },
  { mag: 24, auto: true, rate: 145, color: 0x6e3792, name: "플라즈마 건" },
  { mag: 6, auto: false, rate: 420, color: 0x8a4334, name: "리볼버" },
  { mag: 10, auto: false, rate: 850, color: 0x8c3028, name: "미니 캐논" },
];

function box(w: number, h: number, d: number, color: number) {
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * .08), new THREE.MeshStandardMaterial({ color, metalness: .72, roughness: .26 }));
}

function buildWeapon(index: number) {
  const g = new THREE.Group();
  const s = specs[index];
  const body = box(index === 0 || index === 8 ? .34 : .58, index === 7 || index === 9 ? .27 : .19, index === 3 || index === 9 ? 1.08 : .72, s.color);
  body.position.set(.38, -.35, -1.18); g.add(body);
  const upper = box(index === 0 ? .38 : .5, .085, index === 0 ? .58 : .66, 0x202825);
  upper.position.set(.38, -.235, -1.25); g.add(upper);
  for (let i = 0; i < 5; i++) {
    const groove = box(.012, .06, .13, 0x090c0b);
    groove.position.set(.23 + i * .038, -.205, index === 0 ? -1.02 : -1.14); groove.rotation.z = -.18; g.add(groove);
  }
  const barrelRadius = index === 3 || index === 9 ? .08 : .035;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(barrelRadius, barrelRadius, index === 4 ? 1.35 : .68, 12), new THREE.MeshStandardMaterial({ color: 0x171d1b, metalness: .95, roughness: .18 }));
  barrel.rotation.x = Math.PI / 2; barrel.position.set(.38, -.27, index === 4 ? -2.14 : -1.72); g.add(barrel);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(barrelRadius * 1.6, barrelRadius * 1.6, .14, 12), new THREE.MeshStandardMaterial({ color: 0x090c0b, metalness: 1 }));
  muzzle.rotation.x = Math.PI / 2; muzzle.position.set(.38, -.27, index === 4 ? -2.84 : -2.08); g.add(muzzle);
  const grip = box(.16, .4, .2, 0x202724); grip.position.set(.42, -.59, -.98); grip.rotation.z = -.18; g.add(grip);
  const triggerGuard = new THREE.Mesh(new THREE.TorusGeometry(.1, .017, 8, 18, Math.PI * 1.45), new THREE.MeshStandardMaterial({ color: 0x151b18, metalness: .8 }));
  triggerGuard.rotation.set(Math.PI / 2, 0, -.55); triggerGuard.position.set(.39, -.48, -1.12); g.add(triggerGuard);
  const trigger = box(.025, .11, .025, 0x0c100e); trigger.position.set(.4, -.48, -1.1); trigger.rotation.z = -.28; g.add(trigger);
  const frontSight = box(.035, .07, .045, 0x0b0f0d); frontSight.position.set(.38, -.17, index === 4 ? -2.72 : -1.93); g.add(frontSight);
  const rearSight = box(.11, .055, .045, 0x0b0f0d); rearSight.position.set(.38, -.17, -.96); g.add(rearSight);
  const ejectionPort = box(.012, .075, .2, 0x080b0a); ejectionPort.position.set(.38 + (index === 0 ? .177 : .297), -.285, -1.2); g.add(ejectionPort);
  const selector = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .018, 10), new THREE.MeshStandardMaterial({ color: 0xa44b35, metalness: .7 }));
  selector.rotation.z = Math.PI / 2; selector.position.set(.38 + (index === 0 ? .184 : .305), -.37, -1.03); g.add(selector);
  if (![0, 8].includes(index)) { const mag = box(index === 5 ? .32 : .19, .42, .26, 0x17201d); mag.position.set(.31, -.64, -1.22); mag.rotation.z = .1; g.add(mag); }
  if (![0, 7, 8].includes(index)) {
    const stock = box(index === 3 ? .42 : .34, .23, .55, index === 3 ? 0x5f412d : 0x252e2a);
    stock.position.set(.39, -.38, -.53); stock.rotation.x = -.08; g.add(stock);
  }
  if ([2, 3, 4, 5, 6, 9].includes(index)) {
    const guard = box(.42, .16, .58, index === 3 ? 0x68452e : 0x293530);
    guard.position.set(.38, -.34, -1.66); g.add(guard);
  }
  if ([1, 2, 5].includes(index)) {
    const foregrip = box(.12, .3, .15, 0x1a221f); foregrip.position.set(.38, -.53, -1.62); foregrip.rotation.x = -.12; g.add(foregrip);
  }
  if (index === 3) {
    for (let i = 0; i < 7; i++) {
      const rib = box(.43, .025, .025, 0x2c211a); rib.position.set(.38, -.27, -1.42 - i * .075); g.add(rib);
    }
  }
  if (index === 5) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .24, 20), new THREE.MeshStandardMaterial({ color: 0x232a25, metalness: .82, roughness: .28 }));
    drum.rotation.z = Math.PI / 2; drum.position.set(.37, -.61, -1.22); g.add(drum);
  }
  for (const side of [-1, 1]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .012, 12), new THREE.MeshStandardMaterial({ color: 0x87918c, metalness: 1, roughness: .18 }));
    pin.rotation.z = Math.PI / 2; pin.position.set(.38 + side * (index === 0 ? .176 : .296), -.33, -1.13); g.add(pin);
  }
  if (![0, 3, 7, 8].includes(index)) {
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .42, 14), new THREE.MeshStandardMaterial({ color: 0x171d1b, metalness: .8 }));
    scope.rotation.x = Math.PI / 2; scope.position.set(.38, -.11, -1.25); g.add(scope);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(.072, 18), new THREE.MeshStandardMaterial({ color: index === 7 ? 0x9e4fd0 : 0x3f8d97, emissive: 0x102d32, emissiveIntensity: 1.2, metalness: .3 }));
    glass.position.set(.38, -.11, -1.472); g.add(glass);
  }
  if (index === 7) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(.2, 18, 12), new THREE.MeshStandardMaterial({ color: 0xbc68ff, emissive: 0x6b1795, emissiveIntensity: 2 }));
    orb.position.set(.38, -.29, -1.65); g.add(orb);
  }
  if (index === 8) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .28, 12), new THREE.MeshStandardMaterial({ color: 0x686d69, metalness: .9 }));
    cyl.rotation.z = Math.PI / 2; cyl.position.set(.38, -.34, -1.18); g.add(cyl);
  }
  const handMat = new THREE.MeshStandardMaterial({ color: 0x5a4739, roughness: .9 });
  const hand1 = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8), handMat); hand1.scale.set(1, .7, 1.3); hand1.position.set(.43, -.64, -.88); g.add(hand1);
  const hand2 = hand1.clone(); hand2.position.set(.36, -.49, -1.56); g.add(hand2);
  g.rotation.set(-.05, -.08, -.03);
  g.scale.setScalar(index === 9 ? .72 : index === 0 || index === 8 ? .68 : .76);
  g.position.set(.1, -.08, -.18);
  return g;
}

export default function ThreeFPS({ weapon, diskMode, canRush, active, soundEnabled, onScore, onProgress }: { weapon: number; diskMode: boolean; canRush: boolean; active: boolean; soundEnabled: boolean; onScore: (points: number) => void; onProgress: (value: number) => void }) {
  const mount = useRef<HTMLDivElement>(null);
  const [ammo, setAmmo] = useState(specs[weapon].mag);
  const [reloading, setReloading] = useState(false);
  const [locked, setLocked] = useState(false);
  const [aiming, setAiming] = useState(false);
  const [hitMarker, setHitMarker] = useState(false);
  const ammoRef = useRef(specs[weapon].mag);
  const reloadRef = useRef(false);
  const aimingRef = useRef(false);
  const soundRef = useRef(soundEnabled);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => { ammoRef.current = specs[weapon].mag; setAmmo(specs[weapon].mag); reloadRef.current = false; setReloading(false); }, [weapon]);
  useEffect(() => {
    soundRef.current = soundEnabled;
    if (!soundEnabled && audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
  }, [soundEnabled]);

  useEffect(() => {
    if (!mount.current || !active) return;
    const host = mount.current;
    const scene = new THREE.Scene();
    const lastSoundAt: Record<string, number> = {};
    const sound = (kind: "shot" | "hit" | "reload" | "shell") => {
      if (!soundRef.current) return;
      if (kind === "shell") return;
      const now = performance.now();
      const minGap = kind === "shot" ? Math.max(55, specs[weapon].rate * .65) : kind === "hit" ? 70 : 180;
      if (now - (lastSoundAt[kind] || 0) < minGap) return;
      lastSoundAt[kind] = now;
      audioCtxRef.current ??= new AudioContext();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") void ctx.resume();
      const osc = ctx.createOscillator(); const gain = ctx.createGain(); const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -20; compressor.knee.value = 18; compressor.ratio.value = 8; compressor.attack.value = .002; compressor.release.value = .08;
      osc.connect(gain).connect(compressor).connect(ctx.destination);
      if (kind === "shot") {
        osc.type = weapon === 6 || weapon === 7 ? "square" : "sawtooth";
        const base = weapon === 3 || weapon === 9 ? 58 : weapon === 1 || weapon === 5 ? 105 : 82;
        osc.frequency.setValueAtTime(base * 2.1, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(base, ctx.currentTime + .065);
        gain.gain.setValueAtTime(weapon === 3 || weapon === 9 ? .21 : weapon === 4 || weapon === 6 || weapon === 8 ? .16 : .13, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .095);
      } else if (kind === "hit") {
        osc.type = "sine"; osc.frequency.setValueAtTime(760, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(510, ctx.currentTime + .055);
        gain.gain.setValueAtTime(.075, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .075);
      } else {
        osc.type = "triangle"; osc.frequency.setValueAtTime(190, ctx.currentTime);
        gain.gain.setValueAtTime(.065, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .065);
      }
      osc.start(); osc.stop(ctx.currentTime + .095);
    };
    scene.background = new THREE.Color(0x6f8b89);
    scene.fog = new THREE.Fog(0x6f8b89, 28, 95);
    const camera = new THREE.PerspectiveCamera(68, host.clientWidth / host.clientHeight, .1, 160);
    camera.position.set(0, 1.7, 8);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7)); renderer.setSize(host.clientWidth, host.clientHeight); renderer.shadowMap.enabled = true;
    host.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xdff4ff, 0x293629, 2.1));
    const sun = new THREE.DirectionalLight(0xffefd0, 2.6); sun.position.set(-12, 24, 9); sun.castShadow = true; scene.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), new THREE.MeshStandardMaterial({ color: 0x354a38, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    for (let i = 0; i < 18; i++) {
      const mountain = new THREE.Mesh(new THREE.ConeGeometry(7 + Math.random() * 9, 10 + Math.random() * 13, 5), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x344a43 : 0x263d38, roughness: 1 }));
      mountain.position.set(-62 + i * 7.5, 4, -55 - Math.random() * 14); scene.add(mountain);
    }
    for (let z = -5; z > -70; z -= 10) { const line = box(24, .025, .05, 0x9cae8f); line.position.set(0, .015, z); scene.add(line); }
    const targets: THREE.Mesh[] = [];
    const addTarget = (mesh: THREE.Mesh, x: number, y: number, z: number) => { mesh.position.set(x, y, z); mesh.castShadow = true; mesh.userData.target = true; scene.add(mesh); targets.push(mesh); };
    let rangeWave = 0, wavePending = false;
    const spawnRangeTargets = () => {
      rangeWave += 1; wavePending = false;
      for (let i = 0; i < 16; i++) {
        const can = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .65, 18), new THREE.MeshStandardMaterial({ color: i % 3 ? 0xc94b38 : 0xd9ff57, metalness: .75, roughness: .25 }));
        addTarget(can, (i % 8 - 3.5) * 1.45, .35, -12 - Math.floor(i / 8) * 9 - Math.min(12, rangeWave * 1.2));
      }
    };
    if (!diskMode && !canRush) spawnRangeTargets();
    if (canRush) {
      for (let i = 0; i < 10; i++) {
        const x = -8.5 + Math.random() * 17;
        const z = -8 - Math.random() * 28;
        const launcher = new THREE.Mesh(
          new THREE.CylinderGeometry(.48, .62, .22, 18),
          new THREE.MeshStandardMaterial({ color: 0x28332f, metalness: .8, roughness: .35 })
        );
        launcher.position.set(x, .11, z); launcher.castShadow = true; scene.add(launcher);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(.38, .045, 8, 20), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xd9ff57 : 0x5dddf2, emissive: i % 2 ? 0x344300 : 0x0a3b44, emissiveIntensity: 1.2 }));
        ring.rotation.x = Math.PI / 2; ring.position.set(x, .25, z); scene.add(ring);
        const can = new THREE.Mesh(
          new THREE.CylinderGeometry(.24, .24, .68, 18),
          new THREE.MeshStandardMaterial({ color: i % 2 ? 0xe7ece9 : 0xd9ff57, metalness: .82, roughness: .2 })
        );
        can.position.set(x, -.8, z); can.userData.canRush = true; can.userData.baseX = x; can.userData.baseZ = z;
        can.userData.phase = Math.random() * 6; can.userData.height = 3.2 + Math.random() * 4.8; can.userData.cycle = 4.2 + Math.random() * 2.8;
        addTarget(can, x, -.8, z);
      }
    }
    let diskCount = 0, diskShots = 2;
    let currentDisk: THREE.Mesh | null = null;
    const spawnDisk = () => {
      if (!diskMode || diskCount >= 20) return;
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(.76, .76, .12, 28), new THREE.MeshStandardMaterial({ color: 0xff7049, emissive: 0x401006, emissiveIntensity: .35, metalness: .55, roughness: .25 }));
      const hitbox = new THREE.Mesh(
        new THREE.SphereGeometry(.92, 16, 12),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hitbox.add(disc);
      const fromRight = Math.random() > .5;
      const startX = fromRight ? 16 : -16;
      const baseY = 1.1 + Math.random() * 3.4;
      const startZ = -12 - Math.random() * 27;
      disc.rotation.x = Math.PI / 2;
      hitbox.position.set(startX, baseY, startZ);
      hitbox.userData.target = true;
      hitbox.userData.vx = fromRight ? -.19 - Math.random() * .15 : .19 + Math.random() * .15;
      hitbox.userData.startX = startX;
      hitbox.userData.baseY = baseY;
      hitbox.userData.startZ = startZ;
      hitbox.userData.arcHeight = 2.2 + Math.random() * 5.8;
      hitbox.userData.depthCurve = (Math.random() - .5) * 9;
      hitbox.userData.waveHeight = (Math.random() - .5) * 1.4;
      hitbox.userData.spinSpeed = (.18 + Math.random() * .32) * (Math.random() > .5 ? 1 : -1);
      hitbox.userData.tilt = (Math.random() - .5) * .35;
      scene.add(hitbox); targets.push(hitbox); currentDisk = hitbox; diskShots = 2; diskCount++; onProgress(diskCount);
    };
    if (diskMode) spawnDisk();
    let weaponGroup = buildWeapon(weapon); camera.add(weaponGroup); scene.add(camera);
    const keys = new Set<string>(); let yaw = 0, pitch = 0, firing = false, lastShot = 0, reloadStart = 0, engaged = false, recoilKick = 0, recoilSide = 0;
    const ray = new THREE.Raycaster(); const aimPoint = new THREE.Vector2(0, 0);
    const casings: { mesh: THREE.Mesh; v: THREE.Vector3; life: number }[] = [];
    const tracers: { line: THREE.Line; life: number }[] = [];
    const fragments: { mesh: THREE.Mesh; v: THREE.Vector3; spin: THREE.Vector3; life: number }[] = [];
    const shatterDisk = (position: THREE.Vector3) => {
      for (let i = 0; i < 13; i++) {
        const shard = new THREE.Mesh(
          new THREE.TetrahedronGeometry(.16 + Math.random() * .22, 0),
          new THREE.MeshStandardMaterial({ color: i % 3 === 0 ? 0xffc55c : i % 2 ? 0xff7049 : 0x8e2d20, emissive: 0x371006, emissiveIntensity: .5, metalness: .45, roughness: .32, transparent: true })
        );
        shard.position.copy(position).add(new THREE.Vector3((Math.random() - .5) * .35, (Math.random() - .5) * .35, (Math.random() - .5) * .2));
        scene.add(shard);
        fragments.push({
          mesh: shard,
          v: new THREE.Vector3((Math.random() - .5) * .22, .06 + Math.random() * .2, (Math.random() - .5) * .15),
          spin: new THREE.Vector3(Math.random() * .32, Math.random() * .32, Math.random() * .32),
          life: 1.15 + Math.random() * .55,
        });
      }
    };
    const addTracer = (activeRay: THREE.Raycaster, distance = 60) => {
      const start = activeRay.ray.origin.clone().add(activeRay.ray.direction.clone().multiplyScalar(.8));
      const end = activeRay.ray.origin.clone().add(activeRay.ray.direction.clone().multiplyScalar(distance));
      const geometry = new THREE.BufferGeometry().setFromPoints([start, end]);
      const color = weapon === 6 ? 0x55eaff : weapon === 7 ? 0xc468ff : weapon === 9 ? 0xff553e : 0xffd86a;
      const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity: weapon === 6 || weapon === 7 ? .95 : .72 });
      const line = new THREE.Line(geometry, material); scene.add(line); tracers.push({ line, life: .13 });
    };
    const reload = () => {
      if (reloadRef.current || ammoRef.current === specs[weapon].mag) return;
      reloadRef.current = true; setReloading(true); reloadStart = performance.now(); sound("reload");
      window.setTimeout(() => sound("reload"), 720);
    };
    const shoot = (now: number) => {
      const spec = specs[weapon]; if (reloadRef.current || now - lastShot < spec.rate) return;
      if (diskMode && diskShots <= 0) return;
      if (ammoRef.current <= 0) { reload(); return; }
      lastShot = now; ammoRef.current -= 1; setAmmo(ammoRef.current);
      if (diskMode) diskShots -= 1;
      sound("shot");
      const kickPower = weapon === 3 || weapon === 9 ? .19 : weapon === 4 || weapon === 6 || weapon === 8 ? .13 : .075;
      recoilKick = Math.min(.26, recoilKick + kickPower);
      recoilSide = (Math.random() - .5) * kickPower * .55;
      weaponGroup.position.z += kickPower * .8;
      const liveTargets = () => targets.filter((t) => t.parent === scene);
      const registerHit = (object: THREE.Object3D) => {
        if (canRush && object.userData.canRush) {
          object.visible = false;
          object.userData.phase = performance.now() / 1000 + .8 + Math.random() * 1.7;
          window.setTimeout(() => { object.visible = true; }, 650);
        } else {
          scene.remove(object);
        }
        onScore(diskMode ? 250 : canRush ? 175 : 100);
        sound("hit");
        setHitMarker(false); window.setTimeout(() => setHitMarker(true), 0); window.setTimeout(() => setHitMarker(false), 150);
        if (object === currentDisk) { shatterDisk(object.position.clone()); currentDisk = null; window.setTimeout(spawnDisk, 360); }
        if (!diskMode && !canRush && !wavePending && liveTargets().length === 0) {
          wavePending = true;
          onScore(1000);
          window.setTimeout(spawnRangeTargets, 650);
        }
      };
      if (weapon === 3) {
        const hitObjects = new Set<THREE.Object3D>();
        const pellets = [[0,0],[-.018,-.014],[.018,-.014],[-.025,.01],[.025,.01],[-.011,.027],[.011,.027],[-.035,-.002],[.035,-.002]];
        pellets.forEach(([dx, dy]) => {
          ray.setFromCamera(new THREE.Vector2(aimPoint.x + dx, aimPoint.y + dy), camera);
          const pelletHit = ray.intersectObjects(liveTargets(), false)[0];
          addTracer(ray, pelletHit?.distance || 48);
          if (pelletHit) hitObjects.add(pelletHit.object);
        });
        hitObjects.forEach(registerHit);
      } else {
        ray.setFromCamera(aimPoint, camera);
        const hit = ray.intersectObjects(liveTargets(), false)[0];
        addTracer(ray, hit?.distance || 60);
        if (hit) registerHit(hit.object);
      }
      const casing = new THREE.Mesh(
        new THREE.CylinderGeometry(.045, .045, .18, 10),
        new THREE.MeshStandardMaterial({ color: 0xffc84f, emissive: 0x5c3200, emissiveIntensity: .7, metalness: 1, roughness: .2 })
      );
      casing.rotation.z = Math.PI / 2;
      casing.position.copy(camera.position).add(new THREE.Vector3(.52, -.08, -.72).applyQuaternion(camera.quaternion));
      scene.add(casing);
      casings.push({ mesh: casing, v: new THREE.Vector3(.095 + Math.random() * .055, .115 + Math.random() * .035, .015).applyQuaternion(camera.quaternion), life: 2.2 });
    };
    const down = (e: KeyboardEvent) => { keys.add(e.key.toLowerCase()); if (e.key.toLowerCase() === "r") reload(); if (e.key === "Escape") { engaged = false; setLocked(false); } };
    const up = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    const mouse = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = THREE.MathUtils.clamp(e.clientX - rect.left, 0, rect.width);
      const y = THREE.MathUtils.clamp(e.clientY - rect.top, 0, rect.height);
      aimPoint.set(x / rect.width * 2 - 1, -(y / rect.height) * 2 + 1);
      host.style.setProperty("--aim-x", `${x}px`); host.style.setProperty("--aim-y", `${y}px`);
    };
    const pointerDown = (e: PointerEvent) => {
      if (!engaged) { engaged = true; setLocked(true); }
      if (e.button === 2) {
        aimingRef.current = !aimingRef.current; setAiming(aimingRef.current);
        camera.fov = aimingRef.current ? (weapon === 4 || weapon === 6 ? 24 : 38) : 68;
        camera.updateProjectionMatrix();
        return;
      }
      if (e.button === 0) { firing = true; shoot(performance.now()); }
    };
    const pointerUp = () => { firing = false; };
    const stopFiring = () => { firing = false; };
    const lock = () => {};
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("mousemove", mouse); document.addEventListener("pointerlockchange", lock);
    renderer.domElement.addEventListener("pointerdown", pointerDown); window.addEventListener("pointerup", pointerUp); window.addEventListener("blur", stopFiring); renderer.domElement.addEventListener("pointercancel", stopFiring); renderer.domElement.addEventListener("mouseleave", stopFiring); renderer.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
    let frame = 0; let previous = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(.04, (now - previous) / 1000); previous = now;
      camera.rotation.set(pitch + recoilKick * .38, yaw + recoilSide * .18, recoilSide * .08, "YXZ");
      const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)); const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      if (keys.has("w")) camera.position.addScaledVector(forward, dt * 6); if (keys.has("s")) camera.position.addScaledVector(forward, -dt * 6);
      if (keys.has("a")) camera.position.addScaledVector(right, -dt * 6); if (keys.has("d")) camera.position.addScaledVector(right, dt * 6);
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -11, 11); camera.position.z = THREE.MathUtils.clamp(camera.position.z, -3, 14);
      const targetX = aimingRef.current ? -.29 : .1 + aimPoint.x * .22;
      const targetY = aimingRef.current ? -.8 : -.08 + aimPoint.y * .13 + Math.sin(now * .008) * (keys.size ? .018 : .006);
      const targetZ = aimingRef.current ? -.35 : -.18;
      weaponGroup.position.x += (targetX - weaponGroup.position.x) * .18;
      weaponGroup.position.y += (targetY - weaponGroup.position.y) * .18;
      weaponGroup.position.z += (targetZ - weaponGroup.position.z) * .18;
      weaponGroup.visible = !aimingRef.current || weaponGroup.position.y > -.72;
      const lookPitch = (aimingRef.current ? 0 : -aimPoint.y * .055) + recoilKick;
      const lookYaw = (aimingRef.current ? 0 : -aimPoint.x * .085) + recoilSide;
      weaponGroup.rotation.x += (lookPitch - weaponGroup.rotation.x) * .16;
      weaponGroup.rotation.y += (lookYaw - weaponGroup.rotation.y) * .16;
      weaponGroup.rotation.z += (recoilSide * .7 - weaponGroup.rotation.z) * .12;
      recoilKick *= specs[weapon].auto ? .84 : .78;
      recoilSide *= .72;
      if (firing && specs[weapon].auto) shoot(now);
      if (reloadStart) {
        const t = (now - reloadStart) / 1350; weaponGroup.rotation.z = Math.sin(Math.min(1, t) * Math.PI) * .65; weaponGroup.position.y -= Math.sin(Math.min(1, t) * Math.PI) * .38;
        if (t >= 1) { reloadStart = 0; ammoRef.current = specs[weapon].mag; setAmmo(ammoRef.current); reloadRef.current = false; setReloading(false); }
      }
      if (currentDisk) {
        currentDisk.position.x += currentDisk.userData.vx;
        const travel = Math.min(1, Math.abs(currentDisk.position.x - currentDisk.userData.startX) / 32);
        currentDisk.position.y = currentDisk.userData.baseY
          + Math.sin(travel * Math.PI) * currentDisk.userData.arcHeight
          + Math.sin(travel * Math.PI * 2) * currentDisk.userData.waveHeight;
        currentDisk.position.z = currentDisk.userData.startZ + Math.sin(travel * Math.PI) * currentDisk.userData.depthCurve;
        currentDisk.rotation.z += currentDisk.userData.spinSpeed;
        currentDisk.rotation.y = currentDisk.userData.tilt + Math.sin(travel * Math.PI * 2) * .18;
        if (Math.abs(currentDisk.position.x) > 17) { scene.remove(currentDisk); currentDisk = null; window.setTimeout(spawnDisk, 180 + Math.random() * 420); }
      }
      if (canRush) {
        const seconds = now / 1000;
        targets.forEach((target) => {
          if (!target.userData.canRush || !target.visible) return;
          const cycle = target.userData.cycle;
          const local = ((seconds + target.userData.phase) % cycle + cycle) % cycle;
          const flight = Math.min(1, local / 2.15);
          if (local < 2.15) {
            target.position.y = .5 + Math.sin(flight * Math.PI) * target.userData.height;
            target.rotation.x += .08; target.rotation.z += .045;
          } else {
            target.position.y = -.8;
          }
        });
      }
      casings.forEach((c) => {
        c.mesh.position.add(c.v); c.v.y -= .0065;
        c.mesh.rotation.x += .31; c.mesh.rotation.z += .23;
        c.life -= dt; if (c.life <= 0 || c.mesh.position.y < .03) { c.life = 0; scene.remove(c.mesh); }
      });
      tracers.forEach((tracer) => {
        tracer.life -= dt;
        (tracer.line.material as THREE.LineBasicMaterial).opacity = Math.max(0, tracer.life / .13) * .8;
        if (tracer.life <= 0) {
          scene.remove(tracer.line);
          tracer.line.geometry.dispose();
          (tracer.line.material as THREE.Material).dispose();
        }
      });
      for (let i = tracers.length - 1; i >= 0; i--) if (tracers[i].life <= 0) tracers.splice(i, 1);
      fragments.forEach((fragment) => {
        fragment.mesh.position.add(fragment.v);
        fragment.v.y -= .0085;
        fragment.mesh.rotation.x += fragment.spin.x; fragment.mesh.rotation.y += fragment.spin.y; fragment.mesh.rotation.z += fragment.spin.z;
        fragment.life -= dt;
        (fragment.mesh.material as THREE.MeshStandardMaterial).opacity = Math.min(1, fragment.life * 1.8);
        if (fragment.life <= 0 || fragment.mesh.position.y < 0) {
          fragment.life = 0; scene.remove(fragment.mesh); fragment.mesh.geometry.dispose(); (fragment.mesh.material as THREE.Material).dispose();
        }
      });
      for (let i = fragments.length - 1; i >= 0; i--) if (fragments[i].life <= 0) fragments.splice(i, 1);
      renderer.render(scene, camera); frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    const resize = () => { camera.aspect = host.clientWidth / host.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(host.clientWidth, host.clientHeight); };
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("mousemove", mouse);
      document.removeEventListener("pointerlockchange", lock);
      window.removeEventListener("pointerup", pointerUp);
      window.removeEventListener("blur", stopFiring);
      renderer.domElement.removeEventListener("pointercancel", stopFiring);
      renderer.domElement.removeEventListener("mouseleave", stopFiring);
      renderer.domElement.removeEventListener("pointerdown", pointerDown);
      renderer.dispose();
      audioCtxRef.current?.close();
      audioCtxRef.current = null;
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [active, canRush, diskMode, weapon]);

  return <div className={`threeFps ${locked ? "playing" : ""}`} ref={mount}>
    <div className="fpsHud"><span>{specs[weapon].name}</span><b>{ammo}<small> / {specs[weapon].mag}</small></b><em>{reloading ? "RELOADING..." : specs[weapon].auto ? "AUTO" : "SEMI"}</em></div>
    <div className={`fpsCrosshair ${hitMarker ? "hit" : ""}`}>{hitMarker ? "×" : "+"}</div>
    {aiming && <div className={`fpsScope fpsScope-${weapon}`}><i /><i /><span /><b>×{weapon === 4 || weapon === 6 ? 8 : weapon === 2 ? 4 : 2}</b></div>}
    {!locked && <div className="fpsStart"><b>3D FPV 시작</b><span>클릭하여 게임 시작</span><small>WASD 이동 · 클릭 발사 · R 재장전 · 우클릭 조준</small></div>}
  </div>;
}
