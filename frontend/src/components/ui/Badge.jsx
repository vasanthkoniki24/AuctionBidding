const map = {
  UPCOMING:  { color: "#38BDF8", bg: "rgba(56,189,248,0.10)",  border: "rgba(56,189,248,0.25)"  },
  ACTIVE:    { color: "#00E5A0", bg: "rgba(0,229,160,0.10)",   border: "rgba(0,229,160,0.25)"   },
  COMPLETED: { color: "#7C6DFA", bg: "rgba(124,109,250,0.12)", border: "rgba(124,109,250,0.3)"  },
  CANCELLED: { color: "#FF4D6D", bg: "rgba(255,77,109,0.10)",  border: "rgba(255,77,109,0.25)"  },
  SUSPENDED: { color: "#FFB020", bg: "rgba(255,176,32,0.10)",  border: "rgba(255,176,32,0.25)"  },
};

export default function Badge({ status, size = "sm" }) {
  const c   = map[status] || map.UPCOMING;
  const pad = size === "lg" ? "5px 14px" : "3px 10px";
  const fs  = size === "lg" ? 12 : 10;

  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      background: c.bg, color: c.color,
      border: `1px solid ${c.border}`,
      borderRadius: 99, padding: pad, fontSize: fs, fontWeight: 700,
      letterSpacing: "0.06em", textTransform: "uppercase",
    }}>
      {status === "ACTIVE" && (
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#00E5A0", display: "inline-block", animation: "pulse 1.5s ease infinite" }} />
      )}
      {status}
    </span>
  );
}