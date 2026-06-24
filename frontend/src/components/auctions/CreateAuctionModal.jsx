import { useState } from "react";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import { auctionApi } from "../../api/client";
import { useToast } from "../../context/ToastContext";

const CATEGORIES = ["ELECTRONICS","FASHION","ART","COLLECTIBLES","VEHICLES","REAL_ESTATE","OTHER"].map(c => ({ value: c, label: c }));

export default function CreateAuctionModal({ open, onClose, onCreated }) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", starting_price: "", category: "ELECTRONICS", start_time: "", end_time: "" });
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  async function submit() {
    if (!form.title || !form.description || !form.starting_price || !form.start_time || !form.end_time) {
      toast("Please fill in all fields", "error"); return;
    }
    setLoading(true);
    try {
      await auctionApi.create({
        ...form,
        starting_price: parseFloat(form.starting_price),
        start_time: new Date(form.start_time).toISOString(),
        end_time:   new Date(form.end_time).toISOString(),
      });
      toast("Auction created!");
      setForm({ title: "", description: "", starting_price: "", category: "ELECTRONICS", start_time: "", end_time: "" });
      onCreated(); onClose();
    } catch (e) { toast(e.message, "error"); }
    setLoading(false);
  }

  return (
    <Modal open={open} onClose={onClose} title="Create auction">
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Input label="Title" value={form.title} onChange={set("title")} placeholder="e.g. Vintage Mechanical Keyboard" />
        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: "#A0A0B8", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>Description</label>
          <textarea value={form.description} onChange={set("description")} placeholder="Describe your item…"
            style={{ background: "#111118", border: "1px solid #2A2A3A", borderRadius: 10, padding: "10px 14px", color: "#F0F0FA", fontSize: 14, outline: "none", width: "100%", resize: "vertical", minHeight: 80, fontFamily: "inherit" }}
            onFocus={e => e.target.style.borderColor = "#7C6DFA"}
            onBlur={e => e.target.style.borderColor = "#2A2A3A"} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input label="Starting price ($)" type="number" min="0.01" step="0.01" value={form.starting_price} onChange={set("starting_price")} placeholder="0.00" />
          <Select label="Category" options={CATEGORIES} value={form.category} onChange={set("category")} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input label="Start time" type="datetime-local" value={form.start_time} onChange={set("start_time")} />
          <Input label="End time"   type="datetime-local" value={form.end_time}   onChange={set("end_time")} />
        </div>
        <Button onClick={submit} loading={loading} style={{ marginTop: 4 }}>Create auction</Button>
      </div>
    </Modal>
  );
}