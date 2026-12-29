export default function Loading() {
  return (
      <main className="dashboard-main dashboard-loading" aria-busy="true" aria-label="Loading creator dashboard">
        <span className="sr-only" role="status">Loading creator dashboard…</span>
        <div className="dashboard-heading">
          <div>
            <div className="dashboard-skeleton dashboard-skeleton-title" />
            <div className="dashboard-skeleton dashboard-skeleton-copy" />
          </div>
        </div>
        <section className="dashboard-stats" aria-hidden="true">
          {[0, 1, 2, 3].map((card) => (
            <div className="dashboard-panel dashboard-skeleton dashboard-skeleton-stat" key={card} />
          ))}
        </section>
        <div className="dashboard-panel dashboard-skeleton dashboard-skeleton-chart" aria-hidden="true" />
        <div className="dashboard-lower-grid">
          <div className="dashboard-panel dashboard-skeleton dashboard-skeleton-panel" aria-hidden="true" />
          <div className="dashboard-panel dashboard-skeleton dashboard-skeleton-panel" aria-hidden="true" />
        </div>
      </main>
  );
}
