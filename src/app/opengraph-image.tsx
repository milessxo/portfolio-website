import { ImageResponse } from "next/og";

export const alt = "Aw Sheng You - Digital Designer and Developer";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "stretch",
          background: "#f6f3ee",
          color: "#1f1f1f",
          display: "flex",
          height: "100%",
          padding: "56px",
          position: "relative",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "10px 0",
            width: "68%",
          }}
        >
          <div style={{ color: "#735d4c", display: "flex", fontSize: 24, fontWeight: 700, letterSpacing: 4 }}>
            AW SHENG YOU / PORTFOLIO
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", fontSize: 80, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>
              Digital Designer
            </div>
            <div style={{ display: "flex", fontSize: 80, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>
              &amp; Developer
            </div>
            <div style={{ color: "#5f6670", display: "flex", fontSize: 30, lineHeight: 1.25, marginTop: 12 }}>
              Designing and developing thoughtful digital experiences.
            </div>
          </div>
          <div style={{ color: "#735d4c", display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 2 }}>
            SINGAPORE / DESIGN + DEVELOPMENT
          </div>
        </div>

        <div
          style={{
            alignItems: "center",
            display: "flex",
            flex: 1,
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div
            style={{
              alignItems: "center",
              background: "#1f1f1f",
              borderRadius: 999,
              color: "#f6f3ee",
              display: "flex",
              fontSize: 42,
              fontWeight: 700,
              height: 166,
              justifyContent: "center",
              letterSpacing: -3,
              position: "absolute",
              right: 36,
              top: 112,
              width: 166,
            }}
          >
            ASY
          </div>
          <div
            style={{
              background: "#a8927d",
              borderRadius: 999,
              bottom: 88,
              display: "flex",
              height: 118,
              position: "absolute",
              right: 0,
              width: 118,
            }}
          />
          <div
            style={{
              background: "#d8cfc4",
              bottom: 50,
              display: "flex",
              height: 230,
              position: "absolute",
              right: 102,
              transform: "rotate(25deg)",
              width: 62,
            }}
          />
        </div>
      </div>
    ),
    size,
  );
}
