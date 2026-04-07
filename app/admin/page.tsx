import { adminDb } from "@/lib/firebase-admin";
import { revalidatePath } from "next/cache";
import Image from "next/image";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Users, ShieldCheck, CheckCircle, Clock } from "lucide-react";
import CopyButton from "@/components/CopyButton";

// Server Action: Toggle Ban
async function toggleBanUser(uid: string, currentState: boolean) {
  "use server";
  await adminDb.collection("users").doc(uid).update({ isBanned: !currentState });
  revalidatePath("/admin");
}

export default async function AdminDashboard() {
  // --- SECONDARY VAULT GUARD ---
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session")?.value;

  // If no session, kill the process here. No data leaked.
  if (!session) redirect("/adminlogin");

  // Verify Admin Role one last time on the server
  const adminVerify = await adminDb.collection("users").doc(session).get();
  if (adminVerify.data()?.role !== "admin") redirect("/adminlogin");
  // -----------------------------

  const usersSnapshot = await adminDb.collection("users").orderBy("lastActive", "desc").get();

  const users = usersSnapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      lastActive: data.lastActive?.toDate ? data.lastActive.toDate().toISOString() : null,
      charterAcceptedAt: data.charterAcceptedAt?.toDate ? data.charterAcceptedAt.toDate().toISOString() : null,
    };
  });

  return (
    <div style={{ minHeight: "100vh", background: "#FCF8F8", padding: "3rem 2rem" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;700&display=swap');
        .stat-card { background: #fff; padding: 1.5rem 2rem; border-radius: 30px; border: 1px solid #F9DFDF; box-shadow: 0 10px 40px rgba(245,175,175,0.08); min-width: 200px; }
        .user-row { background: #fff; border-radius: 20px; margin-bottom: 1rem; border: 1px solid #F9DFDF; display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1.2fr; align-items: center; padding: 1.5rem 2rem; transition: all 0.3s; }
        .user-row:hover { transform: translateY(-3px); border-color: #F5AFAF; box-shadow: 0 12px 30px rgba(245,175,175,0.1); }
      `}</style>

      <div style={{ maxWidth: "1300px", margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
            <div style={{ width: "60px", height: "60px", borderRadius: "20px", border: "2px solid #F5AFAF", position: "relative", overflow: "hidden" }}>
              <Image src="/logo.png" alt="Logo" fill sizes="60px" style={{ objectFit: "cover" }} />
            </div>
            <div>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "2.5rem", color: "#2D1515" }}>Command Center</h1>
              <p style={{ color: "#9A5858", fontWeight: 500 }}>Overseeing SatanAI Intelligence</p>
            </div>
          </div>
          <div className="stat-card">
            <small style={{ color: "#D4A0A0", textTransform: "uppercase", fontSize: "0.7rem", letterSpacing: '0.1em' }}>Total Entities</small>
            <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "#2D1515" }}>{users.length}</div>
          </div>
        </header>

        {/* Table Header */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1.2fr", padding: "0 2rem 1rem", fontSize: "0.7rem", color: "#D4A0A0", fontWeight: 700, textTransform: "uppercase", letterSpacing: '0.05em' }}>
          <span>Identity</span>
          <span>Charter Status</span>
          <span>API Access</span>
          <span>Quota</span>
          <span style={{ textAlign: "right" }}>Action</span>
        </div>

        {users.map((user: any) => {
          const usageMB = ((user.storageUsedBytes || 0) / 1024 / 1024).toFixed(2);
          const hasSigned = user.hasAcceptedCharter;

          return (
            <div key={user.id} className="user-row">
              {/* 1. Identity */}
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "#FBEFEF", color: "#C85050", display: "flex", alignItems: "center", justifyContent: "center" }}>
                   <Users size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: "#2D1515", fontSize: '0.9rem' }}>{user.email}</div>
                  <div style={{ fontSize: "0.75rem", color: "#C4A0A0" }}>Active: {user.lastActive ? new Date(user.lastActive).toLocaleDateString() : "Never"}</div>
                </div>
              </div>

              {/* 2. Charter Pact Status */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {hasSigned ? (
                  <>
                    <span style={{ color: "#2D8A4E", fontSize: "0.7rem", fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CheckCircle size={12} /> SIGNED PACT
                    </span>
                    <small style={{ fontSize: "0.65rem", color: "#C4A0A0" }}>
                      {new Date(user.charterAcceptedAt).toLocaleDateString()}
                    </small>
                  </>
                ) : (
                  <span style={{ color: "#D4A0A0", fontSize: "0.7rem", fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={12} /> PENDING
                  </span>
                )}
              </div>

              {/* 3. API Access */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {user.apiKey ? (
                  <>
                    <code style={{ background: "#FDF2F2", padding: "4px 10px", borderRadius: "8px", fontSize: "0.75rem", color: "#C85050", border: '1px solid #F9DFDF' }}>
                      ••••{user.apiKey.slice(-4)}
                    </code>
                    <CopyButton text={user.apiKey} />
                  </>
                ) : (
                  <span style={{ color: "#D4A0A0", fontSize: "0.75rem", fontStyle: 'italic' }}>None</span>
                )}
              </div>

              {/* 4. Quota Usage */}
              <div>
                <span style={{ fontSize: "0.8rem", fontWeight: 700, color: '#4A2020' }}>{usageMB} MB</span>
                <div style={{ width: "80px", height: "6px", background: "#FBEFEF", borderRadius: "10px", marginTop: "4px", overflow: "hidden" }}>
                  <div style={{ width: `${Math.min((parseFloat(usageMB)/5)*100, 100)}%`, height: "100%", background: "linear-gradient(90deg, #E87878, #C85050)" }} />
                </div>
              </div>

              {/* 5. Management Actions */}
              <div style={{ textAlign: "right", display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                <a href={`/admin/user/${user.id}`} style={{ textDecoration: "none", color: "#C05050", background: "#FBEFEF", padding: "0.6rem 1.2rem", borderRadius: "12px", fontSize: "0.75rem", fontWeight: 700, border: "1px solid #F5AFAF" }}>
                  Inspect
                </a>
                <form action={toggleBanUser.bind(null, user.id, user.isBanned)}>
                  <button type="submit" style={{ padding: "0.6rem 1.2rem", borderRadius: "12px", border: "none", background: user.isBanned ? "#2D1515" : "#C85050", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "0.75rem", transition: 'all 0.2s' }}>
                    {user.isBanned ? "Reinstate" : "Kickout"}
                  </button>
                </form>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}