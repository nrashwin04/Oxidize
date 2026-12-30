import { motion, useReducedMotion } from "motion/react";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import "./animated-tabs.css";

export function TabIndicator({ group }: { group: string }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      className="animated-tabs-indicator"
      layoutId={`${group}-indicator`}
      transition={reducedMotion ? { duration: 0 } : { type: "spring", duration: 0.25, bounce: 0.05 }}
    />
  );
}

type Tab<Id extends string> = {
  id: Id;
  label: string;
  icon?: ReactNode;
};

type AnimatedTabsProps<Id extends string> = {
  id: string;
  label: string;
  controls: string;
  tabs: readonly Tab<Id>[];
  activeTab?: Id;
  defaultTab?: Id;
  onChange?: (id: Id) => void;
  variant?: "underline" | "pill" | "segment";
  showIndicator?: boolean;
};

export function AnimatedTabs<Id extends string>({
  id,
  label,
  controls,
  tabs,
  activeTab,
  defaultTab,
  onChange,
  variant = "underline",
  showIndicator = true,
}: AnimatedTabsProps<Id>) {
  const [internalTab, setInternalTab] = useState(defaultTab);
  const selected = activeTab ?? internalTab ?? tabs[0]?.id;

  function select(tab: Id) {
    if (activeTab === undefined) setInternalTab(tab);
    onChange?.(tab);
  }

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = (index + 1) % tabs.length;
        break;
      case "ArrowLeft":
        next = (index + tabs.length - 1) % tabs.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = tabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const tab = tabs[next];
    select(tab.id);
    document.getElementById(`${id}-tab-${tab.id}`)?.focus();
  }

  return (
    <div className="animated-tabs" data-variant={variant} role="tablist" aria-label={label}>
      {tabs.map((tab, index) => {
        const isSelected = selected === tab.id;
        const showSelection = isSelected && showIndicator;
        return (
          <button
            key={tab.id}
            id={`${id}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-controls={controls}
            aria-selected={isSelected}
            tabIndex={isSelected ? 0 : -1}
            className={showSelection ? "active" : undefined}
            onClick={() => select(tab.id)}
            onKeyDown={(event) => moveFocus(event, index)}
          >
            {showSelection && <TabIndicator group={id} />}
            <span className="animated-tabs-label">
              {tab.icon}
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
