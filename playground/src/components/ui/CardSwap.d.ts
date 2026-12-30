import type { ComponentPropsWithoutRef, ForwardRefExoticComponent, ReactNode, RefAttributes } from "react";

export interface CardSwapHandle {
  next(): void;
  prev(): void;
}

interface CardSwapProps {
  children: ReactNode;
  label?: string;
  className?: string;
  width?: number;
  height?: number;
  cardDistance?: number;
  verticalDistance?: number;
  depth?: number;
  skewAmount?: number;
  visibleCards?: number;
  autoplay?: boolean;
  parallax?: number;
  hoverSpread?: number;
  intro?: boolean;
  reducedMotion?: boolean;
  extendedDrag?: boolean;
  onChange?: (index: number) => void;
  onCardClick?: (index: number) => void;
}

export const Card: ForwardRefExoticComponent<ComponentPropsWithoutRef<"div"> & RefAttributes<HTMLDivElement>>;
export default function CardSwap(props: CardSwapProps & RefAttributes<CardSwapHandle>): ReactNode;
