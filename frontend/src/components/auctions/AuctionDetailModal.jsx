import { useState, useEffect, useCallback } from "react";
import Modal from "../ui/Modal";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import BidList from "./BidList";
import CountdownTimer from "./CountdownTimer";
import Spinner from "../ui/Spinner";
import Input from "../ui/Input";
import { auctionApi } from "../../api/client";
import { bidApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

const TAB = { INFO: "info", BIDS: "bids", ADMIN: "admin" };

export default function AuctionDetailModal({ auctionId, open, onClose, onRefresh }) {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const [auction, setAuction] = useState(null);
  const [bids,    setBids]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidsLoading, setBidsLoading] = useState(false);
  const [tab,     setTab]     = useState(TAB.INFO);
  const [bidAmt,  setBidAmt]  = useState("");
  const [placing, setPlacing] = useState(false);
  const [acting,  setActing]  = useState(false);

  const load = useCallback(async () => {
    if (!auctionId) return;
    setLoading(true);
    try {
      const [a, b] = await Promise.all([
        auctionApi.get(auctionId),
        bidApi.forAuction(auctionId, { skip: 0, limit: 50 }),
      ]);
      setAuction(a); setBids(b.items || []);
    } catch (e) { toast(e.message, "error"); }
    setLoading(false);
  }, [auctionId]);

  useEffect(() => { if (open) { setTab(TAB.INFO); load(); } }, [open, load]);

  async function placeBid() {
    if (!bidAmt) return;
    setPlacing(true);
    try {
      await bidApi.place({ auction_id: auctionId, amount: parseFloat(bidAmt) });
      toast("Bid placed!"); setBidAmt(""); load(); onRefresh();
    } catch (e) { toast(e.message, "error"); }
    setPlacing(false);
  }

  async function adminAction(action) {
    setActing(true);
    try {
      if (action === "complete") {
        await auctionApi.complete(auctionId); toast("Auction completed! Winner declared.");
      } else if (action === "suspend") {
        await auctionApi.suspend(auctionId); toast("Auction suspended.");
      } else if (action === "cancel") {
        await auctionApi.cancel(auctionId); toast("Auction cancelled."); onClose(); onRefresh(); setActing(false); return;
      } else {
        await auctionApi.update(auctionId, { status: action }); toast(`Status set to ${action}`);
      }
      load(); onRefresh();
    } catch (e) { toast(e.message, "error"); }
    setActing(false);
  }

  const tabs = [TAB.INFO, TAB.BIDS, ...(isAdmin ? [TAB.ADMIN] : [])];
  const canBid = auction?.status === "ACTIVE" && auction?.created_by !== user?.id;
  const minBid = auction ? (auction.current_highest_bid ?? auction.starting_price) : 0;

  return (
    <Modal open={open} onClose={onClose} title={auction?.title || "Auction detail"} width={580}>
      {loading ? <Spinner /> : !auction ? null : (
        <>
          {/* Tabs */}
          <div style={{ display: "flex", gap: 4, marginBottom: 20, background: "#0A0A0F", borderRadius: 10, padding: 4 }}>
            {tabs.map(t => (
              <button key={t} onClick={() => setTab(t)} style={{
                flex: 1, padding: "8px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, textTransform: "capitalize",
                background: tab === t ? "#1C1C27" : "transparent",
                color: tab === t ? "#7C6DFA" : "#60607A",
                transition: "all 0.15s",
              }}>{t}</button>
            ))}
          </div>

          {/* INFO TAB */}
          {tab === TAB.INFO && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Badge status={auction.status} size="lg" />
                <span style={{ fontSize: 11, background: "#111118", color: "#60607A", border: "1px solid #2A2A3A", borderRadius: 99, padding: "4px 12px", fontWeight: 600 }}>{auction.category}</span>
              </div>

              <p style={{ fontSize: 14, color: "#A0A0B8", lineHeight: 1.7, margin: 0 }}>{auction.description}</p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  ["Starting price", `$${auction.starting_price.toFixed(2)}`],
                  ["Current highest", auction.current_highest_bid ? `$${auction.current_highest_bid.toFixed(2)}` : "No bids"],
                  ["Start", new Date(auction.start_time).toLocaleString()],
                  ["End",   new Date(auction.end_time).toLocaleString()],
                ].map(([k, v]) => (
                  <div key={k} style={{ background: "#0A0A0F", borderRadius: 10, padding: "10px 14px" }}>
                    <div style={{ fontSize: 10, color: "#60607A", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>{k}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#F0F0FA" }}>{v}</div>
                  </div>
                ))}
              </div>

              {auction.status === "ACTIVE" && (
                <div style={{ background: "#0A0A0F", borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: "#60607A", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Time remaining</span>
                  <CountdownTimer endTime={auction.end_time} status={auction.status} />
                </div>
              )}

              {auction.status === "COMPLETED" && (
                <div style={{ background: "rgba(124,109,250,0.06)", border: "1px solid rgba(124,109,250,0.2)", borderRadius: 12, padding: "16px" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#7C6DFA", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.06em" }}>🏆 Final Result</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <div>
                      <div style={{ fontSize: 10, color: "#60607A", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>Winner</div>
                      <div style={{ fontSize: 16, fontWeight: 700, fontFamily: "Space Grotesk, sans-serif", color: "#F0F0FA" }}>{auction.winner?.full_name || "—"}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10, color: "#60607A", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>Winning bid</div>
                      <div style={{ fontSize: 16, fontWeight: 700, fontFamily: "Space Grotesk, sans-serif", color: "#7C6DFA" }}>${auction.winning_bid?.toFixed(2) || "—"}</div>
                    </div>
                  </div>
                  {auction.completed_at && <div style={{ fontSize: 11, color: "#60607A", marginTop: 10 }}>Completed {new Date(auction.completed_at).toLocaleString()}</div>}
                </div>
              )}

              {canBid && (
                <div style={{ background: "#0A0A0F", border: "1px solid #2A2A3A", borderRadius: 12, padding: "16px" }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#A0A0B8", marginBottom: 4 }}>Place a bid</div>
                  <div style={{ fontSize: 11, color: "#60607A", marginBottom: 12 }}>Must be greater than ${minBid.toFixed(2)}</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Input type="number" step="0.01" min={minBid + 0.01} value={bidAmt}
                      onChange={e => setBidAmt(e.target.value)} placeholder={`> ${minBid.toFixed(2)}`}
                      style={{ flex: 1 }} onKeyDown={e => e.key === "Enter" && placeBid()} />
                    <Button onClick={placeBid} loading={placing} style={{ flexShrink: 0 }}>Bid now</Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* BIDS TAB */}
          {tab === TAB.BIDS && <BidList bids={bids} loading={bidsLoading} />}

          {/* ADMIN TAB */}
          {tab === TAB.ADMIN && isAdmin && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#60607A", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>Status controls</div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {auction.status !== "ACTIVE" && auction.status !== "COMPLETED" && auction.status !== "CANCELLED" && (
                  <Button variant="success" onClick={() => adminAction("ACTIVE")} loading={acting}>▶ Set Active</Button>
                )}
                {auction.status === "ACTIVE" && (
                  <Button variant="blue" onClick={() => adminAction("complete")} loading={acting}>🏆 Complete & Declare Winner</Button>
                )}
                {auction.status === "ACTIVE" && (
                  <Button variant="warning" onClick={() => adminAction("suspend")} loading={acting}>⏸ Suspend</Button>
                )}
                {auction.status === "SUSPENDED" && (
                  <Button variant="success" onClick={() => adminAction("ACTIVE")} loading={acting}>▶ Reactivate</Button>
                )}
                {auction.status !== "COMPLETED" && auction.status !== "CANCELLED" && (
                  <Button variant="danger" onClick={() => adminAction("cancel")} loading={acting}>✕ Cancel</Button>
                )}
              </div>

              <div style={{ background: "#0A0A0F", borderRadius: 10, padding: "12px 14px", fontSize: 12, color: "#60607A", lineHeight: 1.7, marginTop: 4 }}>
                <strong style={{ color: "#A0A0B8" }}>Status flow:</strong> UPCOMING → ACTIVE → COMPLETED<br />
                Use <strong style={{ color: "#38BDF8" }}>Complete</strong> to stop bidding and finalize winner.<br />
                Completing sets <code style={{ color: "#7C6DFA" }}>winner_id</code>, <code style={{ color: "#7C6DFA" }}>winning_bid</code>, and <code style={{ color: "#7C6DFA" }}>completed_at</code>.
              </div>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}