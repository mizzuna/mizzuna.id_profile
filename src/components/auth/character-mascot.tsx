"use client";

import React, { useEffect, useRef, useState } from "react";

// ==========================================
// 1. SPRING PHYSICS ENGINE
// ==========================================
export class Spring {
  value: number;
  target: number;
  velocity: number;
  stiffness: number;
  damping: number;

  constructor(value = 0, { stiffness = 170, damping = 26 } = {}) {
    this.value = value;
    this.target = value;
    this.velocity = 0;
    this.stiffness = stiffness;
    this.damping = damping;
  }

  set(options: { stiffness?: number; damping?: number }) {
    Object.assign(this, options);
    return this;
  }

  step(dt: number) {
    const slice = 1 / 240;
    for (let t = dt; t > 0; t -= slice) {
      const h = Math.min(slice, t);
      const acceleration =
        this.stiffness * (this.target - this.value) - this.damping * this.velocity;
      this.velocity += acceleration * h;
      this.value += this.velocity * h;
    }
    return this.value;
  }

  resting(epsilon = 0.01) {
    return (
      Math.abs(this.target - this.value) < epsilon &&
      Math.abs(this.velocity) < epsilon * 10
    );
  }
}

// Helpers
const CX = 150;
const EDGE = 190;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mix = (
  a: { x: number; y: number },
  b: { x: number; y: number },
  k: number
) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
const n = (v: number) => v.toFixed(2);

function lean(pv: { x: number; y: number }, deg: number, shear = 0) {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const t = Math.tan(a);
  const k = shear;
  const A = c + (1 - c) * k;
  const B = s * (1 - k);
  const C = -s + (s - t) * k;
  const D = c + (1 - c) * k;
  const e = pv.x - A * pv.x - C * pv.y;
  const f = pv.y - B * pv.x - D * pv.y;
  return {
    attr: `matrix(${[A, B, C, D, e, f].map(n).join(" ")})`,
    at: (x: number, y: number) => ({
      x: A * x + C * y + e,
      y: B * x + D * y + f,
    }),
  };
}

function curve(pts: number[][]) {
  const m = pts.length;
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let k = 0; k < m; k++) {
    const p0 = pts[(k - 1 + m) % m];
    const p1 = pts[k];
    const p2 = pts[(k + 1) % m];
    const p3 = pts[(k + 2) % m];
    d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(
      p1[1] + (p2[1] - p0[1]) / 6
    )} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(
      p2[1] - (p3[1] - p1[1]) / 6
    )} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d + "Z";
}

function setAttr(el: Element, name: string, v: string) {
  if (el.getAttribute(name) !== v) el.setAttribute(name, v);
}

function fadeEl(el: HTMLElement | SVGElement, v: number) {
  const o = v.toFixed(3);
  if (el.dataset.o !== o) {
    el.dataset.o = o;
    el.style.opacity = o;
  }
}

// ==========================================
// 2. CHARACTER DROP (LIQUID BLOB)
// ==========================================
const characterDrop = {
  RX: 64,
  RY: 54,
  BASE: 0.82,
  CY_PEEK: EDGE - 22,

  outline(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    spread: number,
    crownAt: number,
    t: number
  ) {
    const pts: number[][] = [];
    const m = 22;
    const base = cy + ry * this.BASE;
    for (let k = 0; k < m; k++) {
      const a = (k / m) * Math.PI * 2;
      const s = Math.sin(a);
      const crown =
        0.14 * Math.exp(-((a - 1.5 * Math.PI - crownAt) ** 2) / 0.22);
      const w =
        1 +
        0.035 * Math.sin(3 * a + 1.7 * t) +
        0.025 * Math.sin(5 * a - 1.1 * t + 1) +
        0.02 * Math.sin(2 * a + 0.6 * t) +
        crown;
      let x = cx + Math.cos(a) * rx * w;
      if (s > 0.1)
        x +=
          Math.sign(Math.cos(a)) *
          spread *
          rx *
          0.72 *
          ((s - 0.1) / 0.9) ** 2.4;
      pts.push([x, Math.min(cy + s * ry * w, base)]);
    }
    return curve(pts);
  },

  build(svgBack: SVGSVGElement, svgFront: SVGSVGElement) {
    const q = (s: string, r: Element) => [...r.querySelectorAll(s)];
    const [body] = q(".dr-body", svgBack);
    const skin = [body, ...q(".dr-skin", svgBack)] as SVGElement[];
    const [caustic] = q(".dr-caustic", svgBack);
    const [shine] = q(".dr-shine", svgBack);
    const [dot] = q(".dr-dot", svgBack);
    const cheeks = q(".dr-cheek", svgBack) as SVGElement[];
    const brows = q(".dr-brow", svgBack) as SVGElement[];
    const [mouth] = q(".dr-mouth", svgBack) as SVGPathElement[];
    const [tongue] = q(".dr-tongue", svgBack) as SVGElement[];
    const eyes = q(".dr-eye", svgBack).map((g) => ({
      g: g as SVGElement,
      iris: q(".dr-iris", g)[0] as SVGElement,
      glints: q(".dr-glint", g) as SVGElement[],
      arc: q(".dr-arc", g)[0] as SVGElement,
    }));
    const contacts = q(".dr-contact", svgFront) as SVGElement[];
    const [drip] = q(".dr-drip", svgFront) as SVGElement[];
    const arms = q(".dr-arm", svgFront) as SVGElement[];
    const hands = q(".dr-hand", svgFront) as SVGElement[];

    return (r: any) => {
      const { stand: st, sx, sy, lookX: lx, lookY: ly, shake: sh, edge, t } = r;
      const lift = Math.min(0, r.hop) * (0.8 + 0.4 * st);
      const splat = Math.max(0, r.hop) * 0.04 * st;
      const spread = st * clamp(1 + lift / 10, 0, 1);
      const rx = this.RX * (1 + sx * 0.22 + 0.08 * spread + splat);
      const ry = this.RY * (1 + sy * 0.22 - 0.14 * spread - splat);
      const cy = this.CY_PEEK + (edge - ry * this.BASE - this.CY_PEEK) * st + lift;
      const L = lean(
        { x: CX + sh * st, y: cy + ry * this.BASE },
        r.tilt + r.no * 6,
        st
      );
      const M = L.attr;

      const crownAt = clamp(r.sway / 24, -0.5, 0.5);
      const d = this.outline(CX, cy, rx, ry, spread, crownAt, r.calm ? 0 : t);
      for (const el of skin) {
        if (el) {
          setAttr(el, "d", d);
          setAttr(el, "transform", M);
        }
      }
      if (caustic)
        setAttr(
          caustic,
          "transform",
          `${M} translate(${n(CX + rx * 0.16)} ${n(cy + ry * 0.6)})`
        );
      if (shine)
        setAttr(
          shine,
          "transform",
          `${M} translate(${n(CX - rx * 0.46)} ${n(cy - ry * 0.4)}) rotate(-40)`
        );
      if (dot)
        setAttr(
          dot,
          "transform",
          `${M} translate(${n(CX + crownAt * 40 - 6)} ${n(cy - ry * 0.98)})`
        );

      // Eyes
      const open =
        clamp(1 - r.blink, 0.08, 1) *
        (1 - clamp(r.lid, 0, 0.95) * 0.75) *
        (1 + 0.25 * r.wide);
      const joy = clamp(r.joy, 0, 1);
      const at = [-1, 1].map((side) => ({
        side,
        x: CX + side * 24 * (1 + sx) + lx * 9,
        y: cy - 8 * (1 + sy) + ly * 6,
      }));

      eyes.forEach((e, i) => {
        setAttr(e.g, "transform", `${M} translate(${n(at[i].x)} ${n(at[i].y)})`);
        setAttr(
          e.iris,
          "transform",
          `scale(${n(1 + 0.15 * r.wide)} ${n(Math.max(0.05, open * (1 - joy)))})`
        );
        if (e.glints[0])
          setAttr(
            e.glints[0],
            "transform",
            `translate(${n(2.8 + lx * 1.2)} ${n(-3.6 * open)})`
          );
        if (e.glints[1])
          setAttr(
            e.glints[1],
            "transform",
            `translate(${n(-3 + lx * 1.2)} ${n(4.4 * open)})`
          );
        e.glints.forEach((g) => fadeEl(g, open * (1 - joy) > 0.35 ? 1 : 0));
        if (e.arc) fadeEl(e.arc, joy);
      });

      // Brows
      brows.forEach((el, i) => {
        const { side, x, y } = at[i];
        const by =
          y - 18 - r.brow * 5 - (i ? r.quirk * 5 : 0) - r.wide * 2;
        setAttr(
          el,
          "d",
          `M${n(x + side * 8)} ${n(by + r.knit * 2)} Q${n(x)} ${n(
            by - 3 - Math.max(0, r.brow)
          )} ${n(x - side * 7)} ${n(by - r.knit * 4)}`
        );
        setAttr(el, "transform", M);
      });

      // Cheeks
      const blush = clamp(r.blush, 0, 1);
      cheeks.forEach((el, i) => {
        setAttr(
          el,
          "transform",
          `${M} translate(${n(CX + at[i].side * 40 * (1 + sx) + lx * 7)} ${n(
            cy + 9 * (1 + sy) + ly * 4
          )}) scale(${n(0.75 + 0.4 * blush)})`
        );
        fadeEl(el, blush);
      });

      // Mouth
      const sm = r.smile;
      const op = clamp(r.open, 0, 1);
      const my = cy + 13 * (1 + sy) + ly * 3;
      const mx = CX + lx * 5;
      const w = 8 - op * 3;
      if (mouth) {
        setAttr(
          mouth,
          "d",
          `M${n(mx - w)} ${n(my)} Q${n(mx)} ${n(my + sm * 8 + op * 6)} ${n(
            mx + w
          )} ${n(my)}` +
            (op > 0.05 ? ` Q${n(mx)} ${n(my - op * 5)} ${n(mx - w)} ${n(my)}` : "")
        );
        setAttr(mouth, "transform", M);
        mouth.style.fillOpacity = clamp((op - 0.15) * 3, 0, 1).toFixed(3);
      }
      if (tongue) {
        setAttr(
          tongue,
          "transform",
          `${M} translate(${n(mx)} ${n(my + (sm * 8 + op * 6) * 0.3)}) scale(${n(
            w / 8
          )} ${n(op)})`
        );
        fadeEl(tongue, clamp((op - 0.3) * 2.5, 0, 1));
      }

      // Drip
      if (drip) {
        const dl = 3 + 10 * (0.5 - 0.5 * Math.cos(t * 0.8));
        const dx = CX + sh + 30;
        setAttr(
          drip,
          "d",
          `M${n(dx - 7)} ${n(edge - 2)}Q${n(dx - 3)} ${n(
            edge + dl * 0.4
          )} ${n(dx - 3.6)} ${n(edge + dl)}A4 4 0 1 0 ${n(dx + 3.6)} ${n(
            edge + dl
          )}Q${n(dx + 3)} ${n(edge + dl * 0.4)} ${n(dx + 7)} ${n(edge - 2)}Z`
        );
        fadeEl(drip, clamp(spread * 1.6 - 0.6, 0, 1));
      }

      // Arms & Hands
      const c0 = clamp(r.cover, -0.1, 1.15);
      const up = clamp(r.raise, -0.1, 1.1);
      const chin = clamp(r.chin, 0, 1);
      hands.forEach((h, i) => {
        const side = i ? 1 : -1;
        const c = i ? c0 * (1 - 0.55 * clamp(r.peek, 0, 1)) : c0;
        const shoulder = L.at(CX + side * rx * 0.8, cy + 4);
        let p = mix(
          { x: CX + side * 46 + sh, y: EDGE - 3 + lift * 0.2 },
          {
            x: CX + sh + side * (rx * (1.02 + 0.34 * spread) + 4),
            y: edge - 9 + lift,
          },
          st
        );
        p = mix(p, L.at(CX + side * 20 + lx * 4, cy - 6), c);
        if (i)
          p = mix(
            p,
            mix(L.at(CX + 46, cy - 34), L.at(CX + 18, cy + 30), st),
            chin
          );
        p = mix(
          p,
          L.at(CX + side * 84, cy - 40 + Math.sin(t * 9 + i * Math.PI) * 6),
          up
        );
        const ang =
          (Math.atan2(p.y - shoulder.y, p.x - shoulder.x) * 180) / Math.PI;
        if (arms[i])
          setAttr(
            arms[i],
            "d",
            `M${n(shoulder.x)} ${n(shoulder.y)} Q${n(
              (shoulder.x + p.x) / 2 + side * 6
            )} ${n((shoulder.y + p.y) / 2 + 4)} ${n(p.x)} ${n(p.y)}`
          );
        setAttr(
          h,
          "transform",
          `translate(${n(p.x)} ${n(p.y)}) rotate(${n(ang)}) scale(${n(
            1 + 0.2 * c
          )})`
        );

        if (contacts[i]) {
          const onHand =
            clamp(1 - (EDGE - 3 - p.y) / 14, 0, 1) * (1 - st);
          const onBase = clamp(1 + lift / 24, 0, 1) * st;
          setAttr(
            contacts[i],
            "transform",
            `translate(${n(
              p.x + (CX + sh + side * rx * 0.6 - p.x) * st
            )} ${n(edge + 3)}) scale(${n(1 + 0.6 * spread)} 1)`
          );
          fadeEl(contacts[i], (onHand + onBase) * 0.9);
        }
      });

      return {
        eye: L.at(CX, cy - 8),
        top: L.at(CX + crownAt * 40, cy - ry * 1.12),
      };
    };
  },
};

export type MascotMood =
  | "idle"
  | "watch"
  | "shy"
  | "peek"
  | "sad"
  | "yes"
  | "joy"
  | "think"
  | "surprised"
  | "giggle"
  | "sleepy";

interface CharacterMascotProps {
  mood?: MascotMood;
  focusField?: "username" | "password" | "otp" | null;
  showPassword?: boolean;
  caretPosition?: number;
  inputElement?: HTMLInputElement | null;
  className?: string;
  onPoke?: () => void;
  children?: React.ReactNode;
}

export function CharacterMascot({
  mood: externalMood = "idle",
  focusField = null,
  showPassword = false,
  caretPosition = 0,
  inputElement = null,
  className = "",
  onPoke,
  children,
}: CharacterMascotProps) {
  const [isReady, setIsReady] = useState(false);
  const svgBackRef = useRef<SVGSVGElement | null>(null);
  const svgFrontRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Springs map
  const springsRef = useRef<{ [key: string]: Spring }>({
    stand: new Spring(0, { stiffness: 140, damping: 15 }),
    lookX: new Spring(0, { stiffness: 150, damping: 16 }),
    lookY: new Spring(0, { stiffness: 150, damping: 16 }),
    sx: new Spring(0, { stiffness: 280, damping: 9 }),
    sy: new Spring(0, { stiffness: 280, damping: 9 }),
    hop: new Spring(0, { stiffness: 240, damping: 13 }),
    tilt: new Spring(0, { stiffness: 180, damping: 13 }),
    sway: new Spring(0, { stiffness: 160, damping: 13 }),
    cover: new Spring(0, { stiffness: 240, damping: 18 }),
    peek: new Spring(0, { stiffness: 240, damping: 18 }),
    raise: new Spring(0, { stiffness: 200, damping: 14 }),
    chin: new Spring(0, { stiffness: 200, damping: 16 }),
    smile: new Spring(0.35, { stiffness: 200, damping: 18 }),
    open: new Spring(0, { stiffness: 300, damping: 18 }),
    lid: new Spring(0, { stiffness: 200, damping: 20 }),
    wide: new Spring(0, { stiffness: 260, damping: 16 }),
    joy: new Spring(0, { stiffness: 220, damping: 20 }),
    no: new Spring(0, { stiffness: 420, damping: 9 }),
    brow: new Spring(0, { stiffness: 260, damping: 15 }),
    knit: new Spring(0, { stiffness: 260, damping: 18 }),
    quirk: new Spring(0, { stiffness: 220, damping: 15 }),
    blush: new Spring(0.35, { stiffness: 120, damping: 16 }),
    zz: new Spring(0, { stiffness: 100, damping: 20 }),
  });

  const stateRef = useRef({
    clock: 0,
    blinkAt: 2.4,
    blink: 0,
    mousePos: null as { x: number; y: number; at: number } | null,
    drawFn: null as any,
    currentMood: externalMood,
    moodUntil: 0,
    lastInputTime: 0,
    petting: false,
  });

  // Handle Poke interaction
  const handlePoke = () => {
    const B = springsRef.current;
    B.sx.velocity = (Math.random() > 0.5 ? 1 : -1) * 14;
    B.sy.velocity = -14;
    B.hop.velocity = -240;
    B.raise.velocity += 16;
    B.joy.velocity += 12;
    B.sway.velocity = (Math.random() > 0.5 ? 1 : -1) * 140;
    B.tilt.velocity = (Math.random() > 0.5 ? 1 : -1) * 35;
    stateRef.current.currentMood = "giggle";
    stateRef.current.moodUntil = stateRef.current.clock + 1.5;
    if (onPoke) onPoke();
  };

  // Sync external mood changes
  useEffect(() => {
    if (externalMood) {
      stateRef.current.currentMood = externalMood;
      stateRef.current.lastInputTime = stateRef.current.clock;
      const B = springsRef.current;
      if (externalMood === "sad") {
        B.no.velocity = 45;
        B.sy.velocity = -4;
        B.hop.velocity = 30;
      } else if (externalMood === "surprised") {
        B.hop.velocity = -120;
        B.sy.velocity = 6;
        B.sx.velocity = -4;
      } else if (externalMood === "yes") {
        B.hop.velocity = -90;
        B.sy.velocity = -4;
      } else if (externalMood === "joy") {
        B.hop.velocity = -200;
        B.raise.target = 1;
        B.joy.target = 1;
      } else if (externalMood === "giggle") {
        B.hop.velocity = -150;
        B.sx.velocity = 6;
        B.sy.velocity = -6;
      }
    }
  }, [externalMood]);

  // Pointer move tracking across window
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      stateRef.current.mousePos = {
        x: e.clientX,
        y: e.clientY,
        at: stateRef.current.clock,
      };
    };
    window.addEventListener("pointermove", onPointerMove);
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  // Main Animation / Physics Loop
  useEffect(() => {
    if (!svgBackRef.current || !svgFrontRef.current) return;

    stateRef.current.drawFn = characterDrop.build(
      svgBackRef.current,
      svgFrontRef.current
    );

    // Initial synchronous paint to avoid any unpositioned flash
    stateRef.current.drawFn({
      stand: 0,
      edge: EDGE,
      shake: 0,
      blink: 0,
      t: 0,
      calm: false,
      sx: 0,
      sy: 0,
      hop: 0,
      tilt: 0,
      sway: 0,
      lookX: 0,
      lookY: 0,
      cover: 0,
      peek: 0,
      raise: 0,
      chin: 0,
      smile: 0.35,
      open: 0,
      lid: 0,
      wide: 0,
      joy: 0,
      no: 0,
      brow: 0,
      knit: 0,
      quirk: 0,
      blush: 0.35,
      zz: 0,
    });
    setIsReady(true);

    let animationId: number;
    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;
      stateRef.current.clock += dt;
      const clock = stateRef.current.clock;

      // Handle blink timer
      if (clock > stateRef.current.blinkAt) {
        stateRef.current.blink = 1;
        stateRef.current.blinkAt = clock + 2.5 + Math.random() * 3.5;
      } else if (stateRef.current.blink > 0) {
        stateRef.current.blink = Math.max(0, stateRef.current.blink - dt * 8);
      }

      // Step all springs
      const B = springsRef.current;
      const currentVal: Record<string, number> = {};
      for (const [key, sp] of Object.entries(B)) {
        currentVal[key] = sp.step(dt);
      }

      // Mood target determination
      let activeMood = stateRef.current.currentMood;
      if (stateRef.current.moodUntil && clock > stateRef.current.moodUntil) {
        stateRef.current.moodUntil = 0;
        // Fallback to active input mood
        if (focusField === "password") {
          activeMood = showPassword ? "peek" : "shy";
        } else if (focusField === "username") {
          activeMood = "watch";
        } else if (focusField === "otp") {
          activeMood = "watch";
        } else {
          activeMood = "idle";
        }
        stateRef.current.currentMood = activeMood;
      }

      const T = {
        lookX: 0,
        lookY: 0,
        tilt: 0,
        cover: 0,
        peek: 0,
        raise: 0,
        chin: 0,
        smile: 0.35,
        open: 0,
        lid: 0,
        wide: 0,
        joy: 0,
        brow: 0,
        knit: 0,
        quirk: 0,
        blush: 0.35,
        zz: 0,
      };

      const rect = svgBackRef.current?.getBoundingClientRect();
      const eyeCenter = {
        x: (rect?.left || 0) + (rect?.width || 300) * 0.5,
        y: (rect?.top || 0) + (rect?.height || 260) * 0.6,
      };

      switch (activeMood) {
        case "idle":
          if (
            stateRef.current.mousePos &&
            clock - stateRef.current.mousePos.at < 2.5
          ) {
            const dx = (stateRef.current.mousePos.x - eyeCenter.x) / 120;
            const dy = (stateRef.current.mousePos.y - eyeCenter.y) / 100;
            T.lookX = clamp(dx, -1, 1);
            T.lookY = clamp(dy, -1, 1);
            T.tilt = T.lookX * 6;
            T.brow = 0.15;
          } else {
            T.lookX = Math.sin(clock * 0.7) * 0.5;
            T.lookY = Math.sin(clock * 0.45) * 0.25;
            T.tilt = Math.sin(clock * 0.5) * 3;
          }
          break;

        case "watch":
          if (inputElement) {
            const inRect = inputElement.getBoundingClientRect();
            const caretX =
              inRect.left + 24 + Math.min(caretPosition * 8.5, inRect.width - 48);
            const caretY = inRect.top + inRect.height * 0.5;
            T.lookX = clamp((caretX - eyeCenter.x) / 120, -1, 1);
            T.lookY = clamp((caretY - eyeCenter.y) / 90, -1, 1);
          } else {
            T.lookX = 0;
            T.lookY = 0.8;
          }
          T.tilt = T.lookX * 8;
          T.smile = 0.4;
          T.brow = 0.2;
          break;

        case "shy": // Cover eyes on password
          T.cover = 1;
          T.peek = 0;
          T.lookY = 0.5;
          T.knit = 0.4;
          T.blush = 0.85;
          T.smile = 0.1;
          break;

        case "peek": // Show password -> Peek through hands
          T.cover = 1;
          T.peek = 1;
          T.lookX = 0.3;
          T.lookY = 0.7;
          T.quirk = 0.6;
          T.smile = 0.5;
          T.blush = 0.7;
          break;

        case "sad": // Error / Validation failed
          T.lookY = 0.7;
          T.brow = -0.3;
          T.knit = 0.9;
          T.smile = -0.5;
          T.open = 0.2;
          T.blush = 0.6;
          break;

        case "yes": // Field valid
          T.smile = 0.75;
          T.joy = 0.3;
          T.brow = 0.3;
          T.blush = 0.5;
          break;

        case "joy": // Login success
          T.raise = 1;
          T.joy = 1;
          T.smile = 1;
          T.open = 0.85;
          T.brow = 0.8;
          T.blush = 1;
          T.tilt = Math.sin(clock * 12) * 8;
          break;

        case "think": // Submitting / Verifying
          T.chin = 1;
          T.lookX = -0.7;
          T.lookY = -0.6;
          T.quirk = 0.8;
          T.open = 0.2;
          break;

        case "giggle":
          T.raise = 0.9;
          T.joy = 1;
          T.smile = 1;
          T.open = 0.8;
          T.brow = 0.75;
          T.blush = 1;
          T.tilt = Math.sin(clock * 16) * 8;
          break;

        case "sleepy":
          T.lid = 0.7;
          T.smile = 0.2;
          T.lookY = 0.6;
          T.zz = 1;
          break;
      }

      // Assign targets to springs
      for (const [k, targetVal] of Object.entries(T)) {
        if (B[k]) B[k].target = targetVal;
      }

      // Render character
      if (stateRef.current.drawFn) {
        stateRef.current.drawFn({
          ...currentVal,
          stand: 0,
          edge: EDGE,
          shake: 0,
          blink: stateRef.current.blink,
          t: clock,
          calm: false,
        });
      }

      animationId = requestAnimationFrame(loop);
    };

    animationId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationId);
  }, [focusField, showPassword, caretPosition, inputElement]);

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* SVG Back (Liquid Character Body, Eyes, Face) - Behind Card (z-10) */}
      <svg
        ref={svgBackRef}
        className={`blob blob-back absolute left-1/2 -translate-x-1/2 -top-[190px] w-[300px] h-[260px] overflow-visible z-10 cursor-pointer pointer-events-auto transition-opacity duration-300 ${
          isReady ? "opacity-100" : "opacity-0"
        }`}
        viewBox="0 0 300 260"
        aria-hidden="true"
        onClick={handlePoke}
        onPointerDown={(e) => {
          handlePoke();
        }}
      >
        <title>Klik maskot untuk berinteraksi!</title>
        <defs>
          <radialGradient id="dr-fill" cx="36%" cy="30%" r="80%">
            <stop className="dr-f1" offset="0" stopColor="#38bdf8" />
            <stop className="dr-f2" offset="0.42" stopColor="#0284c7" />
            <stop className="dr-f3" offset="0.8" stopColor="#0369a1" />
            <stop className="dr-f4" offset="1" stopColor="#075985" />
          </radialGradient>
          <radialGradient id="dr-tint" cx="50%" cy="54%" r="56%">
            <stop className="dr-t1" offset="0.6" stopColor="#bae6fd" stopOpacity="0" />
            <stop className="dr-t2" offset="1" stopColor="#bae6fd" stopOpacity="0.5" />
          </radialGradient>
          <radialGradient id="dr-shade" cx="50%" cy="100%" r="62%">
            <stop className="dr-s1" offset="0" stopColor="#0c4a6e" />
            <stop className="dr-s2" offset="1" stopColor="#0c4a6e" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="dr-rim" x1="0" y1="0" x2="0" y2="1">
            <stop className="dr-r1" offset="0" stopColor="#e0f2fe" stopOpacity="0.95" />
            <stop className="dr-r2" offset="0.5" stopColor="#e0f2fe" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="dr-spec" x1="0" y1="0" x2="0" y2="1">
            <stop className="dr-p1" offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop className="dr-p2" offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="dr-caustic">
            <stop className="dr-q1" offset="0" stopColor="#7dd3fc" stopOpacity="0.9" />
            <stop className="dr-q2" offset="1" stopColor="#7dd3fc" stopOpacity="0.9" />
          </radialGradient>
          <linearGradient id="dr-eye" x1="0" y1="0" x2="0" y2="1">
            <stop className="dr-e1" offset="0.45" stopColor="#0f172a" />
            <stop className="dr-e2" offset="1" stopColor="#1e293b" />
          </linearGradient>
          <radialGradient id="dr-cheek">
            <stop className="dr-c1" offset="0" stopColor="#f43f5e" stopOpacity="0.85" />
            <stop className="dr-c2" offset="1" stopColor="#f43f5e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="dr-contact">
            <stop className="dr-k1" offset="0" stopColor="#0284c7" />
            <stop className="dr-k2" offset="1" stopColor="#0284c7" stopOpacity="0" />
          </radialGradient>
        </defs>

        <path className="dr-body b-hit" fill="url(#dr-fill)" />
        <path className="dr-skin" fill="url(#dr-tint)" />
        <path className="dr-skin" fill="url(#dr-shade)" />
        <ellipse className="dr-caustic" rx="26" ry="7" fill="url(#dr-caustic)" />
        <path
          className="dr-skin dr-rim"
          stroke="url(#dr-rim)"
          fill="none"
          strokeWidth="1.6"
        />
        <ellipse className="dr-shine" rx="17" ry="8" fill="url(#dr-spec)" />
        <circle className="dr-dot" r="2.6" fill="#ffffff" />
        <ellipse className="dr-cheek" rx="9" ry="5" fill="url(#dr-cheek)" />
        <ellipse className="dr-cheek" rx="9" ry="5" fill="url(#dr-cheek)" />

        {/* Eyes */}
        <g className="dr-eye">
          <ellipse className="dr-iris" rx="9" ry="11.5" fill="url(#dr-eye)" />
          <circle className="dr-glint" r="3.2" fill="#ffffff" />
          <circle className="dr-glint" r="1.4" fill="#ffffff" />
          <path
            className="dr-arc"
            d="M-9 3 Q0 -8 9 3"
            fill="none"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinecap="round"
            style={{ opacity: 0 }}
          />
        </g>
        <g className="dr-eye">
          <ellipse className="dr-iris" rx="9" ry="11.5" fill="url(#dr-eye)" />
          <circle className="dr-glint" r="3.2" fill="#ffffff" />
          <circle className="dr-glint" r="1.4" fill="#ffffff" />
          <path
            className="dr-arc"
            d="M-9 3 Q0 -8 9 3"
            fill="none"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinecap="round"
            style={{ opacity: 0 }}
          />
        </g>

        {/* Brows & Mouth */}
        <path
          className="dr-brow"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          className="dr-brow"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          className="dr-mouth"
          fill="#0f172a"
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ fillOpacity: 0 }}
        />
        <ellipse
          className="dr-tongue"
          rx="4"
          ry="2.6"
          fill="#fb7185"
          style={{ opacity: 0 }}
        />
      </svg>

      {/* Children / Card Content - Middle Layer (z-20) */}
      <div className="relative z-20 w-full">{children}</div>

      {/* SVG Front (Hands, Arms, Drip, Particles) - In Front of Card (z-30) */}
      <svg
        ref={svgFrontRef}
        className={`blob blob-front absolute left-1/2 -translate-x-1/2 -top-[190px] w-[300px] h-[260px] overflow-visible z-30 pointer-events-none transition-opacity duration-300 ${
          isReady ? "opacity-100" : "opacity-0"
        }`}
        viewBox="0 0 300 260"
        aria-hidden="true"
      >
        <ellipse className="dr-contact" rx="22" ry="6" fill="url(#dr-contact)" />
        <ellipse className="dr-contact" rx="22" ry="6" fill="url(#dr-contact)" />
        <path className="dr-drip" fill="url(#dr-fill)" style={{ opacity: 0 }} />
        <path
          className="dr-arm"
          fill="none"
          stroke="#0369a1"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          className="dr-arm"
          fill="none"
          stroke="#0369a1"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <ellipse
          className="dr-hand"
          rx="10"
          ry="9"
          fill="url(#dr-fill)"
          stroke="#075985"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <ellipse
          className="dr-hand"
          rx="10"
          ry="9"
          fill="url(#dr-fill)"
          stroke="#075985"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
