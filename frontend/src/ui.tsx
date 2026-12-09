import { t } from "./i18n";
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
      aria-label={t("Loading facilities")}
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
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    opener.current ??= document.activeElement as HTMLElement | null;
    const dialog = ref.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
      opener.current?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="about-dialog-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="dialog-title">
        <h2 id="about-dialog-title">{t("Built on evidence.")}</h2>
        <Button aria-label={t("Close dialog")} onClick={onClose}>
          <X size={18} />
        </Button>
      </div>
      <p>
        {t(
          "WasteLink connects industrial data, material compatibility and transport analysis to help identify potential resource exchanges.",
        )}
      </p>
      <p>
        {t(
          "The live pilot shows sourced facilities and low-confidence research leads. Calculations use explicit scenario assumptions and configured road data. Missing inputs remain unknown; development fixtures are synthetic.",
        )}
      </p>
      <Badge tone="teal">{t("Live pilot · research leads")}</Badge>
    </dialog>
  );
}
export function ComparisonChart() {
  return (
    <figure
      className="comparison-chart"
      aria-label={t("Comparison chart awaiting validated scenario data")}
    >
      <div className="chart-grid">
        <span>{t("Baseline")}</span>
        <div />
        <span>{t("Proposed")}</span>
        <div />
      </div>
      <figcaption>{t("Chart preview \u00B7 no calculation data")}</figcaption>
    </figure>
  );
}
