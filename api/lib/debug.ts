/**
 * Simple debug logger controlled by the DEBUG env var.
 */
export function logDebug(...args: any[]) {
  if (process.env.DEBUG) {
    // eslint-disable-next-line no-console
    console.log('[debug]', ...args);
  }
}
