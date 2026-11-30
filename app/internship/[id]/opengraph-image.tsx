import { ImageResponse } from "next/og";
import { getPublicInternshipById } from "@/lib/actions/internships-public";

export const runtime = "edge";

export default async function InternshipOpenGraphImage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { internship, error } = await getPublicInternshipById(resolvedParams.id);

  if (error || !internship) {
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
            }}
          >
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
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "32px",
          }}
        >
          <div
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "16px",
              background: "rgba(255,255,255,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "36px",
              fontWeight: "800",
            }}
          >
            {internship.company_name.charAt(0)}
          </div>
          <div>
            <div style={{ fontSize: "18px", opacity: 0.8, fontWeight: "500" }}>
              {internship.company_name}
            </div>
            <div style={{ fontSize: "14px", opacity: 0.6 }}>
              {internship.category} • {internship.location} • {internship.work_mode}
            </div>
          </div>
        </div>

        <div
          style={{
            fontSize: "52px",
            fontWeight: "800",
            letterSpacing: "-1px",
            textAlign: "center",
            marginBottom: "24px",
            maxWidth: "900px",
            lineHeight: "1.1",
          }}
        >
          {internship.title}
        </div>

        <div
          style={{
            display: "flex",
            gap: "32px",
            marginBottom: "32px",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(255,255,255,0.1)",
              padding: "12px 24px",
              borderRadius: "12px",
              fontSize: "20px",
            }}
          >
            <span>💰</span>
            <span>{internship.is_paid === "Paid" ? internship.stipend || "Paid" : "Unpaid"}</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(255,255,255,0.1)",
              padding: "12px 24px",
              borderRadius: "12px",
              fontSize: "20px",
            }}
          >
            <span>📅</span>
            <span>Apply by {new Date(internship.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
          </div>
        </div>

        {isUrgent && (
          <div
            style={{
              background: "#fef08a",
              color: "#854d0e",
              padding: "12px 24px",
              borderRadius: "8px",
              fontSize: "18px",
              fontWeight: "600",
              marginBottom: "24px",
            }}
          >
            ⏰ Application deadline approaching!
          </div>
        )}

        <div
          style={{
            marginTop: "auto",
            fontSize: "22px",
            opacity: 0.7,
            textAlign: "center",
          }}
        >
          Find this and more verified internships at InternBD 🇧🇩
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}