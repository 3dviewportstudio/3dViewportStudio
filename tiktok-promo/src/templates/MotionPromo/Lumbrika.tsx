import { AbsoluteFill, Easing } from "remotion";
import { alpha, mix } from "../../theme/color";
import { Backs, Burst, Draw, type FilmProps, Item, LightWipe, OUT, Shade, Words, bounce, clamp, fade, go, lerp, rnd, shot, sway, track, wobble } from "./kit";

const NAVY = "#0A1738", BLUE = "#4DB2FF", PALE = "#D3EAFF", WHITE = "#ffffff", SPARK = "#FFD66B";
const wall = mix(NAVY, BLUE, 0.2), dim = mix(NAVY, BLUE, 0.34), mid = mix(NAVY, BLUE, 0.5);
/** Saltos de sitio en sitio: "donde quieras". */
const HOPS = [30, 52] as const;
const FLOOR = 1545;

/** Tres sitios dibujados uno al lado del otro; la cámara pasa de uno a otro de un latigazo. */
const Places: React.FC<FilmProps> = ({ f }) => (
  <>
    {/* Dormitorio */}
    <rect x={-1200} y={0} width={2280} height={FLOOR} fill={wall} />
    <rect x={90} y={640} width={250} height={360} rx={18} fill={NAVY} stroke={dim} strokeWidth={16} />
    <circle cx={250} cy={760} r={48} fill={PALE} /><circle cx={228} cy={748} r={42} fill={NAVY} />
    <path d="M215 640V1000M90 820H340" stroke={dim} strokeWidth={12} />
    <rect x={770} y={1120} width={520} height={425} rx={46} fill={dim} />
    <rect x={800} y={1250} width={260} height={130} rx={50} fill={PALE} opacity={0.85} />
    <path d="M770 1370Q960 1330 1290 1370V1560H770Z" fill={mid} />
    {/* Escritorio */}
    <g transform="translate(1080 0)">
      <rect width={1080} height={FLOOR} fill={mix(NAVY, BLUE, 0.13)} />
      <rect x={70} y={960} width={270} height={18} rx={9} fill={mid} />
      {[60, 78, 52, 70].map((h, i) => <rect key={i} x={90 + i * 46} y={960 - h * 2.1} width={36} height={h * 2.1} rx={6} fill={[BLUE, dim, PALE, mid][i]} />)}
      <rect x={745} y={1010} width={330} height={230} rx={18} fill={dim} /><rect x={765} y={1030} width={290} height={190} rx={8} fill={NAVY} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={790} y={1056 + i * 38} width={clamp((f - HOPS[0] - i * 5) / 14) * [200, 150, 220, 110][i]!} height={16} rx={8} fill={i % 2 ? mid : BLUE} />)}
      <path d="M880 1240h60v70h70v24H810v-24h70z" fill={dim} />
      <path d="M215 1545v-190M215 1430q-110-20-120-140q110 20 120 140M215 1400q100-30 100-160q-100 20-100 160" stroke={mid} strokeWidth={14} fill={mid} />
      <rect x={150} y={1420} width={130} height={125} rx={22} fill={BLUE} />
    </g>
    {/* Acampada */}
    <g transform="translate(2160 0)">
      <rect width={2300} height={FLOOR} fill={mix(NAVY, "#000000", 0.25)} />
      {Array.from({ length: 46 }, (_, i) => <circle key={i} cx={rnd(`sx${i}`, 0, 1500)} cy={rnd(`sy${i}`, 0, 1150)} r={rnd(`sr${i}`, 2, 6) * (0.7 + 0.3 * Math.sin(f * 0.25 + i))} fill={PALE} />)}
      <path d={`M${lerp(1100, 100, go(f, 68, 14, Easing.linear))} ${lerp(560, 860, go(f, 68, 14, Easing.linear))}l170 -51`} stroke={WHITE} strokeWidth={7} strokeLinecap="round" opacity={fade(f, 68, 70, 78, 82)} />
      <path d="M-300 1545L60 1130L330 1380L620 1060L1010 1400L1350 1100V1545Z" fill={mix(NAVY, BLUE, 0.16)} />
      <path d="M640 1545L900 1120L1180 1545Z" fill={mid} /><path d="M900 1120L1000 1545H790Z" fill={NAVY} />
      {[70, 210].map((x, i) => <path key={x} d={`M${x} ${1545}V1450M${x - 90} 1475L${x} ${1240 + i * 60}L${x + 90} 1475Z`} stroke={dim} strokeWidth={16} strokeLinejoin="round" fill={dim} />)}
    </g>
  </>
);

const Hook: React.FC<FilmProps> = ({ f }) => {
  const on = f >= 8 && f !== 11 && f !== 12;
  const cam = go(f, HOPS[0] - 4, 14) * 1080 + go(f, HOPS[1] - 4, 14) * 1080;
  const speed = cam - (go(f - 1, HOPS[0] - 4, 14) * 1080 + go(f - 1, HOPS[1] - 4, 14) * 1080);
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Draw style={{ filter: speed > 6 ? "url(#barrido)" : undefined }}>
        <filter id="barrido" x="-10%" width="120%"><feGaussianBlur stdDeviation={`${Math.min(speed * 0.13, 34)} 0`} /></filter>
        <g transform={`translate(${-cam - f * 0.6} 0)`}><Places f={f} /></g>
        <rect y={FLOOR} width={1080} height={400} fill={mix(NAVY, BLUE, 0.42)} /><rect y={FLOOR} width={1080} height={12} fill={BLUE} opacity={on ? 0.9 : 0.2} />
      </Draw>
      <AbsoluteFill style={{ background: on ? `radial-gradient(circle at 540px 1090px, ${alpha(BLUE, 0.75)}, ${alpha(BLUE, 0.22)} 480px, ${alpha(NAVY, 0.5)} 1050px)` : alpha("#030817", 0.72) }} />
    </AbsoluteFill>
  );
};

/** Beneficio 1: el cable da un tirón, se suelta del enchufe y desaparece. */
const CableBack: React.FC<FilmProps> = ({ f }) => {
  const free = go(f, 106, 12, Easing.in(Easing.quad));
  const pull = go(f, 98, 8, Easing.inOut(Easing.quad));
  const px = lerp(905, 760, free) - free * 1500, py = 1290 - Math.sin(free * Math.PI) * 420;
  const sag = lerp(1650, 1440, pull) + wobble(f, 98) * 30;
  const base = 330 - free * 900;
  return (
    <AbsoluteFill style={{ background: PALE }}>
      <Draw>
        <circle cx={330} cy={1010} r={560 + Math.sin(f * 0.2) * 14} fill={WHITE} opacity={0.65} />
        <circle cx={330} cy={1010} r={690 + Math.sin(f * 0.2 - 0.6) * 18} fill="none" stroke={WHITE} strokeWidth={8} opacity={0.8} />
        <rect y={1575} width={1080} height={400} fill={mix(PALE, BLUE, 0.35)} />
        <g opacity={1 - go(f, 124, 10)}>
          <rect x={835} y={1215} width={150} height={150} rx={34} fill={WHITE} stroke={mix(PALE, NAVY, 0.18)} strokeWidth={6} />
          <circle cx={888} cy={1290} r={11} fill={NAVY} /><circle cx={932} cy={1290} r={11} fill={NAVY} />
        </g>
        {free < 1 ? (
          <g>
            <path d={`M${base} 1535C${base + 180} ${sag + 60} ${px - 260} ${sag} ${px - 60} ${py}`} fill="none" stroke={NAVY} strokeWidth={24} strokeLinecap="round" />
            <g transform={`translate(${px} ${py}) rotate(${-free * 200})`}>
              <rect x={-90} y={-46} width={92} height={92} rx={24} fill={NAVY} />
              <rect x={0} y={-30} width={34} height={14} rx={5} fill="#8fa2bd" /><rect x={0} y={16} width={34} height={14} rx={5} fill="#8fa2bd" />
            </g>
          </g>
        ) : null}
        <Burst f={f} at={106} x={905} y={1290} r={170} color={SPARK} width={16} />
      </Draw>
    </AbsoluteFill>
  );
};

const LEVELS = [165, 180, 195] as const;
const levelAt = (f: number) => LEVELS.filter((at) => f >= at - 2).length;
/** Beneficio 2: un número gigante, un anillo de luz y más claridad en cada golpe. */
const LevelsBack: React.FC<FilmProps> = ({ f }) => {
  const level = Math.max(1, levelAt(f));
  const since = LEVELS[level - 1]! - 2;
  const glow = lerp([0, 0.14, 0.4][level - 1]!, [0.14, 0.4, 0.78][level - 1]!, go(f, since, 7, OUT));
  return (
    <AbsoluteFill style={{ background: mix(mix(NAVY, "#000000", 0.35), BLUE, glow) }}>
      <Draw>
        {[3, 2, 1].map((i) => {
          const k = f >= LEVELS[i - 1]! - 2 ? bounce(f, LEVELS[i - 1]! - 2, 12, 140) : 0;
          return <circle key={i} cx={690} cy={790} r={k * (215 + i * 165) + Math.sin(f * 0.25 - i) * 8} fill={WHITE} opacity={0.13} />;
        })}
        {LEVELS.map((at) => <circle key={at} cx={690} cy={790} r={go(f, at - 2, 22, OUT) * 1150} fill="none" stroke={WHITE} strokeWidth={26 * (1 - go(f, at - 2, 22, OUT))} opacity={0.8} />)}
      </Draw>
    </AbsoluteFill>
  );
};

/** Beneficio 3: la lámpara es la pila; el cable la llena de luz. */
const CHARGE = { plug: 240, from: 242, to: 284 } as const;
const chargeAt = (f: number) => go(f, CHARGE.from, CHARGE.to - CHARGE.from, Easing.inOut(Easing.quad));
const CHARGE_BOX = { x: 262, y: 650, w: 556, h: 800 } as const;
const ChargeBack: React.FC<FilmProps> = ({ f }) => {
  const { x, y, w, h } = CHARGE_BOX;
  const k = bounce(f, 226, 13);
  const level = chargeAt(f);
  const top = y + 26 + (h - 52) * (1 - level);
  const plugY = lerp(2150, 1452, go(f, 228, CHARGE.plug - 228, Easing.bezier(0.3, 0, 0.6, 1)));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 540px 1050px, ${mix(NAVY, BLUE, 0.2 + level * 0.35)}, ${NAVY} 1000px)` }}>
      <Draw>
        <path d={`M540 ${plugY + 150}V2100`} stroke="#eaf3ff" strokeWidth={46} />
        {[0, 1, 2, 3].map((i) => {
          const t = ((f - CHARGE.plug) / 14 + i / 4) % 1;
          return f > CHARGE.plug && level < 1 ? <rect key={i} x={522} y={lerp(1960, plugY + 150, t)} width={36} height={70} rx={18} fill={BLUE} /> : null;
        })}
        <rect x={470} y={plugY + 40} width={140} height={170} rx={34} fill="#eaf3ff" /><path d={`M505 ${plugY + 170}h70`} stroke="#b9cce6" strokeWidth={10} strokeLinecap="round" />
        <rect x={496} y={plugY - 26} width={88} height={74} rx={26} fill="#9fb2cc" /><rect x={514} y={plugY - 14} width={52} height={20} rx={10} fill={NAVY} />
        <g transform={`translate(540 1050) scale(${k}) translate(-540 -1050)`}>
          <rect x={450} y={y - 62} width={180} height={52} rx={20} fill={PALE} />
          <rect x={x} y={y} width={w} height={h} rx={74} fill={mix(NAVY, "#000000", 0.3)} stroke={PALE} strokeWidth={18} />
          <clipPath id="pila"><rect x={x + 24} y={y + 24} width={w - 48} height={h - 48} rx={54} /></clipPath>
          <g clipPath="url(#pila)">
            <path d={`M${x} ${top}${Array.from({ length: 15 }, (_, i) => `L${x + i * 40} ${top + Math.sin(i * 0.7 + f * 0.45) * 14 * (1 - level)}`).join("")}V${y + h}H${x}Z`} fill={BLUE} />
            {Array.from({ length: 14 }, (_, i) => {
              const t = (f * rnd(`bv${i}`, 0.02, 0.05) + rnd(`b${i}`, 0, 1)) % 1;
              const by = lerp(y + h, y, t);
              return by > top + 20 ? <circle key={i} cx={rnd(`bx${i}`, x + 40, x + w - 40)} cy={by} r={rnd(`br${i}`, 6, 15)} fill={WHITE} opacity={0.45} /> : null;
            })}
          </g>
        </g>
        <Burst f={f} at={CHARGE.plug} x={540} y={1455} r={230} color={SPARK} width={14} n={12} />
        <Burst f={f} at={CHARGE.to} x={540} y={1050} r={760} color={WHITE} width={22} n={18} />
      </Draw>
    </AbsoluteFill>
  );
};

export const Lumbrika: React.FC<FilmProps> = ({ f }) => {
  const pose = track(f, { x: 540, y: 1108, s: 940 }, [
    { at: 84, len: 14, x: 330, y: 1010, s: 1180 },
    { at: 157, len: 13, x: 690, y: 790, s: 960 },
    { at: 217, len: 13, x: 540, y: 1052, s: 760 },
    { at: 288, len: 14, x: 540, y: 985, s: 900 },
  ]);
  const hop = Math.sin(go(f, HOPS[0] - 4, 14) * Math.PI) + Math.sin(go(f, HOPS[1] - 4, 14) * Math.PI);
  const jump = Math.sin(clamp((f - 106) / 26) * Math.PI);
  const level = f < 160 || f >= 292 ? 3 : f < 222 ? Math.max(1, levelAt(f)) : 0;
  const beat = LEVELS.reduce((sum, at) => sum + (f >= at - 2 ? Math.exp(-(f - at + 2) * 0.28) : 0), 0);
  const on = f >= 8 && f !== 11 && f !== 12;
  const spin = clamp(f - 106, 0, 45);
  const src =
    f < 8 || !on ? shot("lampara", "luces", 0)
    : f < 104 ? (f < 84 ? shot("lampara", "vaiven", sway(f - 12)) : shot("lampara", "luces", 3))
    : f < 152 ? shot("lampara", "giro", spin)
    : shot("lampara", "luces", level);
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <Backs f={f} wipe={LightWipe} color={WHITE} scenes={[<Hook f={f} />, <CableBack f={f} />, <LevelsBack f={f} />, <ChargeBack f={f} />]} />
      {f < 90 ? <Words f={f} y={262} out={22} lines={[{ t: "Tu luz", at: -7, color: WHITE, size: 225 }, { t: "azul", at: 10, color: BLUE, size: 225 }]} shadow={alpha(NAVY, 0.6)} /> : null}
      {f < 100 ? <Words f={f} y={262} out={82} lines={[{ t: "donde", at: 31, color: WHITE, size: 225 }, { t: "quieras", at: 36, color: BLUE, size: 225 }]} shadow={alpha(NAVY, 0.6)} /> : null}
      <Words f={f} y={560} x={588} w={372} align="left" out={156} lines={[{ t: "Sin", at: 98, color: NAVY, size: 250 }, { t: "cables", at: 104, color: "#0F63B8", size: 330 }]} />
      {f >= 160 && f < 226 ? [1, 2, 3].map((i) => (
        <Words key={i} f={f} y={480} x={120} w={360} align="left" out={i < 3 ? LEVELS[i]! - 7 : 214} lines={[{ t: String(i), at: LEVELS[i - 1]! - 4, color: WHITE, size: 700 }]} />
      )) : null}
      {f < 84 ? <Shade x={540} y={1556} w={640} o={0.6} /> : f < 160 ? <Shade x={pose.x} y={1590} w={640 - jump * 260} color={NAVY} o={0.4} /> : null}
      <Item pose={{ ...pose, x: pose.x + (f > 106 && f < 157 ? Math.sin((f - 106) * 0.12) * 16 : 0), y: pose.y - hop * 46 - jump * 120 + wobble(f, 98) * 8, s: pose.s * (1 + beat * 0.07), r: hop * 9 + jump * -7 + wobble(f, 98) * 3 }} src={src}
        style={{ filter: on && f < 222 ? `drop-shadow(0 0 ${20 + level * 22 + beat * 40}px ${alpha(BLUE, 0.25 + level * 0.2)})` : undefined }}>
        {f >= 222 && f < 292 ? <Item pose={{ x: pose.s / 2, y: pose.s / 2, s: pose.s }} src={shot("lampara", "luces", 3)} style={{ clipPath: `inset(${(1 - chargeAt(f)) * 100}% 0 0 0)` }} /> : null}
      </Item>
      <Words f={f} y={1240} out={217} lines={[{ t: "Tres niveles", at: 166, color: WHITE, size: 215 }, { t: "de luz", at: 180, color: WHITE, size: 215 }]} shadow={alpha(NAVY, 0.35)} />
      <Words f={f} y={262} out={291} lines={[{ t: "Carga por", at: 227, color: WHITE, size: 170 }, { t: "USB-C", at: 238, color: BLUE, size: 250 }]} />
    </AbsoluteFill>
  );
};
