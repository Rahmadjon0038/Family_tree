"use client";

interface HeaderProps {
  onAddRoot: () => void;
  onResetDemo: () => void;
  totalCount: number;
  tool: "move" | "connect";
  onToolChange: (tool: "move" | "connect") => void;
}

export default function Header({
  onAddRoot,
  onResetDemo,
  totalCount,
  tool,
  onToolChange,
}: HeaderProps) {
  return (
    <header className="border-b border-emerald-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-500">
            Family Tree
          </p>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Oila Shajarasi
          </h1>
          <p className="text-sm text-emerald-700/70">
            Jami: {totalCount} odam
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 p-1">
            <button
              onClick={() => onToolChange("move")}
              className={`rounded-sm px-3 py-1 text-xs font-semibold transition ${
                tool === "move"
                  ? "bg-emerald-600 text-white"
                  : "text-emerald-700 hover:bg-emerald-100"
              }`}
            >
              Move
            </button>
            <button
              onClick={() => onToolChange("connect")}
              className={`rounded-sm px-3 py-1 text-xs font-semibold transition ${
                tool === "connect"
                  ? "bg-emerald-600 text-white"
                  : "text-emerald-700 hover:bg-emerald-100"
              }`}
            >
              Line
            </button>
          </div>
          <button
            onClick={onAddRoot}
            className="rounded-md bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            Root odam qo'shish
          </button>
          <button
            onClick={onResetDemo}
            className="rounded-md border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:border-emerald-300 hover:bg-emerald-50"
          >
            Demo data reset
          </button>
        </div>
      </div>
    </header>
  );
}
