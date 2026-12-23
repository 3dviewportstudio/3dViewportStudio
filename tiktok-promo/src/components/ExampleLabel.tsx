import { CONTENT_WIDTH, SAFE, SHADOW } from "../theme/layout";
import { FitText } from "./FitText";

/** Alto que ocupa el aviso y su separación: las escenas bajan esto para dejarlo libre. */
export const EXAMPLE_SPACE = 100;

/** Aviso fijo de marca inventada con la firma del estudio. Colores propios: se lee sobre cualquier fondo. */
export const ExampleLabel: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: SAFE.left, top: SAFE.top, width: CONTENT_WIDTH, display: "flex", justifyContent: "center" }}>
    <div style={{ display: "flex", height: 72, borderRadius: 36, overflow: "hidden", boxShadow: SHADOW, background: "#15151a", border: "3px solid #15151a" }}>
      <div style={{ display: "flex", alignItems: "center", padding: "0 22px 0 30px", borderRadius: "33px 0 0 33px", background: "#ffffff", color: "#15151a" }}>
        <FitText text={text} maxWidth={580} maxHeight={60} maxFontSize={38} weight={700} letterSpacing={-0.01} />
      </div>
      <div style={{ display: "flex", alignItems: "center", padding: "0 28px 0 20px", color: "#ffffff" }}>
        <FitText text="Viewport Studio" maxWidth={140} maxHeight={64} maxFontSize={28} maxLines={2} weight={700} letterSpacing={0} />
      </div>
    </div>
  </div>
);
