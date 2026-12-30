import { download } from "./export";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Gallery, type Mode } from "../fleck/Fleck";
export type Page = "Settings" | "Downloads" | "Share";
export function Dialog({
  page,
  show,
  size,
  setSize,
  mode,
  setMode,
  rust,
  shareLink,
}: {
  page: Page;
  show: (p: Page | null) => void;
  size: number;
  setSize: (n: number) => void;
  mode: Mode;
  setMode: (mode: Mode) => void;
  rust: string;
  shareLink?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  function close() {
    ref.current?.close();
    show(null);
  }
  return (
    <dialog
      ref={ref}
      className={page === "Share" ? "control-dialog share-sheet" : page === "Settings" ? "control-dialog settings-dialog" : undefined}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={page}
    >
      <article>
        <div className="row">
          <h2>{page === "Share" ? "Share playground" : page}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {page === "Share" && (
          <>
            {shareLink ? (
              <>
                <div className="share-link-row">
                  <input
                    aria-label="Playground link"
                    title="Anyone with this link can read the Python source"
                    readOnly
                    value={shareLink}
                    onFocus={(e) => e.currentTarget.select()}
                  />
                  <button className="share-copy" aria-live="polite" onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(shareLink);
                      setCopyStatus("copied");
                    } catch {
                      setCopyStatus("failed");
                    }
                  }}>{copyStatus === "copied" ? "Link copied" : "Copy link"}</button>
                </div>
                {copyStatus === "failed" && <p role="status">Copy failed. Select and copy the link manually.</p>}
              </>
            ) : <p>This program exceeds the 6,000-byte sharing limit.</p>}
          </>
        )}
        {page === "Settings" && (
          <>
            <div className="settings-options">
              <div className="setting-row">
                <label htmlFor="editor-font-size">Editor font size</label>
                <div className="font-size-control">
                  <input
                    id="editor-font-size"
                    type="range"
                    min={12}
                    max={22}
                    value={size}
                    aria-valuetext={`${size} pixels`}
                    onChange={(e) => setSize(+e.target.value)}
                  />
                  <output htmlFor="editor-font-size">{size} px</output>
                </div>
              </div>
              <div className="setting-row">
                <label htmlFor="fleck-motion">Fleck</label>
                <select id="fleck-motion" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
                  <option value="animated">Animated</option>
                  <option value="static">Static</option>
                  <option value="hidden">Hidden</option>
                </select>
              </div>
            </div>
            <section className="settings-animation" aria-labelledby="animation-library">
              <h3 id="animation-library">Animation library</h3>
              <Gallery />
              <p>Reduced motion follows your device settings.</p>
            </section>
          </>
        )}
        {page === "Downloads" && rust && (
          <>
            <button className="lesson" onClick={() => download(rust)}>
              Download Rust
            </button>
            <button className="lesson" onClick={() => download(rust, true)}>
              Download Cargo project
            </button>
          </>
        )}
      </article>
    </dialog>
  );
}
