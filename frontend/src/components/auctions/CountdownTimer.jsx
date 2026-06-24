import { useState, useEffect } from "react";

export default function CountdownTimer({ endTime, status }) {
  const [diff, setDiff] = useState(0);

  useEffect(() => {
    const calc = () => setDiff(Math.max(0, new Date(endTime).getTime() - Date.now()));
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [endTime]);

  if (status !== "ACTIVE") return <span style={{ color: "#60607A" }}>—</span>;
  if (diff === 0) return <span style={{ color: "#FF4D6D", fontWeight: 600 }}>Ended</span>;

  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);

  const urgent = diff < 3600000;

  return (
    <span style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 13, color: urgent ? "#FF4D6D" : "#00E5A0", letterSpacing: "0.03em" }}>
      {d > 0 ? `${d}d ${h}h ${m}m` : `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`}
    </span>
  );
}