/**
 * Maps internal role values to display labels.
 * The database stores 'receiver' but the UI shows 'CHECKER'.
 */
export const ROLE_DISPLAY: Record<string, string> = {
  supervisor: "SUPERVISOR",
  receiver: "CHECKER",
};

/**
 * Returns the display label for a given role.
 */
export function getRoleDisplay(role: string): string {
  return ROLE_DISPLAY[role] || role.toUpperCase();
}

/**
 * Available roles for selection in the UI.
 */
export const ASSIGNABLE_ROLES = [
  { value: "receiver", label: "CHECKER" },
  { value: "supervisor", label: "SUPERVISOR" },
] as const;
