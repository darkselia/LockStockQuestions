/**
 * The seasonal decoration is independent of the selected Vuetify color theme.
 * In automatic mode, use the visitor's local calendar date.
 */
export function isNewYearEnabled(date: Date, mode?: string): boolean {
  if (mode === 'true') return true;
  if (mode === 'false') return false;

  const month = date.getMonth();
  const day = date.getDate();
  return (month === 11 && day >= 20) || (month === 0 && day <= 14);
}
