import { AlertCircle, Inbox, RefreshCw } from "lucide-react";

export function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-label="Loading content" aria-busy="true" className="loading-skeleton">
      <span className="skeleton-line skeleton-heading" />
      {Array.from({ length: rows }, (_, index) => (
        <span className="skeleton-line" key={index} />
      ))}
    </div>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  description = "When you have something to show, it will appear here.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="feedback-state">
      <span className="feedback-icon"><Inbox size={20} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="feedback-state">
      <span className="feedback-icon feedback-error"><AlertCircle size={20} /></span>
      <h3>Something went wrong</h3>
      <p>We couldn&apos;t load this information. Please try again.</p>
      {onRetry && (
        <button className="button button-secondary" onClick={onRetry}>
          <RefreshCw size={14} /> Try again
        </button>
      )}
    </div>
  );
}
