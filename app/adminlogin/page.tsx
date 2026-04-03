"use client";

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ShieldCheck, Lock } from "lucide-react";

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
    <div className="s-admin-auth">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;700&display=swap');
        
        .s-admin-auth {
          position: relative;
          height: 100dvh;
          width: 100vw;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: #ffffff;
        }

        .s-bg-wrap { position: absolute; inset: 0; z-index: 0; }
        .s-video { width: 100%; height: 100%; object-fit: cover; opacity: 0.25; filter: grayscale(40%) contrast(120%); }
        .s-overlay { position: absolute; inset: 0; background: radial-gradient(circle at center, rgba(242, 225, 255, 0.2) 0%, #f5ffff 100%); z-index: 1; }

        .s-admin-card {
          position: relative;
          z-index: 10;
          width: 90%;
          max-width: 420px;
          padding: 3.5rem 2.5rem;
          background: rgba(255, 255, 255, 0.94);
          backdrop-filter: blur(30px);
          border: 1px solid rgba(245, 175, 175, 0.4);
          border-radius: 40px;
          text-align: center;
          box-shadow: 0 40px 100px rgba(0, 0, 0, 0.6);
          animation: sathan-up 1s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .s-admin-logo-wrap {
          width: 64px;
          height: 64px;
          border-radius: 20px;
          border: 2px solid #F5AFAF;
          margin: 0 auto 1.5rem;
          position: relative;
          overflow: hidden;
          box-shadow: 0 8px 25px rgba(245, 175, 175, 0.4);
        }

        .s-admin-title {
          font-family: 'Playfair Display', serif;
          font-size: 2rem;
          color: #2D1515;
          margin-bottom: 0.5rem;
          letter-spacing: -0.02em;
        }

        .s-admin-subtitle {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.85rem;
          color: #9A5858;
          margin-bottom: 2.5rem;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          font-weight: 700;
        }

        .s-input-group {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .s-admin-input {
          width: 100%;
          padding: 1.1rem;
          border-radius: 16px;
          border: 1.5px solid #F9DFDF;
          outline: none;
          font-size: 0.95rem;
          background: #FFFBFB;
          transition: all 0.2s;
        }

        .s-admin-input:focus {
          border-color: #E87878;
          box-shadow: 0 0 0 4px rgba(245,175,175,0.15);
        }

        .s-admin-btn {
          width: 100%;
          padding: 1.1rem;
          background: linear-gradient(145deg, #E87878, #C85050);
          color: #fff;
          border: none;
          border-radius: 16px;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          margin-top: 1.5rem;
          box-shadow: 0 8px 20px rgba(200,80,80,0.3);
          transition: all 0.3s;
        }

        .s-admin-btn:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(200,80,80,0.4);
        }

        .s-admin-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        @keyframes sathan-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Video Background Layer */}
      <div className="s-bg-wrap">
        <video autoPlay muted loop playsInline className="s-video">
          <source src="/bg.mp4" type="video/mp4" />
        </video>
        <div className="s-overlay" />
      </div>

      {/* Admin Card */}
      <div className="s-admin-card">
        <div className="s-admin-logo-wrap">
          <Image src="/logo.png" alt="SathanAI" fill style={{ objectFit: "cover" }} />
        </div>

        <h1 className="s-admin-title">Command Center</h1>
        <p className="s-admin-subtitle">Secure Access Portal</p>

        <form onSubmit={handleAdminLogin} className="s-input-group">
          <div style={{ position: "relative" }}>
            <input 
              type="email" 
              placeholder="Admin Identifier" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              className="s-admin-input"
              required
            />
          </div>
          <div style={{ position: "relative" }}>
            <input 
              type="password" 
              placeholder="Security Key" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              className="s-admin-input"
              required
            />
          </div>
          
          <button type="submit" disabled={loading} className="s-admin-btn">
            {loading ? "Decrypting Access..." : "Enter Intelligence Overview"}
          </button>
        </form>

        <p style={{ marginTop: "2rem", fontSize: "0.7rem", color: "#D4A0A0", fontWeight: 500 }}>
          <ShieldCheck size={12} style={{ display: "inline", marginBottom: "-2px", marginRight: "4px" }} />
          End-to-End Encrypted Session
        </p>
      </div>
    </div>
  );
}