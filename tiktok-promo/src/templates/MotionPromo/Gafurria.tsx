import type { ReactNode } from "react";
import { AbsoluteFill, Easing } from "remotion";
import { mix } from "../../theme/color";
import { Backs, Burst, Draw, type FilmProps, Item, LENS_IN, Lens, LensWipe, OUT, type Pose, Shade, Words, bounce, clamp, fade, go, lensDive, lerp, rnd, shot, sway, wobble } from "./kit";

const CORAL = "#FF4A1C", LEMON = "#FFD23F", TEAL = "#1FC7C1", FOAM = "#BDF3EE", INK = "#06363F", WHITE = "#ffffff", DEEP = "#0B8E97", RED = "#D6401A";
/** Las secuencias llevan 5,25 de alto y la foto 4,2: a más aire, caja más grande. */
export const AIR = 5.25 / 4.2;

/** Un punto del agua que sube y baja. */
const swell = (x: number, f: number, phase: number, amp: number) => Math.sin(x * 0.011 + phase + f * 0.13) * amp;
const wave = (y: number, f: number, phase: number, amp: number) => `M-20 ${y}${Array.from({ length: 29 }, (_, i) => `L${i * 40 - 20} ${(y + swell(i * 40, f, phase, amp)).toFixed(1)}`).join("")}`;

type Weather = { sky: string; low: string; sun: string; ray: string; sea: string; sea2: string; sand: string; leaf: string; trunk: string; a: string; b: string; cloud: string };
const SUMMER: Weather = { sky: "#2CCDC8", low: "#C9F7EA", sun: LEMON, ray: "#FFE88C", sea: "#0FA3AE", sea2: "#38C9CB", sand: "#FFE3A6", leaf: "#17935F", trunk: "#A8643A", a: CORAL, b: WHITE, cloud: WHITE };
const GREY: Weather = { sky: "#76828A", low: "#A3ADB2", sun: "#B4BCC0", ray: "#99A4AA", sea: "#5D6A72", sea2: "#74818A", sand: "#8F989D", leaf: "#4C575E", trunk: "#566168", a: "#6C777E", b: "#A7B0B5", cloud: "#5F6B73" };

/** La misma playa con dos tiempos: fuera llueve y por los cristales hace sol. */
const HORIZON = 1190;
const Beach: React.FC<FilmProps & { c: Weather; rain?: boolean }> = ({ f, c, rain = false }) => {
  const wind = Math.sin(f * 0.13) * (rain ? 5 : 2.5);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${c.sky}, ${c.low} ${HORIZON}px)` }}>
      <Draw>
        <g transform={`translate(540 ${HORIZON})`}>
          {rain ? null : Array.from({ length: 11 }, (_, i) => <path key={i} d="M-58 -400L0 -1500L58 -400Z" fill={c.ray} opacity={0.55} transform={`rotate(${(i - 5) * 18 + Math.sin(f * 0.05) * 6})`} />)}
          <circle r={330 + (rain ? 0 : Math.sin(f * 0.21) * 9)} fill={c.sun} />
        </g>
        {[[170, 760, 1.1], [850, 640, 0.9], [560, 890, 0.75]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x! + (rain ? f * 1.4 : f * 0.6)} ${y}) scale(${s! * (rain ? 1.55 : 0.8)})`} fill={c.cloud} opacity={rain ? 0.95 : 0.9}>
            <rect x={-150} y={-30} width={300} height={74} rx={37} /><circle cx={-60} cy={-34} r={62} /><circle cx={34} cy={-54} r={80} />
          </g>
        ))}
        <rect y={HORIZON} width={1080} height={760} fill={c.sea} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={wave(HORIZON + 46 + i * 52, f, i * 1.9, 7 + i * 3)} fill="none" stroke={i % 2 ? c.sea2 : c.sun} strokeWidth={9 + i * 3} strokeLinecap="round" strokeDasharray={`${90 + i * 40} ${70 + i * 34}`} strokeDashoffset={f * (2 + i) * (i % 2 ? 1 : -1)} opacity={0.75} />)}
        <path d={`${wave(1440, f, 0.6, 14)}V1960H-20Z`} fill={c.b} opacity={0.9} /><path d={`${wave(1466, f, 0.8, 14)}V1960H-20Z`} fill={c.sand} />
        <g transform={`translate(${rain ? 742 : 742 + Math.sin(f * 0.06) * 26} ${HORIZON + 34 + Math.sin(f * 0.16) * 6}) rotate(${Math.sin(f * 0.13) * 4})`}>
          <path d="M-6 -14V-170Q92 -110 96 -14Z" fill={c.b} /><path d="M-22 -14V-140Q-84 -90 -86 -14Z" fill={c.a} /><path d="M-104 0H112L78 46H-70Z" fill={c.trunk} />
        </g>
        <g transform={`translate(70 1700) rotate(${wind * 0.5 - 2})`}>
          <path d="M-34 60Q-10 -330 86 -640L122 -628Q48 -320 48 60Z" fill={c.trunk} />
          {[-168, -128, -88, -46, -6, 34].map((a, i) => <path key={a} d="M0 0Q120 -120 330 -34Q190 -50 150 22Q100 -20 0 0Z" fill={i % 2 ? c.leaf : mix(c.leaf, "#ffffff", 0.18)} transform={`translate(104 -636) rotate(${a + wind * (1 + i * 0.3)})`} />)}
        </g>
        <g transform={`translate(905 1640) rotate(${10 + wind})`}>
          <rect x={-9} y={-330} width={18} height={400} rx={9} fill={c.b} />
          {[-1, -0.5, 0, 0.5].map((k, i) => <path key={k} d={`M0 -400Q${k * 260} -380 ${k * 420} -230Q${(k + 0.25) * 420} -270 ${(k + 0.5) * 420} -230Q${(k + 0.5) * 260} -380 0 -400Z`} fill={i % 2 ? c.b : c.a} />)}
        </g>
        {rain ? Array.from({ length: 64 }, (_, i) => {
          const y = ((f * 52 + rnd(`gy${i}`, 0, 2200)) % 2200) - 200;
          return <path key={i} d={`M${rnd(`gx${i}`, -20, 1220) - y * 0.12} ${y}l-14 ${rnd(`gl${i}`, 70, 140)}`} stroke="#D5DDE1" strokeWidth={5} strokeLinecap="round" opacity={0.6} />;
        }) : null}
      </Draw>
    </AbsoluteFill>
  );
};

/** Gancho: tarde de lluvia; por los cristales ya es verano. En el golpe 3 la cámara se mete dentro. */
const DIVE = 38;
const Hook: React.FC<FilmProps> = ({ f }) => {
  const hold: Pose = { x: 540 + Math.sin(f * 0.13) * 26, y: 1130 + (1 - bounce(f, -7, 13, 130)) * 700 + Math.sin(f * 0.2) * 12, s: 1080, r: Math.sin(f * 0.13 + 0.8) * 4 };
  const inside = f >= DIVE + LENS_IN;
  const drop = bounce(f, 49, 12, 150);
  const hit = wobble(f, 60, 0.8, 0.16);
  return (
    <AbsoluteFill>
      {inside ? <Beach f={f} c={SUMMER} /> : (
        <>
          <Beach f={f} c={GREY} rain />
          <Lens pose={f < DIVE ? hold : lensDive(f, DIVE, hold)}><Beach f={f} c={SUMMER} /></Lens>
        </>
      )}
      {f >= 49 && f < 83 ? (
        <>
          <Shade x={540} y={1610} w={860 * clamp(drop)} color={INK} o={0.4} />
          <Item pose={{ x: 540, y: lerp(-700, 1290, drop) + hit * 26, s: 960 * AIR, r: (1 - drop) * -40 + hit * 5 }} src={shot("gafas", "giro", clamp((f - 47) * 1.5, 0, 39))} />
          <Draw><Burst f={f} at={60} x={540} y={1290} r={560} color={WHITE} width={16} n={16} /></Draw>
        </>
      ) : null}
      <Words f={f} y={262} out={37} lines={[{ t: "¿Día", at: -5, color: WHITE, size: 250 }, { t: "gris?", at: 4, color: WHITE, size: 250 }]} accents={0.07} shadow="rgba(6,54,63,0.35)" />
      <Words f={f} y={262} lines={[{ t: "¡Ponte", at: 45, color: WHITE, size: 230 }, { t: "el verano!", at: 54, color: LEMON, size: 230 }]} shadow="rgba(6,54,63,0.45)" />
    </AbsoluteFill>
  );
};

/** Beneficio 1: en el balancín gana la pluma y las gafas salen volando. */
const LAND = 120;
const Feather: React.FC<{ x: number; y: number; s: number; r: number; c?: string; o?: number }> = ({ x, y, s, r, c = WHITE, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <path d="M-210 26C-160 -70 -10 -112 196 -74C214 -70 214 -54 200 -44C168 -20 150 -26 128 -4C112 12 92 4 70 22C44 44 10 30 -26 44C-84 62 -150 58 -210 26Z" fill={c} />
    <path d="M196 -62C60 -60 -80 -30 -262 44" fill="none" stroke={mix(c, CORAL, 0.75)} strokeWidth={9} strokeLinecap="round" />
    <path d="M-120 6L-150 -26M-50 -18L-86 -62M24 -36L-8 -84M96 -50L70 -92M-96 14L-108 52M-22 -8L-30 42M54 -28L52 22M122 -44L126 -8" stroke={mix(c, TEAL, 0.45)} strokeWidth={6} strokeLinecap="round" />
  </g>
);
const PIVOT = { x: 540, y: 1330 };
const Light: React.FC<FilmProps> = ({ f }) => {
  const tip = go(f, LAND, 6, Easing.out(Easing.quad));
  const tilt = lerp(-13, 13, tip) + wobble(f, LAND + 5, 0.8, 0.16) * 5 + wobble(f, 88, 0.8, 0.2) * 4;
  const a = (tilt * Math.PI) / 180;
  const end = (d: number) => ({ x: PIVOT.x + Math.cos(a) * d, y: PIVOT.y + Math.sin(a) * d });
  const [left, right] = [end(-310), end(318)];
  const fly = clamp((f - LAND - 2) / 16);
  const up = Easing.out(Easing.cubic)(fly);
  const glasses: Pose = fly > 0
    ? { x: lerp(left.x + 64, 540, up), y: lerp(1110, 1045, up) + Math.sin(fly * Math.PI) * -35 + Math.sin((f - 138) * 0.17) * 20 * fly, s: lerp(700, 840 * AIR, up), r: lerp(-13, 0, up) + Math.sin((f - 130) * 0.15) * 8 * fly }
    : { x: left.x + 70, y: left.y - 172 - (1 - bounce(f, 80, 13)) * 900, s: 700, r: tilt };
  const fall = clamp((f - 88) / (LAND - 88));
  const feather = fall < 1
    ? { x: right.x + Math.sin(fall * Math.PI * 3) * 105 * (1 - fall), y: lerp(330, right.y - 62, fall ** 1.15), r: Math.sin(fall * Math.PI * 3 + 1.2) * 20 * (1 - fall) + tilt * fall }
    : { x: right.x, y: right.y - 62, r: tilt };
  return (
    <AbsoluteFill style={{ background: FOAM }}>
      <Draw>
        <circle cx={540} cy={960} r={bounce(f, 86, 15) * 500} fill={mix(FOAM, TEAL, 0.42)} />
        <circle cx={540} cy={960} r={bounce(f, 90, 15) * 585} fill="none" stroke={TEAL} strokeWidth={8} strokeDasharray="6 38" strokeLinecap="round" transform={`rotate(${f * 1.1} 540 960)`} />
        {Array.from({ length: 9 }, (_, i) => { const y = ((f * rnd(`pv${i}`, 3, 6) + rnd(`pu${i}`, 0, 2100)) % 2100) - 100; return <Feather key={i} x={rnd(`pw${i}`, 40, 1040) + Math.sin(f * 0.09 + i) * 46} y={y} s={rnd(`ps${i}`, 0.2, 0.36)} r={Math.sin(f * 0.09 + i * 2) * 30} o={0.75} />; })}
        <rect y={1540} width={1080} height={400} fill={mix(FOAM, TEAL, 0.62)} />
      </Draw>
      <Shade x={540} y={1548} w={760} color={INK} o={0.4} />
      <Draw>
        <path d={`M${PIVOT.x} ${PIVOT.y - 6}L${PIVOT.x + 130} 1545Q${PIVOT.x} 1565 ${PIVOT.x - 130} 1545Z`} fill={LEMON} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <g transform={`translate(${PIVOT.x} ${PIVOT.y}) rotate(${tilt})`}><rect x={-450} y={-24} width={900} height={48} rx={24} fill={INK} /><rect x={-430} y={-14} width={860} height={10} rx={5} fill={WHITE} opacity={0.25} /></g>
        <circle cx={PIVOT.x} cy={PIVOT.y} r={26} fill={WHITE} stroke={INK} strokeWidth={9} />
        <Feather {...feather} s={0.98} />
        <Burst f={f} at={LAND} x={right.x} y={right.y - 40} r={270} color={CORAL} width={14} n={12} />
      </Draw>
      {f < 158 ? <Item pose={glasses} src={shot("gafas", fly > 0 ? "giro" : "vaiven", fly > 0 ? clamp((f - LAND - 2) * 1.5, 0, 39) : sway(0))} /> : null}
      <Words f={f} y={262} lines={[{ t: "Ligeras", at: 98, color: INK, size: 230 }, { t: "como una", at: 106, color: INK, size: 175 }, { t: "pluma", at: 114, color: RED, size: 260 }]} />
    </AbsoluteFill>
  );
};

/** Beneficio 2: se retuercen y saltan a su sitio en cada golpe. */
const SNAPS = [{ from: 168, at: 180, side: 1 }, { from: 187, at: 195, side: -1 }];
const twistAt = (f: number) => SNAPS.reduce((sum, { from, at, side }) => {
  const age = f - at;
  return sum + side * (age < 0 ? go(f, from, at - from - 1, Easing.inOut(Easing.quad)) : Math.cos(age * 1.25) * Math.exp(-age * 0.3) * clamp(2 - age * 0.1));
}, 0);
const Bend: React.FC<FilmProps> = ({ f }) => {
  const twist = clamp(twistAt(f), -1, 1);
  const squeeze = SNAPS.reduce((sum, { at }) => sum + wobble(f, at, 0.9, 0.2), 0);
  return (
    <AbsoluteFill style={{ background: LEMON }}>
      <Draw>
        {Array.from({ length: 9 }, (_, i) => {
          const y = -140 + i * 270;
          const d = twist * 210;
          return <path key={i} d={`M-40 ${y - d}C360 ${y - d} 720 ${y + d} 1120 ${y + d}V${y + 135 + d}C720 ${y + 135 + d} 360 ${y + 135 - d} -40 ${y + 135 - d}Z`} fill={mix(LEMON, "#FF9A3D", 0.42)} />;
        })}
        <circle cx={540} cy={960} r={470 + squeeze * 30} fill={WHITE} opacity={0.55} />
        {[-1, 1].map((side) => {
          const k = Math.abs(twist);
          const up = Math.sign(twist || 1) * side;
          return <g key={side} transform={`translate(${540 + side * 440} 960) scale(${side} ${up})`} opacity={clamp(k * 2.4 - 0.5)}><path d={`M0 ${150 * k + 20}Q74 0 0 ${-150 * k - 20}`} fill="none" stroke={RED} strokeWidth={24} strokeLinecap="round" /><path d={`M-46 ${-150 * k + 26}L-6 ${-150 * k - 28}L44 ${-150 * k + 18}`} fill="none" stroke={RED} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" /></g>;
        })}
        {SNAPS.map(({ at }) => <Burst key={at} f={f} at={at} x={540} y={960} r={430} color={INK} width={18} n={18} maxY={1220} />)}
      </Draw>
      <Shade x={540} y={1330} w={760} color={INK} o={0.3} />
      {f < 218 ? <Item pose={{ x: 540, y: 960 - Math.abs(squeeze) * 40, s: 1150 * (1 + squeeze * 0.06) * (0.6 + 0.4 * bounce(f, 157, 13)), r: twist * 3 }} src={shot("gafas", "tuerce", clamp(Math.round(8 + twist * 8), 0, 16))} /> : null}
      <Words f={f} y={262} lines={[{ t: "Se doblan", at: 167, color: INK, size: 230 }]} />
      <Words f={f} y={1255} lines={[{ t: "¡y vuelven", at: 185, color: INK, size: 190 }, { t: "solas!", at: 195, color: RED, size: 230 }]} />
    </AbsoluteFill>
  );
};

/** Beneficio 3: al agua, y arriba otra vez. */
const SPLASH = 240, POP = 253;
const Pool: React.FC<{ f: number; children?: ReactNode }> = ({ f, children }) => (
  <AbsoluteFill style={{ background: TEAL }}>
    <Draw>
      {Array.from({ length: 13 }, (_, row) => (
        <path key={row} d={wave(90 + row * 155, f, row * 2.3, 26)} fill="none" stroke={row % 3 ? FOAM : WHITE} strokeWidth={15} strokeLinecap="round" strokeDasharray={`${120 + ((row * 67) % 130)} ${150 + ((row * 41) % 110)}`} strokeDashoffset={(row % 2 ? 1 : -1) * f * 3 + row * 90} opacity={0.5} />
      ))}
    </Draw>
    {children}
  </AbsoluteFill>
);
const Float: React.FC<{ x: number; y: number; s: number; r: number }> = ({ x, y, s, r }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${r})`}>
    <ellipse cy={26} rx={176} ry={176} fill={DEEP} opacity={0.35} />
    <circle r={120} fill="none" stroke={WHITE} strokeWidth={104} />
    {[0, 1, 2, 3].map((i) => <circle key={i} r={120} fill="none" stroke={i % 2 ? LEMON : CORAL} strokeWidth={104} strokeDasharray="94.2 660" transform={`rotate(${i * 90})`} />)}
    <path d="M-128 -76A150 150 0 0 1 -30 -146" fill="none" stroke={WHITE} strokeWidth={16} strokeLinecap="round" opacity={0.85} />
  </g>
);
const Swim: React.FC<FilmProps> = ({ f }) => {
  const falling = clamp((f - 226) / (SPLASH - 226));
  const under = f >= SPLASH && f < POP;
  const dive = clamp((f - SPLASH) / (POP - SPLASH));
  const rise = bounce(f, POP, 9, 150);
  const afloat = f >= POP;
  const pose: Pose = f < SPLASH
    ? { x: 540, y: lerp(-520, 1130, falling ** 1.7), s: lerp(1400, 980, falling), r: lerp(-60, 8, falling) }
    : under
      ? { x: 540, y: 1130 + Math.sin(dive * Math.PI) * 60, s: lerp(980, 760, dive) - Math.sin(dive * Math.PI) * 170, r: lerp(8, 0, dive) }
      : { x: 540 + Math.sin((f - POP) * 0.09) * 16, y: 1130 + Math.sin((f - POP) * 0.21) * 16, s: lerp(760, 915 * AIR, rise), r: Math.sin((f - POP) * 0.14) * 5 };
  const deep = under ? fade(f, SPLASH - 1, SPLASH + 3, POP - 3, POP + 1) : 0;
  const push = go(f, SPLASH, 18, OUT);
  return (
    <Pool f={f}>
      <Draw>
        <Float x={150 - push * 60} y={1560 + push * 30 + Math.sin(f * 0.16) * 12} s={1} r={f * 1.6} />
        <Float x={960 + push * 40} y={800 - push * 40 + Math.sin(f * 0.16 + 2) * 12} s={0.72} r={-f * 1.8} />
        {[SPLASH, SPLASH + 5, POP, POP + 6, 268, 278].map((at) => {
          const t = go(f, at, 26, OUT);
          return f >= at && t < 1 ? <ellipse key={at} cx={540} cy={1160} rx={120 + t * 640} ry={60 + t * 380} fill="none" stroke={WHITE} strokeWidth={26 * (1 - t)} /> : null;
        })}
        {afloat ? <ellipse cx={pose.x} cy={pose.y + 60} rx={470 * clamp(rise)} ry={210 * clamp(rise)} fill={DEEP} opacity={0.42} /> : null}
        {f < SPLASH ? <ellipse cx={540} cy={1170} rx={400 * falling} ry={150 * falling} fill={DEEP} opacity={0.45 * falling} /> : null}
      </Draw>
      {f >= 226 && f < 293 ? <Item pose={pose} src={shot("gafas", "flota", afloat ? pingPong(f - POP) : Math.round(dive * 12))} imgStyle={{ opacity: 1 - deep * 0.72, filter: deep ? `blur(${deep * 7}px)` : undefined }} /> : null}
      <Draw>
        {[{ at: SPLASH, n: 30, p: 1 }, { at: POP, n: 18, p: 0.6 }].flatMap(({ at, n, p }) => Array.from({ length: n }, (_, i) => {
          const t = f - at;
          if (t < 0 || t > 24) return null;
          const angle = rnd(`sa${at}${i}`, 0, Math.PI * 2);
          const speed = rnd(`sv${at}${i}`, 14, 36) * p;
          return <circle key={`${at}${i}`} cx={540 + Math.cos(angle) * (90 + speed * t)} cy={1130 + Math.sin(angle) * (40 + speed * t * 0.55) - rnd(`su${at}${i}`, 26, 58) * p * t + 2.3 * t * t} r={rnd(`sr${at}${i}`, 10, 30) * (1 - t / 26)} fill={i % 3 ? WHITE : FOAM} />;
        }))}
      </Draw>
      <Words f={f} y={262} out={248} lines={[{ t: "¿Al agua?", at: 227, color: WHITE, size: 230 }]} shadow="rgba(6,54,63,0.35)" />
      <Words f={f} y={262} accents={0.07} lines={[{ t: "¡También", at: 253, color: WHITE, size: 215 }, { t: "flotan!", at: 260, color: LEMON, size: 250 }]} shadow="rgba(6,54,63,0.45)" />
    </Pool>
  );
};
/** 24 imágenes de medio balanceo, ida y vuelta. */
const pingPong = (t: number) => { const p = Math.round(12 + t * 0.7) % 46; return p < 24 ? p : 46 - p; };

/** Idea del vídeo: el mundo cambia al mirarlo por las gafas, y cada escena se ve primero por el cristal. */
export const Gafurria: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: FOAM, overflow: "hidden" }}>
    <Backs f={f} wipe={LensWipe} color={TEAL} scenes={[<Hook f={f} />, <Light f={f} />, <Bend f={f} />, <Swim f={f} />]} />
  </AbsoluteFill>
);
