import Spinner from "../ui/Spinner";

export default function BidList({ bids, loading }) {
  if (loading) return <Spinner />;
  if (!bids.length) return (
    <div style={{ textAlign: "center", padding: "2rem", color: "#60607A" }}>
      <div style={{ fontSize: 28, marginBottom: 8 }}>◈</div>
      <p style={{ fontSize: 13 }}>No bids placed yet</p>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {bids.map((bid, i) => (
        <div key={bid.id} style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "12px 14px",
          background: i === 0 ? "rgba(0,229,160,0.06)" : "#111118",
          border: `1px solid ${i === 0 ? "rgba(0,229,160,0.2)" : "#1C1C27"}`,
          borderRadius: 10, animation: "fadeIn 0.2s ease",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: "50%",
              background: i === 0 ? "rgba(0,229,160,0.15)" : "#1C1C27",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, fontWeight: 700,
              color: i === 0 ? "#00E5A0" : "#60607A",
              flexShrink: 0,
            }}>
              {bid.bidder?.full_name?.[0]?.toUpperCase() || "?"}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#F0F0FA" }}>{bid.bidder?.full_name || `User #${bid.user_id}`}</div>
              <div style={{ fontSize: 11, color: "#60607A" }}>{new Date(bid.created_at).toLocaleString()}</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {i === 0 && bid.is_winning && (
              <span style={{ fontSize: 9, background: "rgba(0,229,160,0.12)", color: "#00E5A0", border: "1px solid rgba(0,229,160,0.25)", borderRadius: 99, padding: "2px 8px", fontWeight: 700, letterSpacing: "0.08em" }}>WINNING</span>
            )}
            <span style={{ fontSize: 17, fontWeight: 700, fontFamily: "Space Grotesk, sans-serif", color: i === 0 ? "#00E5A0" : "#A0A0B8" }}>${bid.amount.toFixed(2)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}