import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import CardSwap, { Card, type CardSwapHandle } from "../components/ui/CardSwap.jsx";

export type LearnCard = {
  id: string;
  title: string;
  lessonTitle?: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  group: string;
  description?: string;
  href: string;
  source: string;
  rust: string;
  pythonOutput: string;
};

export function LearnCardSwap({ cards, renderCard, onCompare, staticMotion }: {
  cards: LearnCard[];
  renderCard: (card: LearnCard, previewLines: number) => ReactNode;
  onCompare: (card: LearnCard) => void;
  staticMotion: boolean;
}) {
  const [active, setActive] = useState(0);
  const [available, setAvailable] = useState(0);
  const container = useRef<HTMLDivElement>(null);
  const deck = useRef<CardSwapHandle>(null);

  useLayoutEffect(() => {
    const element = container.current!;
    const measure = () => setAvailable(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  if (!available) return <div ref={container} className="learn-card-stack" />;

  const compact = available < 600;
  const multiple = cards.length > 1;
  const mobileGutter = multiple ? 108 : 30;
  const width = Math.min(940, Math.max(180, available - (compact ? mobileGutter : 238)));
  const previewLines = width < 480 ? 3 : compact ? 5 : 6;

  return <div ref={container} className="learn-card-stack">
    <CardSwap
      ref={deck}
      className="learn-swap"
      label="Example card stack"
      width={width}
      height={compact ? 365 : 390}
      cardDistance={compact ? 25 : 45}
      verticalDistance={compact ? 22 : 29}
      depth={compact ? 35 : 52}
      skewAmount={compact ? 0 : 2}
      visibleCards={compact ? 2 : 3}
      autoplay={false}
      intro={false}
      parallax={0}
      hoverSpread={0}
      reducedMotion={staticMotion}
      extendedDrag
      onCardClick={index => {
        if (index === active) onCompare(cards[index]);
      }}
      onChange={setActive}
    >
      {cards.map((card, index) => <Card key={card.id} className="learn-swap-card" aria-hidden={index !== active || undefined}>
        <div inert={index !== active}>{renderCard(card, previewLines)}</div>
      </Card>)}
    </CardSwap>
    {multiple && <>
      <button className="learn-swap-arrow learn-swap-prev" type="button" aria-label="Previous card" onClick={() => deck.current?.prev()}><ArrowLeft aria-hidden="true" /></button>
      <button className="learn-swap-arrow learn-swap-next" type="button" aria-label="Next card" onClick={() => deck.current?.next()}><ArrowRight aria-hidden="true" /></button>
    </>}
    <span className="learn-swap-position" role="status">{cards[active]?.title}, {active + 1} of {cards.length}</span>
  </div>;
}
