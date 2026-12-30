import { useEffect, useRef, useState } from "react";
import MorphingGlyphCloud from "./OriginkitGlyphCloud";
import lockup from "../assets/oxidise-lockup.png";

const descriptionColor = "#FFE0C2";
const description = ".py to .rs\nTranspiler";

export function GlyphMorph({ animated }: { animated: boolean }) {
  const [showingDescription, setShowingDescription] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const logo = useRef<HTMLImageElement>(null);
  const motionEnabled = animated && !reduced;
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return <button type="button" className="glyph-trigger" onClick={() => setShowingDescription(showing => !showing)}
    aria-label={showingDescription ? "Switch to OXIDISE" : "Switch to .py to .rs Transpiler"}
    data-word={showingDescription ? "description" : "brand"}>
    {(motionEnabled || !showingDescription) && <img ref={logo} className="welcome-wordmark" src={lockup}
      width={1094} height={291} alt="" draggable={false} />}
    {motionEnabled
      ? <div className="glyph-cloud" aria-hidden="true">
          <MorphingGlyphCloud background="transparent" baseColor={descriptionColor} toggle={Number(showingDescription)}
            imageUnderlay={logo} settleText glyphSize={64} cloud={{ spacing: 28 }}
            mark={{ sourceA: "image", imageA: lockup, sourceB: "text", textB: description }} />
        </div>
      : showingDescription && <span className="glyph-word rust-word" aria-hidden="true" style={{ color: descriptionColor }}>{description}</span>}
  </button>;
}
