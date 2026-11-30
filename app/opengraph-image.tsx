import { ImageResponse } from "next/og";

export const runtime = "edge";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "1200px",
          height: "630px",
          background: "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)",
          fontFamily: "system-ui, sans-serif",
          color: "white",
          padding: "80px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            fontSize: "96px",
            fontWeight: "800",
            letterSpacing: "-2px",
            marginBottom: "24px",
            textAlign: "center",
          }}
        >
          InternBD
        </div>
        <div
          style={{
            fontSize: "36px",
            fontWeight: "400",
            opacity: 0.9,
            textAlign: "center",
            maxWidth: "800px",
          }}
        >
          Find Your First Internship in Bangladesh
        </div>
        <div
          style={{
            marginTop: "48px",
            fontSize: "24px",
            opacity: 0.7,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span>🇧🇩</span> Verified Listings • Free Forever • Community Driven
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}