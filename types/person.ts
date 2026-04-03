export type Gender = "male" | "female";

export interface Person {
  id: string;
  fullName: string;
  gender: Gender;
  birthDate: string;
  photoUrl?: string;
  note?: string;
  parentId: string | null;
  spouseId?: string | null;
  spouseSide?: "top" | "right" | "bottom" | "left" | null;
  secondParentId?: string | null;
  x?: number;
  y?: number;
  createdAt: string;
}

export interface TreePerson extends Person {
  children: TreePerson[];
}
