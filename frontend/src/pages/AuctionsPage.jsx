import { useState, useEffect, useCallback } from "react";
import Layout from "../components/layout/Layout";
import AuctionCard from "../components/auctions/AuctionCard";
import AuctionFilters from "../components/auctions/AuctionFilters";
import AuctionDetailModal from "../components/auctions/AuctionDetailModal";
import CreateAuctionModal from "../components/auctions/CreateAuctionModal";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import { auctionApi } from "../api/client";
import { useToast } from "../context/ToastContext";

const LIMIT = 12;

export default function AuctionsPage() {
  const toast = useToast();
  const [auctions, setAuctions] = useState([]);
  const [total,    setTotal]    = useState(0);
  const [loading,  setLoading]  = useState(true);
  const [skip,     setSkip]     = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [filters, setFilters]   = useState({ search: "", status: "", category: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { skip, limit: LIMIT };
      if (filters.search)   params.search   = filters.search;
      if (filters.status)   params.status   = filters.status;
      if (filters.category) params.category = filters.category;
      const data = await auctionApi.list(params);
      setAuctions(data.items || []); setTotal(data.total || 0);
    } catch (e) { toast(e.message, "error"); }
    setLoading(false);
  }, [skip, filters]);

  useEffect(() => { load(); }, [load]);

  function clearFilters() { setFilters({ search: "", status: "", category: "" }); setSkip(0); }

  return (
    <Layout>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.75rem", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 26, fontWeight: 700, color: "#F0F0FA", margin: "0 0 4px" }}>Auctions</h1>
          <p style={{ color: "#60607A", fontSize: 13, margin: 0 }}>{total} auction{total !== 1 ? "s" : ""} available</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>+ New auction</Button>
      </div>

      <div style={{ marginBottom: "1.5rem" }}>
        <AuctionFilters filters={filters} onChange={f => { setFilters(f); setSkip(0); }} onClear={clearFilters} />
      </div>

      {loading ? <Spinner /> : auctions.length === 0 ? (
        <div style={{ textAlign: "center", padding: "5rem 2rem", color: "#60607A" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⊞</div>
          <h3 style={{ fontSize: 16, color: "#A0A0B8", marginBottom: 8 }}>No auctions found</h3>
          <p style={{ fontSize: 13 }}>Try adjusting your filters or create a new auction.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {auctions.map(a => <AuctionCard key={a.id} auction={a} onClick={() => setSelectedId(a.id)} />)}
        </div>
      )}

      {total > LIMIT && (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginTop: "2rem" }}>
          <Button variant="ghost" size="sm" disabled={skip === 0} onClick={() => setSkip(s => Math.max(0, s - LIMIT))}>← Prev</Button>
          <span style={{ fontSize: 12, color: "#60607A" }}>Page {Math.floor(skip / LIMIT) + 1} of {Math.ceil(total / LIMIT)}</span>
          <Button variant="ghost" size="sm" disabled={skip + LIMIT >= total} onClick={() => setSkip(s => s + LIMIT)}>Next →</Button>
        </div>
      )}

      <AuctionDetailModal auctionId={selectedId} open={!!selectedId} onClose={() => setSelectedId(null)} onRefresh={load} />
      <CreateAuctionModal open={showCreate} onClose={() => setShowCreate(false)} onCreated={load} />
    </Layout>
  );
}