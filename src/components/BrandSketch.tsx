import agentJack from "@/assets/sketches/black-titanium/agent-jack.webp";
import agentStamp from "@/assets/sketches/black-titanium/agent-stamp.webp";
import hermesPlanner from "@/assets/sketches/black-titanium/hermes-planner.webp";
import agentKey from "@/assets/sketches/black-titanium/agent-key.webp";
import tenderSieve from "@/assets/sketches/black-titanium/tender-sieve.webp";
import automationCables from "@/assets/sketches/black-titanium/automation-cables.webp";
import knowledgeBookKey from "@/assets/sketches/black-titanium/knowledge-book-key.webp";
import readyAgentsMultitool from "@/assets/sketches/black-titanium/ready-agents-multitool.webp";
import auditLeakingPipe from "@/assets/sketches/black-titanium/audit-leaking-pipe.webp";
import task from "@/assets/sketches/black-titanium/task.webp";
import routing from "@/assets/sketches/black-titanium/routing.webp";
import automation from "@/assets/sketches/black-titanium/automation-silver.webp";
import products from "@/assets/sketches/black-titanium/products-silver.webp";
import agents from "@/assets/sketches/black-titanium/agents.webp";
import audit from "@/assets/sketches/black-titanium/audit.webp";

const sketches = {
  agentJack: {src: agentJack, width: 608, height: 478},
  agentStamp: {src: agentStamp, width: 266, height: 186},
  hermesPlanner: {src: hermesPlanner, width: 257, height: 182},
  agentKey: {src: agentKey, width: 313, height: 120},
  tenderSieve: {src: tenderSieve, width: 839, height: 790},
  automationCables: {src: automationCables, width: 860, height: 372},
  knowledgeBookKey: {src: knowledgeBookKey, width: 469, height: 425},
  readyAgentsMultitool: {src: readyAgentsMultitool, width: 458, height: 365},
  auditLeakingPipe: {src: auditLeakingPipe, width: 443, height: 457},
  automation: {src: automation, width: 660, height: 365},
  products: {src: products, width: 660, height: 403},
  agents: {src: agents, width: 620, height: 440},
  routing: {src: routing, width: 780, height: 520},
  task: {src: task, width: 780, height: 363},
  audit: {src: audit, width: 660, height: 417},
} as const;
export type BrandSketchName = keyof typeof sketches;

// Decorative artwork only. The actual content, icons and actions stay in HTML.
export default function BrandSketch({name,className="",tone}:{name:BrandSketchName;className?:string;tone?:"graphite"|"silver"}) {
  const {src,width,height}=sketches[name];
  return <img data-bt-sketch={name} data-sketch-tone={tone ?? (name === "automation" || name === "products" ? "silver-original" : "graphite-original")} className={className} src={src} width={width} height={height} alt="" aria-hidden="true" decoding="async"/>;
}
