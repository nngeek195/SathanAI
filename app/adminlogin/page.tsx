"use client";

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/admin");
    } catch (error) {
      alert("Unauthorized Access: Invalid Credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ height: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", background: "#2D1515", padding: "1.5rem" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;700&display=swap');
      `}</style>
      
      <div style={{ background: "#fff", padding: "3rem 2.5rem", borderRadius: "28px", maxWidth: "420px", width: "100%", boxShadow: "0 20px 60px rgba(0,0,0,0.3)", textAlign: "center" }}>
        <div style={{ width: "64px", height: "64px", borderRadius: "20px", border: "2px solid #F5AFAF", margin: "0 auto 1.5rem", position: "relative", overflow: "hidden" }}>
             <Image src="/logo.png" alt="SathanAI" fill style={{ objectFit: "cover" }} />
        </div>
        
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", color: "#2D1515", marginBottom: "0.5rem" }}>Command Center</h1>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem", color: "#9A5858", marginBottom: "2rem" }}>Restricted Access Area</p>
        
        <form onSubmit={handleAdminLogin} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <input 
            type="email" 
            placeholder="Admin Identifier" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            style={{ width: "100%", padding: "1rem", borderRadius: "14px", border: "1.5px solid #F9DFDF", outline: "none", fontSize: "0.9375rem" }} 
          />
          <input 
            type="password" 
            placeholder="Security Key" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            style={{ width: "100%", padding: "1rem", borderRadius: "14px", border: "1.5px solid #F9DFDF", outline: "none", fontSize: "0.9375rem" }} 
          />
          <button 
            type="submit" 
            disabled={loading}
            style={{ width: "100%", padding: "1rem", background: "linear-gradient(145deg, #E87878, #C85050)", color: "#fff", border: "none", borderRadius: "14px", fontWeight: 700, cursor: "pointer", marginTop: "1rem", boxShadow: "0 4px 15px rgba(200,80,80,0.2)" }}
          >
            {loading ? "Authenticating..." : "Access Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}