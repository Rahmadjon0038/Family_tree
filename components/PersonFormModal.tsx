"use client";

import { useEffect, useMemo, useState } from "react";
import { Gender, Person } from "@/types/person";

export interface PersonFormValues {
  fullName: string;
  gender: Gender;
  birthDate: string;
  photoUrl: string;
  note: string;
}

interface PersonFormModalProps {
  open: boolean;
  title: string;
  initialData?: Person | null;
  onClose: () => void;
  onSave: (values: PersonFormValues) => void;
}

const genders: { label: string; value: Gender }[] = [
  { label: "Erkak", value: "male" },
  { label: "Ayol", value: "female" },
];

export default function PersonFormModal({
  open,
  title,
  initialData,
  onClose,
  onSave,
}: PersonFormModalProps) {
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [birthDate, setBirthDate] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ fullName?: string; gender?: string }>({});

  useEffect(() => {
    if (!open) return;
    setFullName(initialData?.fullName ?? "");
    setGender(initialData?.gender ?? "");
    setBirthDate(initialData?.birthDate ?? "");
    setPhotoUrl(initialData?.photoUrl ?? "");
    setNote(initialData?.note ?? "");
    setErrors({});
  }, [open, initialData]);

  const hint = useMemo(() => {
    if (birthDate) return "";
    return "Tug'ilgan sana kiritish ixtiyoriy.";
  }, [birthDate]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  if (!open) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: { fullName?: string; gender?: string } = {};
    if (!fullName.trim()) nextErrors.fullName = "Ism majburiy.";
    if (!gender) nextErrors.gender = "Jinsni tanlang.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSave({
      fullName: fullName.trim(),
      gender: gender as Gender,
      birthDate: birthDate.trim(),
      photoUrl: photoUrl.trim(),
      note: note.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-10"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-slate-900">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-sm border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            Yopish
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700">To'liq ism</label>
            <input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="mt-2 w-full rounded-md border border-emerald-200 px-4 py-2 text-sm focus:border-emerald-400 focus:outline-none"
              placeholder="Masalan: Asadbek Karimov"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-rose-500">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">Jins</label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {genders.map((item) => (
                <button
                  type="button"
                  key={item.value}
                  onClick={() => setGender(item.value)}
                  className={`rounded-md border px-3 py-2 text-sm font-semibold transition ${
                    gender === item.value
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-emerald-200 text-emerald-700 hover:border-emerald-400"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {errors.gender && (
              <p className="mt-1 text-xs text-rose-500">{errors.gender}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Tug'ilgan sana (ixtiyoriy)
            </label>
            <input
              type="text"
              value={birthDate}
              onChange={(event) => setBirthDate(event.target.value)}
              className="mt-2 w-full rounded-md border border-emerald-200 px-4 py-2 text-sm focus:border-emerald-400 focus:outline-none"
              placeholder="Masalan: 12.05.1998 yoki 1998-05-12"
            />
            {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">Photo URL</label>
            <input
              value={photoUrl}
              onChange={(event) => setPhotoUrl(event.target.value)}
              className="mt-2 w-full rounded-md border border-emerald-200 px-4 py-2 text-sm focus:border-emerald-400 focus:outline-none"
              placeholder="https://..."
            />
            <div className="mt-3 flex items-center gap-3">
              <label className="text-xs font-semibold text-emerald-700">
                Kompyuterdan yuklash
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block text-xs text-emerald-700 file:mr-3 file:rounded-sm file:border-0 file:bg-emerald-600 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white hover:file:bg-emerald-700"
              />
            </div>
            {photoUrl && (
              <div className="mt-3 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoUrl}
                  alt="Preview"
                  className="h-14 w-14 rounded-md object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPhotoUrl("")}
                  className="rounded-sm border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 hover:border-rose-300"
                >
                  Rasmni olib tashlash
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">Izoh</label>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              className="mt-2 w-full rounded-md border border-emerald-200 px-4 py-2 text-sm focus:border-emerald-400 focus:outline-none"
              placeholder="Qisqa izoh yozing"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-sm border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="rounded-sm bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              Saqlash
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
