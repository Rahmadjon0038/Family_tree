"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Person } from "@/types/person";

interface PersonCardProps {
  person: Person;
  spouseName?: string;
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>, person: Person) => void;
  onHandlePointerDown: (event: React.PointerEvent<HTMLButtonElement>, person: Person) => void;
  onHandleClick: (
    event: React.MouseEvent<HTMLButtonElement>,
    person: Person,
    side: "top" | "right" | "bottom" | "left"
  ) => void;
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
  return "Erkak";
}

export default function PersonCard({
  person,
  spouseName,
  onPointerDown,
  onHandlePointerDown,
  onHandleClick,
  onEdit,
  onDelete,
}: PersonCardProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      data-person-id={person.id}
      className="tree-card cursor-move"
      onPointerDown={(event) => onPointerDown(event, person)}
    >
      <button
        type="button"
        data-line-handle="top"
        data-person-id={person.id}
        onPointerDown={(event) => onHandlePointerDown(event, person)}
        onClick={(event) => onHandleClick(event, person, "top")}
        className="absolute -top-2 left-1/2 h-3 w-3 -translate-x-1/2 cursor-crosshair rounded-full border border-emerald-900 bg-emerald-100 shadow-sm"
        aria-label="Yuqori bog'lash nuqtasi"
      />
      <button
        type="button"
        data-line-handle="right"
        data-person-id={person.id}
        onPointerDown={(event) => onHandlePointerDown(event, person)}
        onClick={(event) => onHandleClick(event, person, "right")}
        className="absolute right-[-6px] top-1/2 h-3 w-3 -translate-y-1/2 cursor-crosshair rounded-full border border-emerald-900 bg-emerald-100 shadow-sm"
        aria-label="O'ng bog'lash nuqtasi"
      />
      <button
        type="button"
        data-line-handle="bottom"
        data-person-id={person.id}
        onPointerDown={(event) => onHandlePointerDown(event, person)}
        onClick={(event) => onHandleClick(event, person, "bottom")}
        className="absolute -bottom-2 left-1/2 h-3 w-3 -translate-x-1/2 cursor-crosshair rounded-full border border-emerald-900 bg-emerald-100 shadow-sm"
        aria-label="Pastki bog'lash nuqtasi"
      />
      <button
        type="button"
        data-line-handle="left"
        data-person-id={person.id}
        onPointerDown={(event) => onHandlePointerDown(event, person)}
        onClick={(event) => onHandleClick(event, person, "left")}
        className="absolute left-[-6px] top-1/2 h-3 w-3 -translate-y-1/2 cursor-crosshair rounded-full border border-emerald-900 bg-emerald-100 shadow-sm"
        aria-label="Chap bog'lash nuqtasi"
      />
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
              Ko'rish
            </span>
          </button>
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-md bg-emerald-50 text-sm font-semibold text-emerald-700">
            {getInitials(person.fullName)}
          </div>
        )}
        <div>
          <p className="text-base font-semibold text-emerald-900">{person.fullName}</p>
          <p className="text-xs font-semibold text-emerald-700">{formatGender(person.gender)}</p>
          <p className="text-xs text-emerald-700/70">
            {person.birthDate ? `Tug'ilgan: ${person.birthDate}` : "Tug'ilgan sana yo'q"}
          </p>
        </div>
      </div>
      {person.note && <p className="mt-3 text-xs font-medium text-emerald-800">{person.note}</p>}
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
          Tahrirlash
        </button>
        <button
          onClick={(event) => {
            event.stopPropagation();
            onDelete(person.id);
          }}
          className="rounded-sm border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 hover:border-rose-300"
        >
          O'chirish
        </button>
      </div>

      {previewOpen &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4"
            onClick={() => setPreviewOpen(false)}
          >
            <div
              className="relative max-h-[80vh] w-[80vw] max-w-3xl"
              onClick={(e) => e.stopPropagation()}
            >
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
                className="max-h-[80vh] w-full rounded-md object-contain shadow-2xl"
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
