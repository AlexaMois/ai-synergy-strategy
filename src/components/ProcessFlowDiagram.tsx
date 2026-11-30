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

type Props = {
  label: string;
  stages: readonly ProcessFlowNode[];
  branches: readonly ProcessFlowNode[];
  outcomes: readonly ProcessFlowNode[];
};

export default function ProcessFlowDiagram({ label, stages, branches, outcomes }: Props) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState({ width: 0, height: 0, paths: [] as string[] });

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
      const firstOutcome = get(outcomes[0]);
      const paths = [stages, outcomes].flatMap(row => row.slice(1).map((node, i) => {
        const from = get(row[i]), to = get(node);
        if (Math.abs(from.y - to.y) < 1) {
          return `M ${from.right} ${from.middle} H ${(from.right + to.x) / 2} V ${to.middle} H ${to.x - 2}`;
        }
        const joint = (from.bottom + to.y) / 2;
        return `M ${from.center} ${from.bottom} V ${joint} H ${to.center} V ${to.y - 2}`;
      }));
      const stacked = get(branches[0]).y !== get(branches[1]).y;
      if (stacked) {
        const left = get(branches[0]).x / 2;
        const right = area.width - left;
        paths.push(...branches.map(node => {
          const at = get(node);
          return `M ${last.center} ${last.bottom} v 13 H ${left} V ${at.middle} H ${at.x - 2}`;
        }), ...branches.map(node => {
          const at = get(node);
          return `M ${at.right} ${at.middle} H ${right} V ${firstOutcome.y - 13} H ${firstOutcome.center} V ${firstOutcome.y - 2}`;
        }));
      } else {
        paths.push(...branches.map(node => {
          const at = get(node);
          return `M ${last.center} ${last.bottom} V ${(last.bottom + at.y) / 2} H ${at.center} V ${at.y - 2}`;
        }), ...branches.map(node => {
          const at = get(node);
          return `M ${at.center} ${at.bottom} V ${(at.bottom + firstOutcome.y) / 2} H ${firstOutcome.center} V ${firstOutcome.y - 2}`;
        }));
      }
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
          {geometry.paths.map((path, i) => <path key={i} d={path} fill="none" stroke="currentColor" strokeWidth="1.5" markerEnd={`url(#${id}-arrow)`} />)}
        </svg>
        <ol className="process-flow-stages" aria-label="Этапы проверки">{stages.map(render)}</ol>
        <ul className="process-flow-branches" aria-label="Три результата отбора">{branches.map(render)}</ul>
        <ol className="process-flow-stages" aria-label="Проверка результатов и решение">{outcomes.map(render)}</ol>
      </div>
    </figure>
  );
}
