export default function AccountSectionSkeleton({ label }) {
  return (
    <div className="isol-skeleton" role="status" aria-label={label} aria-busy="true">
      <div className="isol-skeleton-line" />
      <div className="isol-skeleton-line" />
      <div className="isol-skeleton-line" />
    </div>
  );
}
