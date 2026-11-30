import React from "react";
import { Link } from "react-router-dom";

export const Footer = () => (
  <footer
    style={{
      borderTop: "1px solid rgba(255, 255, 255, 0.08)",
      background: "#08090f",
      padding: "24px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "12px",
      fontSize: "13px",
      color: "#9ca3af",
    }}
  >
    <span>WatchParty — Synchronized Cinema</span>
    <div style={{ display: "flex", gap: "18px" }}>
      <Link to="/terms" style={{ color: "#9ca3af", textDecoration: "none" }}>
        Terms
      </Link>
      <Link to="/privacy" style={{ color: "#9ca3af", textDecoration: "none" }}>
        Privacy
      </Link>
      <Link to="/faq" style={{ color: "#9ca3af", textDecoration: "none" }}>
        FAQ
      </Link>
    </div>
  </footer>
);
