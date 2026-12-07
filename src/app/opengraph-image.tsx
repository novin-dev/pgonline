import { ImageResponse } from "next/og";

export const alt =
  "PGONLINE — Boys PG & Girls PG Accommodation Near GCU & ADBU Guwahati";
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
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#172B4D",
          color: "#FFFFFF",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "16px",
                backgroundColor: "#0F1D36",
                border: "2px solid #FFB547",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: "22px",
                  height: "22px",
                  borderRadius: "999px",
                  backgroundColor: "#29B887",
                }}
              />
            </div>
            <div style={{ display: "flex", fontSize: "40px", fontWeight: 800 }}>
              <span>PG</span>
              <span style={{ color: "#FFB547" }}>ONLINE</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              backgroundColor: "#29B887",
              color: "#FFFFFF",
              fontSize: "20px",
              fontWeight: 700,
              padding: "10px 22px",
              borderRadius: "999px",
            }}
          >
            pgonline.in · Guwahati
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "60px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
            }}
          >
            Find your space. Start your journey.
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#CBD5E1",
              lineHeight: 1.4,
            }}
          >
            Boys PG & Girls PG near Girijananda Chowdhury University (GCU) and
            Assam Don Bosco University (ADBU), Azara, Guwahati.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "18px",
            fontSize: "20px",
            fontWeight: 700,
          }}
        >
          <div
            style={{
              backgroundColor: "#FFB547",
              color: "#172B4D",
              padding: "12px 24px",
              borderRadius: "12px",
            }}
          >
            Boys PG
          </div>
          <div
            style={{
              backgroundColor: "#FFFFFF",
              color: "#172B4D",
              padding: "12px 24px",
              borderRadius: "12px",
            }}
          >
            Girls PG
          </div>
          <div
            style={{
              backgroundColor: "#0F1D36",
              border: "1px solid #4A5D7A",
              color: "#E2E8F0",
              padding: "12px 24px",
              borderRadius: "12px",
            }}
          >
            Live Seat Availability · Direct Enquiry
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
