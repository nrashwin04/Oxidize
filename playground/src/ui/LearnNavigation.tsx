import type { ReactNode } from "react";
import { TabIndicator } from "../components/ui/animated-tabs";

export function LearnNavigation({ library = false, onReselect, children }: {
  library?: boolean;
  onReselect: () => void;
  children: ReactNode;
}) {
  return (
    <div className="route-tabs" role="navigation" aria-label="Learn Rust">
      <div className="learn-destinations sliding-buttons">
        <button
          aria-current={library ? undefined : "page"}
          onClick={() => library ? location.hash = "/learn" : onReselect()}
        >
          Roadmap
          {!library && <TabIndicator group="learn" />}
        </button>
        <button
          aria-current={library ? "page" : undefined}
          onClick={() => library ? onReselect() : location.hash = "/library"}
        >
          Example library
          {library && <TabIndicator group="learn" />}
        </button>
      </div>
      {children}
    </div>
  );
}
