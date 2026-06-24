export default function Select({ label, options = [], ...props }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 600, color: "#A0A0B8", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>}
      <select
        {...props}
        style={{
          background: "#111118",
          border: "1px solid #2A2A3A",
          borderRadius: 10,
          padding: "10px 14px",
          color: "#F0F0FA",
          fontSize: 14,
          outline: "none",
          width: "100%",
          cursor: "pointer",
          ...props.style,
        }}
        onFocus={e => { e.target.style.borderColor = "#7C6DFA"; }}
        onBlur={e => { e.target.style.borderColor = "#2A2A3A"; }}
      >
        {options.map(o => (
          <option key={o.value} value={o.value} style={{ background: "#1C1C27" }}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}