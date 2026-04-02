import type { AuditEvent, User } from "@shared/domain";
import { Card } from "@/components/ui/card";
import { formatRelative } from "@/lib/format";

interface ActivityTimelineProps {
  events: AuditEvent[];
  users: User[];
}

export const ActivityTimeline = ({ events, users }: ActivityTimelineProps) => (
  <Card className="space-y-4">
    <div>
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Audit trail</p>
      <h3 className="font-heading text-2xl">Recent updates and review actions</h3>
    </div>
    <div className="space-y-3">
      {events.map((event) => {
        const actor = users.find((item) => item.id === event.actorId);

        return (
          <div key={event.id} className="flex gap-4 rounded-[26px] border border-white/10 bg-white/[0.03] p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] font-semibold">
              {actor?.initials ?? "AI"}
            </div>
            <div className="space-y-1">
              <p className="text-sm">
                <span className="font-semibold">{actor?.name ?? "System"}</span> {event.summary}
              </p>
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                {event.action} • {formatRelative(event.timestamp)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  </Card>
);
