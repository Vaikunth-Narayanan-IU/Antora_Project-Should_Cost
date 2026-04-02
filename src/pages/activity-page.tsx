import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ActivityTimeline } from "@/components/activity/activity-timeline";
import { LoadingPanel } from "@/components/shared/loading-panel";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";

export const ActivityPage = () => {
  const query = useQuery({ queryKey: ["activity"], queryFn: api.activity });

  if (query.isLoading) {
    return <LoadingPanel />;
  }

  if (!query.data) {
    return null;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Activity feed"
        title="Version changes, approvals, comments, and AI review actions"
        description="Use the audit trail to understand what changed, who changed it, and which review events shifted the cost plan."
        meta={["Version history", "Approvals", "Comments"]}
      />

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <ActivityTimeline events={query.data.events} users={query.data.users} />
        <Card className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Recent comments</p>
            <h3 className="font-heading text-2xl">Review notes</h3>
          </div>
          <div className="space-y-3">
            {query.data.comments.map((comment) => {
              const author = query.data.users.find((user) => user.id === comment.authorId);
              return (
                <div key={comment.id} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-sm">{comment.body}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                    {author?.name}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
};
