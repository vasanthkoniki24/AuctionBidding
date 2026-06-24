import Badge from "../ui/Badge";
import CountdownTimer from "./CountdownTimer";

export default function AuctionCard({ auction, onClick }) {
  const price = auction.current_highest_bid ?? auction.starting_price;

  return (
    <div
      onClick={onClick}
      style={{
        background: "#1C1C27",
        border: "1px solid #2A2A3A",
        borderRadius: 16,
        padding: "20px",
        cursor: "pointer",
        transition: "all 0.18s",
        display: "flex", flexDirection: "column", gap: 14,
        animation: "fadeIn 0.3s ease",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = "#7C6DFA";
        e.currentTarget.style.boxShadow = "0 0 0 1px rgba(124,109,250,0.2), 0 8px 32px rgba(0,0,0,0.4)";
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = "#2A2A3A";
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Badge status={auction.status} />
        <span style={{ fontSize: 10, color: "#60607A", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", background: "#111118", border: "1px solid #2A2A3A", borderRadius: 6, padding: "2px 8px" }}>{auction.category}</span>
      </div>

      <div>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: "#F0F0FA", fontFamily: "Space Grotesk, sans-serif", margin: "0 0 6px", lineHeight: 1.35 }}>{auction.title}</h3>
        <p style={{ fontSize: 12, color: "#60607A", lineHeight: 1.5, margin: 0, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{auction.description}</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div style={{ background: "#111118", borderRadius: 10, padding: "10px 12px" }}>
          <div style={{ fontSize: 10, color: "#60607A", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>Current bid</div>
          <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "Space Grotesk, sans-serif", color: "#7C6DFA" }}>${price.toFixed(2)}</div>
        </div>
        <div style={{ background: "#111118", borderRadius: 10, padding: "10px 12px" }}>
          <div style={{ fontSize: 10, color: "#60607A", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>Time left</div>
          <CountdownTimer endTime={auction.end_time} status={auction.status} />
        </div>
      </div>

      {auction.status === "COMPLETED" && auction.winning_bid && (
        <div style={{ background: "rgba(124,109,250,0.08)", border: "1px solid rgba(124,109,250,0.2)", borderRadius: 10, padding: "8px 12px", fontSize: 12, color: "#A78BFA", display: "flex", alignItems: "center", gap: 6 }}>
          <span>🏆</span>
          <span>Won at <strong>${auction.winning_bid.toFixed(2)}</strong>{auction.winner ? ` by ${auction.winner.full_name}` : ""}</span>
        </div>
      )}
    </div>
  );
}