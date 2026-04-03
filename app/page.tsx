"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import Header from "@/components/Header";
import PersonFormModal, { PersonFormValues } from "@/components/PersonFormModal";
import PersonCard from "@/components/PersonCard";
import { Person } from "@/types/person";
import { addPerson, deletePersonAndDescendants, updatePerson } from "@/lib/tree";
import { getDemoPersons, loadPersons, savePersons } from "@/lib/storage";

function generateId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export default function Page() {
  const LINKS_KEY = "family-tree-links";
  const PARENT_POINTS_KEY = "family-tree-parent-link-points";
  const CARD_W = 260;
  const CARD_H = 140;
  const HANDLE_SIZE = 12;
  const HANDLE_TOP_OFFSET = 2;
  const HANDLE_CENTER_OFFSET = HANDLE_SIZE / 2 - HANDLE_TOP_OFFSET;
  const CANVAS_PAD = 3000;
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [persons, setPersons] = useState<Person[]>([]);
  const [links, setLinks] = useState<
    Array<{
      id: string;
      fromId: string;
      toId?: string;
      fromSide?: "top" | "right" | "bottom" | "left";
      toSide?: "top" | "right" | "bottom" | "left";
      toPoint?: { x: number; y: number };
      toLinkId?: string;
      toPointIndex?: number;
      toParentChildId?: string;
      toParentA?: string;
      toParentB?: string;
      toSpouseA?: string;
      toSpouseB?: string;
      points?: Array<{ x: number; y: number }>;
    }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [parentId, setParentId] = useState<string | null>(null);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [zoom, setZoom] = useState(1);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [connectFromSide, setConnectFromSide] = useState<"top" | "right" | "bottom" | "left" | null>(
    null
  );
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(
    null
  );
  const [pendingLink, setPendingLink] = useState<{
    fromId: string;
    toId: string;
    fromSide?: "top" | "right" | "bottom" | "left";
    toSide?: "top" | "right" | "bottom" | "left";
    points: Array<{ x: number; y: number }>;
  } | null>(null);
  const [drawPath, setDrawPath] = useState<{
    fromId: string;
    points: Array<{ x: number; y: number }>;
  } | null>(null);
  const [dragPoint, setDragPoint] = useState<{
    linkId: string;
    index: number;
    pointerId: number;
  } | null>(null);
  const [parentLinkPoints, setParentLinkPoints] = useState<Record<string, { x: number; y: number }>>(
    {}
  );
  const [dragParentPoint, setDragParentPoint] = useState<{ key: string; pointerId: number } | null>(
    null
  );
  const [canvasReady, setCanvasReady] = useState(false);
  const [panning, setPanning] = useState<{ startX: number; startY: number; scrollLeft: number; scrollTop: number } | null>(null);
  const [scrollInfo, setScrollInfo] = useState({
    left: 0,
    top: 0,
    width: 1,
    height: 1,
    scrollWidth: 1,
    scrollHeight: 1,
  });

  useEffect(() => {
    const stored = loadPersons();
    if (!stored) {
      const demo = getDemoPersons();
      const positioned = demo.map((person, index) => ({
        ...person,
        x: person.x ?? 60 + (index % 3) * 320,
        y: person.y ?? 60 + Math.floor(index / 3) * 260,
      }));
      savePersons(positioned);
      setPersons(positioned);
    } else {
      const positioned = stored.map((person, index) => ({
        ...person,
        x: person.x ?? 60 + (index % 3) * 320,
        y: person.y ?? 60 + Math.floor(index / 3) * 260,
      }));
      setPersons(positioned);
      savePersons(positioned);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!canvasRef.current || canvasReady) return;
    const node = canvasRef.current;
    // Start in the middle so left/top padding is reachable by scrolling.
    requestAnimationFrame(() => {
      node.scrollLeft = node.scrollWidth / 2 - node.clientWidth / 2;
      node.scrollTop = node.scrollHeight / 2 - node.clientHeight / 2;
      setCanvasReady(true);
    });
  }, [canvasReady]);

  // scrollInfo state kept for potential future use


  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(LINKS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setLinks(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(PARENT_POINTS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        setParentLinkPoints(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(PARENT_POINTS_KEY, JSON.stringify(parentLinkPoints));
  }, [parentLinkPoints]);

  useEffect(() => {
    if (!connectFromId) return;
    const handleMove = (event: MouseEvent) => {
      const point = getCanvasPoint(event.clientX, event.clientY);
      if (!point) return;
      setCursor(point);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setConnectFromId(null);
      setConnectFromSide(null);
      setDrawPath(null);
    };
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("keydown", handleKey);
    };
  }, [connectFromId, zoom]);

  useEffect(() => {
    if (!dragPoint) return;
    const handleUp = () => {
      try {
        canvasRef.current?.releasePointerCapture?.(dragPoint.pointerId);
      } catch {
        // ignore
      }
      setDragPoint(null);
    };
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [dragPoint]);

  useEffect(() => {
    if (!dragParentPoint) return;
    const handleUp = () => {
      try {
        canvasRef.current?.releasePointerCapture?.(dragParentPoint.pointerId);
      } catch {
        // ignore
      }
      setDragParentPoint(null);
    };
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [dragParentPoint]);

  const saveLinks = (
    next: Array<{
      id: string;
      fromId: string;
      toId?: string;
      fromSide?: "top" | "right" | "bottom" | "left";
      toSide?: "top" | "right" | "bottom" | "left";
      toPoint?: { x: number; y: number };
      toLinkId?: string;
      toPointIndex?: number;
      toParentChildId?: string;
      toParentA?: string;
      toParentB?: string;
      toSpouseA?: string;
      toSpouseB?: string;
      points?: any;
    }>
  ) => {
    setLinks(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LINKS_KEY, JSON.stringify(next));
    }
  };

  const getAnchorBySide = (
    person: Person,
    side: "top" | "right" | "bottom" | "left"
  ): { x: number; y: number } => {
    const x = person.x ?? 0;
    const y = person.y ?? 0;
    switch (side) {
      case "top":
        return { x: x + CARD_W / 2, y: y + HANDLE_CENTER_OFFSET };
      case "right":
        return { x: x + CARD_W, y: y + CARD_H / 2 };
      case "bottom":
        return { x: x + CARD_W / 2, y: y + CARD_H - HANDLE_CENTER_OFFSET };
      case "left":
      default:
        return { x, y: y + CARD_H / 2 };
    }
  };

  // no-op placeholder for future routing (straight lines for now)

  const canvasMetrics = (() => {
    const padding = 240;
    const baseWidth = 1200;
    const baseHeight = 800;
    if (persons.length === 0) {
      return { width: baseWidth, height: baseHeight };
    }
    const bounds = persons.reduce(
      (acc, person) => {
        const x = person.x ?? 0;
        const y = person.y ?? 0;
        return {
          maxX: Math.max(acc.maxX, x),
          maxY: Math.max(acc.maxY, y),
        };
      },
      { maxX: 0, maxY: 0 }
    );
    return {
      width: Math.max(baseWidth, bounds.maxX + CARD_W + padding),
      height: Math.max(baseHeight, bounds.maxY + CARD_H + padding),
    };
  })();

  const getCanvasPoint = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    const node = canvasRef.current;
    if (!rect || !node) return null;
    return {
      x: (clientX - rect.left + node.scrollLeft) / zoom - CANVAS_PAD,
      y: (clientY - rect.top + node.scrollTop) / zoom - CANVAS_PAD,
    };
  };

  const getViewportCenter = () => {
    const node = canvasRef.current;
    if (!node) return { x: 80, y: 80 };
    return {
      x: (node.scrollLeft + node.clientWidth / 2) / zoom - CANVAS_PAD,
      y: (node.scrollTop + node.clientHeight / 2) / zoom - CANVAS_PAD,
    };
  };

  const getViewportTopLeft = () => {
    const node = canvasRef.current;
    if (!node) return { x: 80, y: 80 };
    return {
      x: node.scrollLeft / zoom - CANVAS_PAD + 40,
      y: node.scrollTop / zoom - CANVAS_PAD + 40,
    };
  };

  const parentPointKey = (childId: string, parentA?: string, parentB?: string) => {
    if (parentA && parentB) {
      const [a, b] = [parentA, parentB].sort();
      return `pair:${a}:${b}:child:${childId}`;
    }
    return `single:${parentA ?? "unknown"}:child:${childId}`;
  };

  const spousePointKey = (a: string, b: string) => {
    const [x, y] = [a, b].sort();
    return `spouse:${x}:${y}`;
  };

  const getAnchor = (
    from: Person,
    to: Person
  ): { x1: number; y1: number; x2: number; y2: number } => {
    const fx = (from.x ?? 0) + CARD_W / 2;
    const fy = (from.y ?? 0) + CARD_H / 2;
    const tx = (to.x ?? 0) + CARD_W / 2;
    const ty = (to.y ?? 0) + CARD_H / 2;
    const dx = tx - fx;
    const dy = ty - fy;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    let x1 = fx;
    let y1 = fy;
    let x2 = tx;
    let y2 = ty;

    const pad = 6;
    if (absDx >= absDy) {
      x1 = fx + (dx > 0 ? CARD_W / 2 + pad : -CARD_W / 2 - pad);
      x2 = tx + (dx > 0 ? -CARD_W / 2 - pad : CARD_W / 2 + pad);
    } else {
      y1 = fy + (dy > 0 ? CARD_H / 2 + pad : -CARD_H / 2 - pad);
      y2 = ty + (dy > 0 ? -CARD_H / 2 - pad : CARD_H / 2 + pad);
    }

    return { x1, y1, x2, y2 };
  };

  const getHandleSides = (
    from: Person,
    to: Person
  ): {
    fromSide: "top" | "right" | "bottom" | "left";
    toSide: "top" | "right" | "bottom" | "left";
  } => {
    const fx = (from.x ?? 0) + CARD_W / 2;
    const fy = (from.y ?? 0) + CARD_H / 2;
    const tx = (to.x ?? 0) + CARD_W / 2;
    const ty = (to.y ?? 0) + CARD_H / 2;
    const dx = tx - fx;
    const dy = ty - fy;
    if (Math.abs(dx) >= Math.abs(dy)) {
      return dx >= 0
        ? { fromSide: "right", toSide: "left" }
        : { fromSide: "left", toSide: "right" };
    }
    return dy >= 0
      ? { fromSide: "bottom", toSide: "top" }
      : { fromSide: "top", toSide: "bottom" };
  };

  const getAnchorToPoint = (from: Person, point: { x: number; y: number }) => {
    const fx = (from.x ?? 0) + CARD_W / 2;
    const fy = (from.y ?? 0) + CARD_H / 2;
    const dx = point.x - fx;
    const dy = point.y - fy;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (absDx >= absDy) {
      return { x: fx + (dx > 0 ? CARD_W / 2 : -CARD_W / 2), y: fy };
    }
    return { x: fx, y: fy + (dy > 0 ? CARD_H / 2 : -CARD_H / 2) };
  };

  const personsMap = useMemo(() => new Map(persons.map((p) => [p.id, p])), [persons]);

  const openRootModal = () => {
    setModalTitle("Odam qo'shish");
    setParentId(null);
    setEditingPerson(null);
    setModalOpen(true);
  };

  const openChildModal = (selectedParentId: string) => {
    setModalTitle("Farzand qo'shish");
    setParentId(selectedParentId);
    setEditingPerson(null);
    setModalOpen(true);
  };

  const openEditModal = (person: Person) => {
    setModalTitle("Odamni tahrirlash");
    setParentId(person.parentId);
    setEditingPerson(person);
    setModalOpen(true);
  };

  const handleSave = (values: PersonFormValues) => {
    if (editingPerson) {
      const updated: Person = {
        ...editingPerson,
        fullName: values.fullName,
        gender: values.gender,
        birthDate: values.birthDate,
        photoUrl: values.photoUrl,
        note: values.note,
      };
      const next = updatePerson(updated, persons);
      setPersons(next);
      savePersons(next);
      setModalOpen(false);
      return;
    }

    const parent = parentId ? personsMap.get(parentId) : undefined;
    const topLeft = getViewportTopLeft();
    const baseX = parent?.x ?? topLeft.x;
    const baseY = parent?.y ?? topLeft.y;

    const newPerson: Person = {
      id: generateId(),
      fullName: values.fullName,
      gender: values.gender,
      birthDate: values.birthDate,
      photoUrl: values.photoUrl,
      note: values.note,
      parentId: parentId ?? null,
      spouseId: null,
      secondParentId: parent?.spouseId ?? null,
      x: parent ? baseX : baseX,
      y: parent ? baseY + CARD_H + 120 : baseY,
      createdAt: new Date().toISOString(),
    };
    const next = addPerson(newPerson, persons);
    setPersons(next);
    savePersons(next);
    setModalOpen(false);
  };

  const handleDelete = (personId: string) => {
    const confirmed = window.confirm(
      "Ushbu odam va uning barcha avlodlari o'chiriladi. Davom etasizmi?"
    );
    if (!confirmed) return;
    const next = deletePersonAndDescendants(personId, persons);
    const remainingIds = new Set(next.map((person) => person.id));
    const deletedIds = new Set(persons.filter((person) => !remainingIds.has(person.id)).map((p) => p.id));

    const cleaned = next.map((person) => ({
      ...person,
      parentId: person.parentId && deletedIds.has(person.parentId) ? null : person.parentId,
      secondParentId:
        person.secondParentId && deletedIds.has(person.secondParentId) ? null : person.secondParentId,
      spouseId: person.spouseId && deletedIds.has(person.spouseId) ? null : person.spouseId,
      spouseSide:
        person.spouseId && deletedIds.has(person.spouseId) ? null : person.spouseSide ?? null,
    }));

    setPersons(cleaned);
    savePersons(cleaned);
    if (deletedIds.size > 0) {
      const nextLinks = links.filter(
        (link) => !deletedIds.has(link.fromId) && (!link.toId || !deletedIds.has(link.toId))
      );
      saveLinks(nextLinks);
    }
  };

  const linkSpouseByIds = (
    fromId: string,
    toId: string,
    fromSide?: "top" | "right" | "bottom" | "left",
    toSide?: "top" | "right" | "bottom" | "left"
  ) => {
    if (fromId === toId) return;
    const from = personsMap.get(fromId);
    const to = personsMap.get(toId);
    if (!from || !to) return;
    const computed = getHandleSides(from, to);
    const resolvedFromSide = fromSide ?? computed.fromSide;
    const resolvedToSide = toSide ?? computed.toSide;
    const next = persons.map((person) => {
      if (person.id === fromId) {
        return { ...person, spouseId: toId, spouseSide: resolvedFromSide };
      }
      if (person.id === toId) {
        return { ...person, spouseId: fromId, spouseSide: resolvedToSide };
      }
      if (person.spouseId === fromId || person.spouseId === toId) {
        return { ...person, spouseId: null, spouseSide: null };
      }
      return person;
    });
    setPersons(next);
    savePersons(next);
  };

  const linkFreeByIds = (
    fromId: string,
    toId: string,
    points: Array<{ x: number; y: number }>,
    fromSide?: "top" | "right" | "bottom" | "left",
    toSide?: "top" | "right" | "bottom" | "left"
  ) => {
    if (fromId === toId) return;
    const id = `${fromId}_${toId}_${Date.now()}`;
    const from = personsMap.get(fromId);
    const to = personsMap.get(toId);
    if (!from || !to) return;
    const computed = getHandleSides(from, to);
    const resolvedFromSide = fromSide ?? computed.fromSide;
    const resolvedToSide = toSide ?? computed.toSide;
    const exists = links.some(
      (link) =>
        (link.fromId === fromId && link.toId === toId) ||
        (link.fromId === toId && link.toId === fromId)
    );
    if (exists) return;
    saveLinks([
      ...links,
      { id, fromId, toId, points, fromSide: resolvedFromSide, toSide: resolvedToSide },
    ]);
  };

  const linkFreeToPoint = (
    fromId: string,
    toPoint: { x: number; y: number },
    points: Array<{ x: number; y: number }>,
    fromSide?: "top" | "right" | "bottom" | "left"
  ) => {
    const id = `${fromId}_point_${Date.now()}`;
    saveLinks([...links, { id, fromId, toPoint, points, fromSide }]);
  };

  const linkFreeToPointRef = (
    fromId: string,
    toLinkId: string,
    toPointIndex: number,
    points: Array<{ x: number; y: number }>,
    fromSide?: "top" | "right" | "bottom" | "left"
  ) => {
    const id = `${fromId}_ref_${Date.now()}`;
    saveLinks([...links, { id, fromId, toLinkId, toPointIndex, points, fromSide }]);
  };

  const linkFreeToParentRef = (
    fromId: string,
    childId: string,
    points: Array<{ x: number; y: number }>,
    fromSide?: "top" | "right" | "bottom" | "left",
    parentA?: string,
    parentB?: string
  ) => {
    const id = `${fromId}_pref_${Date.now()}`;
    const exists = links.some(
      (link) =>
        link.fromId === fromId &&
        link.toParentChildId === childId &&
        link.toParentA === parentA &&
        link.toParentB === parentB
    );
    if (exists) return;
    saveLinks([
      ...links,
      { id, fromId, toParentChildId: childId, toParentA: parentA, toParentB: parentB, points, fromSide },
    ]);
  };

  const linkFreeToSpouseRef = (
    fromId: string,
    spouseA: string,
    spouseB: string,
    points: Array<{ x: number; y: number }>,
    fromSide?: "top" | "right" | "bottom" | "left"
  ) => {
    const id = `${fromId}_sref_${Date.now()}`;
    const [a, b] = [spouseA, spouseB].sort();
    const exists = links.some((link) => {
      if (!link.toSpouseA || !link.toSpouseB) return false;
      const [la, lb] = [link.toSpouseA, link.toSpouseB].sort();
      return link.fromId === fromId && la === a && lb === b;
    });
    if (exists) return;
    saveLinks([
      ...links,
      { id, fromId, toSpouseA: spouseA, toSpouseB: spouseB, points, fromSide },
    ]);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>, person: Person) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest?.("[data-line-handle]")) return;
    const point = getCanvasPoint(event.clientX, event.clientY);
    if (!point) return;
    const offsetX = point.x - (person.x ?? 0);
    const offsetY = point.y - (person.y ?? 0);
    setDragging({ id: person.id, offsetX, offsetY });
  };

  const handleHandlePointerDown = (
    event: React.PointerEvent<HTMLButtonElement>,
    person: Person
  ) => {
    event.preventDefault();
    event.stopPropagation();
    if (connectFromId && connectFromId !== person.id) {
      return;
    }
    setConnectFromId(person.id);
    setConnectFromSide(
      (event.currentTarget.dataset.lineHandle as "top" | "right" | "bottom" | "left") ?? null
    );
    setDrawPath({ fromId: person.id, points: [] });
    const point = getCanvasPoint(event.clientX, event.clientY);
    if (!point) return;
    setCursor(point);
  };

  const handleHandleClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    person: Person,
    side: "top" | "right" | "bottom" | "left"
  ) => {
    event.preventDefault();
    event.stopPropagation();
    if (!connectFromId) return;
    if (person.id === connectFromId) return;
    setPendingLink({
      fromId: connectFromId,
      toId: person.id,
      fromSide: connectFromSide ?? undefined,
      toSide: side,
      points: drawPath?.points ?? [],
    });
    setConnectFromId(null);
    setConnectFromSide(null);
    setDrawPath(null);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const point = getCanvasPoint(event.clientX, event.clientY);
    if (!point) return;
    const { x, y } = point;
    setCursor(point);

    if (panning && canvasRef.current) {
      const dx = event.clientX - panning.startX;
      const dy = event.clientY - panning.startY;
      canvasRef.current.scrollLeft = panning.scrollLeft - dx;
      canvasRef.current.scrollTop = panning.scrollTop - dy;
      return;
    }

    if (dragPoint) {
      const next = links.map((link) => {
        if (link.id !== dragPoint.linkId) return link;
        const points = link.points ?? [];
        if (points.length === 0 && dragPoint.index === 0) {
          return { ...link, points: [{ x, y }] };
        }
        const nextPoints = points.map((point, idx) =>
          idx === dragPoint.index ? { x, y } : point
        );
        return { ...link, points: nextPoints };
      });
      saveLinks(next);
      return;
    }

    if (dragParentPoint) {
      setParentLinkPoints((prev) => ({
        ...prev,
        [dragParentPoint.key]: { x, y },
      }));
      return;
    }

    if (!dragging) return;
    const next = persons.map((person) => {
      if (person.id !== dragging.id) return person;
      return {
        ...person,
        x: Math.max(-CANVAS_PAD + 40, x - dragging.offsetX),
        y: Math.max(-CANVAS_PAD + 40, y - dragging.offsetY),
      };
    });
    setPersons(next);
  };

  const handlePointerUp = () => {
    if (dragging) {
      savePersons(persons);
      setDragging(null);
    }
    if (panning) {
      setPanning(null);
    }
    if (dragPoint) {
      try {
        canvasRef.current?.releasePointerCapture?.(dragPoint.pointerId);
      } catch {
        // ignore
      }
      setDragPoint(null);
    }
    if (dragParentPoint) {
      try {
        canvasRef.current?.releasePointerCapture?.(dragParentPoint.pointerId);
      } catch {
        // ignore
      }
      setDragParentPoint(null);
    }
    if (!connectFromId) return;

    setConnectFromId(null);
    setConnectFromSide(null);
  };

  const handleCanvasPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      handlePointerUp();
      return;
    }
    if (panning) {
      setPanning(null);
      return;
    }
    if (!connectFromId) return;
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!connectFromId) return;
    const path = (event.nativeEvent.composedPath?.() ?? []) as HTMLElement[];
    const handleEl = path.find((el) => el?.dataset?.lineHandle) as HTMLElement | undefined;
    if (handleEl) {
      const targetId = handleEl.dataset.personId;
      const targetSide = handleEl.dataset.lineHandle as
        | "top"
        | "right"
        | "bottom"
        | "left"
        | undefined;
      if (targetId && targetId !== connectFromId) {
        setPendingLink({
          fromId: connectFromId,
          toId: targetId,
          fromSide: connectFromSide ?? undefined,
          toSide: targetSide,
          points: drawPath?.points ?? [],
        });
      }
      setConnectFromId(null);
      setConnectFromSide(null);
      setDrawPath(null);
      return;
    }

    const pointEl = path.find((el) => el?.dataset?.linePoint) as HTMLElement | undefined;
    if (pointEl) {
      if (pointEl.dataset.spouseRef) {
        const a = pointEl.dataset.spouseA;
        const b = pointEl.dataset.spouseB;
        if (a && b) {
          linkFreeToSpouseRef(
            connectFromId,
            a,
            b,
            drawPath?.points ?? [],
            connectFromSide ?? undefined
          );
          setConnectFromId(null);
          setConnectFromSide(null);
          setDrawPath(null);
          return;
        }
      }
      if (pointEl.dataset.parentRef) {
        const childId = pointEl.dataset.parentChildId;
        if (childId) {
          linkFreeToParentRef(
            connectFromId,
            childId,
            drawPath?.points ?? [],
            connectFromSide ?? undefined,
            pointEl.dataset.parentA,
            pointEl.dataset.parentB
          );
          setConnectFromId(null);
          setConnectFromSide(null);
          setDrawPath(null);
          return;
        }
      }
      const linkId = pointEl.dataset.linkId;
      const pointIndex = pointEl.dataset.pointIndex;
      if (linkId && pointIndex) {
        const idx = Number(pointIndex);
        if (!Number.isNaN(idx)) {
          linkFreeToPointRef(
            connectFromId,
            linkId,
            idx,
            drawPath?.points ?? [],
            connectFromSide ?? undefined
          );
          setConnectFromId(null);
          setConnectFromSide(null);
          setDrawPath(null);
          return;
        }
      }
      const x = Number(pointEl.dataset.pointX);
      const y = Number(pointEl.dataset.pointY);
      if (!Number.isNaN(x) && !Number.isNaN(y)) {
        linkFreeToPoint(connectFromId, { x, y }, drawPath?.points ?? [], connectFromSide ?? undefined);
      }
      setConnectFromId(null);
      setConnectFromSide(null);
      setDrawPath(null);
      return;
    }

    const lineEl = path.find((el) => el?.dataset?.spouseLine) as HTMLElement | undefined;
    if (lineEl) {
      const a = lineEl.dataset.spouseA;
      const b = lineEl.dataset.spouseB;
      if (a && b) {
        const next = persons.map((person) => {
          if (person.id !== connectFromId) return person;
          if (!person.parentId) {
            return { ...person, parentId: a, secondParentId: b };
          }
          if (!person.secondParentId) {
            if (person.parentId === a) return { ...person, secondParentId: b };
            if (person.parentId === b) return { ...person, secondParentId: a };
            return { ...person, secondParentId: a };
          }
          return person;
        });
        setPersons(next);
        savePersons(next);
      }
      setConnectFromId(null);
      setConnectFromSide(null);
      setDrawPath(null);
      return;
    }
  };

  const handleLineClick = (event: React.MouseEvent<SVGSVGElement>) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    const spouseLine = target.closest?.("[data-spouse-line]") as HTMLElement | null;
    if (spouseLine) {
      const a = spouseLine.dataset.spouseA;
      const b = spouseLine.dataset.spouseB;
      if (!a || !b) return;
      const confirmed = window.confirm("Er-xotin bog'lanishini o'chirasizmi?");
      if (!confirmed) return;
      const next = persons.map((person) => {
        if (person.id === a || person.id === b) {
          return { ...person, spouseId: null, spouseSide: null };
        }
        return person;
      });
      setPersons(next);
      savePersons(next);
      return;
    }

    const parentLine = target.closest?.("[data-parent-line]") as HTMLElement | null;
    if (parentLine) {
      const childId = parentLine.dataset.childId;
      const parentA = parentLine.dataset.parentA;
      const parentB = parentLine.dataset.parentB;
      if (!childId) return;
      const confirmed = window.confirm("Ota-ona bog'lanishini o'chirasizmi?");
      if (!confirmed) return;
      const next = persons.map((person) => {
        if (person.id !== childId) return person;
        if (parentA && parentB) {
          return { ...person, parentId: null, secondParentId: null };
        }
        if (parentA) {
          if (person.parentId === parentA) return { ...person, parentId: null };
          if (person.secondParentId === parentA) return { ...person, secondParentId: null };
        }
        return person;
      });
      setPersons(next);
      savePersons(next);
      return;
    }

    const freeLine = target.closest?.("[data-free-line]") as HTMLElement | null;
    if (freeLine) {
      const linkId = freeLine.dataset.linkId;
      if (!linkId) return;
      const confirmed = window.confirm("Chiziqni o'chirasizmi?");
      if (!confirmed) return;
      saveLinks(links.filter((link) => link.id !== linkId));
    }
  };

  return (
    <div className="min-h-screen text-slate-900">
      <Header
        onAddRoot={openRootModal}
        totalCount={persons.length}
      />
      <main className="mx-auto w-full max-w-[1920px] px-6 pb-16">
        <section className="canvas-shell mt-8 rounded-lg bg-white p-6 shadow-sm ring-1 ring-emerald-100">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-500">
              Ish maydoni
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
                className="rounded-sm border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 hover:border-emerald-300"
              >
                -
              </button>
              <span className="min-w-[64px] text-center text-xs font-semibold text-emerald-700">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.min(2, Number((z + 0.1).toFixed(2))))}
                className="rounded-sm border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 hover:border-emerald-300"
              >
                +
              </button>
              <button
                onClick={() => setZoom(1)}
                className="rounded-sm border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Qayta tiklash
              </button>
            </div>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-16 text-sm text-slate-500">
              Yuklanmoqda...
            </div>
          ) : persons.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
              <p className="text-lg font-semibold text-slate-800">Shajarani boshlang</p>
              <p className="text-sm text-slate-500">
                Odam qo'shib, oila daraxtini shakllantiring.
              </p>
              <button
                onClick={openRootModal}
                className="mt-2 rounded-md bg-emerald-600 px-5 py-2 text-sm font-semibold text-white"
              >
                Odam qo'shish
              </button>
            </div>
          ) : (
            <div>
              <div
                ref={canvasRef}
                className={`canvas-area relative min-h-[900px] w-full overflow-auto rounded-md border border-emerald-300 ${
                  panning ? "cursor-grabbing" : "cursor-grab"
                }`}
                style={{
                  backgroundColor: "var(--canvas-bg)",
                  backgroundImage:
                    "linear-gradient(var(--canvas-grid-light) 1px, transparent 1px), linear-gradient(90deg, var(--canvas-grid-light) 1px, transparent 1px), linear-gradient(var(--canvas-grid-strong) 1px, transparent 1px), linear-gradient(90deg, var(--canvas-grid-strong) 1px, transparent 1px)",
                  backgroundSize: "24px 24px, 24px 24px, 120px 120px, 120px 120px",
                  backgroundPosition: "0 0, 0 0, 0 0, 0 0",
                  backgroundAttachment: "local",
                }}
                onPointerMove={handlePointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerLeave={handlePointerUp}
                onClick={handleCanvasClick}
                onPointerDown={(event) => {
                  const target = event.target as HTMLElement | null;
                  if (
                    target?.closest?.(
                      "[data-person-id],[data-line-handle],[data-free-line],[data-point],[data-line-point],[data-spouse-line],[data-parent-line]"
                    )
                  ) {
                    return;
                  }
                  if (!canvasRef.current) return;
                  setPanning({
                    startX: event.clientX,
                    startY: event.clientY,
                    scrollLeft: canvasRef.current.scrollLeft,
                    scrollTop: canvasRef.current.scrollTop,
                  });
                }}
              >
              <div
                className="relative"
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "0 0",
                  minWidth: canvasMetrics.width + CANVAS_PAD * 2,
                  minHeight: canvasMetrics.height + CANVAS_PAD * 2,
                }}
              >
                <svg
                  className="absolute inset-0 z-20 h-full w-full pointer-events-auto"
                  onClick={(event) => {
                    handleLineClick(event);
                    if (!connectFromId) return;
                    const target = event.target as HTMLElement | null;
                    if (
                      target?.closest?.(
                        "[data-spouse-line],[data-parent-line],[data-free-line],[data-point],[data-line-point]"
                      )
                    ) {
                      return;
                    }
                    const point = getCanvasPoint(event.clientX, event.clientY);
                    if (!point) return;
                    const { x, y } = point;
                    setDrawPath((prev) =>
                      prev ? { ...prev, points: [...prev.points, { x, y }] } : prev
                    );
                  }}
                >
                <g transform={`translate(${CANVAS_PAD}, ${CANVAS_PAD})`}>
                {cursor && (connectFromId || dragPoint || dragParentPoint) && (
                  <>
                    <line
                      x1={-CANVAS_PAD}
                      y1={cursor.y}
                      x2={canvasMetrics.width + CANVAS_PAD}
                      y2={cursor.y}
                      stroke="rgba(220, 38, 38, 0.35)"
                      strokeWidth={1}
                      pointerEvents="none"
                    />
                    <line
                      x1={cursor.x}
                      y1={-CANVAS_PAD}
                      x2={cursor.x}
                      y2={canvasMetrics.height + CANVAS_PAD}
                      stroke="rgba(220, 38, 38, 0.35)"
                      strokeWidth={1}
                      pointerEvents="none"
                    />
                  </>
                )}
                {persons.map((person) => {
                  if (!person.spouseId) return null;
                  const spouse = personsMap.get(person.spouseId);
                  if (!spouse) return null;
                  if (person.id > spouse.id) return null;
                  const computed = getHandleSides(person, spouse);
                  const start = getAnchorBySide(person, person.spouseSide ?? computed.fromSide);
                  const end = getAnchorBySide(spouse, spouse.spouseSide ?? computed.toSide);
                  const key = spousePointKey(person.id, spouse.id);
                  const point = parentLinkPoints[key];
                  return (
                    <g key={`${person.id}-${person.spouseId}`}>
                      {point ? (
                        <>
                          <polyline
                            data-spouse-line="1"
                            data-spouse-a={person.id}
                            data-spouse-b={spouse.id}
                            points={[start, point, end].map((p) => `${p.x},${p.y}`).join(" ")}
                            fill="none"
                            stroke="var(--tree-line)"
                            strokeWidth={4}
                            strokeLinecap="round"
                            pointerEvents="stroke"
                            className="cursor-pointer"
                            onPointerDown={(event) => event.stopPropagation()}
                          />
                          <polyline
                            data-spouse-line="1"
                            data-spouse-a={person.id}
                            data-spouse-b={spouse.id}
                            points={[start, point, end].map((p) => `${p.x},${p.y}`).join(" ")}
                            fill="none"
                            stroke="transparent"
                            strokeWidth={12}
                            className="cursor-pointer"
                            onPointerDown={(event) => event.stopPropagation()}
                          />
                        </>
                      ) : (
                        <>
                          <line
                            data-spouse-line="1"
                            data-spouse-a={person.id}
                            data-spouse-b={spouse.id}
                            x1={start.x}
                            y1={start.y}
                            x2={end.x}
                            y2={end.y}
                            stroke="var(--tree-line)"
                            strokeWidth={4}
                            strokeLinecap="round"
                            pointerEvents="stroke"
                            className="cursor-pointer"
                            onPointerDown={(event) => event.stopPropagation()}
                          />
                          <line
                            data-spouse-line="1"
                            data-spouse-a={person.id}
                            data-spouse-b={spouse.id}
                            x1={start.x}
                            y1={start.y}
                            x2={end.x}
                            y2={end.y}
                            stroke="transparent"
                            strokeWidth={12}
                            className="cursor-pointer"
                            onPointerDown={(event) => event.stopPropagation()}
                          />
                        </>
                      )}
                      <circle
                        data-line-point="1"
                        data-spouse-ref="1"
                        data-spouse-a={person.id}
                        data-spouse-b={spouse.id}
                        data-point-x={point?.x ?? (start.x + end.x) / 2}
                        data-point-y={point?.y ?? (start.y + end.y) / 2}
                        cx={point?.x ?? (start.x + end.x) / 2}
                        cy={point?.y ?? (start.y + end.y) / 2}
                        r={6}
                        fill="#d4f3e3"
                        stroke="var(--tree-line)"
                        strokeWidth={2}
                        pointerEvents="all"
                        className={`transition ${
                          connectFromId ? "cursor-crosshair" : "cursor-pointer"
                        } hover:fill-emerald-200 hover:stroke-emerald-900`}
                        onPointerDown={(event) => {
                          if (connectFromId) return;
                          event.stopPropagation();
                          canvasRef.current?.setPointerCapture(event.pointerId);
                          setDragParentPoint({ key, pointerId: event.pointerId });
                        }}
                      />
                    </g>
                  );
                })}
                {links.map((link) => {
                  const from = personsMap.get(link.fromId);
                  const to = link.toId ? personsMap.get(link.toId) : undefined;
                  const targetLink = link.toLinkId
                    ? links.find((item) => item.id === link.toLinkId)
                    : undefined;
                  const targetPoint =
                    targetLink &&
                    typeof link.toPointIndex === "number" &&
                    link.toPointIndex >= 0 &&
                    targetLink.points &&
                    targetLink.points[link.toPointIndex]
                      ? targetLink.points[link.toPointIndex]
                      : undefined;
                  let spouseTarget: { x: number; y: number } | undefined;
                  if (link.toSpouseA && link.toSpouseB) {
                    const key = spousePointKey(link.toSpouseA, link.toSpouseB);
                    const stored = parentLinkPoints[key];
                    if (stored) {
                      spouseTarget = stored;
                    } else {
                      const p1 = personsMap.get(link.toSpouseA);
                      const p2 = personsMap.get(link.toSpouseB);
                      if (p1 && p2) {
                        const sides = getHandleSides(p1, p2);
                        const s1 = getAnchorBySide(p1, p1.spouseSide ?? sides.fromSide);
                        const s2 = getAnchorBySide(p2, p2.spouseSide ?? sides.toSide);
                        spouseTarget = { x: (s1.x + s2.x) / 2, y: (s1.y + s2.y) / 2 };
                      }
                    }
                  }
                  let parentTarget: { x: number; y: number } | undefined;
                  if (link.toParentChildId) {
                    const child = personsMap.get(link.toParentChildId);
                    if (child) {
                      if (link.toParentA && link.toParentB) {
                        const p1 = personsMap.get(link.toParentA);
                        const p2 = personsMap.get(link.toParentB);
                        if (p1 && p2) {
                          const key = parentPointKey(link.toParentChildId, link.toParentA, link.toParentB);
                          const stored = parentLinkPoints[key];
                          if (stored) {
                            parentTarget = stored;
                          } else {
                          const sides = getHandleSides(p1, p2);
                          const start = getAnchorBySide(p1, sides.fromSide);
                          const endSpouse = getAnchorBySide(p2, sides.toSide);
                          parentTarget = {
                            x: (start.x + endSpouse.x) / 2,
                            y: (start.y + endSpouse.y) / 2,
                          };
                          }
                        }
                      } else if (link.toParentA) {
                        const parent = personsMap.get(link.toParentA);
                        if (parent) {
                          const key = parentPointKey(link.toParentChildId, link.toParentA);
                          const stored = parentLinkPoints[key];
                          if (stored) {
                            parentTarget = stored;
                          } else {
                          let x1 = (parent.x ?? 0) + CARD_W / 2;
                          let y1 = (parent.y ?? 0) + CARD_H;
                          if (parent.spouseId) {
                            const spouse = personsMap.get(parent.spouseId);
                            if (spouse) {
                              const anchor = getAnchor(parent, spouse);
                              x1 = (anchor.x1 + anchor.x2) / 2;
                              y1 = (anchor.y1 + anchor.y2) / 2;
                            }
                          }
                          parentTarget = { x: x1, y: y1 };
                          }
                        }
                      }
                    }
                  }
                  if (
                    !from ||
                    (!to && !link.toPoint && !targetPoint && !parentTarget && !spouseTarget)
                  ) {
                    return null;
                  }
                  const points: Array<{ x: number; y: number }> = link.points ?? [];
                  const startTarget =
                    points[0] ??
                    (to
                      ? { x: (to.x ?? 0) + CARD_W / 2, y: (to.y ?? 0) + CARD_H / 2 }
                      : targetPoint ?? spouseTarget ?? parentTarget ?? link.toPoint!);
                  const endTarget = points[points.length - 1] ?? {
                    x: (from.x ?? 0) + CARD_W / 2,
                    y: (from.y ?? 0) + CARD_H / 2,
                  };
                  const start = link.fromSide
                    ? getAnchorBySide(from, link.fromSide)
                    : getAnchorToPoint(from, startTarget);
                  const end = targetPoint
                    ? targetPoint
                    : spouseTarget
                      ? spouseTarget
                    : link.toPoint
                      ? link.toPoint
                    : parentTarget
                      ? parentTarget
                    : link.toSide && to
                      ? getAnchorBySide(to, link.toSide)
                      : getAnchorToPoint(to!, endTarget);
                  const polyPoints = [start, ...points, end]
                    .map((p) => `${p.x},${p.y}`)
                    .join(" ");
                  return (
                    <g key={link.id}>
                      <polyline
                        points={polyPoints}
                        fill="none"
                        stroke="var(--tree-line)"
                        strokeWidth={2}
                        pointerEvents="stroke"
                      />
                      <polyline
                        data-free-line="1"
                        data-link-id={link.id}
                        points={polyPoints}
                        fill="none"
                        stroke="transparent"
                        strokeWidth={12}
                        className="cursor-pointer"
                        onPointerDown={(event) => event.stopPropagation()}
                      />
                      {points.length === 0 && (
                        <circle
                          data-line-point="1"
                          data-point-x={(start.x + end.x) / 2}
                          data-point-y={(start.y + end.y) / 2}
                          cx={(start.x + end.x) / 2}
                          cy={(start.y + end.y) / 2}
                          r={5}
                          fill="#d4f3e3"
                          stroke="var(--tree-line)"
                          strokeWidth={2}
                          className={connectFromId ? "cursor-crosshair" : "cursor-move"}
                          onPointerDown={(event) => {
                            if (connectFromId) return;
                            event.stopPropagation();
                            canvasRef.current?.setPointerCapture(event.pointerId);
                            setDragPoint({ linkId: link.id, index: 0, pointerId: event.pointerId });
                          }}
                        />
                      )}
                      {points.map((point, index) => (
                        <circle
                          key={`${link.id}-${index}`}
                          data-line-point="1"
                          data-point-x={point.x}
                          data-point-y={point.y}
                          data-link-id={link.id}
                          data-point-index={index}
                          cx={point.x}
                          cy={point.y}
                          r={6}
                          fill="#ffffff"
                          stroke="var(--tree-line)"
                          strokeWidth={2}
                          className={connectFromId ? "cursor-crosshair" : "cursor-move"}
                          pointerEvents="all"
                          onPointerDown={(event) => {
                            if (connectFromId) return;
                            event.stopPropagation();
                            canvasRef.current?.setPointerCapture(event.pointerId);
                            setDragPoint({ linkId: link.id, index, pointerId: event.pointerId });
                          }}
                          data-point="1"
                        />
                      ))}
                    </g>
                  );
                })}
                {persons.map((person) => {
                  const parentIds = [person.parentId, person.secondParentId].filter(
                    Boolean
                  ) as string[];
                  if (parentIds.length === 0) return null;

                  if (
                    parentIds.length === 2 &&
                    personsMap.get(parentIds[0])?.spouseId === parentIds[1]
                  ) {
                    const p1 = personsMap.get(parentIds[0]);
                    const p2 = personsMap.get(parentIds[1]);
                    if (!p1 || !p2) return null;
                    const sides = getHandleSides(p1, p2);
                    const start = getAnchorBySide(p1, sides.fromSide);
                    const endSpouse = getAnchorBySide(p2, sides.toSide);
                    const x1 = (start.x + endSpouse.x) / 2;
                    const y1 = (start.y + endSpouse.y) / 2;
                    const end = getAnchorBySide(person, "top");
                    const key = parentPointKey(person.id, parentIds[0], parentIds[1]);
                    const point = parentLinkPoints[key];
                    return (
                      <g key={`parent-${person.id}`}>
                        {point ? (
                          <polyline
                            data-parent-line="1"
                            data-parent-a={parentIds[0]}
                            data-parent-b={parentIds[1]}
                            data-child-id={person.id}
                            points={[{ x: x1, y: y1 }, point, end].map((p) => `${p.x},${p.y}`).join(" ")}
                            fill="none"
                            stroke="var(--tree-line)"
                            strokeWidth={3}
                            pointerEvents="stroke"
                            className="cursor-pointer"
                            onPointerDown={(event) => event.stopPropagation()}
                          />
                        ) : (
                          <line
                            data-parent-line="1"
                            data-parent-a={parentIds[0]}
                            data-parent-b={parentIds[1]}
                            data-child-id={person.id}
                            x1={x1}
                            y1={y1}
                            x2={end.x}
                            y2={end.y}
                            stroke="var(--tree-line)"
                            strokeWidth={3}
                            pointerEvents="stroke"
                            className="cursor-pointer"
                            onPointerDown={(event) => event.stopPropagation()}
                          />
                        )}
                        <circle
                          data-line-point="1"
                          data-parent-ref="1"
                          data-parent-child-id={person.id}
                          data-parent-a={parentIds[0]}
                          data-parent-b={parentIds[1]}
                          data-point-x={point?.x ?? (x1 + end.x) / 2}
                          data-point-y={point?.y ?? (y1 + end.y) / 2}
                          cx={point?.x ?? (x1 + end.x) / 2}
                          cy={point?.y ?? (y1 + end.y) / 2}
                          r={5}
                          fill="#d4f3e3"
                          stroke="var(--tree-line)"
                          strokeWidth={2}
                          className={`transition ${
                            connectFromId ? "cursor-crosshair" : "cursor-pointer"
                          } hover:fill-emerald-200 hover:stroke-emerald-900`}
                          onPointerDown={(event) => {
                            if (connectFromId) return;
                            event.stopPropagation();
                            canvasRef.current?.setPointerCapture(event.pointerId);
                            setDragParentPoint({ key, pointerId: event.pointerId });
                          }}
                        />
                      </g>
                    );
                  }

                  return parentIds.map((pid) => {
                    const parent = personsMap.get(pid);
                    if (!parent) return null;
                    let x1 = (parent.x ?? 0) + CARD_W / 2;
                    let y1 = (parent.y ?? 0) + CARD_H;
                    if (parent.spouseId) {
                      const spouse = personsMap.get(parent.spouseId);
                      if (spouse) {
                        const anchor = getAnchor(parent, spouse);
                        x1 = (anchor.x1 + anchor.x2) / 2;
                        y1 = (anchor.y1 + anchor.y2) / 2;
                      }
                    }
                    const end = getAnchorBySide(person, "top");
                    const key = parentPointKey(person.id, pid);
                    const point = parentLinkPoints[key];
                    return (
                      <g key={`parent-${person.id}-${pid}`}>
                        {point ? (
                          <polyline
                            data-parent-line="1"
                            data-parent-a={pid}
                            data-child-id={person.id}
                            points={[{ x: x1, y: y1 }, point, end].map((p) => `${p.x},${p.y}`).join(" ")}
                            fill="none"
                            stroke="var(--tree-line)"
                            strokeWidth={3}
                            pointerEvents="stroke"
                            className="cursor-pointer"
                            onPointerDown={(event) => event.stopPropagation()}
                          />
                        ) : (
                          <line
                            data-parent-line="1"
                            data-parent-a={pid}
                            data-child-id={person.id}
                            x1={x1}
                            y1={y1}
                            x2={end.x}
                            y2={end.y}
                            stroke="var(--tree-line)"
                            strokeWidth={3}
                            pointerEvents="stroke"
                            className="cursor-pointer"
                            onPointerDown={(event) => event.stopPropagation()}
                          />
                        )}
                        <circle
                          data-line-point="1"
                          data-parent-ref="1"
                          data-parent-child-id={person.id}
                          data-parent-a={pid}
                          data-point-x={point?.x ?? (x1 + end.x) / 2}
                          data-point-y={point?.y ?? (y1 + end.y) / 2}
                          cx={point?.x ?? (x1 + end.x) / 2}
                          cy={point?.y ?? (y1 + end.y) / 2}
                          r={5}
                          fill="#d4f3e3"
                          stroke="var(--tree-line)"
                          strokeWidth={2}
                          pointerEvents="all"
                          className={`transition ${
                            connectFromId ? "cursor-crosshair" : "cursor-pointer"
                          } hover:fill-emerald-200 hover:stroke-emerald-900`}
                          onPointerDown={(event) => {
                            if (connectFromId) return;
                            event.stopPropagation();
                            canvasRef.current?.setPointerCapture(event.pointerId);
                            setDragParentPoint({ key, pointerId: event.pointerId });
                          }}
                        />
                      </g>
                    );
                  });
                })}
                {connectFromId && cursor && (
                  (() => {
                    const from = personsMap.get(connectFromId);
                    if (!from) return null;
                    const points = drawPath?.points ?? [];
                    const startTarget = points[0] ?? cursor;
                    const start = connectFromSide
                      ? getAnchorBySide(from, connectFromSide)
                      : getAnchorToPoint(from, startTarget);
                    const polyPoints = [start, ...points, cursor]
                      .map((p) => `${p.x},${p.y}`)
                      .join(" ");
                    return (
                      <polyline
                        points={polyPoints}
                        fill="none"
                        stroke="var(--tree-line)"
                        strokeWidth={2}
                        strokeDasharray="6 6"
                        pointerEvents="stroke"
                      />
                    );
                  })()
                )}
                </g>
                </svg>
                {persons.map((person) => (
                  <div
                    key={person.id}
                    className="absolute z-30"
                    style={{
                      left: (person.x ?? 0) + CANVAS_PAD,
                      top: (person.y ?? 0) + CANVAS_PAD,
                    }}
                  >
                    <PersonCard
                      person={person}
                      spouseName={
                        person.spouseId ? personsMap.get(person.spouseId)?.fullName : undefined
                      }
                      onPointerDown={handlePointerDown}
                      onHandlePointerDown={handleHandlePointerDown}
                      onHandleClick={handleHandleClick}
                      onEdit={openEditModal}
                      onDelete={handleDelete}
                    />
                  </div>
                ))}
              </div>
              </div>
            </div>
          )}
        </section>
      </main>

      <PersonFormModal
        open={modalOpen}
        title={modalTitle}
        initialData={editingPerson}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />

      {pendingLink && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setPendingLink(null)}
        >
          <div
            className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 className="font-display text-lg font-semibold text-slate-900">Qanday bog'lash?</h3>
            <p className="mt-2 text-sm text-slate-600">
              Ikki karta orasidagi bog'lanish turini tanlang.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={() => {
                  linkSpouseByIds(
                    pendingLink.fromId,
                    pendingLink.toId,
                    pendingLink.fromSide,
                    pendingLink.toSide
                  );
                  setPendingLink(null);
                }}
                className="rounded-sm bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Er / Xotin
              </button>
              <button
                onClick={() => {
                  linkFreeByIds(
                    pendingLink.fromId,
                    pendingLink.toId,
                    pendingLink.points,
                    pendingLink.fromSide,
                    pendingLink.toSide
                  );
                  setPendingLink(null);
                }}
                className="rounded-sm border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-700 hover:border-emerald-300"
              >
                Oddiy chiziq
              </button>
              <button
                onClick={() => setPendingLink(null)}
                className="rounded-sm border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Bekor qilish
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
