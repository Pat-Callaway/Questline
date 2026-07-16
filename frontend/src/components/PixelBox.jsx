import { C, PX, pixelBoxStyle } from "../theme";

export default function PixelBox({ children, color = C.border, title, titleColor = C.yellow, style = {} }) {
  return (
    <div style={{ ...pixelBoxStyle(color), ...style }}>
      {title && (
        <div style={{
          position: "absolute", top: -10, left: 12,
          background: C.surface, padding: "0 8px",
          fontFamily: PX, fontSize: 8, color: titleColor,
          letterSpacing: "0.05em", textTransform: "uppercase",
        }}>
          {title}
        </div>
      )}
      {children}
    </div>
  );
}
