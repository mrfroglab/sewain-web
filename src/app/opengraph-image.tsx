import { ImageResponse } from "next/og";

export const alt = "Sewain — sewa barang dekat kos, tanpa beli";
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
          justifyContent: "space-between",
          backgroundColor: "#ffffff",
          padding: "64px 72px",
          color: "#171717",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "9999px",
              backgroundColor: "#171717",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "30px",
              fontWeight: 700,
            }}
          >
            S
          </div>
          <span style={{ fontSize: "34px", fontWeight: 700, letterSpacing: "-0.03em" }}>Sewain</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "940px" }}>
          <div style={{ fontSize: "64px", fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.03em" }}>
            Sewa barang dekat kos, tanpa beli.
          </div>
          <div style={{ fontSize: "28px", color: "#525252", lineHeight: 1.4 }}>
            Platform sewa-menyewa barang antar warga sekitar kampus UGM.
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px", fontSize: "22px", color: "#171717" }}>
          <div style={{ padding: "12px 22px", borderRadius: "9999px", backgroundColor: "#f5f5f5", fontWeight: 600 }}>
            Identitas terverifikasi
          </div>
          <div style={{ padding: "12px 22px", borderRadius: "9999px", backgroundColor: "#f5f5f5", fontWeight: 600 }}>
            Jaminan tercatat
          </div>
          <div style={{ padding: "12px 22px", borderRadius: "9999px", backgroundColor: "#f5f5f5", fontWeight: 600 }}>
            Foto bukti kondisi
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
