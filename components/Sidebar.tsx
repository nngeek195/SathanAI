"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useStore } from "@/store/useStore";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp,doc, deleteDoc } from "firebase/firestore";
import { Plus, MessageSquare, X, LogOut, Key, ChevronRight,Trash2, ExternalLink } from "lucide-react";
import { auth } from "@/lib/firebase";


export default function Sidebar({ onSelectChat }: { onSelectChat: (chatId: string) => void }) {
  const { user, isSidebarOpen, toggleSidebar, setHasApiKey } = useStore();
  const [chats, setChats] = useState<{ id: string; title: string }[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "users", user.uid, "chats"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot: any) => {
      setChats(snapshot.docs.map((doc: any) => ({ id: doc.id, title: doc.data().title })));
    });
    return () => unsubscribe();
  }, [user]);

  const createNewChat = async () => {
    if (!user) return;
    const newChatRef = await addDoc(collection(db, "users", user.uid, "chats"), {
      title: "New Conversation",
      createdAt: serverTimestamp(),
    });
    setActiveId(newChatRef.id);
    onSelectChat(newChatRef.id);
  };

  const handleSelect = (id: string) => {
    setActiveId(id);
    onSelectChat(id);
  };

  const logout = () => auth.signOut();
  const deleteChat = async (chatId: string, e: React.MouseEvent) => {
  e.stopPropagation(); // Prevent selecting the chat while deleting it
  if (!user || !confirm("Are you sure you want to delete this conversation?")) return;
  
  try {
    await deleteDoc(doc(db, "users", user.uid, "chats", chatId));
    if (activeId === chatId) {
      setActiveId(null);
      onSelectChat(""); 
    }
  } catch (error) {
    console.error("Delete failed:", error);
  }
};
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap');

        .sb-overlay {
          position: fixed; inset: 0;
          background: rgba(45,21,21,0.18);
          backdrop-filter: blur(6px);
          z-index: 40;
          animation: sb-fade-in 0.22s ease;
        }

        @keyframes sb-fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        @keyframes sb-slide-in {
          from { transform: translateX(-100%); opacity: 0; }
          to   { transform: translateX(0);     opacity: 1; }
        }

        @keyframes sb-item-up {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .sb-panel {
          font-family: 'DM Sans', sans-serif;
          position: fixed;
          top: 0; left: 0; bottom: 0;
          z-index: 50;
          width: 272px;
          display: flex;
          flex-direction: column;
          background: #FCF8F8;
          border-right: 1px solid #F5AFAF;
          box-shadow: 4px 0 40px rgba(245,175,175,0.18), 1px 0 0 #F9DFDF;
          transition: transform 0.3s cubic-bezier(0.4,0,0.2,1);
        }

        .sb-panel.open  { transform: translateX(0); }
        .sb-panel.closed { transform: translateX(-100%); }

        /* Static (desktop always-visible) variant */
        @media (min-width: 768px) {
          .sb-panel {
            position: static;
            transform: none !important;
            box-shadow: none;
            border-right: 1px solid #F9DFDF;
          }
          .sb-overlay { display: none; }
        }

        /* ── Top brand strip ── */
        .sb-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 1rem;
          height: 62px;
          border-bottom: 1px solid #F9DFDF;
          background: rgba(252,248,248,0.9);
          backdrop-filter: blur(16px);
          flex-shrink: 0;
        }

        .sb-brand {
          display: flex;
          align-items: center;
          gap: 0.625rem;
        }

        .sb-logo {
          position: relative;
          width: 32px; height: 32px;
          border-radius: 10px;
          overflow: hidden;
          border: 1.5px solid #F5AFAF;
          box-shadow: 0 2px 8px rgba(245,175,175,0.28);
          flex-shrink: 0;
        }

        .sb-brand-name {
          font-family: 'Playfair Display', serif;
          font-size: 1.0625rem;
          font-weight: 700;
          color: #2D1515;
          letter-spacing: -0.03em;
        }

        .sb-close {
          width: 32px; height: 32px;
          border-radius: 9px;
          border: 1px solid #F9DFDF;
          background: #FBEFEF;
          color: #C08080;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          transition: all 0.16s ease;
          flex-shrink: 0;
        }
        .sb-close:hover { background: #F9DFDF; color: #A05050; border-color: #F5AFAF; }

        /* ── New Chat button ── */
        .sb-new-wrap { padding: 0.875rem 0.875rem 0.5rem; flex-shrink: 0; }

        .sb-new-btn {
          width: 100%;
          display: flex; align-items: center; justify-content: center; gap: 0.5rem;
          background: linear-gradient(145deg, #E87878, #C85050);
          color: #fff;
          border: none;
          border-radius: 14px;
          padding: 0.75rem 1rem;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.9rem;
          font-weight: 600;
          letter-spacing: -0.01em;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 18px rgba(200,80,80,0.22), 0 1px 0 rgba(255,255,255,0.15) inset;
        }
        .sb-new-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 22px rgba(200,80,80,0.3), 0 1px 0 rgba(255,255,255,0.15) inset;
        }
        .sb-new-btn:active { transform: translateY(0); }

        /* ── Chat list ── */
        .sb-list-area {
          flex: 1;
          overflow-y: auto;
          padding: 0.25rem 0.75rem 0.5rem;
        }

        .sb-list-area::-webkit-scrollbar { width: 3px; }
        .sb-list-area::-webkit-scrollbar-track { background: transparent; }
        .sb-list-area::-webkit-scrollbar-thumb { background: #F5AFAF; border-radius: 3px; }

        .sb-section-label {
          font-size: 0.6375rem;
          font-weight: 700;
          letter-spacing: 0.09em;
          text-transform: uppercase;
          color: #D4A0A0;
          padding: 0.5rem 0.625rem 0.4rem;
        }

        .sb-chat-btn {
          width: 100%;
          display: flex; align-items: center; gap: 0.625rem;
          padding: 0.625rem 0.75rem;
          border-radius: 12px;
          border: 1px solid transparent;
          background: transparent;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.875rem;
          color: #4A2020;
          cursor: pointer;
          text-align: left;
          transition: all 0.16s ease;
          animation: sb-item-up 0.2s ease both;
          position: relative;
          overflow: hidden;
        }

        .sb-chat-btn:hover {
          background: #FBEFEF;
          border-color: #F9DFDF;
          color: #2D1515;
        }

        .sb-chat-btn.active {
          background: #FBEFEF;
          border-color: #F5AFAF;
          color: #2D1515;
          box-shadow: 0 1px 8px rgba(245,175,175,0.15);
        }

        .sb-chat-icon {
          width: 28px; height: 28px;
          border-radius: 8px;
          background: #F9DFDF;
          border: 1px solid #F5AFAF;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          color: #C07070;
          transition: background 0.16s;
        }

        .sb-chat-btn.active .sb-chat-icon,
        .sb-chat-btn:hover .sb-chat-icon {
          background: #F5AFAF;
          color: #7A2020;
        }

        .sb-chat-title {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-weight: 400;
        }

        .sb-chat-arrow {
          color: #E0B0B0;
          flex-shrink: 0;
          opacity: 0;
          transform: translateX(-4px);
          transition: all 0.16s;
        }

        .sb-chat-btn:hover .sb-chat-arrow,
        .sb-chat-btn.active .sb-chat-arrow {
          opacity: 1;
          transform: translateX(0);
        }

        .sb-empty-chats {
          display: flex; flex-direction: column; align-items: center;
          gap: 0.5rem;
          padding: 2rem 1rem;
          color: #D4A0A0;
          font-size: 0.8125rem;
          text-align: center;
        }

        .sb-empty-icon {
          width: 40px; height: 40px;
          border-radius: 12px;
          background: #FBEFEF;
          border: 1px solid #F5AFAF;
          display: flex; align-items: center; justify-content: center;
          color: #E0A0A0;
          margin-bottom: 0.25rem;
        }

        /* ── Footer ── */
        .sb-footer {
          flex-shrink: 0;
          padding: 0.75rem;
          border-top: 1px solid #F9DFDF;
          background: rgba(252,248,248,0.9);
          backdrop-filter: blur(12px);
        }

        /* User card */
        .sb-user-card {
          display: flex; align-items: center; gap: 0.625rem;
          padding: 0.625rem 0.75rem;
          border-radius: 12px;
          background: #FBEFEF;
          border: 1px solid #F9DFDF;
          margin-bottom: 0.5rem;
        }

        .sb-user-avatar {
          width: 32px; height: 32px;
          border-radius: 10px;
          background: linear-gradient(145deg, #E87878, #C85050);
          color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.875rem;
          font-weight: 600;
          flex-shrink: 0;
          box-shadow: 0 2px 8px rgba(200,80,80,0.2);
          font-family: 'Playfair Display', serif;
        }

        .sb-user-info { flex: 1; min-width: 0; }
        .sb-user-name { font-size: 0.8125rem; font-weight: 600; color: #2D1515; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .sb-user-role { font-size: 0.6875rem; color: #C4A0A0; font-weight: 400; }

        /* Footer action btns */
        .sb-action-row { display: flex; gap: 0.4rem; }

        .sb-action-btn {
          flex: 1;
          display: flex; align-items: center; justify-content: center; gap: 0.4rem;
          padding: 0.5rem 0.625rem;
          border-radius: 10px;
          border: 1px solid #F9DFDF;
          background: transparent;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.78rem;
          font-weight: 500;
          color: #9A5858;
          cursor: pointer;
          transition: all 0.16s ease;
          white-space: nowrap;
        }

        .sb-action-btn:hover {
          background: #FBEFEF;
          border-color: #F5AFAF;
          color: #7A3838;
        }
        /* Add this inside your <style> tag */

.sb-chat-btn.group:hover .sb-delete-icon {
  opacity: 1;
}

.sb-delete-icon {
  margin-left: auto;
  color: #D4A0A0;
  transition: all 0.2s ease;
  padding: 1px;
  border-radius: 2px;
  flex-shrink: 0;
  opacity: 0; /* Hidden by default */
}

.sb-delete-icon:hover {
  background: #FFF0F0;
  color: #C05050;
}

        .sb-action-btn.danger { color: #C05050; }
        .sb-action-btn.danger:hover { background: #FFF0F0; border-color: #F5AFAF; color: #A03030; }
      `}</style>

      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div className="sb-overlay" onClick={toggleSidebar} />
      )}

      {/* Panel */}
      <div className={`sb-panel ${isSidebarOpen ? "open" : "closed"}`}>

        {/* Top brand bar */}
        <div className="sb-top">
          <div className="sb-brand">
            <div className="sb-logo">
              <Image src="/logo.png" alt="SathanAI" fill sizes="32px" style={{ objectFit: "cover" }} />
            </div>
            <span className="sb-brand-name">SathanAI</span>
          </div>
          <button className="sb-close md:hidden" onClick={toggleSidebar} aria-label="Close sidebar">
            <X size={16} />
          </button>
        </div>

        {/* New Chat */}
        <div className="sb-new-wrap">
          <button className="sb-new-btn" onClick={createNewChat}>
            <Plus size={17} strokeWidth={2.5} />
            New Conversation
          </button>
        </div>

        {/* Chat list */}
<div className="sb-list-area">
  <p className="sb-section-label">Recent Chats</p>

  {chats.length === 0 ? (
    <div className="sb-empty-chats">
      <div className="sb-empty-icon">
        <MessageSquare size={18} />
      </div>
      <span>No conversations yet.<br />Start a new one above.</span>
    </div>
  ) : (
    chats.map((chat, i) => (
      <button
        key={chat.id}
        /* ADDED 'group' class here */
        className={`sb-chat-btn group ${activeId === chat.id ? "active" : ""}`}
        style={{ animationDelay: `${i * 30}ms` }}
        onClick={() => handleSelect(chat.id)}
      >
        <span className="sb-chat-icon">
          <MessageSquare size={14} />
        </span>
        
        <span className="sb-chat-title">{chat.title}</span>
        
        {/* The Arrow: Hides when hovering the button */}
        <ChevronRight size={13} className="sb-chat-arrow group-hover:opacity-0 transition-opacity" />

        {/* The Trash: Shows when hovering the button */}
        <Trash2 
          size={14} 
          className="sb-delete-icon" 
          onClick={(e) => deleteChat(chat.id, e)}
        />
      </button>
    ))
  )}
</div>

        {/* Footer */}
        <div className="sb-footer">
          {/* User card */}
          {user && (
            <div className="sb-user-card">
              <div className="sb-user-avatar">
                {user.email?.[0]?.toUpperCase() ?? "S"}
              </div>
              <div className="sb-user-info">
                <p className="sb-user-name">{user.displayName || user.email?.split("@")[0] || "User"}</p>
                <p className="sb-user-role">Member</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="sb-action-row">
            <button className="sb-action-btn" onClick={() => setHasApiKey(false)}>
              <Key size={13} />
              API Key
            </button>
            <button className="sb-action-btn danger" onClick={logout}>
              <LogOut size={13} />
              Sign Out
            </button>
          </div>
        </div>

      </div>
    </>
  );
}