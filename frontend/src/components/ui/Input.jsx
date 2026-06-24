export default function Input({ label, error, type = "text", ...props }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 600, color: "#A0A0B8", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>}
      <input
        type={type}
        {...props}
        style={{
          background: "#111118",
          border: `1px solid ${error ? "#FF4D6D" : "#2A2A3A"}`,
          borderRadius: 10,
          padding: "10px 14px",
          color: "#F0F0FA",
          fontSize: 14,
          outline: "none",
          width: "100%",
          transition: "border-color 0.15s",
          ...props.style,
        }}
        onFocus={e => { e.target.style.borderColor = error ? "#FF4D6D" : "#7C6DFA"; }}
        onBlur={e => { e.target.style.borderColor = error ? "#FF4D6D" : "#2A2A3A"; }}
      />
      {error && <span style={{ fontSize: 11, color: "#FF4D6D" }}>{error}</span>}
    </div>
  );
}