import * as monaco from "monaco-editor/esm/vs/editor/editor.api";
import EditorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import "monaco-editor/esm/vs/editor/contrib/clipboard/browser/clipboard";
import "monaco-editor/esm/vs/editor/contrib/find/browser/findController";
import "monaco-editor/esm/vs/editor/contrib/bracketMatching/browser/bracketMatching";
import "monaco-editor/esm/vs/editor/contrib/linesOperations/browser/linesOperations";
import "monaco-editor/esm/vs/editor/contrib/comment/browser/comment";
(self as any).MonacoEnvironment = { getWorker: () => new EditorWorker() };

for (const id of ["python", "rust"]) {
  monaco.languages.register({ id });
  monaco.languages.setLanguageConfiguration(id, {
    comments: { lineComment: id === "python" ? "#" : "//" },
    brackets: [
      ["(", ")"],
      ["[", "]"],
      ["{", "}"],
    ],
    autoClosingPairs: ["()", "[]", "{}", '""', "''"].map((s) => ({
      open: s[0],
      close: s[1],
    })),
  });
  monaco.languages.setMonarchTokensProvider(id, {
    tokenPostfix: "." + id,
    keywords: (id === "python"
      ? "from import as if else for while in not and or True False None return yield class def pass async await try except with break continue lambda"
      : "fn let mut return if else for while in true false use pub struct impl match as"
    ).split(" "),
    types: "list str bool int float i64 f64 Vec String usize".split(" "),
    tokenizer: {
      root: [
        [id === "python" ? /#.*/ : /\/\/.*/, "comment"],
        [/"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?/, "string"],
        [/\d+(?:\.\d+)?(?:[eE][+-]?\d+)?(?:i64|f64)?/, "number"],
        [
          /[a-zA-Z_]\w*!?(?=\s*[(\[])/,
          {
            cases: {
              "@types": "type",
              "@keywords": "keyword",
              "@default": "function",
            },
          },
        ],
        [
          /[a-zA-Z_]\w*/,
          {
            cases: {
              "@types": "type",
              "@keywords": "keyword",
              "@default": "identifier",
            },
          },
        ],
        [/[=+\-*/&><:]+/, "operator"],
      ],
    },
  });
}
monaco.editor.defineTheme("oxide", {
  base: "vs-dark",
  inherit: false,
  colors: {
    "editor.background": "#202B39",
    "editor.foreground": "#ABB2BF",
    "editorLineNumber.foreground": "#737D90",
    "editorLineNumber.activeForeground": "#D7DBE3",
    "editor.selectionBackground": "#465164",
    "editorCursor.foreground": "#FF9852",
    "editorGutter.background": "#282C34",
    "editorError.foreground": "#E06C75",
    "editorWidget.background": "#21252B",
    "editorWidget.border": "#3E4451",
  },
  rules: [
    { token: "comment", foreground: "9AA8BA" },
    { token: "string", foreground: "A7D59C" },
    ...Object.entries({
      "identifier.python": "65B5FF",
      "function.python": "FFD75A",
      "number.python": "FFD75A",
      "keyword.python": "FFD75A",
      "type.python": "A0D4FF",
      "operator.python": "DAE3EF",
      "identifier.rust": "FFC096",
      "keyword.rust": "FF895B",
      "type.rust": "FFB591",
      "function.rust": "FF9167",
      "number.rust": "FFC096",
      "operator.rust": "E4D5D1",
    }).map(([token, foreground]) => ({ token, foreground })),
  ],
});
monaco.editor.defineTheme("oxide-light", {
  base: "vs",
  inherit: true,
  colors: {
    "editor.foreground": "#192d43",
    "editor.selectionBackground": "#b7d9fa",
    "editorCursor.foreground": "#a13c12",
    "editorError.foreground": "#ad2142",
  },
  rules: [
    { token: "comment", foreground: "526379" },
    { token: "string", foreground: "146337" },
    { token: "identifier.python", foreground: "10549a" },
    { token: "identifier.rust", foreground: "913810" },
    { token: "function.python", foreground: "734007" },
    { token: "function.rust", foreground: "913810" },
    { token: "keyword", foreground: "78318c" },
    { token: "type", foreground: "006470" },
    { token: "number", foreground: "814c04" },
    { token: "operator", foreground: "192d43" },
  ],
});
export const editorTheme = () => document.documentElement.dataset.theme === "light" ? "oxide-light" : "oxide";
const themeObserver = new MutationObserver(() => monaco.editor.setTheme(editorTheme()));
themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });
if (import.meta.hot) import.meta.hot.dispose(() => themeObserver.disconnect());
document.fonts.ready.then(() => monaco.editor.remeasureFonts());
export { monaco };
