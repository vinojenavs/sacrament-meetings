import { ImageResponse } from "next/og";

export const alt = "Sacrament Meeting Planner";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "64px",
          background: "#1e3a8a",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 700 }}>
          Sacrament Meeting Planner
        </div>
        <div style={{ fontSize: 30, marginTop: 20, color: "#dbeafe" }}>
          Manage and view sacrament meeting agendas.
        </div>
      </div>
    ),
    { ...size }
  );
}