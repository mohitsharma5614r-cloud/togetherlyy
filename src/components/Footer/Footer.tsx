import React from "react";
import { Link } from "react-router-dom";

export const Footer = () => (
  <footer className="site-footer">
    <Link to="/" className="site-footer-brand" aria-label="Togetherlyy home">
      Togetherlyy
    </Link>
    <nav aria-label="Footer navigation">
      <Link to="/terms">Terms</Link>
      <Link to="/privacy">Privacy</Link>
      <Link to="/faq">FAQ</Link>
    </nav>
  </footer>
);
