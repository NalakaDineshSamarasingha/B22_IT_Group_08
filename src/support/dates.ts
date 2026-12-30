const SRI_LANKA = { timeZone: 'Asia/Colombo' } as const;

/** "13 Dec 2026" in Sri Lanka time (SRS 2.5). */
export function sriLankaDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { ...SRI_LANKA, day: '2-digit', month: 'short', year: 'numeric' });
}

/** "13 Dec 2026, 17:34" in Sri Lanka time (SRS 2.5). */
export function sriLankaDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    ...SRI_LANKA, day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
  });
}
