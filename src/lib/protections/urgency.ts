/** Urgency accent for days-left and progress bars. */
export type UrgencyLevel = "urgent" | "soon" | "comfortable" | "closed";

export function getUrgencyLevel(daysLeft: number, closed: boolean): UrgencyLevel {
  if (closed || daysLeft < 0) return "closed";
  if (daysLeft <= 5) return "urgent";
  if (daysLeft <= 14) return "soon";
  return "comfortable";
}

export function urgencyDotClass(level: UrgencyLevel): string {
  switch (level) {
    case "urgent":
      return "bg-receipt";
    case "soon":
      return "bg-amber";
    case "comfortable":
      return "bg-sage";
    default:
      return "bg-hairline";
  }
}

export function urgencyTextClass(level: UrgencyLevel): string {
  switch (level) {
    case "urgent":
      return "text-receipt";
    case "soon":
      return "text-amber";
    case "comfortable":
      return "text-sage";
    default:
      return "text-clay";
  }
}

export function urgencyBorderClass(level: UrgencyLevel): string {
  switch (level) {
    case "urgent":
      return "border-receipt";
    case "soon":
      return "border-amber";
    case "comfortable":
      return "border-sage";
    default:
      return "border-clay";
  }
}

export function formatDaysLeft(daysLeft: number): string {
  if (daysLeft < 0) return "Closed";
  if (daysLeft <= 99) return `${daysLeft}d`;
  if (daysLeft < 400) return `${Math.round(daysLeft / 30)}mo`;
  return `${(daysLeft / 365).toFixed(1)}y`;
}
