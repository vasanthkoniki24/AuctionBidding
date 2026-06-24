import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../api/client";
import { useToast } from "../context/ToastContext";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

export default function AuthPage() {
  const { login } = useAuth();
  const toast     = useToast();
  const navigate  = useNavigate();
  const [mode, setMode]     = useState("login");
  const [loading, setLoading] = useState(false);
  const [form, setForm]     = useState({ email: "", password: "", full_name: "" });
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  async function submit() {
    setLoading(true);
    try {
      if (mode === "login") {
        await login(form.email, form.password);
        navigate("/");
      } else {
        await authApi.register({ email: form.email, password: form.password, full_name: form.full_name });
        toast("Account created! Sign in now.");
        setMode("login");
      }
    } catch (e) { toast(e.message, "error"); }
    setLoading(false);
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "#0A0A0F" }}>
      {/* Left panel */}
      <div style={{ flex: "0 0 480px", display: "flex", flexDirection: "column", justifyContent: "center", padding: "3rem", background: "#0D0D14", borderRight: "1px solid #1C1C27" }}>
        <div style={{ marginBottom: "2.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "2rem" }}>
            <div style={{ width: 40, height: 40, background: "linear-gradient(135deg,#7C6DFA,#A78BFA)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>⚡</div>
            <span style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 18, color: "#F0F0FA" }}>AuctionHub</span>
          </div>
          <h1 style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 28, color: "#F0F0FA", margin: "0 0 10px", lineHeight: 1.2 }}>
            {mode === "login" ? "Start The Bid" : "Create account"}
          </h1>
          <p style={{ color: "#60607A", fontSize: 14, margin: 0 }}>
            {mode === "login" ? "Sign in to access live auctions" : "Join and start bidding today"}
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {mode === "register" && <Input label="Full name" value={form.full_name} onChange={set("full_name")} placeholder="Jane Smith" />}
          <Input label="Email" type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" />
          <Input label="Password" type="password" value={form.password} onChange={set("password")} placeholder="••••••••"
            onKeyDown={e => e.key === "Enter" && submit()} />
          <Button onClick={submit} loading={loading} size="lg" style={{ marginTop: 4 }}>
            {mode === "login" ? "Sign in" : "Create account"}
          </Button>
        </div>

        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: 13, color: "#60607A" }}>
          {mode === "login" ? "No account? " : "Already have one? "}
          <span style={{ color: "#7C6DFA", cursor: "pointer", fontWeight: 600 }}
            onClick={() => setMode(m => m === "login" ? "register" : "login")}>
            {mode === "login" ? "Register" : "Sign in"}
          </span>
        </p>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "3rem", background: "radial-gradient(ellipse at 60% 40%, rgba(124,109,250,0.08) 0%, transparent 70%)" }}>
        <div style={{ maxWidth: 360, textAlign: "center" }}>
          <div style={{ fontSize: 56, marginBottom: "1.5rem" }}>⚡</div>
          <h2 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 22, fontWeight: 700, color: "#F0F0FA", marginBottom: 12 }}>Live Bidding Platform</h2>
          <p style={{ color: "#60607A", fontSize: 14, lineHeight: 1.8 }}>Real-time auctions, competitive bidding, and instant winner resolution — all in one place.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: "2rem" }}>
            {["Real-time countdown timers", "Competitive live bidding", "Instant winner declaration", "Full bid history"].map(f => (
              <div key={f} style={{ display: "flex", alignItems: "center", gap: 10, background: "#111118", border: "1px solid #1C1C27", borderRadius: 10, padding: "10px 14px" }}>
                <span style={{ color: "#00E5A0", fontSize: 13 }}>✓</span>
                <span style={{ fontSize: 13, color: "#A0A0B8" }}>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}