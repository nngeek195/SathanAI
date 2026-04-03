"use client";

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // In Firebase, you must create this specific admin user manually in the console first!
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/admin");
    } catch (error) {
      alert("Invalid Admin Credentials");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-[#2D1515]">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <h1 className="text-2xl font-bold font-serif text-[#2D1515] mb-6 text-center">Admin Portal</h1>
        <form onSubmit={handleAdminLogin} className="space-y-4">
          <input type="email" placeholder="Admin Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 border rounded-xl" />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 border rounded-xl" />
          <button type="submit" className="w-full bg-[#C85050] text-white p-3 rounded-xl font-bold">Access Dashboard</button>
        </form>
      </div>
    </div>
  );
}