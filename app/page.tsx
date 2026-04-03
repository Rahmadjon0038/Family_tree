"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import Header from "@/components/Header";
import PersonFormModal, { PersonFormValues } from "@/components/PersonFormModal";
import PersonCard from "@/components/PersonCard";
import { Person } from "@/types/person";
import { addPerson, deletePersonAndDescendants, updatePerson } from "@/lib/tree";
import { getDemoPersons, loadPersons, resetPersons, savePersons } from "@/lib/storage";

function generateId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export default function Page() {
  const LINKS_KEY = "family-tree-links";
  const CARD_W = 260;
  const CARD_H = 140;
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [persons, setPersons] = useState<Person[]>([]);
  const [links, setLinks] = useState<
    Array<{ id: string; fromId: string; toId: string; points?: Array<{ x: number; y: number }> }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [parentId, setParentId] = useState<string | null>(null);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [tool, setTool] = useState<"move" | "connect">("move");
  const [zoom, setZoom] = useState(1);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(
    null
  );
  const [pendingLink, setPendingLink] = useState<{
    fromId: string;
    toId: string;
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

  useEffect(() => {
    const stored = loadPersons();
    if (stored.length === 0) {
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

  const saveLinks = (next: Array<{ id: string; fromId: string; toId: string; points?: any }>) => {
    setLinks(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LINKS_KEY, JSON.stringify(next));
    }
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
    setModalTitle("Root odam qo'shish");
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
    const baseX = parent?.x ?? 80;
    const baseY = parent?.y ?? 80;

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
      x: parent ? baseX : baseX + 280,
      y: parent ? baseY + CARD_H + 120 : baseY + 220,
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
    setPersons(next);
    savePersons(next);
  };

  const handleReset = () => {
    const confirmed = window.confirm("Demo ma'lumotlarni qayta tiklaysizmi?");
    if (!confirmed) return;
    const demo = resetPersons();
    setPersons(demo);
  };

  const linkSpouseByIds = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    const from = personsMap.get(fromId);
    const to = personsMap.get(toId);
    if (!from || !to) return;
    const next = persons.map((person) => {
      if (person.id === fromId) return { ...person, spouseId: toId };
      if (person.id === toId) return { ...person, spouseId: fromId };
      if (person.spouseId === fromId || person.spouseId === toId) {
        return { ...person, spouseId: null };
      }
      return person;
    });
    setPersons(next);
    savePersons(next);
  };

  const linkFreeByIds = (
    fromId: string,
    toId: string,
    points: Array<{ x: number; y: number }>
  ) => {
    if (fromId === toId) return;
    const id = `${fromId}_${toId}_${Date.now()}`;
    const exists = links.some(
      (link) =>
        (link.fromId === fromId && link.toId === toId) ||
        (link.fromId === toId && link.toId === fromId)
    );
    if (exists) return;
    saveLinks([...links, { id, fromId, toId, points }]);
  };

  const handleCardClick = (person: Person) => {
    if (tool !== "connect") return;
    if (!connectFromId) {
      setConnectFromId(person.id);
      setDrawPath({ fromId: person.id, points: [] });
      return;
    }
    setPendingLink({ fromId: connectFromId, toId: person.id, points: drawPath?.points ?? [] });
    setConnectFromId(null);
    setDrawPath(null);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>, person: Person) => {
    if (tool === "connect") {
      event.preventDefault();
      setConnectFromId(person.id);
      setDrawPath({ fromId: person.id, points: [] });
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      setCursor({ x: (event.clientX - rect.left) / zoom, y: (event.clientY - rect.top) / zoom });
      return;
    }
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const offsetX = (event.clientX - rect.left) / zoom - (person.x ?? 0);
    const offsetY = (event.clientY - rect.top) / zoom - (person.y ?? 0);
    setDragging({ id: person.id, offsetX, offsetY });
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (event.clientX - rect.left) / zoom;
    const y = (event.clientY - rect.top) / zoom;
    setCursor({ x, y });

    if (dragPoint) {
      const next = links.map((link) => {
        if (link.id !== dragPoint.linkId) return link;
        const points = (link.points ?? []).map((point: any, idx: number) =>
          idx === dragPoint.index ? { x, y } : point
        );
        return { ...link, points };
      });
      saveLinks(next);
      return;
    }

    if (!dragging) return;
    const next = persons.map((person) => {
      if (person.id !== dragging.id) return person;
      return {
        ...person,
        x: Math.max(0, x - dragging.offsetX),
        y: Math.max(0, y - dragging.offsetY),
      };
    });
    setPersons(next);
  };

  const handlePointerUp = () => {
    if (dragging) {
      savePersons(persons);
      setDragging(null);
    }
    if (dragPoint) {
      try {
        canvasRef.current?.releasePointerCapture?.(dragPoint.pointerId);
      } catch {
        // ignore
      }
      setDragPoint(null);
    }
    if (!connectFromId) return;

    setConnectFromId(null);
  };

  const handleCanvasPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      handlePointerUp();
      return;
    }
    if (!connectFromId) return;

    const path = (event.nativeEvent.composedPath?.() ?? []) as HTMLElement[];
    const personEl = path.find((el) => el?.dataset?.personId) as HTMLElement | undefined;
    if (personEl) {
      const targetId = personEl.dataset.personId;
      if (targetId && targetId !== connectFromId) {
        setPendingLink({
          fromId: connectFromId,
          toId: targetId,
          points: drawPath?.points ?? [],
        });
      }
      setConnectFromId(null);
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
    }
    setConnectFromId(null);
    setDrawPath(null);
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
          return { ...person, spouseId: null };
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
        onResetDemo={handleReset}
        totalCount={persons.length}
        tool={tool}
        onToolChange={(nextTool) => {
          setTool(nextTool);
          setConnectFromId(null);
        }}
      />
      <main className="mx-auto max-w-6xl px-4 pb-16">
        <section className="mt-8 rounded-lg bg-white p-6 shadow-sm ring-1 ring-emerald-100">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-500">
              Canvas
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
                Reset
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
                Root odam qo'shib, oila daraxtini shakllantiring.
              </p>
              <button
                onClick={openRootModal}
                className="mt-2 rounded-md bg-emerald-600 px-5 py-2 text-sm font-semibold text-white"
              >
                Root odam qo'shish
              </button>
            </div>
          ) : (
            <div
              ref={canvasRef}
              className="relative min-h-[900px] w-full overflow-auto rounded-md border border-emerald-100 bg-emerald-50/30"
              onPointerMove={handlePointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerLeave={handlePointerUp}
            >
              <div
                className="relative"
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "0 0",
                  minWidth: 4000,
                  minHeight: 2400,
                }}
              >
                <svg
                  className={`absolute inset-0 h-full w-full ${tool === "connect" ? "pointer-events-auto" : "pointer-events-none"} z-20`}
                  onClick={(event) => {
                    handleLineClick(event);
                    if (tool !== "connect" || !connectFromId) return;
                    const target = event.target as HTMLElement | null;
                    if (
                      target?.closest?.(
                        "[data-spouse-line],[data-parent-line],[data-free-line],[data-point]"
                      )
                    ) {
                      return;
                    }
                    const rect = canvasRef.current?.getBoundingClientRect();
                    if (!rect) return;
                    const x = (event.clientX - rect.left) / zoom;
                    const y = (event.clientY - rect.top) / zoom;
                    setDrawPath((prev) =>
                      prev ? { ...prev, points: [...prev.points, { x, y }] } : prev
                    );
                  }}
                >
                {persons.map((person) => {
                  if (!person.spouseId) return null;
                  const spouse = personsMap.get(person.spouseId);
                  if (!spouse) return null;
                  const { x1, y1, x2, y2 } = getAnchor(person, spouse);
                  return (
                    <g key={`${person.id}-${person.spouseId}`}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#2f7d4d"
                        strokeWidth={4}
                        strokeLinecap="round"
                        pointerEvents="stroke"
                      />
                      <line
                        data-spouse-line="1"
                        data-spouse-a={person.id}
                        data-spouse-b={spouse.id}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="transparent"
                        strokeWidth={12}
                      />
                    </g>
                  );
                })}
                {links.map((link) => {
                  const from = personsMap.get(link.fromId);
                  const to = personsMap.get(link.toId);
                  if (!from || !to) return null;
                  const points: Array<{ x: number; y: number }> = link.points ?? [];
                  const startTarget = points[0] ?? { x: (to.x ?? 0) + CARD_W / 2, y: (to.y ?? 0) + CARD_H / 2 };
                  const endTarget = points[points.length - 1] ?? {
                    x: (from.x ?? 0) + CARD_W / 2,
                    y: (from.y ?? 0) + CARD_H / 2,
                  };
                  const start = getAnchorToPoint(from, startTarget);
                  const end = getAnchorToPoint(to, endTarget);
                  const polyPoints = [start, ...points, end]
                    .map((p) => `${p.x},${p.y}`)
                    .join(" ");
                  return (
                    <g key={link.id}>
                      <polyline
                        points={polyPoints}
                        fill="none"
                        stroke="#1f8f5f"
                        strokeWidth={2}
                        pointerEvents="stroke"
                      />
                      <polyline
                        data-free-line="1"
                        data-link-id={link.id}
                        points={polyPoints}
                        stroke="transparent"
                        strokeWidth={12}
                      />
                      {points.map((point, index) => (
                        <circle
                          key={`${link.id}-${index}`}
                          cx={point.x}
                          cy={point.y}
                          r={6}
                          fill="#ffffff"
                          stroke="#1f8f5f"
                          strokeWidth={2}
                          className="cursor-move"
                          onPointerDown={(event) => {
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
                    const anchor = getAnchor(p1, p2);
                    const x1 = (anchor.x1 + anchor.x2) / 2;
                    const y1 = (anchor.y1 + anchor.y2) / 2;
                    const end = getAnchorToPoint(person, { x: x1, y: y1 });
                    return (
                    <line
                      key={`parent-${person.id}`}
                      data-parent-line="1"
                      data-parent-a={parentIds[0]}
                      data-parent-b={parentIds[1]}
                      data-child-id={person.id}
                      x1={x1}
                      y1={y1}
                      x2={end.x}
                      y2={end.y}
                      stroke="#65a87a"
                      strokeWidth={3}
                      pointerEvents="stroke"
                    />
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
                    const end = getAnchorToPoint(person, { x: x1, y: y1 });
                    return (
                    <line
                      key={`parent-${person.id}-${pid}`}
                      data-parent-line="1"
                      data-parent-a={pid}
                      data-child-id={person.id}
                      x1={x1}
                      y1={y1}
                      x2={end.x}
                      y2={end.y}
                      stroke="#65a87a"
                      strokeWidth={3}
                      pointerEvents="stroke"
                    />
                    );
                  });
                })}
                {connectFromId && cursor && (
                  (() => {
                    const from = personsMap.get(connectFromId);
                    if (!from) return null;
                    const points = drawPath?.points ?? [];
                    const startTarget = points[0] ?? cursor;
                    const start = getAnchorToPoint(from, startTarget);
                    const polyPoints = [start, ...points, cursor]
                      .map((p) => `${p.x},${p.y}`)
                      .join(" ");
                    return (
                      <polyline
                        points={polyPoints}
                        fill="none"
                        stroke="#2f7d4d"
                        strokeWidth={2}
                        strokeDasharray="6 6"
                        pointerEvents="stroke"
                      />
                    );
                  })()
                )}
                </svg>
                {persons.map((person) => (
                  <div
                    key={person.id}
                    className="absolute z-30"
                    style={{ left: person.x ?? 0, top: person.y ?? 0 }}
                  >
                    <PersonCard
                      person={person}
                      spouseName={
                        person.spouseId ? personsMap.get(person.spouseId)?.fullName : undefined
                      }
                      tool={tool}
                      onCardClick={handleCardClick}
                      onPointerDown={handlePointerDown}
                      onAddChild={openChildModal}
                      onEdit={openEditModal}
                      onDelete={handleDelete}
                    />
                  </div>
                ))}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl">
            <h3 className="font-display text-lg font-semibold text-slate-900">Qanday bog'lash?</h3>
            <p className="mt-2 text-sm text-slate-600">
              Ikki karta orasidagi bog'lanish turini tanlang.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={() => {
                  linkSpouseByIds(pendingLink.fromId, pendingLink.toId);
                  setPendingLink(null);
                }}
                className="rounded-sm bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Er / Xotin
              </button>
              <button
                onClick={() => {
                  linkFreeByIds(pendingLink.fromId, pendingLink.toId, pendingLink.points);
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
