import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const nav = [
  { path: "/",         icon: "⊞", label: "Auctions"    },
  { path: "/activity", icon: "⚡", label: "My Activity"  },
  { path: "/bids",     icon: "◈",  label: "My Bids"     },
];

const adminNav = [
  { path: "/admin",    icon: "⬡",  label: "Admin Panel"  },
];

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const NavItem = ({ item }) => {
    const active = location.pathname === item.path;
    return (
      <button
        onClick={() => navigate(item.path)}
        style={{
          display: "flex", alignItems: "center", gap: 12,
          padding: "10px 14px", borderRadius: 10, border: "none", width: "100%",
          background: active ? "rgba(124,109,250,0.12)" : "transparent",
          color: active ? "#7C6DFA" : "#A0A0B8",
          fontSize: 13, fontWeight: active ? 600 : 400,
          cursor: "pointer", transition: "all 0.15s",
          borderLeft: `2px solid ${active ? "#7C6DFA" : "transparent"}`,
        }}
        onMouseEnter={e => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
        onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}
      >
        <span style={{ fontSize: 16, opacity: active ? 1 : 0.6 }}>{item.icon}</span>
        {item.label}
      </button>
    );
  };

  return (
    <aside style={{
      width: 220, flexShrink: 0,
      background: "#0D0D14",
      borderRight: "1px solid #1C1C27",
      display: "flex", flexDirection: "column",
      height: "100vh", position: "sticky", top: 0,
      padding: "0 12px",
    }}>
      {/* Logo */}
      <div style={{ padding: "22px 4px 20px", borderBottom: "1px solid #1C1C27", marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, background: "linear-gradient(135deg,#7C6DFA,#A78BFA)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>⚡</div>
          <div>
            <div style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 15, color: "#F0F0FA" }}>AuctionHub</div>
            <div style={{ fontSize: 10, color: "#60607A", marginTop: 1 }}>Live Bidding</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        {nav.map(item => <NavItem key={item.path} item={item} />)}

        {isAdmin && (
          <>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#60607A", textTransform: "uppercase", letterSpacing: "0.1em", padding: "16px 14px 6px" }}>Admin</div>
            {adminNav.map(item => <NavItem key={item.path} item={item} />)}
          </>
        )}
      </nav>

      {/* User */}
      <div style={{ borderTop: "1px solid #1C1C27", padding: "16px 4px", marginTop: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#7C6DFA,#A78BFA)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
            {user?.full_name?.[0]?.toUpperCase() || "U"}
          </div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#F0F0FA", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.full_name}</div>
            <div style={{ fontSize: 10, color: "#60607A" }}>{user?.role}</div>
          </div>
        </div>
        <button onClick={logout} style={{ width: "100%", padding: "8px", background: "transparent", border: "1px solid #2A2A3A", borderRadius: 8, color: "#60607A", fontSize: 12, cursor: "pointer", transition: "all 0.15s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#FF4D6D"; e.currentTarget.style.color = "#FF4D6D"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#2A2A3A"; e.currentTarget.style.color = "#60607A"; }}>
          Sign out
        </button>
      </div>
    </aside>
  );
}