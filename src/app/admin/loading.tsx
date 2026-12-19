export default function AdminDashboardLoading() {
  return (
    <div className="min-h-screen bg-surface-muted pb-20">
      {/* Admin Header Skeleton */}
      <div className="border-b border-white/10 bg-obsidian text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-2">
            <div className="h-3 w-56 animate-pulse rounded bg-white/15" />
            <div className="h-7 w-72 animate-pulse rounded-lg bg-white/20" />
            <div className="h-3 w-40 animate-pulse rounded bg-white/10" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-9 w-28 animate-pulse rounded-lg bg-white/10" />
            <div className="h-9 w-28 animate-pulse rounded-lg bg-white/10" />
            <div className="h-9 w-24 animate-pulse rounded-lg bg-red-500/20" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-7 sm:px-6">
        {/* Status Banner Skeleton */}
        <div className="mb-5 h-10 w-full animate-pulse rounded-xl bg-slate-200/80" />

        {/* Summary KPIs Skeleton */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="h-3 w-28 animate-pulse rounded bg-slate-200" />
              <div className="mt-2 h-7 w-14 animate-pulse rounded bg-slate-300" />
            </div>
          ))}
        </div>

        {/* Tabs Skeleton */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          {[140, 120, 128, 124, 150, 118, 142].map((width, idx) => (
            <div
              key={idx}
              style={{ width }}
              className="h-10 animate-pulse rounded-xl bg-slate-200"
            />
          ))}
        </div>

        {/* Main Workspace Skeleton */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-5" />
          <div className="space-y-4 lg:col-span-7">
            <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
