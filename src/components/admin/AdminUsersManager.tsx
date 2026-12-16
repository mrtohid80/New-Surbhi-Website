"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  Check,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { AdminUserDTO } from "@/lib/data-service";
import { ADMIN_ROLES } from "@/lib/validations";

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  PROJECT_MANAGER: "Project Manager",
};

export function AdminUsersManager({
  adminUsers,
  currentAdminId,
  onAdminUsersChange,
  onCurrentUserUpdated,
  onNotify,
}: {
  adminUsers: AdminUserDTO[];
  currentAdminId: string;
  onAdminUsersChange: React.Dispatch<React.SetStateAction<AdminUserDTO[]>>;
  onCurrentUserUpdated: (user: AdminUserDTO) => void;
  onNotify: (msg: string) => void;
}) {
  const router = useRouter();

  // Create form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState<(typeof ADMIN_ROLES)[number]>("SUPER_ADMIN");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Edit modal/inline state
  const [editingUser, setEditingUser] = useState<AdminUserDTO | null>(null);
  const [editUsername, setEditUsername] = useState("");
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] =
    useState<(typeof ADMIN_ROLES)[number]>("SUPER_ADMIN");
  const [editPassword, setEditPassword] = useState("");
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const superAdminCount = adminUsers.filter(
    (u) => u.role === "SUPER_ADMIN"
  ).length;

  const handleCreateAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    if (username.trim().length < 3) {
      setCreateError("Username must be at least 3 characters.");
      return;
    }
    if (password.length < 6) {
      setCreateError("Password must be at least 6 characters.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
          name: name.trim() || undefined,
          role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to create admin user.");
      }
      onAdminUsersChange((prev) => [...prev, data.user]);
      setUsername("");
      setPassword("");
      setName("");
      setRole("SUPER_ADMIN");
      setShowCreatePassword(false);
      onNotify(`Created admin account @${data.user.username}`);
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "Could not create admin account."
      );
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = (user: AdminUserDTO) => {
    setEditingUser(user);
    setEditUsername(user.username);
    setEditName(user.name);
    setEditRole(
      user.role === "PROJECT_MANAGER" ? "PROJECT_MANAGER" : "SUPER_ADMIN"
    );
    setEditPassword("");
    setShowEditPassword(false);
    setEditError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setEditError(null);

    if (editUsername.trim().length < 3) {
      setEditError("Username must be at least 3 characters.");
      return;
    }
    if (editPassword && editPassword.length < 6) {
      setEditError("New password must be at least 6 characters.");
      return;
    }

    setSavingEdit(true);
    try {
      const res = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: editUsername.trim(),
          name: editName.trim() || editUsername.trim(),
          role: editRole,
          ...(editPassword ? { password: editPassword } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update admin user.");
      }

      const updated: AdminUserDTO = data.user;
      onAdminUsersChange((prev) =>
        prev.map((u) => (u.id === updated.id ? updated : u))
      );

      if (updated.id === currentAdminId) {
        onCurrentUserUpdated(updated);
        router.refresh();
      }

      setEditingUser(null);
      setEditPassword("");
      onNotify(
        `Updated @${updated.username}${
          editPassword ? " (username & password saved)" : ""
        }`
      );
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Could not update admin account."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteAdmin = async (user: AdminUserDTO) => {
    if (!window.confirm(`Delete admin account @${user.username}?`)) {
      return;
    }

    setDeletingId(user.id);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to delete admin user.");
      }
      onAdminUsersChange((prev) => prev.filter((u) => u.id !== user.id));
      onNotify(`Deleted admin account @${user.username}`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Create New Admin Form */}
      <form
        onSubmit={handleCreateAdminUser}
        className="space-y-4 self-start rounded-2xl border border-amber-300/80 bg-white p-6 shadow-architectural lg:col-span-5"
      >
        <div className="border-b border-slate-100 pb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
            <UserPlus className="h-3 w-3" />
            Access Control
          </span>
          <h2 className="mt-1 font-display text-lg font-bold text-navy-950">
            Create New Admin User
          </h2>
          <p className="text-xs text-slate-500">
            Issue new dashboard credentials using only a Username and Password.
          </p>
        </div>

        {createError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{createError}</span>
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy-900">
            Username *
          </label>
          <input
            type="text"
            required
            minLength={3}
            autoComplete="off"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. Shaiban"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-950 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy-900">
            Password * (min 6 characters)
          </label>
          <div className="relative">
            <input
              type={showCreatePassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-3.5 pr-11 text-sm text-navy-950 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
            <button
              type="button"
              onClick={() => setShowCreatePassword((s) => !s)}
              aria-label={
                showCreatePassword ? "Hide password" : "Show password"
              }
              className="absolute right-2.5 top-2 flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-950"
            >
              {showCreatePassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              Display Name (optional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Er. Shaiban Patel"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              Role
            </label>
            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value as (typeof ADMIN_ROLES)[number])
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-navy-950 focus:border-amber-500 focus:outline-none"
            >
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="PROJECT_MANAGER">Project Manager</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={creating}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3 font-display text-xs font-bold uppercase tracking-wider text-navy-950 shadow-sm hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 transition"
        >
          {creating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UserPlus className="h-4 w-4" />
          )}
          <span>Add Admin User</span>
        </button>
      </form>

      {/* Right: Registered Admins List + Edit Modal */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-amber-600" />
            <div>
              <h2 className="font-display text-base font-bold text-navy-950">
                Registered Admin Accounts
              </h2>
              <p className="text-xs text-slate-500">
                Change any admin&apos;s username or password anytime without code
                changes.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-navy-900 px-3 py-1 font-mono text-xs font-bold text-amber-400">
            {adminUsers.length} account{adminUsers.length === 1 ? "" : "s"}
          </span>
        </div>

        {/* Inline/Modal Edit Panel */}
        {editingUser && (
          <form
            onSubmit={handleSaveEdit}
            className="space-y-4 rounded-2xl border-2 border-navy-900 bg-white p-6 shadow-architectural-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-amber-600" />
                <h3 className="font-display text-base font-bold text-navy-950">
                  Edit Admin Credentials (@{editingUser.username})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
            </div>

            {editError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{editError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Username *
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Display Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  New Password (leave blank to keep current)
                </label>
                <div className="relative">
                  <input
                    type={showEditPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    placeholder="Leave blank to keep existing"
                    className="w-full rounded-xl border border-slate-300 py-2 pl-3.5 pr-10 text-sm text-navy-950 focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPassword((s) => !s)}
                    aria-label={
                      showEditPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-2 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                  >
                    {showEditPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-900">
                  Role
                </label>
                <select
                  value={editRole}
                  onChange={(e) =>
                    setEditRole(e.target.value as (typeof ADMIN_ROLES)[number])
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-navy-950 focus:border-amber-500 focus:outline-none"
                >
                  <option value="SUPER_ADMIN">Super Admin</option>
                  <option value="PROJECT_MANAGER">Project Manager</option>
                </select>
              </div>
            </div>

            {editingUser.id === currentAdminId && (
              <p className="text-[11px] font-medium text-emerald-700">
                Editing your active account automatically refreshes your JWT
                session cookie so you stay signed in.
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="submit"
                disabled={savingEdit}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 font-display text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-60"
              >
                {savingEdit ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
                ) : (
                  <Check className="h-3.5 w-3.5 text-amber-400" />
                )}
                <span>Save Username / Password</span>
              </button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {adminUsers.map((user) => {
            const isSelf = user.id === currentAdminId;
            const isLastSuper =
              user.role === "SUPER_ADMIN" && superAdminCount <= 1;
            const canDelete = !isSelf && !isLastSuper;
            const isDeleting = deletingId === user.id;

            return (
              <div
                key={user.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-extrabold text-navy-950">
                      @{user.username}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        user.role === "SUPER_ADMIN"
                          ? "bg-amber-100 text-amber-900"
                          : "bg-sky-100 text-sky-900"
                      }`}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      {ROLE_LABELS[user.role] || user.role}
                    </span>
                    {isSelf && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                        You (Signed In)
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-medium text-slate-600">
                    {user.name}
                    {user.email ? ` • ${user.email}` : ""}
                  </p>

                  <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                    <Calendar className="h-3 w-3" />
                    Created{" "}
                    {new Date(user.createdAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(user)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-display text-xs font-bold text-navy-950 hover:border-amber-500 hover:bg-amber-50 transition"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-amber-600" />
                    <span>Edit Username / Password</span>
                  </button>

                  {canDelete && (
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDeleteAdmin(user)}
                      title={`Delete @${user.username}`}
                      aria-label={`Delete @${user.username}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50 transition"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
