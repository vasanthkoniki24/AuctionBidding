import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

const STATUSES   = [{ value: "", label: "All statuses" }, ...["UPCOMING","ACTIVE","COMPLETED","CANCELLED","SUSPENDED"].map(s => ({ value: s, label: s }))];
const CATEGORIES = [{ value: "", label: "All categories" }, ...["ELECTRONICS","FASHION","ART","COLLECTIBLES","VEHICLES","REAL_ESTATE","OTHER"].map(c => ({ value: c, label: c }))];

export default function AuctionFilters({ filters, onChange, onClear }) {
  const set = (k) => (e) => onChange({ ...filters, [k]: e.target.value });
  const hasFilters = filters.search || filters.status || filters.category;

  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
      <div style={{ flex: "1 1 200px" }}>
        <Input placeholder="Search auctions…" value={filters.search} onChange={set("search")} />
      </div>
      <div style={{ flex: "0 1 160px" }}>
        <Select options={STATUSES} value={filters.status} onChange={set("status")} />
      </div>
      <div style={{ flex: "0 1 170px" }}>
        <Select options={CATEGORIES} value={filters.category} onChange={set("category")} />
      </div>
      {hasFilters && <Button variant="ghost" size="sm" onClick={onClear}>Clear</Button>}
    </div>
  );
}