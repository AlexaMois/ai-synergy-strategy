import { captureEntryPage } from "./utils/analytics";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { preloadCriticalImages } from "./utils/imagePreloader";

// Preload critical images for faster LCP
if (window.location.pathname === "/") preloadCriticalImages();

document.querySelectorAll("[data-static-schema], [data-static-content]:not([data-static-home])").forEach(node => node.remove());
captureEntryPage();
createRoot(document.getElementById("root")!).render(<App />);
