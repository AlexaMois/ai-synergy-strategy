import { useId, useLayoutEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import "./process-flow-diagram.css";

export type ProcessFlowNode = {
  id: string;
  title: string;
  detail?: string;
  value?: number;
  icon: LucideIcon;
  tone?: "ink" | "steel" | "selected" | "pending" | "excluded";
};

type ProcessFlowOutcome = ProcessFlowNode & { sources: readonly string[] };

type Props = {
  label: string;
  stages: readonly ProcessFlowNode[];
  branches: readonly ProcessFlowNode[];
  outcomes: readonly ProcessFlowOutcome[];
};

export default function ProcessFlowDiagram({ label, stages, branches, outcomes }: Props) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState({ width: 0, height: 0, paths: [] as { from: string; to: string; d: string }[] });

  useLayoutEffect(() => {
    const chart = ref.current;
    if (!chart) return;
    const measure = () => {
      const area = chart.getBoundingClientRect();
      const nodes = new Map([...chart.querySelectorAll<HTMLElement>("[data-flow-node]")].map(el => {
        const r = el.getBoundingClientRect();
        const y = r.top - area.top;
        const x = r.left - area.left;
        return [el.dataset.flowNode, { x, y, right: x + r.width, middle: y + r.height / 2, center: x + r.width / 2, bottom: y + r.height }];
      }));
      const get = (node: ProcessFlowNode) => nodes.get(node.id)!;
      const last = get(stages[stages.length - 1]);
      const paths = stages.slice(1).map((node, i) => {
        const from = get(stages[i]), to = get(node);
        if (Math.abs(from.y - to.y) < 1) {
          return { from: stages[i].id, to: node.id, d: `M ${from.right} ${from.middle} H ${(from.right + to.x) / 2} V ${to.middle} H ${to.x - 2}` };
        }
        const joint = (from.bottom + to.y) / 2;
        return { from: stages[i].id, to: node.id, d: `M ${from.center} ${from.bottom} V ${joint} H ${to.center} V ${to.y - 2}` };
      });
      const stacked = get(branches[0]).y !== get(branches[1]).y;
      const left = get(branches[0]).x / 2;
      const branchBottom = Math.max(...branches.map(node => get(node).bottom));
      const outcomeTop = get(outcomes[0]).y;
      const space = outcomeTop - branchBottom;
      for (const node of branches) {
        const at = get(node);
        const d = stacked
          ? `M ${last.center} ${last.bottom} v 13 H ${left} V ${at.middle} H ${at.x - 2}`
          : `M ${last.center} ${last.bottom} V ${(last.bottom + at.y) / 2} H ${at.center} V ${at.y - 2}`;
        paths.push({ from: stages[stages.length - 1].id, to: node.id, d });
      }
      outcomes.forEach((node, index) => {
        const at = get(node);
        const track = branchBottom + space * (index + 1) / (outcomes.length + 1);
        const rail = area.width - left - 4 + index * 8;
        for (const source of node.sources) {
          const from = nodes.get(source)!;
          const d = stacked
            ? `M ${from.right} ${from.middle} H ${rail} V ${at.middle} H ${at.right + 2}`
            : `M ${from.center} ${from.bottom} V ${track} H ${at.center} V ${at.y - 2}`;
          paths.push({ from: source, to: node.id, d });
        }
      });
      setGeometry({ width: area.width, height: area.height, paths });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(chart);
    chart.querySelectorAll("[data-flow-node]").forEach(node => observer.observe(node));
    measure();
    return () => observer.disconnect();
  }, [stages, branches, outcomes]);

  const render = ({ id, title, detail, value, icon: Icon, tone }: ProcessFlowNode) => (
    <li key={id} data-flow-node={id} className={`process-flow-node ${tone ?? ""}`}>
      <Icon size={22} aria-hidden="true" />
      <div>
        {value !== undefined && <span className="bt-display-number process-flow-number">{value}</span>}
        <strong>{title}</strong>
        {detail && <p>{detail}</p>}
      </div>
    </li>
  );

  return (
    <figure className="process-flow" aria-label={label}>
      <div className="process-flow-chart" ref={ref}>
        <svg aria-hidden="true" viewBox={`0 0 ${geometry.width || 1} ${geometry.height || 1}`}>
          <defs><marker id={id + "-arrow"} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M 1 1 L 7 4 L 1 7" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </marker></defs>
          {geometry.paths.map(({ from, to, d }) => <path key={from + "-" + to} data-flow-from={from} data-flow-to={to} d={d} fill="none" stroke="currentColor" strokeWidth="1.5" markerEnd={`url(#${id}-arrow)`} />)}
        </svg>
        <ol className="process-flow-stages" aria-label="Этапы проверки">{stages.map(render)}</ol>
        <ul className="process-flow-branches" aria-label="Три результата отбора">{branches.map(render)}</ul>
        <ul className="process-flow-outcomes" aria-label="Параллельные сценарии после отбора">{outcomes.map(render)}</ul>
      </div>
      {outcomes.length > 1 && <figcaption>Пунктир ведёт к пятничному контролю качества.</figcaption>}
    </figure>
  );
}
