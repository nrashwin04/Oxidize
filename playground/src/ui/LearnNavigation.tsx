import type { ReactNode } from "react";

export function LearnNavigation({ library = false, onReselect, children }: {
  library?: boolean;
  onReselect: () => void;
  children: ReactNode;
}) {
  return (
    <div className="route-tabs" role="navigation" aria-label="Learn Rust">
      <div className="learn-destinations">
        <button
          aria-current={library ? undefined : "page"}
          onClick={() => library ? location.hash = "/learn" : onReselect()}
        >
          Roadmap
        </button>
        <button
          aria-current={library ? "page" : undefined}
          onClick={() => library ? onReselect() : location.hash = "/library"}
        >
          Example library
        </button>
      </div>
      {children}
    </div>
  );
}
