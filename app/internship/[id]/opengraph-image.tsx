import { ImageResponse } from "next/og";
import { getPublicInternshipById } from "@/lib/actions/internships-public";

export const runtime = "edge";

export const alt = "InternBD internship";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const SHELL: React.CSSProperties = {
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
};

export default async function InternshipOpenGraphImage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { internship, error } = await getPublicInternshipById(resolvedParams.id);

  if (error || !internship) {
    return new ImageResponse(
      (
        <div style={SHELL}>
          <div style={{ width: "64px", height: "6px", backgroundColor: "#14B8A6", marginBottom: "32px" }} />
          <div style={{ fontSize: "96px", fontWeight: 600, letterSpacing: "-2px", marginBottom: "24px" }}>
            InternBD
          </div>
          <div style={{ fontSize: "36px", fontWeight: 400, color: "#CBD5E1" }}>
            Internship Not Found
          </div>
        </div>
      ),
      { width: 1200, height: 630 }
    );
  }

  const isUrgent = internship.deadline
    ? new Date(internship.deadline).getTime() - Date.now() < 3 * 24 * 60 * 60 * 1000
    : false;

  return new ImageResponse(
    (
      <div style={SHELL}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "32px" }}>
          <div
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "16px",
              backgroundColor: "#1E293B",
              border: "1px solid #334155",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "36px",
              fontWeight: 600,
              color: "white",
            }}
          >
            {internship.company_name.charAt(0)}
          </div>
          <div>
            <div style={{ fontSize: "20px", color: "#CBD5E1", fontWeight: 500 }}>
              {internship.company_name}
            </div>
            <div style={{ fontSize: "16px", color: "#94A3B8", marginTop: "4px" }}>
              {internship.category} · {internship.location} · {internship.work_mode}
            </div>
          </div>
        </div>

        <div
          style={{
            fontSize: "52px",
            fontWeight: 600,
            letterSpacing: "-1px",
            marginBottom: "24px",
            maxWidth: "900px",
            lineHeight: "1.1",
          }}
        >
          {internship.title}
        </div>

        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          <div
            style={{
              backgroundColor: "#1E293B",
              border: "1px solid #334155",
              padding: "12px 24px",
              borderRadius: "12px",
              fontSize: "20px",
              color: "#E2E8F0",
            }}
          >
            {internship.is_paid === "Paid" ? internship.stipend || "Paid" : "Unpaid"}
          </div>
          <div
            style={{
              backgroundColor: "#1E293B",
              border: "1px solid #334155",
              padding: "12px 24px",
              borderRadius: "12px",
              fontSize: "20px",
              color: "#E2E8F0",
            }}
          >
            Apply by {new Date(internship.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </div>
        </div>

        {isUrgent && (
          <div style={{ marginTop: "24px", fontSize: "18px", fontWeight: 600, color: "#FBBF24" }}>
            Application deadline approaching soon
          </div>
        )}

        <div style={{ marginTop: "auto", fontSize: "22px", color: "#94A3B8" }}>
          Find this and more verified internships at InternBD
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
