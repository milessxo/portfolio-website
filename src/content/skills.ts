import type { Skill } from "@/types/content";

export const skills: Skill[] = [
  ["JavaScript", "Language", "JS"], ["Python", "Language", "PY"],
  ["React", "Frontend", "RE"], ["React Native", "Mobile", "RN"],
  ["Node.js", "Backend", "NO"], ["Express", "Backend", "EX"],
  ["HTML", "Frontend", "HT"], ["CSS", "Frontend", "CS"],
  ["MySQL", "Data", "MY"], ["SQL", "Data", "SQ"],
  ["MongoDB", "Data", "MO"], ["Mongoose", "Data", "MG"],
  ["Firebase", "Platform", "FB"], ["Figma", "Design", "FI"],
  ["Adobe Illustrator", "Design", "AI"],
].map(([name, category, glyph]) => ({ name, category, glyph }));

export const skillGroups = [
  {
    name: "Interface and visual design",
    intro: "Shape, hierarchy, and visual systems for digital products.",
    items: ["Figma", "Adobe Illustrator", "HTML", "CSS"],
  },
  {
    name: "Frontend development",
    intro: "Responsive interfaces that keep the interaction clear and useful.",
    items: ["JavaScript", "React", "React Native"],
  },
  {
    name: "Backend and data",
    intro: "The product logic, APIs, and data layers behind the interface.",
    items: ["Node.js", "Express", "Python", "MySQL", "SQL", "MongoDB", "Mongoose"],
  },
  {
    name: "Platforms and tools",
    intro: "Practical services that help ideas become working products.",
    items: ["Firebase"],
  },
] as const;
