"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useChat, type UIMessage } from "@ai-sdk/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { coldarkCold } from "react-syntax-highlighter/dist/esm/styles/prism";
import TextareaAutosize from "react-textarea-autosize";
import { Copy, Check, ChevronDown, ArrowUp, Menu, ExternalLink, ShieldCheck } from "lucide-react";

import { signInWithPopup, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from "firebase/firestore";
import { auth, googleProvider, db } from "@/lib/firebase";
import { useStore } from "@/store/useStore";
import Sidebar from "@/components/Sidebar";
import { DefaultChatTransport } from "ai";

// ─────────────────────────────────────────────────────────────────────────────
// UI Components
// ─────────────────────────────────────────────────────────────────────────────
const CodeBlock = ({ language, value }: { language: string; value: string }) => {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div style={{ margin: "1.125rem 0", borderRadius: 14, overflow: "hidden", border: "1px solid #F5AFAF", background: "#FFF8F8", boxShadow: "0 2px 16px rgba(245,175,175,0.15)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.5rem 1rem", background: "#FBEFEF", borderBottom: "1px solid #F5AFAF" }}>
        <div style={{ display: "flex", gap: 6 }}>
          {["#F5AFAF", "#F9DFDF", "#FBEFEF"].map((c, i) => (
            <span key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: c, display: "block" }} />
          ))}
        </div>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.6875rem", color: "#C87070", letterSpacing: "0.08em", textTransform: "uppercase" }}>{language || "code"}</span>
        <button onClick={copy} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: "0.75rem", color: "#C87070", background: "rgba(245,175,175,0.18)", border: "1px solid #F5AFAF", borderRadius: 7, padding: "3px 10px", cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}>
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <SyntaxHighlighter language={language || "text"} style={coldarkCold} showLineNumbers lineNumberStyle={{ color: "#D4A0A0", minWidth: "2.25em", paddingRight: "1em", userSelect: "none", fontSize: "0.75rem" }} customStyle={{ margin: 0, padding: "1.125rem 1.25rem", background: "#FFF8F8", fontSize: "0.8125rem", lineHeight: "1.75" }} PreTag="div">
        {value}
      </SyntaxHighlighter>
    </div>
  );
};

const AIMarkdown = ({ content }: { content: string }) => (
  <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
    code({ node, inline, className, children, ...props }: any) {
      const match = /language-(\w+)/.exec(className || "");
      const str = String(children).replace(/\n$/, "");
      return !inline && match ? <CodeBlock language={match[1]} value={str} /> : (
        <code style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.8125em", background: "#FBEFEF", color: "#B05050", padding: "0.15em 0.45em", borderRadius: 5, border: "1px solid #F5AFAF" }} {...props}>{children}</code>
      );
    },
    pre({ children }) { return <>{children}</>; },
    h1: ({ children }) => <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D1515", letterSpacing: "-0.03em", margin: "1.75rem 0 0.75rem", paddingBottom: "0.5rem", borderBottom: "1.5px solid #F5AFAF" }}>{children}</h1>,
    p: ({ children }) => <p style={{ margin: "0 0 0.9rem", color: "#4A2020", lineHeight: "1.82", fontSize: "0.9375rem" }}>{children}</p>,
    li: ({ children }) => <li style={{ color: "#4A2020", lineHeight: "1.75", fontSize: "0.9375rem" }}>{children}</li>,
    blockquote: ({ children }) => <blockquote style={{ borderLeft: "3px solid #F5AFAF", padding: "0.625rem 1rem", margin: "1rem 0", background: "#FBEFEF", borderRadius: "0 10px 10px 0", color: "#8A4040", fontStyle: "italic", fontSize: "0.9rem" }}>{children}</blockquote>,
    a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: "#C05050", textDecoration: "none", borderBottom: "1px solid rgba(192,80,80,0.3)" }}>{children}</a>,
    strong: ({ children }) => <strong style={{ color: "#2D1515", fontWeight: 600 }}>{children}</strong>,
  }}>{content}</ReactMarkdown>
);

const Thinking = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0.875rem 1.25rem", background: "rgba(255,255,255,0.72)", backdropFilter: "blur(12px)", border: "1px solid #F9DFDF", borderRadius: "6px 18px 18px 18px", width: "fit-content", boxShadow: "0 2px 16px rgba(245,175,175,0.1)" }}>
    <span style={{ fontSize: "0.8rem", color: "#E08080" }}>✦</span>
    <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
      {[0, 160, 320].map((d, i) => (
        <span key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#E08080", display: "block", animation: `sathan-blink 1.4s ease-in-out ${d}ms infinite` }} />
      ))}
    </div>
    <span style={{ fontSize: "0.8125rem", color: "#B06060", fontStyle: "italic" }}>Thinking…</span>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Main Application
// ─────────────────────────────────────────────────────────────────────────────
export default function Home() {
  const { user, setUser, hasApiKey, setHasApiKey, toggleSidebar } = useStore();
  const [loadingAuth, setLoadingAuth]   = useState(true);
  const [hasAcceptedCharter, setHasAcceptedCharter] = useState(false);
  const [keyInput, setKeyInput]         = useState("");
  const [verifyingKey, setVerifyingKey] = useState(false);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [authToken, setAuthToken]       = useState<string>("");
  const [input, setInput]               = useState("");
  const [showScroll, setShowScroll]     = useState(false);

  const bottomRef   = useRef<HTMLDivElement>(null);
  const scrollRef   = useRef<HTMLDivElement>(null);

  const handleLogin = async () => {
    try { await signInWithPopup(auth, googleProvider); }
    catch (e) { console.error("Login failed", e); }
  };

  const { messages, sendMessage, status, setMessages } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
    onError: (err) => alert(`Error: ${err.message}`),
  });

  const isLoading = status === "submitted" || status === "streaming";

  // ── Scroll Handling
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const fn = () => setShowScroll(el.scrollHeight - el.scrollTop - el.clientHeight > 140);
    el.addEventListener("scroll", fn);
    return () => el.removeEventListener("scroll", fn);
  }, []);

  // ── Load Chat History
  useEffect(() => {
    if (!user || !currentChatId) return;
    const q = query(collection(db, "users", user.uid, "chats", currentChatId, "messages"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loaded: UIMessage[] = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          role: data.role === "assistant" ? "assistant" : "user",
          parts: [{ type: "text", text: data.content || "" }],
        } as UIMessage;
      });
      setMessages(loaded);
    });
    return () => unsubscribe();
  }, [currentChatId, user, setMessages]);

  // ── Auth Observer
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser: any) => {
      setUser(currentUser);
      if (currentUser) {
        const token = await currentUser.getIdToken();
        setAuthToken(token);
        const userRef = doc(db, "users", currentUser.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const data = userSnap.data();
          if (data.isBanned) { alert("Account suspended."); auth.signOut(); return; }
          setHasAcceptedCharter(data.hasAcceptedCharter || false);
          if (data.apiKey) setHasApiKey(true);
        } else {
          await setDoc(userRef, { email: currentUser.email, apiKey: "", role: "user", isBanned: false, hasAcceptedCharter: false, storageUsedBytes: 0, lastActive: new Date() });
          setHasAcceptedCharter(false);
        }
      } else { setAuthToken(""); }
      setLoadingAuth(false);
    });
    return () => unsub();
  }, [setUser, setHasApiKey]);

  const acceptCharter = async () => {
    if (!user) return;
    try {
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, { hasAcceptedCharter: true, charterAcceptedAt: serverTimestamp() }, { merge: true });
      setHasAcceptedCharter(true);
    } catch (e) { console.error("Charter agreement failed", e); }
  };

  const verifyAndSaveKey = async () => {
    if (!keyInput.trim() || !user) return;
    setVerifyingKey(true);
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${keyInput}`);
      if (!response.ok) throw new Error("Invalid API Key.");
      await setDoc(doc(db, "users", user.uid), { apiKey: keyInput, lastActive: new Date() }, { merge: true });
      setHasApiKey(true);
    } catch (e: any) { alert(e.message); }
    finally { setVerifyingKey(false); }
  };

  const handleSelectChat = (chatId: string) => setCurrentChatId(chatId);
  const scrollToBottom = () => bottomRef.current?.scrollIntoView({ behavior: "smooth" });

  useEffect(() => { if (status === "streaming") scrollToBottom(); }, [messages, status]);

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    let chatId = currentChatId;
    if (!chatId && user) {
      const newChatRef = await addDoc(collection(db, "users", user.uid, "chats"), { title: input.slice(0, 30) + "...", createdAt: serverTimestamp() });
      chatId = newChatRef.id;
      setCurrentChatId(chatId);
    }
    const userMessage = input;
    setInput("");
    await sendMessage({ text: userMessage }, { headers: { Authorization: `Bearer ${authToken}` }, body: { chatId: chatId } });
  };

  const CHIPS = ["Explain a concept", "Write & debug code", "Analyze data or text", "Brainstorm ideas"];

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER LOGIC
  // ─────────────────────────────────────────────────────────────────────────────
  if (loadingAuth) return (
    <div style={{ height: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", background: "#FCF8F8" }}>
       <div style={{ display: "flex", gap: 5 }}>
          {[0, 160, 320].map((d, i) => (
            <span key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: "#E08080", display: "block", animation: `sathan-blink 1.4s ease-in-out ${d}ms infinite` }} />
          ))}
        </div>
    </div>
  );

  if (!user) return (
    <div className="s-auth-screen">
      <div className="s-auth-bg-wrap">
        <video autoPlay muted loop playsInline className="s-auth-video"><source src="/bg.mp4" type="video/mp4" /></video>
        <div className="s-auth-overlay" />
      </div>
      <div className="s-auth-card">
        <div className="s-auth-brand">
          <div className="s-auth-logo"><Image src="/logo.png" alt="Logo" fill sizes="44px" style={{ objectFit: "cover" }} /></div>
          <h1 className="s-auth-title">SathanAI</h1>
        </div>
        <p className="s-auth-subtitle">Welcome to the SathanAI Realm.</p>
        <button onClick={handleLogin} className="s-google-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" style={{ marginRight: '8px' }}>
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 12-4.53z" fill="#EA4335"/>
          </svg> Sign in with Google
        </button>
        <p className="s-auth-footer">Authorized Personnel Only</p>
      </div>
    </div>
  );

  if (user && !hasAcceptedCharter) return (
    <div className="s-auth-screen">
      <div className="s-auth-bg-wrap">
        <video autoPlay muted loop playsInline className="s-auth-video"><source src="/bg.mp4" type="video/mp4" /></video>
        <div className="s-auth-overlay" />
      </div>
      <div className="s-charter-card">
        <div className="s-auth-brand">
          <div className="s-auth-logo"><Image src="/logo.png" alt="Logo" fill sizes="44px" style={{ objectFit: "cover" }} /></div>
          <h1 className="s-auth-title" style={{ fontSize: '1.75rem' }}>Academic Charter</h1>
        </div>
        <p className="s-auth-footer" style={{ marginTop: 0, marginBottom: '1.5rem' }}>SathanAI Operational Protocol</p>
        <div className="s-charter-content">
          <h3>1. Academic & Free Status</h3><p>SathanAI is a non-commercial, free project provided for academic purposes.</p>
          <h3>2. Absolute User Responsibility</h3><p>Users are solely responsible for any activity. Developers hold no liability.</p>
          <h3>3. Developer Indemnity</h3><p>By accepting, you agree that developers are not responsible for AI interactions.</p>
          <h3>4. Administrative Authority</h3><p>Admins reserve the power to ban users without notice for harmful behavior.</p>
        </div>
        <button onClick={acceptCharter} className="s-accept-btn">I Accept the Charter & Pledge Discipline</button>
        <button onClick={() => auth.signOut()} style={{ background: 'none', border: 'none', color: '#D4A0A0', fontSize: '0.8rem', cursor: 'pointer', marginTop: '1rem', textDecoration: 'underline' }}>Decline & Sign Out</button>
      </div>
    </div>
  );

  if (user && !hasApiKey) return (
    <div style={{ height: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", background: "#FCF8F8", padding: "1.5rem" }}>
      <div style={{ background: "#fff", padding: "2.5rem", borderRadius: "28px", border: "1px solid #F9DFDF", maxWidth: "460px", width: "100%", boxShadow: "0 12px 50px rgba(245,175,175,0.12)" }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.75rem", fontWeight: 700, color: "#2D1515", marginBottom: "0.5rem" }}>Connect API Key</h2>
        <input type="password" placeholder="AIza..." value={keyInput} onChange={e => setKeyInput(e.target.value)} style={{ width: "100%", padding: "1rem", borderRadius: "14px", border: "1.5px solid #F5AFAF", background: "#FFFBFB", marginBottom: "1.5rem", outline: "none" }} />
        <div style={{ display: "flex", gap: "12px" }}>
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", padding: "0.875rem", background: "#FBEFEF", color: "#C05050", borderRadius: "14px", textDecoration: "none", fontSize: "0.9rem", fontWeight: 600, border: "1px solid #F5AFAF" }}>Get Key <ExternalLink size={15} /></a>
          <button onClick={verifyAndSaveKey} disabled={verifyingKey || !keyInput.trim()} style={{ flex: 1, padding: "0.875rem", background: "linear-gradient(145deg, #E87878, #C85050)", color: "#fff", border: "none", borderRadius: "14px", fontWeight: 600, cursor: "pointer" }}>{verifyingKey ? "Verifying..." : "Verify & Save"}</button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=DM+Sans:wght@400;500;600&family=JetBrains+Mono&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'DM Sans', sans-serif; background: #FCF8F8; color: #2D1515; height: 100dvh; overflow: hidden; }
        @keyframes sathan-blink { 0%, 80%, 100% { opacity: 0.18; transform: scale(0.75); } 40% { opacity: 1; transform: scale(1); } }
        @keyframes sathan-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes sathan-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }

        .s-auth-screen { position: relative; height: 100dvh; width: 100vw; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #1a0a0a; }
        .s-auth-bg-wrap { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
        .s-auth-video { width: 100%; height: 100%; object-fit: cover; opacity: 0.25; filter: grayscale(20%) contrast(110%); pointer-events: none; }
        .s-auth-overlay { position: absolute; inset: 0; background: radial-gradient(circle at center, rgba(45,21,21,0.2) 0%, #1a0a0a 100%); z-index: 1; pointer-events: none; }

        .s-auth-card, .s-charter-card { position: relative; z-index: 10; width: 90%; max-width: 400px; padding: 3.5rem 2.5rem; background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(25px); border: 1px solid rgba(245, 175, 175, 0.4); border-radius: 40px; text-align: center; box-shadow: 0 40px 100px rgba(0, 0, 0, 0.5); animation: sathan-up 0.8s ease; pointer-events: auto; }
        .s-charter-card { max-width: 580px; text-align: left; }
        .s-charter-content { flex: 1; overflow-y: auto; padding: 1.25rem; background: #FFFBFB; border: 1px solid #F9DFDF; border-radius: 20px; margin-bottom: 1.5rem; max-height: 40vh; }
        .s-charter-content h3 { font-size: 0.85rem; color: #C85050; margin-bottom: 0.5rem; margin-top: 1rem; }
        .s-charter-content p { font-size: 0.85rem; line-height: 1.6; color: #4A2020; }
        .s-accept-btn { width: 100%; padding: 1rem; background: linear-gradient(145deg, #E87878, #C85050); color: #fff; border: none; border-radius: 18px; font-weight: 700; cursor: pointer; box-shadow: 0 8px 20px rgba(200,80,80,0.3); }

        .s-auth-brand { display: flex; align-items: center; justify-content: center; gap: 0.875rem; margin-bottom: 1rem; }
        .s-auth-logo { position: relative; width: 44px; height: 44px; border-radius: 12px; overflow: hidden; border: 1.5px solid #F5AFAF; }
        .s-auth-title { font-family: 'Playfair Display', serif; font-size: 2.25rem; font-weight: 700; color: #2D1515; }
        .s-auth-subtitle { font-size: 0.9rem; color: #8A5050; margin-bottom: 2.5rem; }
        .s-google-btn { width: 100%; display: flex; align-items: center; justify-content: center; padding: 1rem; background: #fff; border: 1px solid #F9DFDF; border-radius: 18px; color: #2D1515; font-size: 0.95rem; font-weight: 600; cursor: pointer; }
        .s-auth-footer { font-size: 0.65rem; color: #D4A0A0; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; margin-top: 1.5rem; }

        .s-shell { display: flex; flex-direction: column; height: 100%; background: #FCF8F8; flex: 1; min-width: 0; }
        .s-header { display: flex; align-items: center; justify-content: space-between; padding: 0 1.75rem; height: 62px; background: rgba(252,248,248,0.9); backdrop-filter: blur(24px); border-bottom: 1px solid #F9DFDF; flex-shrink: 0; z-index: 30; }
        .s-brand { display: flex; align-items: center; gap: 0.75rem; }
        .s-logo { position: relative; width: 36px; height: 36px; border-radius: 11px; overflow: hidden; border: 1.5px solid #F5AFAF; flex-shrink: 0; }
        .s-name { font-family: 'Playfair Display', serif; font-size: 1.1875rem; font-weight: 700; color: #2D1515; }
        .s-badge { display: flex; align-items: center; gap: 0.4rem; font-size: 0.6875rem; font-weight: 500; color: #B06060; background: #FBEFEF; border: 1px solid #F9DFDF; border-radius: 100px; padding: 0.3rem 0.875rem; }
        .s-badge-dot { width: 7px; height: 7px; border-radius: 50%; background: #E07070; box-shadow: 0 0 7px rgba(224,112,112,0.55); animation: sathan-blink 2s ease-in-out infinite; }

        .s-scroll { flex: 1; overflow-y: auto; padding: 2.5rem 1rem 1.5rem; }
        .s-inner { max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; }
        .s-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 52vh; text-align: center; gap: 1.375rem; animation: sathan-up 0.55s ease; }
        .s-orb { position: relative; width: 82px; height: 82px; border-radius: 28px; overflow: hidden; border: 2px solid #F5AFAF; animation: sathan-float 4s ease-in-out infinite; }
        .s-empty-title { font-family: 'Playfair Display', serif; font-size: 2rem; font-weight: 700; color: #2D1515; letter-spacing: -0.04em; }
        .s-chips { display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center; max-width: 420px; }
        .s-chip { font-size: 0.8125rem; color: #9A5858; background: rgba(255,255,255,0.65); border: 1px solid #F9DFDF; border-radius: 100px; padding: 0.4rem 1rem; cursor: pointer; transition: all 0.18s ease; }
        .s-chip:hover { background: #FBEFEF; border-color: #F5AFAF; transform: translateY(-1px); }

        .s-row { display: flex; flex-direction: column; padding: 0.5rem 0; animation: sathan-up 0.22s ease; }
        .s-row-user { align-items: flex-end; }
        .s-row-ai { align-items: flex-start; }
        .s-user { max-width: 68%; background: linear-gradient(145deg, #E87878 0%, #C85050 100%); color: #fff; border-radius: 20px 20px 5px 20px; padding: 0.875rem 1.25rem; font-size: 0.9375rem; line-height: 1.68; box-shadow: 0 4px 20px rgba(200,80,80,0.2); }
        .s-ai-head { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem; }
        .s-ai-avatar { position: relative; width: 24px; height: 24px; border-radius: 8px; overflow: hidden; border: 1.5px solid #F5AFAF; flex-shrink: 0; }
        .s-ai-bubble { width: 100%; background: rgba(255,255,255,0.68); backdrop-filter: blur(16px); border: 1px solid #F9DFDF; border-radius: 5px 20px 20px 20px; padding: 1.25rem 1.5rem 1rem; }
        
        .s-footer { flex-shrink: 0; padding: 0.875rem 1rem 1.25rem; background: linear-gradient(to top, #FCF8F8 72%, transparent); }
        .s-fin { max-width: 760px; margin: 0 auto; }
        .s-ibox { display: flex; align-items: flex-end; background: rgba(255,255,255,0.82); backdrop-filter: blur(20px); border: 1.5px solid #F5AFAF; border-radius: 18px; padding: 0.75rem 0.75rem 0.75rem 1.375rem; box-shadow: 0 4px 24px rgba(245,175,175,0.16); }
        .s-textarea { flex: 1; background: transparent; border: none; outline: none; resize: none; font-size: 0.9375rem; color: #2D1515; padding: 0; caret-color: #E08080; }
        .s-send { width: 38px; height: 38px; border-radius: 12px; background: linear-gradient(145deg, #E87878, #C85050); border: none; color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; }
        .s-send:disabled { opacity: 0.32; cursor: not-allowed; }
        .s-note { text-align: center; font-size: 0.6875rem; color: #C4A0A0; margin-top: 0.625rem; }
        .s-scrbtn { position: fixed; bottom: 6.5rem; left: 50%; transform: translateX(-50%); width: 36px; height: 36px; border-radius: 50%; background: rgba(255,255,255,0.88); border: 1.5px solid #F5AFAF; color: #C87070; display: flex; align-items: center; justify-content: center; cursor: pointer; backdrop-filter: blur(12px); box-shadow: 0 4px 16px rgba(245,175,175,0.22); z-index: 25; animation: sathan-up 0.2s ease; }
      `}</style>

      <div style={{ display: "flex", width: "100vw", height: "100dvh", overflow: "hidden", background: "#FCF8F8" }}>
        <Sidebar onSelectChat={handleSelectChat} />
        <div className="s-shell">
          <header className="s-header">
            <div className="s-brand">
              <button className="s-menu-btn" onClick={toggleSidebar} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#C85050', paddingRight: '8px' }}><Menu size={22} /></button>
              <div className="s-logo"><Image src="/logo.png" alt="Logo" fill sizes="36px" style={{ objectFit: "cover" }} /></div>
              <span className="s-name">SathanAI</span>
            </div>
            <div className="s-badge"><span className="s-badge-dot" />Online</div>
          </header>

          <div className="s-scroll" ref={scrollRef}>
            <div className="s-inner">
              {messages.length === 0 && (
                <div className="s-empty">
                  <div className="s-orb"><Image src="/logo.png" alt="Orb" fill sizes="82px" style={{ objectFit: "cover" }} /></div>
                  <h2 className="s-empty-title">What can I help<br />you with?</h2>
                  <div className="s-chips">{CHIPS.map(s => <button key={s} className="s-chip" onClick={() => setInput(s)}>{s}</button>)}</div>
                </div>
              )}

              {messages.map((msg: UIMessage) => {
                const content = msg.parts?.map((p) => p.type === "text" ? p.text : "").join("") ?? (msg as any).content ?? "";
                const isUser = msg.role === "user";
                return (
                  <div key={msg.id} className={`s-row ${isUser ? "s-row-user" : "s-row-ai"}`}>
                    {!isUser && (
                      <div className="s-ai-head">
                        <div className="s-ai-avatar"><Image src="/logo.png" alt="SathanAI" fill sizes="24px" style={{ objectFit: "cover" }} /></div>
                        <span style={{ fontSize: '0.7rem', fontWeight: '700', color: '#C08080', textTransform: 'uppercase' }}>SathanAI</span>
                      </div>
                    )}
                    {isUser ? <div className="s-user">{content}</div> : <div className="s-ai-bubble"><AIMarkdown content={content} /></div>}
                  </div>
                );
              })}

              {status === "submitted" && (
                <div className="s-row s-row-ai">
                  <div className="s-ai-head">
                    <div className="s-ai-avatar"><Image src="/logo.png" alt="AI" fill sizes="24px" style={{ objectFit: "cover" }} /></div>
                    <span style={{ fontSize: '0.7rem', fontWeight: '700', color: '#C08080', textTransform: 'uppercase' }}>SathanAI</span>
                  </div>
                  <Thinking />
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </div>

          {showScroll && (
            <button className="s-scrbtn" onClick={scrollToBottom} title="Scroll to bottom"><ChevronDown size={16} /></button>
          )}

          <footer className="s-footer">
            <div className="s-fin">
              <form onSubmit={submit}>
                <div className="s-ibox">
                  <TextareaAutosize value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }} minRows={1} maxRows={8} placeholder="Message SathanAI…" className="s-textarea" />
                  <button type="submit" disabled={!input.trim() || isLoading} className="s-send"><ArrowUp size={17} /></button>
                </div>
              </form>
              <p className="s-note">SathanAI can make mistakes. Verify important information.</p>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}