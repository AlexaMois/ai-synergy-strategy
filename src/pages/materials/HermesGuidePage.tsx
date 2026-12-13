import { type MouseEvent } from "react";
import { RouteHelmet } from "@/components/RouteSeo";
import Footer from "@/components/Footer";
import content from "./hermes-guide-content.html?raw";
import schema from "./hermes-guide-schema.json";
import "./hermes-guide.css";

async function copyCommand(event: MouseEvent<HTMLDivElement>) {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLButtonElement>("button.copy");
  const code = button?.parentElement?.querySelector("code");
  if (!button || !code) return;

  try {
    await navigator.clipboard.writeText(code.textContent ?? "");
    button.textContent = "Скопировано";
  } catch {
    const selection = window.getSelection();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(code);
    selection.removeAllRanges();
    selection.addRange(range);
    button.textContent = "Команды выделены";
  }
}

export default function HermesGuidePage() {
  return <>
    <RouteHelmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </RouteHelmet>
    <div onClick={copyCommand} dangerouslySetInnerHTML={{ __html: content }} />
    <Footer />
  </>;
}
