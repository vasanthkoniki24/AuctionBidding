export default function Spinner({ size = 32, center = true }) {
  const el = (
    <div style={{
      width: size, height: size,
      border: "2px solid #2A2A3A",
      borderTopColor: "#7C6DFA",
      borderRadius: "50%",
      animation: "spin 0.65s linear infinite",
    }} />
  );
  if (!center) return el;
  return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "3rem" }}>{el}</div>;
}