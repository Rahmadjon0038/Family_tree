"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Person, TreePerson } from "@/types/person";

interface TreeNodeProps {
  node: TreePerson;
  getPersonById: (id: string) => Person | undefined;
  onEdit: (person: TreePerson) => void;
  onDelete: (personId: string) => void;
  onLinkSpouse: (person: TreePerson) => void;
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

export default function TreeNode({
  node,
  getPersonById,
  onEdit,
  onDelete,
  onLinkSpouse,
}: TreeNodeProps) {
  const hasChildren = node.children.length > 0;
  const hasMultipleChildren = node.children.length > 1;
  const [previewOpen, setPreviewOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const spouse = node.spouseId ? getPersonById(node.spouseId) : undefined;

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="tree-node">
      <div className="tree-card">
        <div className="flex items-center gap-3">
          {node.photoUrl ? (
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="group relative h-14 w-14 overflow-hidden rounded-md"
              aria-label="Rasmni kattalashtirish"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={node.photoUrl}
                alt={node.fullName}
                className="h-14 w-14 rounded-md object-cover transition duration-200 group-hover:scale-105"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-emerald-900/40 text-[10px] font-semibold uppercase tracking-wide text-white opacity-0 transition group-hover:opacity-100">
                Ko'rish
              </span>
            </button>
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-md bg-emerald-50 text-sm font-semibold text-emerald-700">
              {getInitials(node.fullName)}
            </div>
          )}
          <div>
            <p className="text-base font-semibold text-emerald-900">{node.fullName}</p>
            <p className="text-xs font-semibold text-emerald-700">{formatGender(node.gender)}</p>
            <p className="text-xs text-emerald-700/70">
              {node.birthDate ? `Tug'ilgan: ${node.birthDate}` : "Tug'ilgan sana yo'q"}
            </p>
          </div>
        </div>
        {node.note && <p className="mt-3 text-xs font-medium text-emerald-800">{node.note}</p>}
        {spouse && (
          <div className="mt-3 rounded-md border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            <p className="font-semibold">Turmush o'rtoq</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="h-px w-6 bg-emerald-400" />
              <span>{spouse.fullName}</span>
            </div>
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => onEdit(node)}
            className="rounded-sm border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 hover:border-emerald-300"
          >
            Tahrirlash
          </button>
          <button
            onClick={() => onDelete(node.id)}
            className="rounded-sm border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 hover:border-rose-300"
          >
            O'chirish
          </button>
          <button
            onClick={() => onLinkSpouse(node)}
            className="rounded-sm border border-emerald-300 px-3 py-1 text-xs font-semibold text-emerald-700 hover:border-emerald-400"
          >
            Er/Xotin bog'lash
          </button>
        </div>
      </div>

      {hasChildren && (
        <div className="tree-children">
          <div className="tree-children-line" />
          <div className={`tree-children-row ${hasMultipleChildren ? "tree-children-row--multi" : ""}`}>
            {node.children.map((child) => (
              <div key={child.id} className="tree-child">
                <div className="tree-child-line" />
                <TreeNode
                  node={child}
                  getPersonById={getPersonById}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onLinkSpouse={onLinkSpouse}
                />
              </div>
            ))}
          </div>
        </div>
      )}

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
                src={node.photoUrl}
                alt={node.fullName}
                className="max-h-[80vh] w-full rounded-md object-contain shadow-2xl"
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
