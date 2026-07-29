"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ThreeFPS from "./three-fps";

type Item = { name: string; short: string; power: number; radius: number; color: string };
type Target = { x: number; y: number; w: number; h: number; hp: number; max: number; kind: "brick" | "target" | "can" | "window" | "disk"; vx?: number; vy?: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number };
type Projectile = { sx: number; sy: number; tx: number; ty: number; start: number; duration: number; color: string; label: string };
type Casing = { x: number; y: number; vx: number; vy: number; spin: number; life: number };

const explosives: Item[] = [
  { name: "C2 블록", short: "C2", power: 95, radius: 150, color: "#ff5b35" },
  { name: "파편 수류탄", short: "FRAG", power: 62, radius: 100, color: "#a5b86a" },
  { name: "점착 폭탄", short: "STKY", power: 72, radius: 112, color: "#e5b44b" },
  { name: "충격 폭탄", short: "IMP", power: 42, radius: 135, color: "#69d3ff" },
  { name: "소이탄", short: "FIRE", power: 55, radius: 120, color: "#ff8d35" },
  { name: "EMP 펄스", short: "EMP", power: 48, radius: 170, color: "#7d8cff" },
  { name: "미니 지뢰", short: "MINE", power: 68, radius: 90, color: "#8da064" },
  { name: "원격 폭탄", short: "RMT", power: 82, radius: 130, color: "#f25757" },
  { name: "음파 폭탄", short: "SONIC", power: 36, radius: 190, color: "#c77dff" },
  { name: "메가 폭죽", short: "MEGA", power: 88, radius: 145, color: "#ff3f81" },
];

const guns: Item[] = [
  { name: "전술 권총", short: "PSTL", power: 22, radius: 16, color: "#dfdfdf" },
  { name: "기관단총", short: "SMG", power: 15, radius: 14, color: "#86d7ff" },
  { name: "돌격 소총", short: "AR", power: 28, radius: 16, color: "#9ee87b" },
  { name: "펌프 샷건", short: "SG", power: 50, radius: 34, color: "#ffb454" },
  { name: "지정 사수총", short: "DMR", power: 58, radius: 12, color: "#dfbb7a" },
  { name: "경기관총", short: "LMG", power: 19, radius: 18, color: "#f7dd66" },
  { name: "레일 블래스터", short: "RAIL", power: 78, radius: 22, color: "#66e8ff" },
  { name: "플라즈마 건", short: "PLSM", power: 43, radius: 30, color: "#b47dff" },
  { name: "리볼버", short: "RVLR", power: 46, radius: 14, color: "#f38d56" },
  { name: "미니 캐논", short: "M-CN", power: 86, radius: 45, color: "#ff6254" },
];

function makeTargets(mode: "explosive" | "gun" = "explosive"): Target[] {
  const out: Target[] = [];
  if (mode === "gun") {
    const cans = [
      [115, 365], [175, 365], [235, 365], [145, 311], [205, 311],
      [175, 257], [455, 365], [515, 365], [575, 365], [485, 311],
      [545, 311], [515, 257],
    ];
    cans.forEach(([x, y], i) => out.push({ x, y, w: 34, h: 54, hp: 34 + (i % 3) * 8, max: 50, kind: "can", vx: i % 2 ? 1.15 : -1.15 }));
    [{ x: 332, y: 104, s: 30 }, { x: 106, y: 158, s: 38 }, { x: 566, y: 148, s: 36 }].forEach((p) =>
      out.push({ x: p.x, y: p.y, w: p.s, h: p.s, hp: 90, max: 90, kind: "target" })
    );
    return out;
  }
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 9; col++) {
      const max = 46 + row * 8;
      out.push({ x: 42 + col * 69, y: 310 + row * 36, w: 63, h: 29, hp: max, max, kind: "brick" });
    }
  }
  for (let row = 0; row < 4; row++) for (let col = 0; col < 7; col++) {
    const edge = col === 0 || col === 6;
    const isWindow = !edge && row < 3 && col % 2 === 0;
    out.push({ x: 105 + col * 70, y: 78 + row * 58, w: 67, h: 53, hp: isWindow ? 36 : 72, max: isWindow ? 36 : 72, kind: isWindow ? "window" : "brick" });
  }
  return out;
}

function makeDisk(index = 0): Target[] {
  const fromLeft = index % 2 === 0;
  const speed = 7.2 + (index % 5) * .62;
  return [{
    x: fromLeft ? 28 : 624, y: 90 + (index * 67) % 270,
    w: 48, h: 18, hp: 30, max: 30, kind: "disk",
    vx: fromLeft ? speed : -speed, vy: index % 3 === 0 ? .72 : index % 3 === 1 ? -.58 : .32,
  }];
}

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scopeRef = useRef<HTMLDivElement>(null);
  const gunViewRef = useRef<HTMLDivElement>(null);
  const targetsRef = useRef<Target[]>(makeTargets("gun"));
  const particlesRef = useRef<Particle[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);
  const casingsRef = useRef<Casing[]>([]);
  const shakeRef = useRef(0);
  const cursorRef = useRef({ x: 350, y: 240 });
  const [mode, setMode] = useState<"explosive" | "gun">("gun");
  const [selected, setSelected] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [remaining, setRemaining] = useState(targetsRef.current.length);
  const [sound, setSound] = useState(true);
  const [aiming, setAiming] = useState(false);
  const [scopePos, setScopePos] = useState({ x: 350, y: 315 });
  const [challenge, setChallenge] = useState(false);
  const [diskMode, setDiskMode] = useState(false);
  const diskModeRef = useRef(false);
  const [shotsLeft, setShotsLeft] = useState(2);
  const shotsLeftRef = useRef(2);
  const [rankings, setRankings] = useState<{ score: number; disks: number; date: string }[]>([]);
  const savedRunRef = useRef(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [waves, setWaves] = useState(0);
  const challengeRef = useRef(false);
  const selectedRef = useRef({ mode, selected });

  useEffect(() => { selectedRef.current = { mode, selected }; }, [mode, selected]);
  useEffect(() => { challengeRef.current = challenge; }, [challenge]);
  useEffect(() => { diskModeRef.current = diskMode; }, [diskMode]);
  useEffect(() => {
    try { setRankings(JSON.parse(localStorage.getItem("blast-disk-rankings") || "[]")); } catch { /* empty ranking */ }
  }, []);
  useEffect(() => {
    if (!challenge || !diskMode || timeLeft > 0 || savedRunRef.current) return;
    savedRunRef.current = true;
    const next = [...rankings, { score, disks: waves, date: new Date().toLocaleDateString("ko-KR") }]
      .sort((a, b) => b.score - a.score).slice(0, 5);
    setRankings(next);
    localStorage.setItem("blast-disk-rankings", JSON.stringify(next));
  }, [challenge, diskMode, rankings, score, timeLeft, waves]);

  useEffect(() => {
    if (!challenge || timeLeft <= 0) return;
    const timer = window.setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [challenge, timeLeft]);

  useEffect(() => {
    if (!challenge || timeLeft <= 0 || remaining !== 0) return;
    if (diskMode) {
      if (waves >= 20) {
        setTimeLeft(0);
      } else {
        const next = waves + 1;
        targetsRef.current = makeDisk(next - 1);
        setRemaining(1);
        shotsLeftRef.current = 2; setShotsLeft(2);
        setWaves(next);
        setScore((s) => s + 150);
      }
    } else {
      targetsRef.current = makeTargets("gun");
      setRemaining(targetsRef.current.length);
      setWaves((w) => w + 1);
      setScore((s) => s + 750);
    }
  }, [challenge, diskMode, remaining, timeLeft, waves]);

  const audio = useCallback((boom: boolean) => {
    if (!sound) return;
    const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = boom ? "sawtooth" : "square";
    osc.frequency.setValueAtTime(boom ? 95 : 280, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(boom ? 35 : 90, ctx.currentTime + .13);
    gain.gain.setValueAtTime(.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + .17);
  }, [sound]);

  const impact = useCallback((item: Item, x: number, y: number, isBoom: boolean) => {
    if (isBoom) shakeRef.current = Math.min(13, item.power / 7);
    let hits = 0;
    let destroyed = 0;
    targetsRef.current.forEach((t) => {
      if (t.hp <= 0) return;
      const cx = t.x + t.w / 2, cy = t.y + t.h / 2;
      const d = Math.hypot(cx - x, cy - y);
      if (d < item.radius + Math.max(t.w, t.h) / 2) {
        const damage = isBoom ? item.power * Math.max(.2, 1 - d / (item.radius * 1.25)) : item.power;
        t.hp -= damage;
        hits++;
        if (t.hp <= 0) destroyed++;
      }
    });
    const count = isBoom ? 44 : 12;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = (isBoom ? 2.5 : 1.2) + Math.random() * (isBoom ? 6 : 3);
      particlesRef.current.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color: Math.random() > .45 ? item.color : "#fff3b0", size: 2 + Math.random() * (isBoom ? 7 : 3) });
    }
    if (hits) {
      setCombo((c) => c + 1);
      setScore((s) => s + hits * 25 + destroyed * 200 + combo * 5);
      setRemaining(targetsRef.current.filter((t) => t.hp > 0).length);
    } else setCombo(0);
    audio(isBoom);
  }, [audio, combo]);

  const fire = useCallback((x: number, y: number) => {
    const current = selectedRef.current;
    const item = (current.mode === "explosive" ? explosives : guns)[current.selected];
    if (current.mode === "explosive") {
      const duration = 520;
      projectilesRef.current.push({ sx: 350, sy: 510, tx: x, ty: y, start: performance.now(), duration, color: item.color, label: item.short });
      window.setTimeout(() => impact(item, x, y, true), duration);
    } else {
      if (diskModeRef.current && challengeRef.current) {
        if (shotsLeftRef.current <= 0) return;
        shotsLeftRef.current -= 1;
        setShotsLeft(shotsLeftRef.current);
      }
      const model = gunViewRef.current;
      if (model) {
        model.classList.remove("kick");
        void model.offsetWidth;
        model.classList.add("kick");
        window.setTimeout(() => model.classList.remove("kick"), 130);
      }
      casingsRef.current.push({ x: 540, y: 365, vx: 2.8 + Math.random() * 2.2, vy: -5.8 - Math.random() * 2.5, spin: Math.random() * 6, life: 1 });
      impact(item, x, y, false);
    }
  }, [impact]);

  const reset = useCallback((nextMode?: "explosive" | "gun") => {
    const scene = nextMode ?? selectedRef.current.mode;
    targetsRef.current = makeTargets(scene);
    particlesRef.current = [];
    projectilesRef.current = [];
    casingsRef.current = [];
    setScore(0); setCombo(0); setRemaining(targetsRef.current.length);
  }, []);

  const switchMode = (next: "explosive" | "gun") => {
    setChallenge(false);
    setDiskMode(false);
    setAiming(false);
    setMode(next); setSelected(0); selectedRef.current = { mode: next, selected: 0 }; reset(next);
  };

  const startChallenge = () => {
    setChallenge(true); setDiskMode(false); challengeRef.current = true; setTimeLeft(30); setWaves(1);
    setMode("gun"); setSelected(1); selectedRef.current = { mode: "gun", selected: 1 };
    targetsRef.current = makeTargets("gun"); setRemaining(targetsRef.current.length);
    setScore(0); setCombo(0);
  };

  const startDiskChallenge = () => {
    setChallenge(true); setDiskMode(true); challengeRef.current = true; setTimeLeft(40); setWaves(1);
    diskModeRef.current = true; savedRunRef.current = false; shotsLeftRef.current = 2; setShotsLeft(2);
    setMode("gun"); setSelected(0); selectedRef.current = { mode: "gun", selected: 0 };
    targetsRef.current = makeDisk(0); setRemaining(1);
    setScore(0); setCombo(0);
  };

  const exitDiskMode = () => {
    setChallenge(false); setDiskMode(false); challengeRef.current = false; diskModeRef.current = false;
    setTimeLeft(30); setWaves(0); setScore(0); setCombo(0); reset("gun");
  };

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    let frame = 0;
    const render = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      const rect = c.getBoundingClientRect();
      if (c.width !== rect.width * dpr || c.height !== rect.height * dpr) {
        c.width = rect.width * dpr; c.height = rect.height * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sx = rect.width / 700, sy = rect.height / 500;
      ctx.save(); ctx.scale(sx, sy);
      if (shakeRef.current > .2) {
        ctx.translate((Math.random() - .5) * shakeRef.current, (Math.random() - .5) * shakeRef.current);
        shakeRef.current *= .88;
      }
      const bg = ctx.createLinearGradient(0, 0, 0, 500);
      bg.addColorStop(0, "#13221f"); bg.addColorStop(1, "#07100f");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 700, 500);
      if (selectedRef.current.mode === "gun") {
        const sky = ctx.createLinearGradient(0, 0, 0, 310);
        sky.addColorStop(0, "#243b3a"); sky.addColorStop(.62, "#53655d"); sky.addColorStop(1, "#182520");
        ctx.fillStyle = sky; ctx.fillRect(0, 0, 700, 285);
        ctx.fillStyle = "rgba(214,232,198,.16)"; ctx.beginPath(); ctx.arc(535, 74, 43, 0, 7); ctx.fill();
        ctx.fillStyle = "#18251f"; ctx.beginPath(); ctx.moveTo(0, 215); ctx.lineTo(95, 142); ctx.lineTo(178, 208); ctx.lineTo(292, 128); ctx.lineTo(400, 218); ctx.lineTo(525, 137); ctx.lineTo(700, 220); ctx.lineTo(700, 300); ctx.lineTo(0, 300); ctx.fill();
        ctx.fillStyle = "#26342e"; ctx.fillRect(0, 240, 700, 260);
        ctx.strokeStyle = "rgba(194,221,190,.16)"; ctx.lineWidth = 1;
        [40, 95, 160, 235, 320].forEach((d, i) => {
          const y = 270 + d * .55; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(700, y); ctx.stroke();
          ctx.fillStyle = "rgba(218,237,206,.35)"; ctx.font = "9px Consolas"; ctx.textAlign = "left"; ctx.fillText(`${(i + 1) * 50}M`, 12, y - 4);
        });
        for (let x = -350; x <= 1050; x += 140) { ctx.beginPath(); ctx.moveTo(350, 250); ctx.lineTo(x, 500); ctx.stroke(); }
        ctx.fillStyle = "rgba(205,225,208,.08)"; ctx.fillRect(0, 235, 700, 55);
      }
      ctx.strokeStyle = "rgba(140,220,177,.06)";
      for (let x = 0; x < 700; x += 35) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 500); ctx.stroke(); }
      for (let y = 0; y < 500; y += 35) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(700, y); ctx.stroke(); }
      ctx.fillStyle = "#101a18"; ctx.fillRect(0, 462, 700, 38);
      if (selectedRef.current.mode === "explosive") {
        ctx.fillStyle = "rgba(0,0,0,.38)"; ctx.beginPath(); ctx.moveTo(78, 468); ctx.lineTo(645, 468); ctx.lineTo(610, 485); ctx.lineTo(42, 485); ctx.fill();
        ctx.fillStyle = "#5d3225"; ctx.beginPath(); ctx.moveTo(105, 78); ctx.lineTo(575, 78); ctx.lineTo(610, 58); ctx.lineTo(138, 58); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#2d1b17"; ctx.beginPath(); ctx.moveTo(575, 78); ctx.lineTo(610, 58); ctx.lineTo(610, 274); ctx.lineTo(575, 310); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(255,196,135,.18)"; ctx.beginPath(); ctx.moveTo(138, 58); ctx.lineTo(610, 58); ctx.lineTo(610, 274); ctx.stroke();
      }
      targetsRef.current.forEach((t) => {
        if (t.hp <= 0) return;
        if (challengeRef.current && (t.kind === "can" || t.kind === "disk") && t.vx) {
          t.x += t.vx;
          if (t.kind === "can" && (t.x < 25 || t.x + t.w > 675)) t.vx *= -1;
          if (t.kind === "disk" && (t.x + t.w < -10 || t.x > 710)) {
            t.hp = 0; setCombo(0); setRemaining(0); return;
          }
          if (t.kind === "disk" && t.vy) {
            t.y += t.vy;
          }
        }
        if (t.kind === "brick") {
          const r = Math.max(70, 155 * (t.hp / t.max));
          const depth = t.y < 300 ? 7 : 4;
          ctx.fillStyle = `rgb(${Math.max(35, r - 45)},${Math.max(24, Math.round(r * .35))},28)`;
          ctx.beginPath(); ctx.moveTo(t.x + t.w, t.y); ctx.lineTo(t.x + t.w + depth, t.y - depth); ctx.lineTo(t.x + t.w + depth, t.y + t.h - depth); ctx.lineTo(t.x + t.w, t.y + t.h); ctx.fill();
          ctx.fillStyle = `rgb(${Math.min(190, r + 24)},${Math.round(r * .62)},52)`;
          ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(t.x + depth, t.y - depth); ctx.lineTo(t.x + t.w + depth, t.y - depth); ctx.lineTo(t.x + t.w, t.y); ctx.fill();
          ctx.fillStyle = `rgb(${r},${Math.round(r * .52)},42)`;
          ctx.fillRect(t.x, t.y, t.w, t.h);
          ctx.strokeStyle = "#291914"; ctx.lineWidth = 3; ctx.strokeRect(t.x, t.y, t.w, t.h);
          ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(t.x + 4, t.y + 4, t.w - 8, 3);
          if (t.y < 300) { ctx.strokeStyle = "rgba(255,200,120,.17)"; ctx.beginPath(); ctx.moveTo(t.x + 12, t.y + 4); ctx.lineTo(t.x + 32, t.y + 22); ctx.lineTo(t.x + 23, t.y + 48); ctx.stroke(); }
        } else if (t.kind === "window") {
          ctx.fillStyle = "#0a1110"; ctx.fillRect(t.x + 7, t.y + 8, t.w, t.h);
          ctx.fillStyle = "#172c32"; ctx.fillRect(t.x, t.y, t.w, t.h);
          ctx.strokeStyle = "#9ecad0"; ctx.lineWidth = 4; ctx.strokeRect(t.x + 3, t.y + 3, t.w - 6, t.h - 6);
          ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(t.x + t.w / 2, t.y + 4); ctx.lineTo(t.x + t.w / 2, t.y + t.h - 4); ctx.moveTo(t.x + 4, t.y + t.h / 2); ctx.lineTo(t.x + t.w - 4, t.y + t.h / 2); ctx.stroke();
          ctx.strokeStyle = "rgba(183,240,255,.55)"; ctx.beginPath(); ctx.moveTo(t.x + 10, t.y + 9); ctx.lineTo(t.x + 28, t.y + 22); ctx.lineTo(t.x + 14, t.y + 41); ctx.stroke();
        } else if (t.kind === "can") {
          const dent = 1 - Math.max(0, t.hp) / t.max;
          ctx.save(); ctx.translate(t.x + t.w / 2, t.y + t.h / 2); ctx.rotate(dent * .18);
          ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.beginPath(); ctx.ellipse(7, 31, 22, 7, 0, 0, 7); ctx.fill();
          const cg = ctx.createLinearGradient(-17, 0, 17, 0); cg.addColorStop(0, "#5e7074"); cg.addColorStop(.25, "#dce9e7"); cg.addColorStop(.55, "#769196"); cg.addColorStop(1, "#28393c");
          ctx.fillStyle = cg; ctx.beginPath(); ctx.roundRect(-17, -27 + dent * 5, 34, 54 - dent * 8, 6); ctx.fill();
          ctx.fillStyle = "#d8ff58"; ctx.fillRect(-17, -10, 34, 22); ctx.fillStyle = "#17201d"; ctx.font = "900 9px Arial"; ctx.textAlign = "center"; ctx.fillText("BLAST", 0, 4);
          ctx.fillStyle = "#26383b"; ctx.beginPath(); ctx.ellipse(0, -25 + dent * 5, 15, 4, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#9fb0b1"; ctx.stroke();
          ctx.restore();
        } else if (t.kind === "disk") {
          ctx.save(); ctx.translate(t.x + t.w / 2, t.y + t.h / 2);
          const dir = Math.sign(t.vx || 1);
          for (let trail = 1; trail <= 5; trail++) {
            ctx.globalAlpha = .16 / trail; ctx.fillStyle = "#8eeeff"; ctx.beginPath(); ctx.ellipse(-dir * trail * 13, 0, 27, 7, 0, 0, 7); ctx.fill();
          }
          ctx.globalAlpha = 1;
          ctx.shadowColor = "#76e9ff"; ctx.shadowBlur = 13;
          const dg = ctx.createLinearGradient(0, -9, 0, 9); dg.addColorStop(0, "#d9f5f4"); dg.addColorStop(.45, "#608f98"); dg.addColorStop(1, "#1e353b");
          ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(0, 0, 24, 9, 0, 0, 7); ctx.fill();
          ctx.fillStyle = "#d9ff57"; ctx.beginPath(); ctx.ellipse(0, -1, 8, 3, 0, 0, 7); ctx.fill();
          ctx.strokeStyle = "#a7c7ca"; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, 0, 19, 6, 0, 0, 7); ctx.stroke(); ctx.restore();
        } else {
          const cx = t.x + t.w / 2, cy = t.y + t.h / 2;
          ctx.fillStyle = "rgba(0,0,0,.34)"; ctx.beginPath(); ctx.ellipse(cx + 7, t.y + t.h * 1.72, t.w * .58, t.w * .14, 0, 0, 7); ctx.fill();
          ctx.strokeStyle = "#777f77"; ctx.lineWidth = Math.max(2, t.w / 13); ctx.beginPath(); ctx.moveTo(cx, t.y + t.h); ctx.lineTo(cx, t.y + t.h + t.h * .72); ctx.moveTo(cx, t.y + t.h * 1.45); ctx.lineTo(cx - t.w * .35, t.y + t.h * 1.72); ctx.moveTo(cx, t.y + t.h * 1.45); ctx.lineTo(cx + t.w * .35, t.y + t.h * 1.72); ctx.stroke();
          ["#d7e0d2", "#c9342c", "#f1e7d2", "#c9342c", "#171b19"].forEach((color, i) => {
            ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx, cy, t.w * (.5 - i * .095), 0, 7); ctx.fill();
          });
          ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, t.w / 2, 0, 7); ctx.stroke();
        }
      });
      particlesRef.current = particlesRef.current.filter((p) => p.life > .02);
      particlesRef.current.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += .09; p.life *= .94;
        ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * p.life, 0, 7); ctx.fill();
      });
      ctx.globalAlpha = 1;
      casingsRef.current = casingsRef.current.filter((casing) => casing.life > .03 && casing.y < 520);
      casingsRef.current.forEach((casing) => {
        casing.x += casing.vx; casing.y += casing.vy; casing.vy += .24; casing.spin += .32; casing.life *= .985;
        ctx.save(); ctx.translate(casing.x, casing.y); ctx.rotate(casing.spin); ctx.globalAlpha = casing.life;
        const brass = ctx.createLinearGradient(-6, 0, 6, 0); brass.addColorStop(0, "#6f4819"); brass.addColorStop(.45, "#ffd56d"); brass.addColorStop(1, "#7f541e");
        ctx.fillStyle = brass; ctx.fillRect(-7, -3, 14, 6); ctx.fillStyle = "#3b2813"; ctx.fillRect(5, -3, 2, 6); ctx.restore();
      });
      ctx.globalAlpha = 1;
      const now = performance.now();
      projectilesRef.current = projectilesRef.current.filter((p) => now - p.start < p.duration);
      projectilesRef.current.forEach((p) => {
        const t = Math.min(1, (now - p.start) / p.duration);
        const eased = 1 - Math.pow(1 - t, 2);
        const px = p.sx + (p.tx - p.sx) * eased;
        const py = p.sy + (p.ty - p.sy) * eased - Math.sin(t * Math.PI) * 155;
        for (let j = 1; j < 5; j++) {
          const trail = Math.max(0, t - j * .025);
          const trailEase = 1 - Math.pow(1 - trail, 2);
          ctx.globalAlpha = .25 - j * .04; ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.sx + (p.tx - p.sx) * trailEase, p.sy + (p.ty - p.sy) * trailEase - Math.sin(trail * Math.PI) * 155, 5 - j * .7, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1; ctx.save(); ctx.translate(px, py); ctx.rotate(t * Math.PI * 5); ctx.shadowColor = p.color; ctx.shadowBlur = 14;
        if (["C2", "RMT", "STKY"].includes(p.label)) {
          ctx.fillStyle = "#26312d"; ctx.fillRect(-15, -10, 30, 20); ctx.strokeStyle = p.color; ctx.lineWidth = 2; ctx.strokeRect(-15, -10, 30, 20);
          ctx.fillStyle = p.color; ctx.font = "900 8px Consolas"; ctx.textAlign = "center"; ctx.fillText(p.label, 0, 3);
        } else {
          ctx.fillStyle = "#39463e"; ctx.beginPath(); ctx.arc(0, 2, 11, 0, 7); ctx.fill();
          ctx.strokeStyle = p.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 2, 8, -.8, 1.6); ctx.stroke();
          ctx.fillStyle = "#718078"; ctx.fillRect(-4, -13, 8, 8);
        }
        ctx.restore();
        if (t > .86) { ctx.globalAlpha = (t - .86) * 2; ctx.strokeStyle = p.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.tx, p.ty, 8 + (t - .86) * 65, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      });
      const cur = cursorRef.current;
      ctx.strokeStyle = "#eaffb5"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cur.x, cur.y, 13, 0, 7); ctx.moveTo(cur.x - 21, cur.y); ctx.lineTo(cur.x - 7, cur.y); ctx.moveTo(cur.x + 7, cur.y); ctx.lineTo(cur.x + 21, cur.y); ctx.moveTo(cur.x, cur.y - 21); ctx.lineTo(cur.x, cur.y - 7); ctx.moveTo(cur.x, cur.y + 7); ctx.lineTo(cur.x, cur.y + 21); ctx.stroke();
      ctx.restore();
      frame = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key >= "1" && e.key <= "9") setSelected(Number(e.key) - 1);
      if (e.key === "0") setSelected(9);
      if (e.key.toLowerCase() === "q") setAiming((active) => !active);
      if (e.code === "Space") { e.preventDefault(); fire(cursorRef.current.x, cursorRef.current.y); }
      if (e.key.toLowerCase() === "r") reset();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [fire, reset]);

  const items = mode === "explosive" ? explosives : guns;
  const pointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // The canvas is visually scaled while aiming. Measure the unscaled
    // viewport so the reticle, hit point and zoom origin stay identical.
    const r = e.currentTarget.parentElement!.getBoundingClientRect();
    const localX = Math.max(0, Math.min(r.width, e.clientX - r.left));
    const localY = Math.max(0, Math.min(r.height, e.clientY - r.top));
    cursorRef.current = { x: localX * 700 / r.width, y: localY * 500 / r.height };
    if (scopeRef.current) {
      scopeRef.current.style.left = `${localX}px`;
      scopeRef.current.style.top = `${65 + localY}px`;
    }
    if (gunViewRef.current) {
      const nx = localX / r.width - .5;
      const ny = localY / r.height - .5;
      gunViewRef.current.style.setProperty("--sway-x", `${nx * 28}px`);
      gunViewRef.current.style.setProperty("--sway-y", `${ny * 16}px`);
      gunViewRef.current.style.setProperty("--tilt", `${nx * 2.6}deg`);
    }
    if (e.buttons === 2 || aiming) setScopePos({ x: localX, y: 65 + localY });
    e.currentTarget.style.transformOrigin = `${localX}px ${localY}px`;
  };

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brandMark">B</span><div><b>BLAST YARD</b><small>파괴 실험장</small></div></div>
        <div className="stats">
          <span><small>점수</small><b>{score.toLocaleString()}</b></span>
          <span><small>연속 타격</small><b className="orange">× {combo}</b></span>
          <span><small>남은 표적</small><b>{remaining}</b></span>
          {challenge && <span className={timeLeft <= 5 ? "danger" : ""}><small>남은 시간</small><b>{timeLeft}s</b></span>}
          {challenge && diskMode && <span className={shotsLeft === 0 ? "danger" : ""}><small>현재 디스크 탄약</small><b>{shotsLeft}/2</b></span>}
        </div>
        <div className="topActions"><button className="challengeBtn" onClick={startChallenge}>⚡ 캔 러시</button><button className="challengeBtn diskBtn" onClick={startDiskChallenge}>◉ 디스크 샷</button><button className="iconBtn" onClick={() => setSound(!sound)} aria-label="소리 켜기 또는 끄기">{sound ? "◖))" : "◖×"}</button></div>
      </header>

      <section className="playArea">
        <aside className="armory">
          <div className="tabs">
            <button className="active gunOnlyTab">총기 무기고</button>
          </div>
          <div className="list">
            {items.map((item, i) => (
              <button key={item.name} className={`weapon ${selected === i ? "selected" : ""}`} onClick={() => setSelected(i)}>
                <span className="num">{i === 9 ? 0 : i + 1}</span>
                <span className="weaponIcon" style={{ "--item": item.color } as React.CSSProperties}>{item.short}</span>
                <span><b>{item.name}</b><small>파워 {item.power}</small></span>
                <i style={{ width: `${item.power}%` }} />
              </button>
            ))}
          </div>
        </aside>

        <div className="stageWrap">
          <div className="mission"><span>{challenge ? diskMode ? `DISK ${waves}/20` : `WAVE ${waves}` : mode === "gun" ? "RANGE 02" : "MISSION 01"}</span><b>{challenge ? diskMode ? "빠르게 날아오는 디스크를 하나씩 격추하세요!" : "움직이는 캔을 최대한 많이 맞히세요!" : mode === "gun" ? "캔과 과녁을 명중시키세요" : "건물을 완전히 철거하세요"}</b><small>{challenge ? diskMode ? "총 20개 · 명중 보너스 +150 · 우클릭 조준" : "웨이브 클리어 +750 · 우클릭 조준" : "클릭 / 터치로 발사 · Q 모드 전환 · R 재시작"}</small></div>
          {diskMode && <button className="exitMode" onClick={exitDiskMode}>× 디스크 모드 종료</button>}
          {mode === "explosive" ? <div className="canvasViewport">
            <canvas
              ref={canvasRef}
              className=""
              onPointerMove={pointer}
              onPointerDown={(e) => {
                pointer(e);
                if (e.button === 0) fire(cursorRef.current.x, cursorRef.current.y);
              }}
              onContextMenu={(e) => e.preventDefault()}
              aria-label="벽돌과 표적을 파괴하는 게임 영역"
            />
          </div> : <ThreeFPS weapon={selected} diskMode={diskMode} canRush={challenge && !diskMode} active={mode === "gun"} soundEnabled={sound} onScore={(points) => setScore((s) => s + points)} onProgress={setWaves} />}
          {false && mode === "gun" && aiming && (
            <div ref={scopeRef} style={{ left: scopePos.x, top: scopePos.y }} className={`scope scope-${selected} aiming`} aria-hidden="true">
              <i /><i /><span /><b />
              <em className="tick t1" /><em className="tick t2" /><em className="tick t3" /><em className="tick t4" />
              <small>×{[2, 1, 3, 1, 6, 2, 8, 4, 3, 5][selected]}</small>
            </div>
          )}
          {false && mode === "gun" && (
            <div ref={gunViewRef} className={`gunView gun-${selected} ${aiming ? "ads" : ""}`} aria-hidden="true">
              <div className="muzzleFlash" />
              <div className="barrel"><i /></div>
              <div className="gunScope"><i /></div>
              <div className="receiver"><b>{items[selected].short}</b><span /></div>
              <div className="magazine" />
              <div className="specialPart"><i /><i /><i /></div>
              <div className="grip" />
              <div className="stock" />
              <div className="underRail" />
              <div className="hands"><i /><i /></div>
            </div>
          )}
          {!challenge && remaining === 0 && <div className="clear"><small>작전 완료</small><b>YARD CLEARED</b><span>{score.toLocaleString()} PTS</span><button onClick={() => reset()}>다시 플레이</button></div>}
          {challenge && timeLeft === 0 && <div className="clear"><small>{diskMode ? "디스크 샷" : "캔 러시"} 종료 · {waves} WAVES</small><b>TIME UP!</b><span>{score.toLocaleString()} PTS</span><button onClick={diskMode ? startDiskChallenge : startChallenge}>한 번 더</button><button className="subBtn" onClick={exitDiskMode}>연습장으로</button></div>}
          {diskMode && <div className="ranking"><b>DISK TOP 5</b>{rankings.length === 0 ? <small>첫 기록에 도전하세요</small> : rankings.map((r, i) => <span key={`${r.date}-${i}`}><i>{i + 1}</i><strong>{r.score.toLocaleString()}</strong><em>{r.disks}/20</em></span>)}</div>}
          <button className="reset" onClick={() => reset()}>↻ 초기화</button>
          <div className="selectedInfo">
            <span className="ammo" style={{ background: items[selected].color }}>{items[selected].short}</span>
            <span><small>현재 장비</small><b>{items[selected].name}</b></span>
            <span className="power"><small>파괴력</small><b>{items[selected].power}</b></span>
          </div>
        </div>
      </section>
      <footer><span>BLAST YARD // SIMULATION BUILD 01</span><span>가상의 아케이드 게임입니다</span></footer>
    </main>
  );
}
