import { AbsoluteFill, Easing } from "remotion";
import { mix } from "../../theme/color";
import { displayFamily } from "../../theme/font";
import { Backs, Burst, Draw, type FilmProps, Item, MistWipe, OUT, Shade, Words, bounce, clamp, go, lerp, rnd, shot, sway, track, wobble } from "./kit";

const BLUSH = "#FFD3C0", CREAM = "#FFEBDD", PLUM = "#4A1236", GRAPE = "#8E2A6B", LILAC = "#E2BDF3", CORAL = "#FF8674", CORAL2 = "#DB5450", BERRY = "#B01E4F", WHITE = "#ffffff";
const IN = Easing.in(Easing.quad);

/** Cara gigante de perfil que huele el frasco. La punta de la nariz queda en (385, 0). */
const Face: React.FC<{ x: number; y: number; k: number; sniff: number; happy: number }> = ({ x, y, k, sniff, happy }) => (
  <g transform={`translate(${x} ${y}) scale(${k}) rotate(${sniff * -4} -200 500)`}>
    <path d="M-520 1100V560C-330 600 -150 560 -60 440L70 560C150 640 170 800 175 1100Z" fill={GRAPE} />
    <path d="M-120 330L70 420C60 520 90 560 110 600C20 660 -120 640 -190 560Z" fill={CORAL2} />
    <path d={`M-520 -260C-330 -420 40 -400 92 -262C104 -226 100 -200 118 -172C${190 + sniff * 14} -104 ${330 + sniff * 26} -78 ${382 + sniff * 34} ${-20 - sniff * 14}C${418 + sniff * 34} ${28 - sniff * 10} ${386 + sniff * 26} 84 318 88C258 92 214 78 172 86C160 118 170 138 190 158C${232 + happy * 8} 180 226 ${212 - happy * 10} 176 ${222 - happy * 14}C226 232 226 272 180 282C150 300 152 326 164 352C190 420 120 474 30 482C-160 500 -330 480 -520 420Z`} fill={CORAL} />
    <path d="M190 158C234 180 228 210 150 220C228 232 228 272 180 282C130 284 104 250 84 222C110 186 150 160 190 158Z" fill={BERRY} />
    <path d={happy > 0.5 ? "M168 218C120 226 70 206 44 160" : "M168 220C120 216 90 224 66 246"} fill="none" stroke={PLUM} strokeWidth={13} strokeLinecap="round" />
    <ellipse cx={272 + sniff * 14} cy={58} rx={34 + sniff * 15} ry={15 + sniff * 13} fill={PLUM} transform={`rotate(-8 272 58)`} />
    <path d={`M196 74C${168 - sniff * 14} ${28 - sniff * 8} 196 ${-14 - sniff * 14} 238 ${-6 - sniff * 12}`} fill="none" stroke={CORAL2} strokeWidth={14} strokeLinecap="round" />
    <circle cx={-30} cy={120} r={74} fill={CORAL2} opacity={0.35 + happy * 0.3} />
    <path d={happy > 0.5 ? "M-20 -96C8 -138 56 -138 78 -98" : `M-20 -112C8 ${-82 + sniff * 6} 56 ${-82 + sniff * 6} 78 -114`} fill="none" stroke={PLUM} strokeWidth={17} strokeLinecap="round" />
    <path d="M-34 -196C6 -236 62 -232 94 -196" fill="none" stroke={GRAPE} strokeWidth={34} strokeLinecap="round" transform={`translate(0 ${sniff * -16 - happy * 22})`} />
    <path d="M-560 460C-590 60 -610 -330 -300 -440C-110 -510 90 -430 100 -290C0 -340 -110 -310 -150 -190C-180 -90 -150 0 -200 110C-250 230 -360 260 -330 460Z" fill={GRAPE} />
    <path d="M-168 20C-214 0 -236 50 -214 92C-200 122 -168 116 -160 92" fill={CORAL} stroke={CORAL2} strokeWidth={10} />
  </g>
);
const Flower: React.FC<{ x: number; y: number; k: number; turn: number; color: string }> = ({ x, y, k, turn, color }) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0, k)}) rotate(${turn})`}>
    {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cy={-44} rx={33} ry={44} fill={color} transform={`rotate(${i * 72})`} />)}
    <circle r={25} fill="#F3B04C" />
  </g>
);

/** Olfateos en los golpes 0,5 s y 1 s. */
const sniffAt = (f: number, at: number) => go(f, at - 7, 8, OUT) * (1 - go(f, at + 2, 7));
const HookBack: React.FC<FilmProps> = ({ f }) => {
  const sniff = Math.max(sniffAt(f, 7), sniffAt(f, 22), sniffAt(f, 37));
  const back = go(f, 57, 9, OUT);
  return (
    <AbsoluteFill style={{ background: BLUSH }}>
      <Draw>
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={765} cy={1130} r={300 + i * 170 + Math.sin(f * 0.18 - i) * 12} fill={WHITE} opacity={0.26 - i * 0.05} />)}
        <rect y={1545} width={1080} height={400} fill={mix(BLUSH, CORAL, 0.4)} />
        <Face x={-30 + sniff * 46 - back * 60} y={1150} k={1.02} sniff={sniff} happy={go(f, 58, 5)} />
        {f < 54 ? [0, 1, 2, 3].map((i) => {
          const t = (f * 0.04 + i * 0.25) % 1;
          const x = lerp(620, 380, t), y = lerp([880, 960, 1030, 910][i]!, 1130, t);
          return <path key={i} d={`M${x} ${y}q24 -44 50 0t50 0t50 0`} fill="none" stroke="#B565A0" strokeWidth={15} strokeLinecap="round" opacity={Math.sin(t * Math.PI) ** 0.7} transform={`rotate(-34 ${x} ${y})`} />;
        }) : null}
      </Draw>
    </AbsoluteFill>
  );
};
const Mark: React.FC<FilmProps> = ({ f }) =>
  f < 40 || f > 60 ? null : (
    <div style={{ position: "absolute", left: 408, top: 800, transform: `translate(-50%,-50%) scale(${bounce(f, 42, 9) * (1 - go(f, 54, 5))}) rotate(${Math.sin(f * 0.5) * 9}deg)`, fontFamily: displayFamily, fontWeight: 900, fontSize: 250, lineHeight: 1, color: BERRY }}>?</div>
  );

/** Donde llega la niebla, brotan flores. */
const Bloom: React.FC<FilmProps> = ({ f }) =>
  f < 192 || f > 223 ? null : (
    <Draw>
      {([[300, 940, 1.15, 194, LILAC], [120, 830, 1.5, 197, CREAM], [400, 800, 0.85, 200, "#FFB9C4"], [70, 1010, 0.8, 202, "#FFB9C4"], [255, 760, 0.7, 204, LILAC]] as const).map(([x, y, k, at, color]) => <Flower key={x} x={x} y={y} k={k * bounce(f, at, 9) * (1 - go(f, 217, 6, IN))} turn={(f - at) * 2.5} color={color} />)}
    </Draw>
  );

/** Cristal que pesa: cuelga de una cuerda, la rompe y agrieta el suelo. */
const ROPE = "#C48FDC";
const SNAP = 129, HIT = 135, FLOOR = 1640;
const Pot: React.FC<{ f: number; x: number; color: string; dir: number }> = ({ f, x, color, dir }) => {
  const t = clamp((f - HIT) / 17);
  const hop = f < HIT ? 0 : Math.sin(t * Math.PI) * 190;
  return (
    <g transform={`translate(${x + dir * t * 24} ${FLOOR + 26 - hop}) rotate(${Math.sin(t * Math.PI) * 24 * dir})`}>
      <path d="M0 -110C-6 -160 6 -200 0 -240" stroke="#5E8C5A" strokeWidth={13} fill="none" strokeLinecap="round" />
      <Flower x={0} y={-262} k={1.05} turn={Math.sin(f * 0.15) * 14} color={color} />
      <path d="M-56 -118H56L40 0H-40Z" fill={BERRY} /><rect x={-64} y={-128} width={128} height={30} rx={10} fill={GRAPE} />
    </g>
  );
};
const HeavyBack: React.FC<FilmProps> = ({ f }) => {
  const open = go(f, HIT, 7, OUT);
  const cracks = ["M540 1652L452 1700L470 1752L352 1822L300 1920", "M540 1652L640 1712L622 1768L742 1830L770 1920", "M540 1652L548 1742L516 1800L560 1920", "M500 1676L380 1690L268 1744L150 1748", "M590 1680L720 1690L812 1738L960 1734"];
  return (
    <AbsoluteFill style={{ background: LILAC }}>
      <Draw>
        {Array.from({ length: 7 }, (_, i) => <rect key={i} x={i * 180 - 90} y={0} width={90} height={FLOOR} fill={WHITE} opacity={0.2} />)}
        <path d={`M0 ${FLOOR}H300Q540 ${FLOOR + open * 54 + wobble(f, HIT) * 40} 780 ${FLOOR}H1080V1920H0Z`} fill={GRAPE} />
        {f >= HIT ? cracks.map((d, i) => <path key={i} d={d} fill="none" stroke={PLUM} strokeWidth={i < 3 ? 17 : 12} strokeLinejoin="round" pathLength={1} strokeDasharray={`${open} 2`} />) : null}
        <Pot f={f} x={190} color={CREAM} dir={-1} /><Pot f={f} x={880} color="#FFB9C4" dir={1} />
        {f >= HIT ? <Burst f={f} at={HIT} x={540} y={FLOOR - 6} r={440} color={WHITE} width={20} n={16} len={16} /> : null}
      </Draw>
    </AbsoluteFill>
  );
};
const hang = (f: number) => (f > 92 && f < SNAP ? Math.sin((f - 92) * 0.2) * 5 * (1 - go(f, 118, 10)) : 0);
const Rope: React.FC<FilmProps & { x: number; y: number }> = ({ f, x, y }) => {
  if (f < 80 || f > 150) return null;
  const whip = go(f, SNAP, 14, IN);
  const end = f < SNAP ? y : lerp(y - 40, -300, whip);
  const thin = go(f, 114, 14);
  return (
    <Draw>
      <path d={`M540 -60${f < SNAP ? `L${x} ${end}` : `Q${540 + Math.sin(f) * 90} ${end * 0.6} ${540 + Math.sin(f * 1.4) * 60} ${end}`}`} stroke={ROPE} strokeWidth={lerp(20, 9, thin)} fill="none" strokeLinecap="round" />
      {f < SNAP ? <path d={`M${x} ${y - 8}l0 34`} stroke={ROPE} strokeWidth={30} strokeLinecap="round" /> : null}
    </Draw>
  );
};

/** Pulverizador: el dedo aprieta y la niebla llega a la nariz. */
const PRESS = 180;
const MistBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 420px 1050px, ${GRAPE}, ${PLUM} 1050px)` }}>
    <Draw>
      <Face x={lerp(-640, -150, go(f, 183, 12, OUT))} y={1210} k={0.94} sniff={sniffAt(f, 199)} happy={f >= 195 ? 1 : 0} />
    </Draw>
  </AbsoluteFill>
);
const Mist: React.FC<FilmProps & { x: number; y: number }> = ({ f, x, y }) => {
  if (f < PRESS || f > 236) return null;
  return (
    <>
      <Draw style={{ filter: "blur(22px)" }}>
        {Array.from({ length: 26 }, (_, i) => {
          const t = (f - PRESS - i * 0.95) / 26;
          if (t < 0 || t > 1) return null;
          const e = 1 - (1 - t) ** 2.4;
          return <circle key={i} cx={x - e * rnd(`mx${i}`, 300, 620)} cy={y + e * rnd(`my${i}`, -190, 250)} r={14 + e * rnd(`mr${i}`, 60, 120)} fill={i % 3 ? WHITE : "#FFC9CF"} opacity={0.6 * (1 - t) ** 0.8} />;
        })}
      </Draw>
      <Draw>
        {Array.from({ length: 90 }, (_, i) => {
          const t = (f - PRESS - i * 0.3) / rnd(`pt${i}`, 14, 26);
          if (t < 0 || t > 1) return null;
          const e = 1 - (1 - t) ** 2.2;
          return <circle key={i} cx={x - e * rnd(`px${i}`, 220, 640)} cy={y + e * rnd(`py${i}`, -230, 280) + t * t * 40} r={rnd(`pr${i}`, 3, 9)} fill={WHITE} opacity={1 - t ** 3} />;
        })}
      </Draw>
    </>
  );
};
const Finger: React.FC<FilmProps & { x: number; y: number; push: number }> = ({ f, x, y, push }) => {
  const away = 1 - go(f, 167, 11, OUT) + go(f, 211, 9, IN);
  if (away >= 1) return null;
  return (
    <Draw>
      <g transform={`translate(${x + away * 560} ${y + push - away * 260}) rotate(-24)`}>
        <rect x={250} y={-150} width={700} height={300} rx={120} fill={CORAL2} />
        <rect x={-46} y={-104} width={700} height={112} rx={56} fill={CORAL} />
        <rect x={-30} y={-92} width={78} height={52} rx={26} fill={CREAM} />
        <path d="M150 -92q14 40 0 86M262 -92q14 40 0 86" stroke={CORAL2} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M430 -170H1000V170H430Z" fill={LILAC} />
      </g>
    </Draw>
  );
};

/** Recarga: el fondo entero se vacía y se llena a la vez que el frasco. */
const EMPTY = 227, POUR = 256;
const level = (f: number) => (f < POUR ? 1 - go(f, EMPTY, 21, Easing.inOut(Easing.quad)) : go(f, POUR + 1, 18, Easing.inOut(Easing.quad)));
const RefillBack: React.FC<FilmProps> = ({ f }) => {
  const y = lerp(1800, 640, level(f));
  const wave = (phase: number, amp: number) => `M0 1920V${y}${Array.from({ length: 28 }, (_, i) => `L${i * 40} ${y + Math.sin(i * 0.42 + phase + f * 0.3) * amp}`).join("")}V1920Z`;
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Draw>
        <path d={wave(1.6, 34)} fill="#FFC7BD" transform="translate(0 -44)" /><path d={wave(0, 26)} fill="#FFA79F" />
        {Array.from({ length: 12 }, (_, i) => {
          const by = 1920 - ((f * rnd(`bv${i}`, 9, 17) + rnd(`b0${i}`, 0, 1300)) % 1300);
          return by > y + 60 ? <circle key={i} cx={rnd(`bx${i}`, 60, 1020)} cy={by} r={rnd(`br${i}`, 9, 26)} fill="none" stroke={WHITE} strokeWidth={7} opacity={0.7} /> : null;
        })}
      </Draw>
    </AbsoluteFill>
  );
};
/** Bolsa de recambio y chorro, en unidades de la foto. */
const Pouch: React.FC<FilmProps> = ({ f }) => {
  const k = go(f, POUR - 9, 10, OUT) * (1 - go(f, 270, 6, IN));
  if (k <= 0) return null;
  const surface = lerp(885, 505, level(f));
  const top = lerp(170, surface, go(f, POUR - 1, 5, IN));
  const tail = lerp(170, surface, go(f, 266, 4, IN));
  const sag = clamp((f - POUR) / 18);
  return (
    <>
      {f >= POUR - 1 && tail < surface ? <path d={`M500 ${tail}V${top}`} stroke="#E8444F" strokeWidth={26 + Math.sin(f * 1.7) * 3} strokeLinecap="round" /> : null}
      {f >= POUR + 3 && f < 274 ? <ellipse cx={500} cy={surface} rx={54 + Math.sin(f * 1.3) * 12} ry={11} fill="none" stroke="#FFB9BE" strokeWidth={7} /> : null}
      <g transform={`translate(${500 + (1 - k) * 620} ${158 - (1 - k) * 200}) rotate(${lerp(30, -4, k)})`}>
        <path d="M-22 14L-12 -34L60 -92L104 -40L34 6L22 22Z" fill={PLUM} />
        <path d={`M44 -104C120 -210 250 -236 372 -214C420 -120 410 40 340 ${120 - sag * 34}C240 ${110 - sag * 60} 150 ${60 - sag * 44} 92 -30Z`} fill={LILAC} stroke={PLUM} strokeWidth={13} strokeLinejoin="round" />
        <path d={`M${120 + sag * 60} -26C190 ${10 - sag * 30} 260 ${20 - sag * 20} 366 ${-10 + sag * 30}C360 40 350 ${80 - sag * 20} 334 ${106 - sag * 34}C250 ${96 - sag * 56} 170 ${54 - sag * 40} ${120 + sag * 60} -26Z`} fill="#E8444F" />
        <text x={250} y={-92} textAnchor="middle" fontFamily={displayFamily} fontWeight={900} fontSize={58} fill={PLUM} transform="rotate(4 250 -92)">recambio</text>
      </g>
    </>
  );
};

/** Pieza suelta del frasco (tapón o pulverizador), en la misma caja que la foto. */
const Part: React.FC<{ i: number; x?: number; y?: number; r?: number; s: number }> = ({ i, x = 0, y = 0, r = 0, s }) => {
  const a = (r * Math.PI) / 180, up = 325; // gira sobre el centro de la pieza, no sobre el de la foto
  return <Item pose={{ x: s / 2 + ((x - Math.sin(a) * up) * s) / 1000, y: s / 2 + ((y - up + Math.cos(a) * up) * s) / 1000, s, r }} src={shot("perfume", "piezas", i)} />;
};

export const Perfumbra: React.FC<FilmProps> = ({ f }) => {
  const pose = track(f, { x: 765, y: 1130, s: 900 }, [
    { at: 82, len: 13, x: 540, y: 1090, s: 800 },
    { at: 157, len: 15, x: 705, y: 1300, s: 1150 },
    { at: 217, len: 13, x: 540, y: 1230, s: 1000 },
    { at: 286, len: 13, x: 540, y: 985, s: 900 },
  ]);
  const fall = clamp((f - SNAP) / (HIT - SNAP)) ** 2 * (FLOOR - 0.436 * 800 - 1090 + 26) * (1 - go(f, 157, 15));
  const swing = hang(f), rad = (swing * Math.PI) / 180;
  const hook = { x: pose.x, y: pose.y - pose.s * 0.475 };
  const shake = f < 160 ? wobble(f, HIT, 1.3, 0.2) : 0;
  const jump = f < 82 ? (1 - bounce(f, -5, 12, 130)) * -60 - Math.max(0, wobble(f, 59, 0.42, 0.12)) * 60 : 0;
  const push = go(f, PRESS - 3, 4) * (1 - go(f, 209, 5));
  const capOff = f - 167;
  const liftUp = go(f, 246, 8, OUT), aside = go(f, 250, 8), over = go(f, 270, 5, Easing.inOut(Easing.quad)), down = go(f, 275, 5, IN); // vuelve por encima del cuello y baja recto
  const pump = { x: -400 * aside * (1 - over), y: -430 * liftUp * (1 - go(f, 252, 9)) + 60 * aside * (1 - over) - 450 * go(f, 270, 4) * (1 - down), r: -13 * aside * (1 - over) };
  const capIn = go(f, 277, 8, IN);
  const refill = f >= 225, loose = f >= 247 && f < 280; // con el pulverizador puesto, el tubo se ve a través del cristal
  const body = { x: hook.x - Math.sin(rad) * pose.s * 0.475, y: hook.y + Math.cos(rad) * pose.s * 0.475 + fall + jump, s: pose.s, r: swing + wobble(f, PRESS, 0.9, 0.2) * 0.8 };
  const flat = { x: pose.s / 2, y: pose.s / 2, s: pose.s };
  const src = f < 82 ? shot("perfume", "vaiven", sway(f + 14)) : refill ? shot("perfume", loose ? "rellena" : "vacia", level(f) * 25) : shot("perfume", "pulsa", push * 5);
  const at = (ux: number, uy: number) => ({ x: pose.x + ((ux - 500) * pose.s) / 1000, y: pose.y + ((uy - 500) * pose.s) / 1000 });
  const nozzle = at(424, 218), button = at(505, 171);
  return (
    <AbsoluteFill style={{ background: BLUSH, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${shake * 10}px, ${Math.abs(shake) * -34}px) scale(${1 + Math.abs(shake) * 0.045})` }}>
        <Backs f={f} wipe={MistWipe} color={WHITE} scenes={[<HookBack f={f} />, <HeavyBack f={f} />, <MistBack f={f} />, <RefillBack f={f} />]} />
        <Mark f={f} />
        {f < 88 ? <Shade x={pose.x} y={pose.y + pose.s * 0.44} w={pose.s * 0.62} color={PLUM} o={0.5 * (1 - go(f, 81, 6))} /> : null}
        <Rope f={f} x={hook.x} y={hook.y} />
        <Item
          pose={body}
          src={src}
        >
          {loose ? <Part i={1} s={pose.s} {...pump} /> : null}
          {f > POUR - 10 && f < 290 ? <Item pose={flat} over={<Pouch f={f} />} /> : null}
          {loose ? <Item pose={flat} src={shot("perfume", "delante", 0)} /> : null}
          {loose ? <Item pose={flat} src={shot("perfume", "delante", 1)} /> : null}
          {f >= 82 && capOff < 24 ? <Part i={0} s={pose.s} {...(capOff > 0 ? { x: capOff * 26, y: -capOff * 46 + capOff * capOff * 1.1, r: capOff * 13 } : {})} /> : null}
        </Item>
        <Finger f={f} x={button.x} y={button.y} push={push * 32} />
        <Mist f={f} x={nozzle.x} y={nozzle.y} />
        <Bloom f={f} />
      </AbsoluteFill>
      <Words f={f} y={262} out={50} lines={[{ t: "No huele", at: -5, color: PLUM, size: 215 }, { t: "a nada", at: 8, color: BERRY, size: 235 }]} />
      <Words f={f} y={300} out={82} tilde={0.12} lines={[{ t: "¡Todavía!", at: 57, color: BERRY, size: 260 }]} />
      <Words f={f} y={262} out={155} lines={[{ t: "Cristal", at: 97, color: PLUM, size: 215 }, { t: "que pesa", at: 110, color: BERRY, size: 215 }]} />
      <Words f={f} y={262} out={214} lines={[{ t: "Un toque", at: 166, color: CREAM, size: 215 }, { t: "y niebla", at: 192, color: LILAC, size: 215 }]} />
      <Words f={f} y={272} out={250} lines={[{ t: "¿Se acaba?", at: 227, color: PLUM, size: 230 }]} />
      <Words f={f} y={272} out={288} lines={[{ t: "¡Se rellena!", at: 257, color: BERRY, size: 230 }]} />
      {f >= 277 ? <Item pose={body}><Part i={0} s={pose.s} y={(1 - capIn) * -900} r={(1 - capIn) * -40} /></Item> : null}
    </AbsoluteFill>
  );
};
