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
