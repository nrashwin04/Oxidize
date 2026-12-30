import {
  useEffect,
  useLayoutEffect,
  useRef,
  useImperativeHandle,
  type Ref,
} from "react";
import { monaco, editorTheme } from "./setup";
import type { Diagnostic, Position, Side, Span } from "../engine/types";

import { attachLens } from "./lens";
export interface EditorActions {
  fix: () => void;
  goTo: (p: Position) => void;
}
type Props = {
  actions?: Ref<EditorActions>;
  lens?: boolean;
  revealError?: () => void;
  onFix?: () => void;
  side: Side;
  text: string;
  fontSize: number;
  active?: Span;
  diagnostic?: Diagnostic;
  onChange?: (text: string) => void;
  onSelect: (side: Side, position: Position) => void;
};
export function CodePane(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const latest = useRef(props);
  latest.current = props;
  const { side, text, active, diagnostic, fontSize } = props;
  useImperativeHandle(
    props.actions,
    () => ({
      goTo(p) {
        const ed = editor.current!;
        ed.setPosition({ lineNumber: p.line, column: p.column });
        ed.revealLineInCenterIfOutsideViewport(p.line);
        ed.focus();
      },
      fix() {
        const { text, diagnostic, onFix } = latest.current;
        const hint = diagnostic?.hint;
        const ed = editor.current!;
        if (!hint || ed.getValue() !== text) return;
        const { line, column } = hint.at;
        ed.pushUndoStop();
        ed.executeEdits("error-lens", [
          {
            range: new monaco.Range(line, column, line, column),
            text: hint.insert,
            forceMoveMarkers: true,
          },
        ]);
        ed.pushUndoStop();
        ed.setPosition({
          lineNumber: line,
          column: column + hint.insert.length,
        });
        ed.revealLineInCenterIfOutsideViewport(line);
        ed.focus();
        onFix?.();
      },
    }),
    [],
  );
  useLayoutEffect(() => {
    const instance = monaco.editor.create(host.current!, {
      value: text,
      language: side,
      ariaLabel: side === "python" ? "Python source" : "Generated Rust",
      theme: editorTheme(),
      readOnly: side === "rust",
      domReadOnly: side === "rust",
      automaticLayout: true,
      fontFamily: '"JetBrains Mono Variable", Consolas, monospace',
      fontLigatures: "'zero' 1",
      wordWrap: "on",
      wrappingIndent: "same",
      scrollbar: {
        horizontal: "hidden",
        vertical: "auto",
        verticalScrollbarSize: 9,
        horizontalScrollbarSize: 9,
        alwaysConsumeMouseWheel: false,
      },
      fontSize,
      lineHeight: fontSize + 11,
      minimap: { enabled: false },
      padding: { top: 14, bottom: 14 },
      lineNumbersMinChars: 4,
      lineDecorationsWidth: 19,
      renderLineHighlight: "none",
      folding: false,
      contextmenu: true,
      scrollBeyondLastLine: false,
      bracketPairColorization: { enabled: false },
      occurrencesHighlight: "off",
      selectionHighlight: false,
      guides: { bracketPairs: false, indentation: false },
      renderWhitespace: "none",
      tabSize: 4,
      insertSpaces: true,
      overviewRulerLanes: 0,
      hideCursorInOverviewRuler: true,
      overviewRulerBorder: false,
      glyphMargin: false,
      stickyScroll: { enabled: false },
      wordBasedSuggestions: "off",
      quickSuggestions: false,
    });
    editor.current = instance;
    const model = instance.getModel()!;
    model.setEOL(monaco.editor.EndOfLineSequence.LF);
    const report = (p: monaco.IPosition) =>
      latest.current.onSelect(side, { line: p.lineNumber, column: p.column });
    instance.onDidChangeModelContent(() => {
      const value = instance.getValue();
      if (value !== latest.current.text) latest.current.onChange?.(value);
    });
    instance.onDidChangeCursorPosition((e) => {
      if (e.reason !== monaco.editor.CursorChangeReason.ContentFlush)
        report(e.position);
    });
    instance.onMouseDown((e) => {
      if (e.target.position) report(e.target.position);
    });
    return () => {
      instance.dispose();
      model.dispose();
    };
  }, [side]);
  useLayoutEffect(() => {
    const ed = editor.current!;
    if (ed.getValue() !== text) {
      const old = ed.saveViewState();
      ed.setValue(text);
      if (side === "rust") ed.restoreViewState(old);
    }
  }, [text, side]);
  useEffect(
    () =>
      editor.current!.updateOptions({ fontSize, lineHeight: fontSize + 11 }),
    [fontSize],
  );
  useEffect(() => {
    const ed = editor.current!;
    const marks = ed.createDecorationsCollection();
    if (active) {
      const { start, end } = active;
      marks.set([
        {
          range: new monaco.Range(
            start.line,
            start.column,
            end.line,
            end.column,
          ),
          options: {
            isWholeLine: true,
            className: "linked-line",
            linesDecorationsClassName: "linked-gutter",
            lineNumberClassName: "linked-number",
          },
        },
      ]);
      if (!ed.hasTextFocus())
        ed.revealLineInCenterIfOutsideViewport(start.line);
    }
    return () => marks.clear();
  }, [active]);
  useEffect(() => {
    monaco.editor.setModelMarkers(
      editor.current!.getModel()!,
      "oxidize",
      diagnostic
        ? [
            {
              severity: monaco.MarkerSeverity.Error,
              message: diagnostic.message,
              startLineNumber: diagnostic.span.start.line,
              startColumn: diagnostic.span.start.column,
              endLineNumber: diagnostic.span.end.line,
              endColumn: diagnostic.span.end.column,
            },
          ]
        : [],
    );
  }, [diagnostic]);
  useLayoutEffect(() => {
    if (props.lens && diagnostic) {
      return attachLens(editor.current!, diagnostic, () =>
        latest.current.revealError?.(),
      );
    }
  }, [props.lens, diagnostic, fontSize]);
  return <div className="editor" data-editor={side} ref={host} />;
}
