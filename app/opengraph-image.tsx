import { ImageResponse } from "next/og";

export const alt = "InternBD - Find Your First Internship in Bangladesh";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: "1200px",
          height: "630px",
          backgroundColor: "#0F172A",
          fontFamily: "system-ui, sans-serif",
          color: "white",
          padding: "80px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ width: "64px", height: "6px", backgroundColor: "#14B8A6", marginBottom: "32px" }} />
        <div style={{ fontSize: "96px", fontWeight: 600, letterSpacing: "-2px", marginBottom: "24px" }}>
          InternBD
        </div>
        <div style={{ fontSize: "36px", fontWeight: 400, color: "#CBD5E1", maxWidth: "800px" }}>
          Find Your First Internship in Bangladesh
        </div>
        <div style={{ marginTop: "48px", fontSize: "24px", color: "#94A3B8" }}>
          Verified Listings · Free Forever · Community Driven
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
