import { captureEntryPage, trackAcquisition } from "./utils/analytics";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { preloadCriticalImages } from "./utils/imagePreloader";

// Preload critical images for faster LCP
if (window.location.pathname === "/") preloadCriticalImages();

document.querySelectorAll("[data-static-schema]").forEach(node => node.remove());
// createRoot replaces the homepage snapshot during the initial commit.
if (window.location.pathname !== "/") document.querySelector("[data-static-content]")?.remove();
captureEntryPage();
window.trackAcquisition = trackAcquisition;
trackAcquisition();
createRoot(document.getElementById("root")!).render(<App />);
