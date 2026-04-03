import { Person, TreePerson } from "@/types/person";

function sortByCreatedAt(a: Person, b: Person) {
  return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
}

export function getChildren(personId: string, persons: Person[]): Person[] {
  return persons.filter((person) => person.parentId === personId);
}

export function getRootPersons(persons: Person[]): Person[] {
  const ids = new Set(persons.map((p) => p.id));
  return persons.filter((person) => !person.parentId || !ids.has(person.parentId));
}

export function buildTree(persons: Person[]): TreePerson[] {
  const map = new Map<string, TreePerson>();
  persons.forEach((person) => {
    map.set(person.id, { ...person, children: [] });
  });

  const roots: TreePerson[] = [];
  map.forEach((node) => {
    if (node.parentId && map.has(node.parentId)) {
      map.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  const sortRecursive = (nodes: TreePerson[]) => {
    nodes.sort(sortByCreatedAt);
    nodes.forEach((node) => sortRecursive(node.children));
  };

  sortRecursive(roots);
  return roots;
}

export function addPerson(person: Person, persons: Person[]): Person[] {
  return [...persons, person];
}

export function updatePerson(updated: Person, persons: Person[]): Person[] {
  return persons.map((person) => (person.id === updated.id ? updated : person));
}

export function deletePersonAndDescendants(personId: string, persons: Person[]): Person[] {
  const childrenMap = new Map<string, string[]>();
  persons.forEach((person) => {
    if (!person.parentId) return;
    const list = childrenMap.get(person.parentId) ?? [];
    list.push(person.id);
    childrenMap.set(person.parentId, list);
  });

  const toDelete = new Set<string>();
  const stack = [personId];
  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) continue;
    if (toDelete.has(current)) continue;
    toDelete.add(current);
    const kids = childrenMap.get(current) ?? [];
    kids.forEach((childId) => stack.push(childId));
  }

  // Alternative approach: keep descendants by setting their parentId to null.
  // For now we remove the selected node and all its descendants (simplest UX).
  return persons.filter((person) => !toDelete.has(person.id));
}
