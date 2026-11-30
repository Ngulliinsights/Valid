/** Pilot settings. Bump contentVersion whenever any scenario, card, case or rating text changes. */
export const PILOT = {
  name: 'VALID pilot',
  contentVersion: 'pilot-0.2',
  /** Show the briefing / consent screen once per browser session */
  briefingRequired: true,
  /** Audience note shown in the briefing (text lives in i18n: brief.audience) */
  minAge: 16,
} as const
