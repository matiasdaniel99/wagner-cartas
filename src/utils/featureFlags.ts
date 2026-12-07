/**
 * Feature flags controlled by Vite environment variables.
 *
 * The card/photo editor is disabled by default for public & online builds so every
 * player shares the exact same official catalog. To re-enable it temporarily for
 * maintenance, set `VITE_ENABLE_EDITOR=true` in `.env` and rebuild/restart.
 */
export function isEditorEnabled(
  rawFlag: string | boolean | undefined = import.meta.env?.VITE_ENABLE_EDITOR,
): boolean {
  if (rawFlag === true) return true;
  if (typeof rawFlag !== 'string') return false;
  return rawFlag.trim().toLowerCase() === 'true';
}
