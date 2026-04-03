"use client";

import { useState } from "react";
import { Person } from "@/types/person";

interface PersonCardProps {
  person: Person;
  spouseName?: string;
  tool: "move" | "connect";
  onCardClick: (person: Person) => void;
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>, person: Person) => void;
  onAddChild: (parentId: string) => void;
  onEdit: (person: Person) => void;
  onDelete: (personId: string) => void;
}

function getInitials(name: string) {
  const parts = name.split(" ").filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return `${first}${last}`.toUpperCase();
}

function formatGender(gender: string) {
  if (gender === "male") return "Erkak";
  if (gender === "female") return "Ayol";
  return "Boshqa";
}

export default function PersonCard({
  person,
  spouseName,
  tool,
  onCardClick,
  onPointerDown,
  onAddChild,
  onEdit,
  onDelete,
}: PersonCardProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <div
      data-person-id={person.id}
      className={`tree-card ${tool === "connect" ? "cursor-crosshair" : "cursor-move"}`}
      onClick={() => onCardClick(person)}
      onPointerDown={(event) => onPointerDown(event, person)}
    >
      <div className="flex items-center gap-3">
        {person.photoUrl ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setPreviewOpen(true);
            }}
            className="group relative h-14 w-14 overflow-hidden rounded-md"
            aria-label="Rasmni kattalashtirish"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={person.photoUrl}
              alt={person.fullName}
              className="h-14 w-14 rounded-md object-cover transition duration-200 group-hover:scale-105"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-emerald-900/40 text-[10px] font-semibold uppercase tracking-wide text-white opacity-0 transition group-hover:opacity-100">
              View
            </span>
          </button>
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-md bg-emerald-50 text-sm font-semibold text-emerald-700">
            {getInitials(person.fullName)}
          </div>
        )}
        <div>
          <p className="text-base font-semibold text-slate-900">{person.fullName}</p>
          <p className="text-xs text-slate-500">{formatGender(person.gender)}</p>
          <p className="text-xs text-slate-400">
            {person.birthDate ? `Tug'ilgan: ${person.birthDate}` : "Tug'ilgan sana yo'q"}
          </p>
        </div>
      </div>
      {person.note && <p className="mt-3 text-xs text-emerald-700/80">{person.note}</p>}
      {spouseName && (
        <div className="mt-3 rounded-md border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          <p className="font-semibold">Turmush o'rtoq</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="h-px w-6 bg-emerald-400" />
            <span>{spouseName}</span>
          </div>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={(event) => {
            event.stopPropagation();
            onEdit(person);
          }}
          className="rounded-sm border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 hover:border-emerald-300"
        >
          Edit
        </button>
        <button
          onClick={(event) => {
            event.stopPropagation();
            onDelete(person.id);
          }}
          className="rounded-sm border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 hover:border-rose-300"
        >
          Delete
        </button>
        <button
          onClick={(event) => {
            event.stopPropagation();
            onAddChild(person.id);
          }}
          className="rounded-sm bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          Farzand qo'shish
        </button>
      </div>

      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4"
          onClick={() => setPreviewOpen(false)}
        >
          <div className="relative max-h-[85vh] w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="absolute -top-10 right-0 rounded-sm border border-white/40 px-3 py-1 text-xs font-semibold text-white hover:bg-white/10"
            >
              Yopish
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={person.photoUrl}
              alt={person.fullName}
              className="max-h-[85vh] w-full rounded-md object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
