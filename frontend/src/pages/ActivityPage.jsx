import { useState, useEffect } from "react";
import Layout from "../components/layout/Layout";
import AuctionCard from "../components/auctions/AuctionCard";
import AuctionDetailModal from "../components/auctions/AuctionDetailModal";
import Spinner from "../components/ui/Spinner";
import { bidApi } from "../api/client";
import { useToast } from "../context/ToastContext";

const TABS = [{ id: "participated", label: "Participated" }, { id: "won", label: "Won" }];

export default function ActivityPage() {
  const toast = useToast();
  const [tab,          setTab]          = useState("participated");
  const [participated, setParticipated] = useState([]);
  const [won,          setWon]          = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [selectedId,   setSelectedId]   = useState(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [p, w] = await Promise.all([bidApi.myParticipated(), bidApi.myWon()]);
        setParticipated(p); setWon(w);
      } catch (e) { toast(e.message, "error"); }
      setLoading(false);
    })();
  }, []);

  const data = tab === "participated" ? participated : won;

  return (
    <Layout>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 26, fontWeight: 700, color: "#F0F0FA", margin: "0 0 4px" }}>My Activity</h1>
        <p style={{ color: "#60607A", fontSize: 13, margin: 0 }}>Auctions you've participated in and won</p>
      </div>

      <div style={{ display: "flex", gap: 4, marginBottom: "1.5rem", background: "#111118", borderRadius: 12, padding: 4, width: "fit-content", border: "1px solid #1C1C27" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "8px 20px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600,
            background: tab === t.id ? "#1C1C27" : "transparent",
            color: tab === t.id ? "#7C6DFA" : "#60607A",
            transition: "all 0.15s",
          }}>{t.label} {tab === t.id && <span style={{ fontSize: 11, marginLeft: 6, background: "rgba(124,109,250,0.15)", borderRadius: 99, padding: "1px 7px", color: "#7C6DFA" }}>{data.length}</span>}</button>
        ))}
      </div>

      {loading ? <Spinner /> : data.length === 0 ? (
        <div style={{ textAlign: "center", padding: "5rem 2rem", color: "#60607A" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>{tab === "won" ? "🏆" : "◈"}</div>
          <p style={{ fontSize: 14, color: "#A0A0B8" }}>{tab === "won" ? "You haven't won any auctions yet." : "You haven't participated in any auctions yet."}</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {data.map(a => <AuctionCard key={a.id} auction={a} onClick={() => setSelectedId(a.id)} />)}
        </div>
      )}

      <AuctionDetailModal auctionId={selectedId} open={!!selectedId} onClose={() => setSelectedId(null)} onRefresh={() => {}} />
    </Layout>
  );
}