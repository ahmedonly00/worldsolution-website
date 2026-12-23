declare module 'virtual:site-content' {
  /** Saved overrides keyed by top-level content key (see vite.config.ts). */
  const saved: Record<string, unknown>
  export default saved
}
