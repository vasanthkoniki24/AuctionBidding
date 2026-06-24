import { useState, useEffect } from "react";
import Layout from "../components/layout/Layout";
import Spinner from "../components/ui/Spinner";
import AuctionDetailModal from "../components/auctions/AuctionDetailModal";
import { bidApi } from "../api/client";
import { useToast } from "../context/ToastContext";

export default function BidsPage() {
  const toast = useToast();
  const [bids,      setBids]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [total,     setTotal]     = useState(0);
  const [skip,      setSkip]      = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const LIMIT = 20;

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await bidApi.myHistory({ skip, limit: LIMIT });
        setBids(data.items || []); setTotal(data.total || 0);
      } catch (e) { toast(e.message, "error"); }
      setLoading(false);
    })();
  }, [skip]);

  return (
    <Layout>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 26, fontWeight: 700, color: "#F0F0FA", margin: "0 0 4px" }}>My Bids</h1>
        <p style={{ color: "#60607A", fontSize: 13, margin: 0 }}>{total} bid{total !== 1 ? "s" : ""} placed</p>
      </div>

      {loading ? <Spinner /> : bids.length === 0 ? (
        <div style={{ textAlign: "center", padding: "5rem", color: "#60607A" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>◈</div>
          <p style={{ fontSize: 14, color: "#A0A0B8" }}>No bids placed yet. Find an active auction to start bidding.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {bids.map((bid, i) => (
            <div key={bid.id} onClick={() => setSelectedId(bid.auction_id)}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "14px 18px",
                background: "#1C1C27", border: "1px solid #2A2A3A",
                borderRadius: 12, cursor: "pointer", transition: "all 0.15s",
                animation: "fadeIn 0.2s ease",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#7C6DFA"; e.currentTarget.style.background = "#21212f"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#2A2A3A"; e.currentTarget.style.background = "#1C1C27"; }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(124,109,250,0.10)", border: "1px solid rgba(124,109,250,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "#7C6DFA", fontWeight: 700 }}>
                  #{bid.auction_id}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#F0F0FA" }}>Auction #{bid.auction_id}</div>
                  <div style={{ fontSize: 11, color: "#60607A" }}>{new Date(bid.created_at).toLocaleString()}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {bid.is_winning && (
                  <span style={{ fontSize: 9, background: "rgba(0,229,160,0.10)", color: "#00E5A0", border: "1px solid rgba(0,229,160,0.25)", borderRadius: 99, padding: "2px 8px", fontWeight: 700, letterSpacing: "0.08em" }}>WINNING</span>
                )}
                <span style={{ fontSize: 18, fontWeight: 700, fontFamily: "Space Grotesk, sans-serif", color: bid.is_winning ? "#00E5A0" : "#A0A0B8" }}>${bid.amount.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {total > LIMIT && (
        <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: "1.5rem" }}>
          <button style={{ padding: "8px 16px", background: "transparent", border: "1px solid #2A2A3A", color: "#A0A0B8", borderRadius: 8, cursor: "pointer", fontSize: 13 }} disabled={skip === 0} onClick={() => setSkip(s => Math.max(0, s - LIMIT))}>← Prev</button>
          <span style={{ padding: "8px", fontSize: 12, color: "#60607A" }}>Page {Math.floor(skip / LIMIT) + 1}</span>
          <button style={{ padding: "8px 16px", background: "transparent", border: "1px solid #2A2A3A", color: "#A0A0B8", borderRadius: 8, cursor: "pointer", fontSize: 13 }} disabled={skip + LIMIT >= total} onClick={() => setSkip(s => s + LIMIT)}>Next →</button>
        </div>
      )}

      <AuctionDetailModal auctionId={selectedId} open={!!selectedId} onClose={() => setSelectedId(null)} onRefresh={() => {}} />
    </Layout>
  );
}