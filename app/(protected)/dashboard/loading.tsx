import { AppShell } from "@/components/workspace/app-shell";
import { DashboardSkeleton } from "@/components/workspace/page-skeletons";

export default function DashboardLoading() {
  return (
    <AppShell title='Overview'>
      <DashboardSkeleton />
    </AppShell>
  );
}
