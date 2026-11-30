import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./assets/css/base.css";
import "./assets/css/header.css";
import "./assets/css/home.css";
import "./assets/css/footer.css";
import "./assets/css/storefront.css";

import App from "./App";
import { CartProvider } from "./storefront/CartContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CartProvider><App /></CartProvider>
  </StrictMode>,
);
