import { AbsoluteFill, Easing } from "remotion";
import { alpha, mix } from "../../theme/color";
import { displayFamily } from "../../theme/font";
import type { Product } from "../../types";
import { Burst, Draw, type FilmProps, Item, Label, Shade, Words, bounce, clamp, go, lerp, shot, wobble } from "./kit";
import { CLOSE } from "./timing";

type Film = React.FC<FilmProps>;
export type CloseProps = FilmProps & { product: Product; seq: string; spin: number; light: string; ink: string; accent: string; cta: string; film: Film; others: [Film, Film]; /** El giro está sacado con más aire alrededor que la foto. */ air?: number; /** Altura del sello, para que no pise la marca. */ stampY?: number; /** Las rayas del precio no suben de aquí, para que no pisen el producto. */ raysMinY?: number; /** Sitio para las tildes (em); parte los títulos para que "¿" y "¡" no las pisen. */ accents?: number };

/** Vuelta entera del producto con precio, marca y sello de "inventada". */
const Reveal: React.FC<CloseProps> = ({ f, product, seq, spin, light, ink, accent, air = 1, stampY = 540, raysMinY }) => {
  const i = clamp((f - 299) * 1.05, 0, spin - 1);
  const stamp = go(f, CLOSE.stamp - 5, 5, Easing.in(Easing.quad));
  const hit = wobble(f, CLOSE.stamp, 1.1, 0.2);
  return (
    <AbsoluteFill style={{ background: light, overflow: "hidden", transform: `translate(${hit * 14}px, ${hit * 10}px) scale(${1 + Math.abs(hit) * 0.035})` }}>
      {[0, 1, 2, 3, 4, 5, 6].map((row) => (
        <div key={row} style={{ position: "absolute", top: 40 + row * 270, left: -900, whiteSpace: "pre", fontFamily: displayFamily, fontWeight: 900, fontSize: 290, lineHeight: 1, color: mix(light, accent, 0.42), transform: `translateX(${(row % 2 ? 1 : -1) * (f - 300) * 9 + (row % 2 ? -300 : 200)}px)` }}>{`${product.brand.toLocaleUpperCase("es")}  `.repeat(6)}</div>
      ))}
      <Draw>
        <circle cx={540} cy={1010} r={bounce(f, 296, 14) * 455} fill={accent} />
        <circle cx={540} cy={1010} r={bounce(f, 300, 14) * 525} fill="none" stroke={ink} strokeWidth={9} strokeDasharray="8 40" strokeLinecap="round" transform={`rotate(${f * 1.4} 540 1010)`} />
      </Draw>
      <Shade x={540} y={1412} w={560} color={ink} o={0.5} />
      <Item pose={{ x: 540, y: 985, s: 900 * air }} src={shot(seq, "giro", i)} />
      <Words f={f} y={262} lines={[{ t: product.brand, at: 300, color: ink, size: 270 }]} />
      {f >= CLOSE.stamp - 5 ? (
        <div style={{ position: "absolute", left: 540, top: stampY, transform: `translate(-50%,-50%) rotate(-8deg) scale(${lerp(2.6, 1, stamp)})`, opacity: stamp, border: `11px solid ${ink}`, background: "#ffffff", color: ink, fontFamily: displayFamily, fontWeight: 900, fontSize: 118, lineHeight: 1, padding: "10px 32px 14px", borderRadius: 22 }}>INVENTADA</div>
      ) : null}
      <Label x={540} y={1465} text={product.price} k={bounce(f, CLOSE.price, 9)} bg={ink} fg="#ffffff" size={104} r={wobble(f, CLOSE.price, 0.7) * 5 - 3} />
      <Draw><Burst f={f} at={CLOSE.price + 2} x={540} y={1465} r={400} color={ink} width={14} n={14} minY={raysMinY} /></Draw>
    </AbsoluteFill>
  );
};

const Phone: React.FC<{ x: number; y: number; k: number; r?: number; ink: string; children: React.ReactNode }> = ({ x, y, k, r = 0, ink, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${x - 540}px, ${y - 960}px) rotate(${r}deg) scale(${k})` }}>
    <div style={{ position: "absolute", inset: -42, borderRadius: 150, background: ink, boxShadow: `0 0 0 14px ${alpha("#ffffff", 0.75)}, 0 60px 120px ${alpha("#000000", 0.35)}`, opacity: k < 0.99 ? 1 : 0 }} />
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 110 * clamp((1 - k) * 4) }}>{children}</div>
  </div>
);

/** Mesa de edición: pistas que corren y un cabezal, para que se vea que esto es un vídeo hecho a mano. */
const Editor: React.FC<{ f: number; ink: string; accent: string; light: string }> = ({ f, ink, accent, light }) => {
  const move = (f - 340) * 11;
  const k = bounce(f, 347, 15) * (1 - go(f, CLOSE.shop - 10, 8, Easing.in(Easing.quad)));
  return (
    <Draw style={{ transform: `translateY(${(1 - k) * 600}px)` }}>
      <rect x={-20} y={1418} width={1120} height={620} rx={40} fill={mix(ink, "#000000", 0.45)} />
      {[0, 1, 2].map((row) => (
        <g key={row}>
          {Array.from({ length: 9 }, (_, i) => {
            const w = [190, 270, 150, 230][(i + row) % 4]!;
            const x = i * 250 - move * (1 - row * 0.12) + row * 70;
            return row === 2
              ? <g key={i}>{Array.from({ length: 12 }, (_, j) => <rect key={j} x={x + j * 21} y={1662 - Math.abs(Math.sin(i * 3 + j * 1.7)) * 30} width={11} height={12 + Math.abs(Math.sin(i * 3 + j * 1.7)) * 60} rx={5} fill={accent} />)}</g>
              : <rect key={i} x={x} y={1452 + row * 84} width={w} height={66} rx={16} fill={row ? mix(accent, ink, 0.5) : light} />;
          })}
        </g>
      ))}
      <path d="M540 1430V1760" stroke="#FF4D4D" strokeWidth={8} /><path d="M512 1412h56v30l-28 28l-28 -28z" fill="#FF4D4D" />
    </Draw>
  );
};

/** Escaparate: toldo, cristal y tres móviles enseñando vídeos. */
const Shop: React.FC<{ f: number; ink: string; accent: string; light: string }> = ({ f, ink, accent, light }) => {
  const drop = bounce(f, CLOSE.shop - 2, 12, 140);
  return (
    <Draw>
      <rect y={1590} width={1080} height={400} fill={mix(light, ink, 0.28)} />
      <g transform={`translate(0 ${(1 - drop) * -1100})`}>
        <rect x={60} y={800} width={960} height={800} fill={mix(ink, "#ffffff", 0.08)} /><rect x={96} y={860} width={888} height={690} rx={14} fill={mix(light, "#ffffff", 0.6)} />
        <path d={`M${120 + ((f * 9) % 900)} 860l-160 690h90l160 -690z`} fill="#ffffff" opacity={0.55} />
        <rect x={40} y={1550} width={1000} height={50} rx={12} fill={ink} />
      </g>
    </Draw>
  );
};
const Awning: React.FC<{ f: number; ink: string; accent: string }> = ({ f, ink, accent }) => {
  const drop = bounce(f, CLOSE.shop - 2, 12, 140);
  return (
    <Draw>
      <g transform={`translate(0 ${(1 - drop) * -1100})`}>
        {Array.from({ length: 10 }, (_, i) => {
          const x = 30 + i * 102, sway = Math.sin(f * 0.28 + i * 0.7) * 9;
          return <path key={i} d={`M${x + 12 - i * 2.4} 742H${x + 114 - i * 2.4 - 2}L${x + 102} 880v${18 + sway}a51 44 0 0 1 -102 0v${-18 - sway}Z`} fill={i % 2 ? "#ffffff" : accent} />;
        })}
        <rect x={20} y={724} width={1040} height={30} rx={15} fill={ink} />
      </g>
    </Draw>
  );
};

export const Close: React.FC<CloseProps> = (props) => {
  const { f, ink, accent, cta, light, film: Film, others: [Left, Right], accents = 0 } = props;
  const pull = go(f, CLOSE.pull, 13);
  const shop = go(f, CLOSE.shop - 3, 13);
  const k = lerp(lerp(1, 0.4, pull), 0.31, shop);
  const y = lerp(lerp(960, 1010, pull), 1222, shop) + Math.sin(f * 0.2) * 7 * pull;
  const replay = clamp((f - CLOSE.replay) * 3.1 + 4, 0, 288);
  const flash = go(f, CLOSE.replay - 2, 3) * (1 - go(f, CLOSE.replay + 1, 7));
  const side = (i: number) => bounce(f, CLOSE.shop + 9 + i * 5, 13, 150);
  const dark = mix(ink, "#000000", 0.2);
  return (
    <AbsoluteFill style={{ background: dark, overflow: "hidden" }}>
      <Draw>
        {pull > 0 && shop < 1 ? Array.from({ length: 14 }, (_, i) => <path key={i} d="M540 1010L430 -700H650Z" fill={accent} opacity={0.13} transform={`rotate(${(i * 360) / 14 + f * 1.1} 540 1010)`} />) : null}
      </Draw>
      {shop > 0 ? <AbsoluteFill style={{ background: light, clipPath: `circle(${shop * 1500}px at 540px 1010px)` }}><Shop f={f} ink={ink} accent={accent} light={light} /></AbsoluteFill> : null}
      {f < CLOSE.shop + 8 ? <Editor f={f} ink={ink} accent={accent} light={light} /> : null}
      {f > CLOSE.shop + 9 ? (
        <>
          <Phone x={lerp(-200, 246, side(0))} y={1250 + Math.sin(f * 0.2 + 1) * 8} k={0.235} r={-5} ink={dark}><Left f={clamp(34 + (f - 399) * 2.6, 0, 288)} /></Phone>
          <Phone x={lerp(1280, 834, side(1))} y={1250 + Math.sin(f * 0.2 + 2) * 8} k={0.235} r={5} ink={dark}><Right f={clamp(120 + (f - 404) * 2.6, 0, 288)} /></Phone>
        </>
      ) : null}
      <Phone x={540} y={y} k={k} r={Math.sin(pull * Math.PI) * -5 + Math.sin(shop * Math.PI) * 5} ink={dark}>
        {f < CLOSE.replay ? <Reveal {...props} /> : <Film f={replay} />}
        <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />
      </Phone>
      {f > CLOSE.shop - 4 ? <Awning f={f} ink={ink} accent={accent} /> : null}
      {accents ? (
        <>
          <Words f={f} y={262} accents={accents} out={CLOSE.shop - 7} lines={[{ t: "¡Pero el vídeo", at: CLOSE.notVideo - 1, color: "#ffffff", size: 190 }, { t: "no!", at: CLOSE.notVideo + 12, color: accent, size: 215 }]} />
          <Words f={f} y={262} accents={accents} lines={[{ t: "¿Quieres un vídeo", at: CLOSE.cta, color: ink, size: 172 }, { t: "así para", at: CLOSE.cta + 11, color: ink, size: 172 }, { t: "tu tienda?", at: CLOSE.cta + 19, color: cta, size: 200 }]} />
        </>
      ) : (
        <>
          <Words f={f} y={262} out={CLOSE.shop - 7} lines={[{ t: "¡Pero el", at: CLOSE.notVideo - 1, color: "#ffffff", size: 190 }, { t: "vídeo no!", at: CLOSE.notVideo + 8, color: accent, size: 215 }]} />
          <Words f={f} y={262} lines={[{ t: "¿Quieres un", at: CLOSE.cta, color: ink, size: 172 }, { t: "vídeo así para", at: CLOSE.cta + 8, color: ink, size: 172 }, { t: "tu tienda?", at: CLOSE.cta + 19, color: cta, size: 200 }]} />
        </>
      )}
    </AbsoluteFill>
  );
};
