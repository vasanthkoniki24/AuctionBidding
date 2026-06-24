const variants = {
  primary:  { background: "#7C6DFA", color: "#fff", border: "1px solid transparent" },
  ghost:    { background: "transparent", color: "#A0A0B8", border: "1px solid #2A2A3A" },
  danger:   { background: "rgba(255,77,109,0.10)", color: "#FF4D6D", border: "1px solid rgba(255,77,109,0.25)" },
  success:  { background: "rgba(0,229,160,0.10)", color: "#00E5A0", border: "1px solid rgba(0,229,160,0.25)" },
  warning:  { background: "rgba(255,176,32,0.10)", color: "#FFB020", border: "1px solid rgba(255,176,32,0.25)" },
  blue:     { background: "rgba(56,189,248,0.10)", color: "#38BDF8", border: "1px solid rgba(56,189,248,0.25)" },
};

export default function Button({ children, variant = "primary", size = "md", disabled, loading, onClick, style = {}, type = "button" }) {
  const sz = size === "sm" ? { padding: "6px 14px", fontSize: 12 }
           : size === "lg" ? { padding: "13px 28px", fontSize: 15 }
           : { padding: "9px 20px", fontSize: 13 };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        ...variants[variant],
        ...sz,
        borderRadius: 10,
        fontWeight: 600,
        cursor: disabled || loading ? "not-allowed" : "pointer",
        opacity: disabled || loading ? 0.55 : 1,
        transition: "all 0.15s",
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        whiteSpace: "nowrap",
        ...style,
      }}
      onMouseEnter={e => { if (!disabled && !loading) e.currentTarget.style.opacity = "0.85"; }}
      onMouseLeave={e => { if (!disabled && !loading) e.currentTarget.style.opacity = "1"; }}
    >
      {loading ? <span style={{ width: 14, height: 14, border: "2px solid currentColor", borderTopColor: "transparent", borderRadius: "50%", display: "inline-block", animation: "spin 0.6s linear infinite" }} /> : null}
      {children}
    </button>
  );
}