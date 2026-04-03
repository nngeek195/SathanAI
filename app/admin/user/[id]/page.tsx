"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowLeft, MessageSquare, Clock, User as UserIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { coldarkCold } from "react-syntax-highlighter/dist/esm/styles/prism";
import { getUserData, getUserChats, getChatMessages } from "../../actions"; // Adjust path as needed

// --- UI COMPONENTS (SAME AS MAIN CHAT) ---
const CodeBlock = ({ language, value }: { language: string; value: string }) => {
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <div style={{ margin: "1.125rem 0", borderRadius: 14, overflow: "hidden", border: "1px solid #F5AFAF", background: "#FFF8F8" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.5rem 1rem", background: "#FBEFEF", borderBottom: "1px solid #F5AFAF" }}>
        <span style={{ fontFamily: "'JetBrains Mono'", fontSize: "0.68rem", color: "#C87070", textTransform: "uppercase" }}>{language || "code"}</span>
        <button onClick={copy} style={{ background: "rgba(245,175,175,0.18)", border: "1px solid #F5AFAF", borderRadius: 7, padding: "3px 10px", cursor: "pointer", color: "#C87070", fontSize: "0.7rem" }}>{copied ? "Copied" : "Copy"}</button>
      </div>
      <SyntaxHighlighter language={language || "text"} style={coldarkCold} customStyle={{ margin: 0, padding: "1.125rem", background: "#FFF8F8", fontSize: "0.81rem" }}>{value}</SyntaxHighlighter>
    </div>
  );
};

const AIMarkdown = ({ content }: { content: string }) => (
  <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
    code({ inline, className, children }: any) {
      const match = /language-(\w+)/.exec(className || "");
      return !inline && match ? <CodeBlock language={match[1]} value={String(children).replace(/\n$/, "")} /> : <code style={{ background: "#FBEFEF", color: "#B05050", padding: "0.2em 0.4em", borderRadius: 5 }}>{children}</code>;
    },
    h1: ({ children }) => <h1 style={{ fontFamily: "'Playfair Display'", fontSize: "1.5rem", borderBottom: "1.5px solid #F5AFAF", paddingBottom: "0.5rem", margin: "1.5rem 0" }}>{children}</h1>,
    p: ({ children }) => <p style={{ lineHeight: "1.8", marginBottom: "0.9rem", color: "#4A2020" }}>{children}</p>,
    li: ({ children }) => <li style={{ marginBottom: "0.5rem", color: "#4A2020" }}>{children}</li>,
    blockquote: ({ children }) => <blockquote style={{ borderLeft: "3px solid #F5AFAF", padding: "0.5rem 1rem", background: "#FBEFEF", fontStyle: "italic", color: "#8A4040" }}>{children}</blockquote>
  }}>{content}</ReactMarkdown>
);

// --- MAIN INSPECTOR ---
export default function UserHistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [userData, setUserData] = useState<any>(null);
  const [chats, setChats] = useState<any[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 1. Initial Load: User & Chat List
  useEffect(() => {
    async function loadBaseData() {
      const uData = await getUserData(id);
      const uChats = await getUserChats(id);
      setUserData(uData);
      setChats(uChats);
      if (uChats.length > 0) setSelectedChatId(uChats[0].id);
      setLoading(false);
    }
    loadBaseData();
  }, [id]);

  // 2. Chat Switch: Fetch messages when selectedChatId changes
  useEffect(() => {
    if (!selectedChatId) return;
    async function loadMessages() {
      const msgs = await getChatMessages(id, selectedChatId!);
      setMessages(msgs);
    }
    loadMessages();
  }, [id, selectedChatId]);

  if (loading) return <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#FCF8F8", color: "#C85050" }}>Scanning Database...</div>;

  return (
    <div style={{ display: "flex", height: "100vh", background: "#FCF8F8", fontFamily: "'DM Sans'" }}>
      <style>{`
        .chat-item { padding: 12px; border-radius: 12px; border: 1px solid #F9DFDF; margin-bottom: 8px; cursor: pointer; transition: all 0.2s; background: #fff; display: flex; align-items: center; gap: 10px; font-size: 0.85rem; }
        .chat-item:hover { border-color: #F5AFAF; background: #FDF2F2; }
        .chat-item.active { border-color: #F5AFAF; background: #FBEFEF; box-shadow: 0 4px 12px rgba(245,175,175,0.1); }
      `}</style>

      {/* SIDEBAR */}
      <aside style={{ width: "320px", borderRight: "1px solid #F9DFDF", background: "#fff", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <div style={{ padding: "1.5rem", borderBottom: "1px solid #F9DFDF" }}>
           <a href="/admin" style={{ display: "flex", alignItems: "center", gap: "8px", color: "#C85050", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}>
             <ArrowLeft size={18} /> Exit Inspection
           </a>
        </div>
        
        <div style={{ padding: "1.5rem" }}>
           <div style={{ padding: "1.25rem", background: "#FBEFEF", borderRadius: "20px", border: "1px solid #F5AFAF" }}>
              <div style={{ fontSize: "0.65rem", color: "#8A4040", fontWeight: 800, textTransform: "uppercase", marginBottom: "0.5rem" }}>Target Entity</div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "#2D1515", wordBreak: "break-all" }}>{userData?.email}</div>
           </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "0 1.5rem 1.5rem" }}>
           <p style={{ fontSize: "0.7rem", fontWeight: 800, color: "#D4A0A0", textTransform: "uppercase", marginBottom: "1rem" }}>Recorded Logs</p>
           {chats.map(chat => (
             <div 
               key={chat.id} 
               className={`chat-item ${selectedChatId === chat.id ? 'active' : ''}`}
               onClick={() => setSelectedChatId(chat.id)}
             >
                <MessageSquare size={16} color={selectedChatId === chat.id ? "#C85050" : "#D4A0A0"} />
                <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{chat.title || "New Log Entry"}</span>
             </div>
           ))}
        </div>
      </aside>

      {/* TRANSCRIPT VIEW */}
      <main style={{ flex: 1, overflowY: "auto", padding: "4rem 2rem", background: "#FCF8F8" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto", display: "flex", flexDirection: "column" }}>
          
          {messages.length === 0 && (
            <div style={{ textAlign: "center", color: "#D4A0A0", marginTop: "10rem" }}>
               <Clock size={32} style={{ marginBottom: "1rem" }} />
               <p>No transmissions found in this log.</p>
            </div>
          )}

          {messages.map((m, idx) => (
            <div key={idx} style={{ 
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', 
              width: m.role === 'user' ? 'auto' : '100%',
              maxWidth: m.role === 'user' ? '75%' : '100%',
              marginBottom: "2rem"
            }}>
              {m.role === 'user' ? (
                <div style={{ background: "linear-gradient(145deg, #E87878, #C85050)", color: "#fff", padding: "1rem 1.5rem", borderRadius: "20px 20px 5px 20px", boxShadow: "0 4px 15px rgba(200,80,80,0.15)", fontSize: "0.93rem" }}>
                  {m.content}
                </div>
              ) : (
                <div style={{ width: "100%" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "0.6rem" }}>
                    <div style={{ width: "24px", height: "24px", borderRadius: "8px", border: "1.5px solid #F5AFAF", overflow: "hidden", position: "relative" }}>
                       <Image src="/logo.png" alt="SathanAI" fill />
                    </div>
                    <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "#C08080", textTransform: "uppercase" }}>SathanAI Transmission</span>
                  </div>
                  <div style={{ background: "#fff", border: "1px solid #F9DFDF", padding: "1.5rem 2rem", borderRadius: "5px 24px 24px 24px", boxShadow: "0 4px 20px rgba(245,175,175,0.05)" }}>
                    <AIMarkdown content={m.content} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}