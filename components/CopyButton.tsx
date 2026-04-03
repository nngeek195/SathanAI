"use client"; // This is the magic line

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
    } catch (err) {
      console.error("Failed to copy!", err);
    }
  };

  return (
    <button 
      onClick={handleCopy}
      title="Copy API Key"
      style={{ 
        background: copied ? "#EFFFF4" : "#FBEFEF", 
        color: copied ? "#2D8A4E" : "#C05050", 
        padding: "6px 10px", 
        borderRadius: "8px", 
        cursor: "pointer", 
        transition: "all 0.2s",
        display: "flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "0.7rem",
        fontWeight: 600,
        border: `1px solid ${copied ? "#B7E4C7" : "#F5AFAF"}`
      }}
    >
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? "COPIED" : "COPY"}
    </button>
  );
}