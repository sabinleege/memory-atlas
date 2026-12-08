import { BadgeCheck } from "lucide-react";

export function VerifiedBadge({ label = "Verified by Mudaheranwa moderators" }: { label?: string }) {
  return (
    <span title={label} aria-label={label} className="inline-flex shrink-0 items-center text-primary">
      <BadgeCheck size={16} strokeWidth={2.2} />
    </span>
  );
}
