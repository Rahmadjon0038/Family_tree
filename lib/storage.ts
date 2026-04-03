import { Person } from "@/types/person";

export const STORAGE_KEY = "family-tree-persons";

export function getDemoPersons(): Person[] {
  const now = new Date().toISOString();
  return [
    {
      id: "p1",
      fullName: "Rustam Karimov",
      gender: "male",
      birthDate: "1955-03-14",
      photoUrl: "",
      note: "Bobo, oilaning asoschisi.",
      parentId: null,
      spouseId: "p5",
      secondParentId: null,
      createdAt: now,
    },
    {
      id: "p5",
      fullName: "Maftuna Karimova",
      gender: "female",
      birthDate: "1958-01-20",
      photoUrl: "",
      note: "Buvijon.",
      parentId: null,
      spouseId: "p1",
      secondParentId: null,
      createdAt: now,
    },
    {
      id: "p2",
      fullName: "Aziza Karimova",
      gender: "female",
      birthDate: "1978-08-02",
      photoUrl: "",
      note: "Katta farzand.",
      parentId: "p1",
      spouseId: null,
      secondParentId: null,
      createdAt: now,
    },
    {
      id: "p3",
      fullName: "Bekzod Karimov",
      gender: "male",
      birthDate: "1982-11-21",
      photoUrl: "",
      note: "O'rta farzand.",
      parentId: "p1",
      spouseId: null,
      secondParentId: null,
      createdAt: now,
    },
    {
      id: "p4",
      fullName: "Madina Karimova",
      gender: "female",
      birthDate: "2006-06-10",
      photoUrl: "",
      note: "Azizaning qizi.",
      parentId: "p2",
      spouseId: null,
      secondParentId: null,
      createdAt: now,
    },
  ];
}

export function loadPersons(): Person[] | null {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed as Person[];
  } catch {
    return null;
  }
}

export function savePersons(persons: Person[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persons));
}

export function resetPersons(): Person[] {
  const demo = getDemoPersons();
  savePersons(demo);
  return demo;
}
