"use client";

import { useState } from "react";
import {
  Check,
  HardHat,
  Loader2,
  Plus,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import type { EngineerDTO } from "@/lib/data-service";

export function EngineerSelector({
  engineers,
  selectedIds = [],
  onChange,
  onEngineerCreated,
  onEngineerDeleted,
  onNotify,
  label = "Project is handled by:",
  selectable = true,
}: {
  engineers: EngineerDTO[];
  selectedIds?: string[];
  onChange?: (nextIds: string[]) => void;
  onEngineerCreated: (engineer: EngineerDTO) => void;
  onEngineerDeleted?: (engineerId: string) => void;
  onNotify?: (msg: string) => void;
  label?: string;
  selectable?: boolean;
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeEngineers = engineers.filter((e) => e.isActive);

  const toggleEngineer = (id: string) => {
    if (!selectable || !onChange) return;
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const handleCreateEngineer = async () => {
    setError(null);
    if (!name.trim() || !designation.trim()) {
      setError("Engineer Name and Designation are required.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/engineers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          designation: designation.trim(),
          specialization: specialization.trim() || null,
          phone: phone.trim() || null,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to add engineer.");
      }
      const created: EngineerDTO = data.engineer;
      onEngineerCreated(created);
      if (selectable && onChange) {
        onChange([...selectedIds, created.id]);
      }
      setName("");
      setDesignation("");
      setSpecialization("");
      setPhone("");
      setShowAddForm(false);
      onNotify?.(
        selectable
          ? `Added and selected ${created.name}`
          : `Added ${created.name} to Engineering Team`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save engineer.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEngineer = async (
    e: React.MouseEvent,
    eng: EngineerDTO
  ) => {
    e.preventDefault();
    e.stopPropagation();

    if (!window.confirm(`Delete ${eng.name}?`)) {
      return;
    }

    setDeletingId(eng.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/engineers/${eng.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete engineer.");
      }
      if (selectable && onChange && selectedIds.includes(eng.id)) {
        onChange(selectedIds.filter((id) => id !== eng.id));
      }
      onEngineerDeleted?.(eng.id);
      onNotify?.(`Deleted ${eng.name}`);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not delete engineer.";
      setError(msg);
      onNotify?.(msg);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      className={`space-y-3 rounded-xl border border-slate-200 p-4 ${
        selectable ? "bg-surface-muted/70" : "bg-white shadow-sm"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HardHat className="h-4 w-4 text-amber-600" />
          <span className="font-display text-xs font-bold uppercase tracking-wider text-navy-950">
            {label}
          </span>
          <span className="rounded-full bg-navy-900/10 px-2 py-0.5 font-mono text-[10px] font-bold text-navy-900">
            {selectable
              ? `${selectedIds.length} selected`
              : `${activeEngineers.length} active`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddForm((prev) => !prev);
            setError(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-50 px-3 py-1.5 font-display text-xs font-bold text-amber-900 hover:bg-amber-100 transition"
        >
          {showAddForm ? (
            <>
              <X className="h-3.5 w-3.5" />
              <span>Cancel</span>
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              <span>Add Engineer</span>
            </>
          )}
        </button>
      </div>

      {error && !showAddForm && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {/* Inline Add Engineer Panel */}
      {showAddForm && (
        <div className="space-y-3 rounded-xl border border-amber-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-navy-950">
            <UserPlus className="h-4 w-4 text-amber-600" />
            <span>
              {selectable
                ? "Quick-Add Active Engineer (auto-checks on save)"
                : "Add New Engineer to Directory"}
            </span>
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Engineer Name (e.g. Er. Sameer Kulkarni)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
            />
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="Designation (e.g. Senior Site Engineer)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
            />
            <input
              type="text"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="Specialty (optional, e.g. RCC & MEP)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
            />
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone (optional, e.g. +91 98...)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-navy-950 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={handleCreateEngineer}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 font-display text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-60 transition"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
              ) : (
                <Check className="h-3.5 w-3.5 text-amber-400" />
              )}
              <span>
                {selectable ? "Save & Assign Engineer" : "Save Engineer"}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Engineer Grid with Delete Buttons */}
      {activeEngineers.length === 0 ? (
        <p className="text-xs text-slate-500">
          No active engineers yet. Click &ldquo;+ Add Engineer&rdquo; to add a
          team member.
        </p>
      ) : (
        <div
          className={`grid grid-cols-1 gap-2 ${
            selectable ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          {activeEngineers.map((eng) => {
            const checked = selectable && selectedIds.includes(eng.id);
            const isDeleting = deletingId === eng.id;
            return (
              <div
                key={eng.id}
                className={`flex items-start justify-between gap-2 rounded-lg border px-3 py-2.5 text-xs transition ${
                  checked
                    ? "border-amber-500 bg-amber-50/80 text-navy-950 shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                {selectable ? (
                  <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleEngineer(eng.id)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-amber-500"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display font-bold text-navy-950">
                        {eng.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-600">
                        {eng.designation}
                        {eng.specialization ? ` • ${eng.specialization}` : ""}
                      </p>
                    </div>
                  </label>
                ) : (
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display font-bold text-navy-950">
                      {eng.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-600">
                      {eng.designation}
                      {eng.specialization ? ` • ${eng.specialization}` : ""}
                    </p>
                    {eng.phone && (
                      <p className="mt-0.5 truncate font-mono text-[10px] text-slate-400">
                        {eng.phone}
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={(e) => handleDeleteEngineer(e, eng)}
                  title={`Delete ${eng.name}`}
                  aria-label={`Delete ${eng.name}`}
                  className="mt-0.5 shrink-0 rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 transition"
                >
                  {isDeleting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-red-500" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
