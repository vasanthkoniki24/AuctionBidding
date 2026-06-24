import Sidebar from "./Sidebar";

export default function Layout({ children }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0A0A0F" }}>
      <Sidebar />
      <main style={{ flex: 1, overflowY: "auto", padding: "32px 36px", minWidth: 0 }}>
        {children}
      </main>
    </div>
  );
}