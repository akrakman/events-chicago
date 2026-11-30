/**
 * Utility to parse various date formats from event pages and titles into a Date object.
 */
export function parseEventDate(
  dateInput?: any,
  title?: string | null
): { date: Date | null; dateStr: string | null } {
  // 1. If dateInput is already a Date object
  if (dateInput instanceof Date && !isNaN(dateInput.getTime())) {
    return { date: dateInput, dateStr: dateInput.toISOString() };
  }

  // 2. Try string dateInput if available
  if (typeof dateInput === 'string' && dateInput.trim() !== '') {
    const trimmed = dateInput.trim();
    const d = new Date(trimmed);
    if (!isNaN(d.getTime())) {
      return { date: d, dateStr: trimmed };
    }
  }

  // 3. Try number timestamp
  if (typeof dateInput === 'number' && !isNaN(dateInput)) {
    const d = new Date(dateInput);
    if (!isNaN(d.getTime())) {
      return { date: d, dateStr: d.toISOString() };
    }
  }

  // 4. Try regex extraction from title (e.g. "09/18/26 Shabbat Shuvah", "09/18/2026", or "12/2")
  if (title) {
    // MM/DD/YY or MM/DD/YYYY
    const slashMatch = title.match(/\b(0?[1-9]|1[0-2])\/(0?[1-9]|[12]\d|3[01])\/((?:20)?\d{2})\b/);
    if (slashMatch) {
      const month = parseInt(slashMatch[1], 10);
      const day = parseInt(slashMatch[2], 10);
      let year = parseInt(slashMatch[3], 10);
      if (year < 100) year += 2000;

      // Default to 7 PM Chicago time so evening events stay on the intended Central calendar day
      const mm = String(month).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      const parsed = new Date(`${year}-${mm}-${dd}T19:00:00-06:00`);
      if (!isNaN(parsed.getTime())) {
        return { date: parsed, dateStr: slashMatch[0] };
      }
    }

    // MM/DD without year (e.g. "Israeli Coalition Simulation - 12/2")
    const shortSlashMatch = title.match(/\b(0?[1-9]|1[0-2])\/(0?[1-9]|[12]\d|3[01])(?![\/\d])/);
    if (shortSlashMatch) {
      const month = parseInt(shortSlashMatch[1], 10);
      const day = parseInt(shortSlashMatch[2], 10);
      const now = new Date();
      let year = now.getFullYear();
      const mm = String(month).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      let parsed = new Date(`${year}-${mm}-${dd}T19:00:00-06:00`);
      // If more than 60 days in the past, roll forward to next year (e.g. Nov looking at Jan events)
      if (!isNaN(parsed.getTime()) && parsed.getTime() < now.getTime() - 60 * 86400 * 1000) {
        year += 1;
        parsed = new Date(`${year}-${mm}-${dd}T19:00:00-06:00`);
      }
      if (!isNaN(parsed.getTime())) {
        return { date: parsed, dateStr: shortSlashMatch[0] };
      }
    }

    // Month Name Day (e.g. "Sept 22" or "September 22, 2026")
    const monthNameMatch = title.match(
      /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/i
    );
    if (monthNameMatch) {
      const currentYear = new Date().getFullYear();
      const year = monthNameMatch[3] ? parseInt(monthNameMatch[3], 10) : currentYear;
      const str = `${monthNameMatch[1]} ${monthNameMatch[2]}, ${year} 19:00:00`;
      const parsed = new Date(str);
      if (!isNaN(parsed.getTime())) {
        return { date: parsed, dateStr: monthNameMatch[0] };
      }
    }
  }

  return {
    date: null,
    dateStr: typeof dateInput === 'string' ? dateInput : null,
  };
}
