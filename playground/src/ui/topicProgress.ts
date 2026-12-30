import {
  chapters,
  completedChapters,
  bookTopics,
  resolveSection,
} from "./chapters";
const lessonKey = "oxidise.book.sections.v1";
const confirmedKey = "oxidise.book.confirmed.v1";
const fallback = new Map<string, unknown[]>();
const lastChapter = "oxidise.book.selected.v1";
export function readList(key: string): unknown[] {
  if (fallback.has(key)) return fallback.get(key)!;
  try {
    const list = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}
function write(key: string, value: unknown[]) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    fallback.delete(key);
  } catch {
    fallback.set(key, value);
  }
}
export const temporary = () => fallback.size > 0;
export function readCompletedTopics() {
  // Import only old lessons with a real counterpart. Never interpret legacy
  // chapter numbers or individual quiz results as finished book chapters.
  const saved =
    fallback.has(lessonKey) || hasSavedBook()
      ? readList(lessonKey)
      : readList("oxidise.completed");
  return bookTopics
    .filter(
      (t) => saved.includes(t.id) || t.pairs.some((e) => saved.includes(e.id)),
    )
    .map((t) => t.id);
}
function hasSavedBook() {
  try {
    return localStorage.getItem(lessonKey) != null;
  } catch {
    return false;
  }
}
export const readAll = readCompletedTopics;
export const confirmations = () =>
  readList(confirmedKey).filter((v): v is number => typeof v === "number");
export function saveConfirmed(next: number[]) {
  write(confirmedKey, completedChapters(readAll(), next));
}
export function saveTopicCompletion(id: string, complete: boolean) {
  const ids = new Set(readCompletedTopics());
  const section = resolveSection(id);
  if (!section) return [...ids];
  if (complete) ids.add(section.id);
  else ids.delete(section.id);
  write(lessonKey, [...ids]);
  if (!complete) saveConfirmed(confirmations());
  return [...ids];
}
let selected = 0;
export function remember(n: number) {
  selected = n;
  try {
    sessionStorage.setItem(lastChapter, String(n));
  } catch {}
}
export function previousChapter() {
  try {
    return Number(sessionStorage.getItem(lastChapter)) || selected;
  } catch {
    return selected;
  }
}
