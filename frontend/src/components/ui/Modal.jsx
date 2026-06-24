import { useEffect } from "react";

export default function Modal({ open, onClose, title, children, width = 520 }) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(4px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "#111118",
          border: "1px solid #2A2A3A",
          borderRadius: 20,
          width: "100%", maxWidth: width,
          maxHeight: "90vh", overflowY: "auto",
          boxShadow: "0 24px 80px rgba(0,0,0,0.7)",
          animation: "slideUp 0.2s ease",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", borderBottom: "1px solid #1C1C27" }}>
          <h2 style={{ fontSize: 17, fontWeight: 600, fontFamily: "Space Grotesk, sans-serif", color: "#F0F0FA", margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#60607A", fontSize: 18, cursor: "pointer", lineHeight: 1, padding: 4, borderRadius: 6 }}
            onMouseEnter={e => e.target.style.color = "#F0F0FA"}
            onMouseLeave={e => e.target.style.color = "#60607A"}>✕</button>
        </div>
        <div style={{ padding: "24px" }}>{children}</div>
      </div>
    </div>
  );
}