import { adminDb } from "@/lib/firebase-admin";
import { revalidatePath } from "next/cache";
import Image from "next/image";
import { Users, HardDrive, ShieldCheck, Activity, Search, Zap } from "lucide-react";
import CopyButton from "@/components/CopyButton";

async function toggleBanUser(uid: string, currentState: boolean) {
  "use server";
  await adminDb.collection("users").doc(uid).update({ isBanned: !currentState });
  revalidatePath("/admin");
}

export default async function AdminDashboard() {
  const usersSnapshot = await adminDb.collection("users").orderBy("lastActive", "desc").get();

// SANITIZE HERE before rendering
const users = usersSnapshot.docs.map(doc => {
  const data = doc.data();
  return {
    id: doc.id,
    ...data,
    // Convert the timestamp to a plain string or number
    lastActive: data.lastActive ? data.lastActive.toDate().toISOString() : null,
  };
});
  return (
    <div style={{ minHeight: "100vh", background: "#FCF8F8", padding: "3rem 2rem" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;700&display=swap');
        .stat-card { 
          background: #fff; padding: 2rem; border-radius: 30px; border: 1px solid #F9DFDF; 
          box-shadow: 0 10px 40px rgba(245,175,175,0.08); flex: 1;
        }
        .user-row { background: #fff; border-radius: 20px; margin-bottom: 1rem; border: 1px solid #F9DFDF; transition: all 0.3s ease; }
        .user-row:hover { transform: translateY(-3px); box-shadow: 0 12px 30px rgba(245,175,175,0.12); border-color: #F5AFAF; }
      `}</style>

      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header with Logo */}
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
            <div style={{ width: "60px", height: "60px", borderRadius: "20px", border: "2px solid #F5AFAF", position: "relative", overflow: "hidden", boxShadow: "0 8px 25px rgba(245,175,175,0.3)" }}>
              <Image src="/logo.png" alt="SathanAI" fill style={{ objectFit: "cover" }} />
            </div>
            <div>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "2.5rem", color: "#2D1515", letterSpacing: "-0.02em" }}>Command Center</h1>
              <p style={{ color: "#9A5858", fontWeight: 500 }}>Overseeing SathanAI Intelligence</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: "1rem" }}>
             <div className="stat-card" style={{ padding: "1rem 2rem", minWidth: "180px" }}>
                <small style={{ color: "#D4A0A0", textTransform: "uppercase", fontSize: "0.7rem", letterSpacing: "0.1em" }}>Total Entities</small>
                <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "#2D1515" }}>{users.length}</div>
             </div>
          </div>
        </header>

        {/* User Management List */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1.5fr 1fr 1fr", padding: "0 2rem 1rem", fontSize: "0.75rem", color: "#D4A0A0", fontWeight: 700, textTransform: "uppercase" }}>
            <span>Identity</span>
            <span>Intelligence Access</span>
            <span>Quota Status</span>
            <span style={{ textAlign: "right" }}>Actions</span>
          </div>

          {users.map((user: any) => {
            const usageMB = ((user.storageUsedBytes || 0) / 1024 / 1024).toFixed(2);
            return (
              <div key={user.id} className="user-row" style={{ display: "grid", gridTemplateColumns: "2fr 1.5fr 1fr 1fr", alignItems: "center", padding: "1.5rem 2rem" }}>
                {/* 1. Identity */}
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "#FBEFEF", color: "#C85050", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
                     <Users size={20} style={{ margin: "auto" }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: "#2D1515" }}>{user.email}</div>
                    <div style={{ fontSize: "0.75rem", color: "#C4A0A0" }}>
  Active: {(() => {
    const d = user.lastActive;
    if (!d) return "Never";
    
    // Case 1: It's already a JS Date or an ISO String
    const dateObj = d.toDate ? d.toDate() : new Date(d._seconds ? d._seconds * 1000 : d);
    
    return dateObj.toLocaleDateString();
  })()}
</div></div>
                </div>

                {/* 2. API Config */}
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  {user.apiKey ? (
                    <>
                      <code style={{ background: "#FDF2F2", padding: "6px 12px", borderRadius: "10px", fontSize: "0.8rem", color: "#C85050", border: "1px solid #F9DFDF" }}>
                        ••••{user.apiKey.slice(-6)}
                      </code>
                      <CopyButton text={user.apiKey} />
                    </>
                  ) : (
                    <span style={{ color: "#D4A0A0", fontSize: "0.8rem", fontStyle: "italic" }}>No key linked</span>
                  )}
                </div>

                {/* 3. Quota */}
                <div>
                   <div style={{ display: "flex", justifyContent: "space-between", width: "80px", marginBottom: "5px" }}>
                      <span style={{ fontSize: "0.8rem", fontWeight: 700 }}>{usageMB} MB</span>
                   </div>
                   <div style={{ width: "80px", height: "6px", background: "#FBEFEF", borderRadius: "10px", overflow: "hidden" }}>
                      <div style={{ width: `${Math.min((parseFloat(usageMB)/5)*100, 100)}%`, height: "100%", background: "linear-gradient(90deg, #E87878, #C85050)" }} />
                   </div>
                </div>

                {/* 4. Management */}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                  <a href={`/admin/user/${user.id}`} style={{ textDecoration: "none", color: "#C05050", background: "#FBEFEF", padding: "0.6rem 1.2rem", borderRadius: "12px", fontSize: "0.8rem", fontWeight: 700, border: "1px solid #F5AFAF" }}>
                    Inspect History
                  </a>
                  <form action={toggleBanUser.bind(null, user.id, user.isBanned)}>
                    <button type="submit" style={{ padding: "0.6rem 1.2rem", borderRadius: "12px", border: "none", background: user.isBanned ? "#2D1515" : "#C85050", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "0.8rem" }}>
                      {user.isBanned ? "Reinstate" : "Kickout"}
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}