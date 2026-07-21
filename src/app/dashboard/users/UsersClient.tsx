"use client";

import { useActionState, useState, useTransition } from "react";
import { inviteUser, updateUserRole, revokeInvite } from "./actions";
import { getRoleDisplay, ASSIGNABLE_ROLES } from "@/utils/roles";
import { Loader2, Copy, Check, Trash2, AlertTriangle } from "lucide-react";

// ── Types ──────────────────────────────────────────────────
interface ActiveUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface PendingInvite {
  id: string;
  email: string;
  role: string;
  token: string;
  expires_at: string;
  created_at: string;
}

interface UsersClientProps {
  activeUsers: ActiveUser[];
  pendingInvites: PendingInvite[];
  supervisorCount: number;
  origin: string;
}

// ── Invite Form ────────────────────────────────────────────
function InviteForm({ origin }: { origin: string }) {
  const [state, formAction, isPending] = useActionState(inviteUser, null);
  const [copiedToken, setCopiedToken] = useState(false);

  const copyLink = () => {
    if (state?.token) {
      navigator.clipboard.writeText(`${origin}/register?token=${state.token}`);
      setCopiedToken(true);
      setTimeout(() => setCopiedToken(false), 2000);
    }
  };

  return (
    <div className="bg-neutral-950 border border-neutral-800 p-6 space-y-5">
      <h2 className="text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase">
        [ Invite User ]
      </h2>

      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase text-neutral-400 block">
            Email Address
          </label>
          <input
            type="email"
            name="email"
            required
            disabled={isPending}
            className="form-input"
            placeholder="user@example.com"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase text-neutral-400 block">
            Role
          </label>
          <div className="flex gap-2">
            {ASSIGNABLE_ROLES.map((r) => (
              <label
                key={r.value}
                className="flex-1 cursor-pointer"
              >
                <input
                  type="radio"
                  name="role"
                  value={r.value}
                  defaultChecked={r.value === "receiver"}
                  className="peer sr-only"
                />
                <div className="jjwl-radio-tile">
                  {r.label}
                </div>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-white text-black font-bold py-3 text-xs tracking-[0.2em] uppercase hover:bg-neutral-200 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              SENDING INVITE...
            </>
          ) : (
            "INVITE"
          )}
        </button>
      </form>

      {/* Error */}
      {state?.error && (
        <div className="bg-jjwl-darkred border border-red-500 text-white text-xs p-3 font-bold uppercase">
          ERROR: {state.error}
        </div>
      )}

      {/* Success — show link */}
      {state?.success && state.token && (
        <div className="border border-green-500/30 bg-green-500/5 p-4 space-y-3">
          <p className="text-[10px] font-bold tracking-[0.2em] text-green-400 uppercase">
            Invite created successfully
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={`${origin}/register?token=${state.token}`}
              className="flex-1 bg-black border border-neutral-800 text-neutral-400 text-[10px] font-mono px-3 py-2 truncate outline-none"
            />
            <button
              type="button"
              onClick={copyLink}
              className={`px-4 py-2 text-[10px] font-bold tracking-[0.2em] uppercase border transition-all duration-150 flex items-center gap-2 shrink-0 ${
                copiedToken
                  ? "border-green-500 text-green-400 bg-green-500/10"
                  : "border-neutral-700 text-white hover:border-neutral-500"
              }`}
            >
              {copiedToken ? (
                <>
                  <Check className="w-3 h-3" />
                  COPIED!
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  COPY LINK
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Role Selector (inline dropdown) ────────────────────────
function RoleSelector({
  userId,
  currentRole,
  isLastSupervisor,
}: {
  userId: string;
  currentRole: string;
  isLastSupervisor: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleChange = (newRole: string) => {
    if (newRole === currentRole) return;
    setError(null);

    startTransition(async () => {
      const result = await updateUserRole(userId, newRole);
      if (result.error) {
        setError(result.error);
      }
    });
  };

  if (isLastSupervisor && currentRole === "supervisor") {
    return (
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold tracking-[0.2em] text-jjwl-gold uppercase px-2 py-1 bg-jjwl-gold/10 border border-jjwl-gold/30">
          SUPERVISOR
        </span>
        <span className="text-[9px] text-neutral-600" title="Cannot demote the last supervisor">
          🔒
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={currentRole}
        onChange={(e) => handleChange(e.target.value)}
        disabled={isPending}
        className="jjwl-select"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 6px center",
        }}
      >
        {ASSIGNABLE_ROLES.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </select>
      {isPending && <Loader2 className="w-3 h-3 animate-spin text-neutral-500" />}
      {error && (
        <span className="text-[9px] text-red-400 font-bold uppercase">{error}</span>
      )}
    </div>
  );
}

// ── Copy Link Button ───────────────────────────────────────
function CopyLinkButton({ token, origin }: { token: string; origin: string }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(`${origin}/register?token=${token}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`text-[9px] font-bold tracking-[0.15em] uppercase px-2 py-1 border transition-all duration-150 flex items-center gap-1 ${
        copied
          ? "border-green-500 text-green-400"
          : "border-neutral-800 text-neutral-500 hover:text-white hover:border-neutral-600"
      }`}
    >
      {copied ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
      {copied ? "COPIED!" : "COPY LINK"}
    </button>
  );
}

// ── Revoke Button ──────────────────────────────────────────
function RevokeButton({ inviteId }: { inviteId: string }) {
  const [isPending, startTransition] = useTransition();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleRevoke = () => {
    startTransition(async () => {
      await revokeInvite(inviteId);
      setShowConfirm(false);
    });
  };

  if (showConfirm) {
    return (
      <div className="flex items-center gap-1">
        <button
          onClick={handleRevoke}
          disabled={isPending}
          className="text-[9px] font-bold tracking-[0.15em] uppercase px-2 py-1 border border-red-500 text-red-400 hover:bg-red-500/10 transition-all duration-150 disabled:opacity-50"
        >
          {isPending ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : "CONFIRM"}
        </button>
        <button
          onClick={() => setShowConfirm(false)}
          className="text-[9px] font-bold tracking-[0.15em] uppercase px-2 py-1 border border-neutral-800 text-neutral-500 hover:text-white transition-all duration-150"
        >
          CANCEL
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowConfirm(true)}
      className="text-[9px] font-bold tracking-[0.15em] uppercase px-2 py-1 border border-neutral-800 text-neutral-500 hover:text-red-400 hover:border-red-500/50 transition-all duration-150 flex items-center gap-1"
    >
      <Trash2 className="w-2.5 h-2.5" />
      REVOKE
    </button>
  );
}

// ── Time helpers ───────────────────────────────────────────
function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function timeUntil(dateStr: string): { text: string; isUrgent: boolean; isExpired: boolean } {
  const diff = new Date(dateStr).getTime() - Date.now();
  if (diff <= 0) return { text: "Expired", isUrgent: false, isExpired: true };
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 24) return { text: `${hours}h left`, isUrgent: true, isExpired: false };
  const days = Math.floor(hours / 24);
  return { text: `${days}d left`, isUrgent: false, isExpired: false };
}

// ── Main Component ─────────────────────────────────────────
export function UsersClient({
  activeUsers,
  pendingInvites,
  supervisorCount,
  origin,
}: UsersClientProps) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-4">
        <h1 className="text-2xl font-bold tracking-[0.2em]">USER MANAGEMENT</h1>
        <p className="text-xs text-neutral-500 mt-1 uppercase">
          {activeUsers.length} active users · {pendingInvites.length} pending invites
        </p>
      </div>

      {/* Invite Form */}
      <InviteForm origin={origin} />

      {/* Active Users */}
      <div className="space-y-3">
        <h2 className="text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase">
          [ Active Users — {activeUsers.length} ]
        </h2>

        {activeUsers.length === 0 ? (
          <p className="text-xs text-neutral-600 py-4">No active users found.</p>
        ) : (
          <div className="space-y-1">
            {activeUsers.map((user) => (
              <div
                key={user.id}
                className="bg-neutral-950 border border-neutral-800 p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-8 h-8 bg-neutral-800 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-white">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{user.name}</p>
                    <p className="text-[10px] text-neutral-500 font-mono truncate">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <RoleSelector
                    userId={user.id}
                    currentRole={user.role}
                    isLastSupervisor={supervisorCount <= 1 && user.role === "supervisor"}
                  />
                  <span className="text-[9px] font-bold tracking-[0.15em] uppercase px-2 py-1 bg-green-500/10 border border-green-500/30 text-green-400">
                    Active
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Invites */}
      <div className="space-y-3">
        <h2 className="text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase">
          [ Pending Invites — {pendingInvites.length} ]
        </h2>

        {pendingInvites.length === 0 ? (
          <p className="text-xs text-neutral-600 py-4">No pending invites.</p>
        ) : (
          <div className="space-y-1">
            {pendingInvites.map((invite) => {
              const expiry = timeUntil(invite.expires_at);
              return (
                <div
                  key={invite.id}
                  className={`bg-neutral-950 border p-4 flex flex-wrap items-center justify-between gap-3 ${
                    expiry.isExpired
                      ? "border-neutral-900 opacity-50"
                      : "border-neutral-800"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-8 h-8 bg-neutral-800 flex items-center justify-center shrink-0">
                      <span className="text-xs text-neutral-500">@</span>
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm font-mono truncate ${
                        expiry.isExpired ? "text-neutral-600 line-through" : "text-white"
                      }`}>
                        {invite.email}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[9px] text-neutral-600">
                          Invited {timeAgo(invite.created_at)}
                        </span>
                        <span className="text-[9px] text-neutral-700">·</span>
                        <span className={`text-[9px] font-bold ${
                          expiry.isExpired
                            ? "text-red-500"
                            : expiry.isUrgent
                            ? "text-amber-400"
                            : "text-neutral-500"
                        }`}>
                          {expiry.isUrgent && !expiry.isExpired && (
                            <AlertTriangle className="w-2.5 h-2.5 inline mr-1" />
                          )}
                          {expiry.text}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold tracking-[0.2em] uppercase px-2 py-1 border ${
                      invite.role === "supervisor"
                        ? "text-jjwl-gold border-jjwl-gold/30 bg-jjwl-gold/10"
                        : "text-neutral-400 border-neutral-800"
                    }`}>
                      {getRoleDisplay(invite.role)}
                    </span>
                    {!expiry.isExpired && (
                      <>
                        <CopyLinkButton token={invite.token} origin={origin} />
                        <RevokeButton inviteId={invite.id} />
                      </>
                    )}
                    {expiry.isExpired && (
                      <span className="text-[9px] font-bold tracking-[0.15em] uppercase px-2 py-1 border border-red-500/30 text-red-500">
                        EXPIRED
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
