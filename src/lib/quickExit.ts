/** Leave immediately for a neutral page. Replaces the current history entry (browser history can't be fully erased). */
export const NEUTRAL_URL = 'https://www.google.com/'
let impl: (url: string) => void = (url) => window.location.replace(url)
/** Test hook */
export const setExitImpl = (fn: (url: string) => void) => { impl = fn }
export const quickExit = () => impl(NEUTRAL_URL)
