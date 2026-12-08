import {
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { ArrowUpRight, Info, X } from "lucide-react";
export function Button({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`button ${className}`} {...props}>
      {children}
    </button>
  );
}
export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
export function Metric({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}
export function EmptyState({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-symbol">
        <ArrowUpRight size={25} />
      </div>
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
export function Skeleton() {
  return (
    <div
      aria-label="Loading facilities"
      role="status"
      className="skeleton-stack"
    >
      {[1, 2, 3].map((n) => (
        <div className="skeleton" key={n} />
      ))}
    </div>
  );
}
export function Tooltip({ text }: { text: string }) {
  return (
    <span className="tooltip" tabIndex={0} aria-label={text}>
      <Info size={14} />
      <span role="tooltip">{text}</span>
    </span>
  );
}
export function Dialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="dialog-title">
        <h2>Built on evidence.</h2>
        <Button aria-label="Close dialog" onClick={onClose}>
          <X size={18} />
        </Button>
      </div>
      <p>
        WasteLink connects industrial data, material compatibility and transport
        analysis to help identify potential resource exchanges.
      </p>
      <p>
        This is the Sprint 0 foundation. Development fixtures are synthetic.
        Financial, environmental and matching results are not yet available.
      </p>
      <Badge tone="teal">Foundation · Sprint 0</Badge>
    </dialog>
  );
}
export function ComparisonChart() {
  return (
    <figure
      className="comparison-chart"
      aria-label="Comparison chart awaiting validated scenario data"
    >
      <div className="chart-grid">
        <span>Baseline</span>
        <div />
        <span>Proposed</span>
        <div />
      </div>
      <figcaption>Chart preview · no calculation data</figcaption>
    </figure>
  );
}
