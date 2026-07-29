const styles: Record<string, string> = {
  DRAFT: "bg-panel2 text-muted border border-line",
  SENT: "bg-gold/15 text-gold border border-gold/40",
  APPROVED: "bg-green-500/15 text-green-400 border border-green-500/40",
  CHANGES_REQUESTED: "bg-red-500/15 text-red-400 border border-red-500/40",
};

const labels: Record<string, string> = {
  DRAFT: "Internal draft",
  SENT: "Awaiting client",
  APPROVED: "Approved",
  CHANGES_REQUESTED: "Changes requested",
};

export default function StatusBadge({ status }: { status: string }) {
  return <span className={`badge ${styles[status] ?? styles.DRAFT}`}>{labels[status] ?? status}</span>;
}
