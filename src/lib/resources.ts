/** Support lines shown everywhere. Verified Nov 2026; hours noted where limited. */
export interface SupportLine { name: string; detail: string }
export interface SupportRegion { id: string; label: string; lines: SupportLine[] }

export const SUPPORT_REGIONS: SupportRegion[] = [
  { id: 'ke', label: 'Kenya', lines: [
    { name: 'Emergency services', detail: '999' },
    { name: 'Befrienders Kenya (emotional support)', detail: '+254 722 178 177 · phone, SMS, WhatsApp · Mon–Fri 9am–5pm' },
    { name: 'National GBV helpline 1195', detail: 'Toll-free, 24/7. You can also call on behalf of someone else.' },
    { name: 'National Child Helpline', detail: '116 · free · 24/7' } ] },
  { id: 'us', label: 'United States', lines: [
    { name: '988 Suicide & Crisis Lifeline', detail: 'Call or text 988' },
    { name: 'National Domestic Violence Hotline', detail: 'Call 1-800-799-7233, or text START to 88788' } ] },
  { id: 'world', label: 'Elsewhere', lines: [{ name: 'Find a Helpline', detail: 'findahelpline.com — lines by country' }] },
]
