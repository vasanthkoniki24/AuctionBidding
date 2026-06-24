import { useState, useEffect } from "react";
import Layout from "../components/layout/Layout";
import AuctionCard from "../components/auctions/AuctionCard";
import AuctionDetailModal from "../components/auctions/AuctionDetailModal";
import Select from "../components/ui/Select";
import Spinner from "../components/ui/Spinner";
import Badge from "../components/ui/Badge";
import { auctionApi } from "../api/client";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const STATUSES = [
  { value: "", label: "All statuses" },
  ...["UPCOMING","ACTIVE","COMPLETED","CANCELLED","SUSPENDED"].map(s => ({ value: s, label: s }))
];

export default function AdminPage() {
  const { isAdmin } = useAuth();
  const navigate    = useNavigate();
  const toast       = useToast();
  const [auctions, setAuctions] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [status,   setStatus]   = useState("");
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => { if (!isAdmin) navigate("/"); }, [isAdmin]);

  const load = async () => {
    setLoading(true);
    try {
      const params = { skip: 0, limit: 100 };
      if (status) params.status = status;
      const data = await auctionApi.list(params);
      setAuctions(data.items || []);
    } catch (e) { toast(e.message, "error"); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [status]);

  const counts = ["UPCOMING","ACTIVE","COMPLETED","CANCELLED","SUSPENDED"].reduce((acc, s) => {
    acc[s] = auctions.filter(a => a.status === s).length;
    return acc;
  }, {});

  return (
    <Layout>
      <div style={{ marginBottom: "1.75rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <h1 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 26, fontWeight: 700, color: "#F0F0FA", margin: 0 }}>Admin Panel</h1>
          <span style={{ fontSize: 10, background: "rgba(255,176,32,0.1)", color: "#FFB020", border: "1px solid rgba(255,176,32,0.25)", borderRadius: 99, padding: "3px 10px", fontWeight: 700, letterSpacing: "0.08em" }}>ADMIN</span>
        </div>
        <p style={{ color: "#60607A", fontSize: 13, margin: 0 }}>Manage all auctions, statuses, and finalize winners</p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10, marginBottom: "1.75rem" }}>
        {Object.entries(counts).map(([s, count]) => (
          <div key={s} onClick={() => setStatus(status === s ? "" : s)} style={{
            background: "#1C1C27", border: `1px solid ${status === s ? "#7C6DFA" : "#2A2A3A"}`,
            borderRadius: 12, padding: "14px 16px", cursor: "pointer", transition: "all 0.15s",
          }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "#7C6DFA"}
            onMouseLeave={e => e.currentTarget.style.borderColor = status === s ? "#7C6DFA" : "#2A2A3A"}>
            <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "Space Grotesk, sans-serif", color: "#F0F0FA", marginBottom: 6 }}>{count}</div>
            <Badge status={s} />
          </div>
        ))}
      </div>

      {/* Filter row */}
      <div style={{ display: "flex", gap: 10, marginBottom: "1.5rem", alignItems: "center" }}>
        <Select options={STATUSES} value={status} onChange={e => setStatus(e.target.value)} style={{ width: 180 }} />
        {status && <button onClick={() => setStatus("")} style={{ background: "none", border: "none", color: "#60607A", fontSize: 12, cursor: "pointer", textDecoration: "underline" }}>Clear</button>}
      </div>

      {loading ? <Spinner /> : auctions.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem", color: "#60607A" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>⬡</div>
          <p>No auctions match this filter.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {auctions.map(a => <AuctionCard key={a.id} auction={a} onClick={() => setSelectedId(a.id)} />)}
        </div>
      )}

      <AuctionDetailModal auctionId={selectedId} open={!!selectedId} onClose={() => setSelectedId(null)} onRefresh={load} />
    </Layout>
  );
}