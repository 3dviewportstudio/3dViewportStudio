import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, staticFile } from "remotion";
import { alpha, mix } from "../../theme/color";
import { Backs, Draw, type FilmProps, Item, OUT, Shade, Words, ZipWipe, bounce, clamp, go, lerp, rnd, shot, sway, track, wobble } from "./kit";

const GREEN = "#123F37", AMBER = "#F2A624", CREAM = "#FBE8C4", WHITE = "#ffffff", CLAY = "#A8452F", SKY = "#9ED8E6", DARK = "#0B2A25";

/** Cosas del día, dibujadas alrededor del 0,0. */
const THINGS: Record<string, ReactNode> = {
  portatil: <><rect x={-150} y={-130} width={300} height={200} rx={18} fill={DARK} /><rect x={-134} y={-114} width={268} height={168} rx={8} fill={SKY} /><path d="M-134 54L-20 -60L40 0L80 -40L134 14V54Z" fill={WHITE} opacity={0.6} /><path d="M-190 74H190L172 104H-172Z" fill="#C9D3D1" /><rect x={-40} y={74} width={80} height={12} rx={6} fill="#93A19E" /></>,
  botella: <><rect x={-46} y={-86} width={92} height={210} rx={30} fill={SKY} /><rect x={-46} y={10} width={92} height={60} fill={WHITE} opacity={0.7} /><rect x={-28} y={-128} width={56} height={48} rx={12} fill={CLAY} /></>,
  libro: <><rect x={-86} y={-110} width={172} height={220} rx={14} fill={CLAY} /><rect x={-86} y={-110} width={34} height={220} rx={14} fill="#7E3020" /><rect x={-30} y={-66} width={90} height={18} rx={9} fill={CREAM} /><rect x={-30} y={-34} width={60} height={18} rx={9} fill={CREAM} /></>,
  cascos: <><path d="M-90 40V-10A90 90 0 0 1 90 -10V40" fill="none" stroke={DARK} strokeWidth={24} /><rect x={-122} y={6} width={58} height={104} rx={28} fill={AMBER} /><rect x={64} y={6} width={58} height={104} rx={28} fill={AMBER} /></>,
  manzana: <><path d="M0 -50C-40 -80 -100 -56 -96 14C-92 74 -40 112 0 92C40 112 92 74 96 14C100 -56 40 -80 0 -50Z" fill="#D9402F" /><path d="M0 -52Q0 -90 24 -108" stroke={DARK} strokeWidth={12} fill="none" strokeLinecap="round" /><path d="M10 -76Q50 -116 84 -84Q50 -56 10 -76Z" fill="#4E9A5B" /></>,
  movil: <><rect x={-62} y={-116} width={124} height={232} rx={26} fill={DARK} /><rect x={-50} y={-102} width={100} height={204} rx={15} fill={SKY} /><circle cy={-40} r={26} fill={WHITE} /><rect x={-32} y={10} width={64} height={14} rx={7} fill={WHITE} /><rect x={-22} y={36} width={44} height={14} rx={7} fill={WHITE} /></>,
  llaves: <><circle cy={-52} r={46} fill="none" stroke="#B9C4C2" strokeWidth={14} /><g transform="rotate(16)"><rect x={-13} y={-14} width={26} height={122} rx={8} fill="#D9A634" /><path d="M13 62h24v16h-10v14h-14z" fill="#D9A634" /></g><g transform="rotate(-22)"><rect x={-13} y={-14} width={26} height={112} rx={8} fill="#93A19E" /><path d="M-13 54h-22v16h10v14h12z" fill="#93A19E" /></g></>,
  cartera: <><rect x={-104} y={-70} width={208} height={144} rx={22} fill={CLAY} /><rect x={-92} y={-58} width={184} height={120} rx={14} fill="none" stroke={CREAM} strokeWidth={5} strokeDasharray="14 9" /><rect x={46} y={-24} width={74} height={50} rx={20} fill="#7E3020" /><circle cx={72} cy={1} r={10} fill={AMBER} /></>,
};
const Thing: React.FC<{ kind: string; x: number; y: number; s?: number; r?: number }> = ({ kind, x, y, s = 1, r = 0 }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{THINGS[kind]}</g>;

const DAY = ["portatil", "manzana", "cascos", "botella", "libro", "movil"];
const OPEN = 40, SUCK = 47, CLOSE = 72;
const MOUTH = { x: 525, y: 850 };
const Orbit: React.FC<FilmProps & { front: boolean }> = ({ f, front }) => (
  <Draw>
    {DAY.map((kind, i) => {
      const angle = (i / DAY.length) * Math.PI * 2 + f * 0.062 + 0.5;
      const near = Math.sin(angle);
      const t = go(f, SUCK + i * 3, 13, Easing.in(Easing.cubic));
      if (t >= 1 || (t > 0 ? !front : near > 0 !== front)) return null;
      const inn = bounce(f, -7 + i * 1.4, 13, 150);
      const ox = 540 + Math.cos(angle) * 400 * inn, oy = 1080 + near * 250 * inn + Math.sin(f * 0.15 + i) * 16 + (i % 2 ? -150 : 70);
      return <Thing key={kind} kind={kind} x={lerp(ox, MOUTH.x, t)} y={lerp(oy, MOUTH.y, t) - Math.sin(t * Math.PI) * 330} s={(0.92 + near * 0.18) * inn * (1 - t * 0.8)} r={Math.sin(f * 0.1 + i * 2) * 14 + t * 260} />;
    })}
  </Draw>
);
const HookBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: CREAM }}>
    <Draw>
      <circle cx={540} cy={1090} r={430 + Math.sin(f * 0.2) * 10} fill={AMBER} opacity={0.42} />
      <ellipse cx={540} cy={1090} rx={455} ry={300} fill="none" stroke={GREEN} strokeWidth={7} strokeDasharray="4 34" strokeLinecap="round" strokeDashoffset={-f * 5} opacity={0.5} />
      <path d={`M0 1580H1080V1920H0Z`} fill={mix(CREAM, AMBER, 0.45)} />
    </Draw>
  </AbsoluteFill>
);

/** Beneficio 1: la mochila se vuelve transparente y el portátil baja a su hueco. */
const DROP = 106;
const xray = (f: number) => go(f, 92, 8) * (1 - go(f, 140, 10));
const SleeveBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: GREEN }}>
    <Draw>
      <g stroke={mix(GREEN, WHITE, 0.16)} strokeWidth={3}>
        {Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${i * 72 - ((f * 1.6) % 72)} 0V1920`} />)}
        {Array.from({ length: 28 }, (_, i) => <path key={i} d={`M0 ${i * 72 - ((f * 1.6) % 72)}H1080`} />)}
      </g>
      <circle cx={540} cy={810} r={520 * bounce(f, 88, 15)} fill={mix(GREEN, WHITE, 0.1)} />
    </Draw>
  </AbsoluteFill>
);
const Sleeve: React.FC<FilmProps> = ({ f }) => {
  const x = xray(f);
  if (x <= 0) return null;
  const fall = go(f, DROP - 9, 13, Easing.in(Easing.quad));
  const y = lerp(-520, 520, fall) - Math.abs(wobble(f, DROP + 4, 0.55, 0.2)) * 60;
  return (
    <>
      <g opacity={x}>
        <path d="M378 111C300 140 236 190 214 300L202 711L222 891Q500 985 756 891L800 711L842 411C836 290 780 190 629 111Q500 85 378 111Z" fill="none" stroke={CREAM} strokeWidth={9} strokeDasharray="30 18" strokeDashoffset={-f * 4} />
        <rect x={296} y={352} width={420} height={330} rx={30} fill={alpha(AMBER, 0.2)} stroke={AMBER} strokeWidth={9} />
      </g>
      <g opacity={f < 140 ? 1 : x}><Thing kind="portatil" x={506} y={y} s={1.02} r={(1 - fall) * -16} /></g>
      <g opacity={x}><path d="M296 590H716V652Q716 682 686 682H326Q296 682 296 652Z" fill={mix(GREEN, AMBER, 0.55)} stroke={AMBER} strokeWidth={9} /><path d="M320 612H692" stroke={CREAM} strokeWidth={6} strokeDasharray="20 13" /></g>
    </>
  );
};

/** Beneficio 2: móvil, llaves y cartera saltan al bolsillo. */
const HOPS = [{ kind: "movil", at: 183, from: -160 }, { kind: "llaves", at: 192, from: 1240 }, { kind: "cartera", at: 201, from: -200 }];
const PocketBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: CREAM }}>
    <Draw>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-400 + i * 230 + ((f * 3) % 230)} 1920L${200 + i * 230 + ((f * 3) % 230)} 900`} stroke={AMBER} strokeWidth={60} opacity={0.22} />)}</Draw>
  </AbsoluteFill>
);
const Pocket: React.FC<FilmProps> = ({ f }) => (
  <Draw>
    <clipPath id="labio"><path d="M-300 -300H1400V690H1010Q900 780 680 792Q440 790 330 690H-300Z" /></clipPath>
    <g clipPath="url(#labio)">
      {HOPS.map(({ kind, at, from }, i) => {
        const t = (f - at) / 15;
        if (t < 0 || t > 1) return null;
        const x = lerp(from, 610 + i * 40, go(t, 0, 0.75, Easing.out(Easing.quad)));
        const y = lerp(720, 960, t) - Math.sin(Math.min(1, t * 1.05) * Math.PI) * 520 + (t > 0.8 ? (t - 0.8) * 500 : 0);
        return <Thing key={kind} kind={kind} x={x} y={y} s={1.25 - t * 0.2} r={(1 - t) * (i % 2 ? 200 : -200)} />;
      })}
    </g>
    {HOPS.map(({ at }, i) => f >= at + 14 && f < at + 26 ? <ellipse key={at} cx={620 + i * 30} cy={740} rx={go(f, at + 14, 12, OUT) * 420} ry={go(f, at + 14, 12, OUT) * 150} fill="none" stroke={WHITE} strokeWidth={16 * (1 - go(f, at + 14, 12, OUT))} /> : null)}
  </Draw>
);

/** Beneficio 3: cada gota choca con el borde de la mochila, salpica y resbala. */
const EDGE_X = [205, 212, 240, 270, 310, 378, 430, 455, 500, 545, 570, 629, 690, 733, 783, 819, 845];
const EDGE_Y = [420, 291, 215, 171, 140, 111, 95, 62, 50, 62, 95, 111, 140, 171, 231, 291, 420];
const RAIN = "#BFE9F2";
const RainBack: React.FC<FilmProps> = ({ f }) => (
  <AbsoluteFill style={{ background: `linear-gradient(${mix(GREEN, "#000000", 0.2)}, ${mix(GREEN, SKY, 0.3)} 1500px)` }}>
    <Draw>
      {Array.from({ length: 46 }, (_, i) => {
        const y = ((f * 46 + rnd(`ry${i}`, 0, 2200)) % 2200) - 200;
        const x = rnd(`rx${i}`, 0, 1200) - y * 0.05;
        return <path key={i} d={`M${x} ${y}l-6 ${rnd(`rl${i}`, 60, 130)}`} stroke={RAIN} strokeWidth={5} strokeLinecap="round" opacity={0.35} />;
      })}
      <rect y={1535} width={1080} height={400} fill={mix(GREEN, SKY, 0.45)} />
      {Array.from({ length: 12 }, (_, i) => { const t = ((f + i * 5) % 22) / 22; return <ellipse key={i} cx={rnd(`px${i}`, 40, 1040)} cy={rnd(`py${i}`, 1580, 1880)} rx={t * 95} ry={t * 24} fill="none" stroke={RAIN} strokeWidth={6 * (1 - t)} />; })}
    </Draw>
  </AbsoluteFill>
);
const RainHits: React.FC<FilmProps> = ({ f }) => (
  <>
    {Array.from({ length: 26 }, (_, i) => {
      const x = 215 + ((i * 0.618) % 1) * 622;
      const hit = interpolate(x, EDGE_X, EDGE_Y);
      const age = (f + rnd(`g${i}`, 0, 24)) % 24;
      if (age < 9) return <path key={i} d={`M${x} ${lerp(hit - 300, hit - 60, age / 9)}v56`} stroke={RAIN} strokeWidth={9} strokeLinecap="round" />;
      const t = age - 9;
      const side = x < 515 ? -1 : 1;
      return (
        <g key={i} fill={RAIN} opacity={1 - t / 15}>
          {[-1, 0.2, 1].map((k) => <circle key={k} cx={x + (k * 7 + side * 5) * t} cy={hit - 15 * t + 1.35 * t * t - Math.abs(k) * 5} r={10 - t * 0.4} />)}
        </g>
      );
    })}
    {Array.from({ length: 15 }, (_, i) => {
      const t = ((f * rnd(`v${i}`, 0.016, 0.034) + rnd(`p${i}`, 0, 1)) % 1) ** 1.6;
      const x = rnd(`q${i}`, 260, 770), y = lerp(260, 880, t);
      return <g key={i} opacity={Math.min(1, (1 - t) * 5) * 0.9}><path d={`M${x} ${y - 46}Q${x + 5} ${y - 20} ${x} ${y}`} stroke={WHITE} strokeWidth={5} opacity={0.4} /><ellipse cx={x} cy={y} rx={9} ry={13} fill={RAIN} /><circle cx={x - 3} cy={y - 4} r={3} fill={WHITE} /></g>;
    })}
  </>
);

export const Mochilunga: React.FC<FilmProps> = ({ f }) => {
  const pose = track(f, { x: 540, y: 1100, s: 900 }, [
    { at: 84, len: 13, x: 540, y: 800, s: 880 },
    { at: 159, len: 16, x: 540, y: 605, s: 1210 },
    { at: 215, len: 13, x: 540, y: 1100, s: 920 },
    { at: 287, len: 14, x: 540, y: 985, s: 900 },
  ]);
  const opening = Math.round((go(f, OPEN, 8) - go(f, CLOSE, 9)) * 23);
  const gulp = DAY.reduce((sum, _, i) => sum + wobble(f, SUCK + 12 + i * 3, 1, 0.3), 0);
  const thud = wobble(f, DROP + 4) + HOPS.reduce((sum, { at }) => sum + wobble(f, at + 14, 1, 0.25), 0);
  const src =
    f < 34 ? shot("mochila", "giro", Math.min(39, 6 + f))
    : f < 84 ? staticFile(`products/ejemplo-mochilunga-${String(opening).padStart(2, "0")}.png`)
    : f >= 160 && f < 228 ? shot("mochila", "bolsillo", f < 214 ? clamp((f - 162) * 1.15, 0, 27) : clamp(27 - (f - 214) * 2.3, 0, 27))
    : f >= 228 && f < 288 ? shot("mochila", "vaiven", sway(f - 228) > 0 ? clamp(sway(f - 228), 14, 31) : 22)
    : shot("mochila", "bolsillo", 0);
  return (
    <AbsoluteFill style={{ background: CREAM, overflow: "hidden" }}>
      <Backs f={f} wipe={ZipWipe} color={AMBER} scenes={[<HookBack f={f} />, <SleeveBack f={f} />, <PocketBack f={f} />, <RainBack f={f} />]} />
      {f < 90 || f > 226 ? <Shade x={pose.x} y={pose.y + pose.s * 0.455} w={pose.s * 0.72} color={DARK} o={0.45} /> : null}
      {f < 70 ? <Orbit f={f} front={false} /> : null}
      <Item
        pose={{ ...pose, y: pose.y + thud * 14, s: pose.s * (1 + gulp * 0.025 + bounce(f, -6, 12) * 0.0), r: gulp * 2.4 }}
        src={src}
        imgStyle={{ opacity: 1 - xray(f) * 0.8 }}
        over={<>{f > 90 && f < 152 ? <Sleeve f={f} /> : null}{f > 222 && f < 296 ? <g opacity={go(f, 226, 5) * (1 - go(f, 286, 8))}><RainHits f={f} /></g> : null}</>}
      />
      {f < 70 ? <Orbit f={f} front /> : null}
      {f > 180 && f < 230 ? <Pocket f={f} /> : null}
      <Words f={f} y={262} out={27} lines={[{ t: "Todo", at: -5, color: GREEN, size: 230 }, { t: "tu día", at: 6, color: CLAY, size: 230 }]} />
      <Words f={f} y={262} out={82} lines={[{ t: "en una", at: 29, color: GREEN, size: 190 }, { t: "mochila", at: 36, color: CLAY, size: 250 }]} />
      <Words f={f} y={1232} out={155} lines={[{ t: "Hueco para", at: 97, color: WHITE, size: 185 }, { t: "portátil", at: 107, color: AMBER, size: 185 }]} />
      <Words f={f} y={1232} out={213} lines={[{ t: "Bolsillo", at: 167, color: GREEN, size: 185 }, { t: "delantero", at: 178, color: CLAY, size: 185 }]} />
      <Words f={f} y={262} out={288} lines={[{ t: "Repele", at: 230, color: WHITE, size: 230 }, { t: "el agua", at: 244, color: SKY, size: 230 }]} />
    </AbsoluteFill>
  );
};
