/**
 * Formats a number in Indian Rupee currency using Indian numbering (₹1,00,000).
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats a number using Indian grouping without currency symbol (1,42,500).
 */
export function formatIndianNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

/**
 * Formats an ISO date string or Date into "DD MMM YYYY" in Asia/Kolkata timezone.
 */
export function formatDateIST(input: string | Date): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  const parts = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).formatToParts(date);

  const day = parts.find((p) => p.type === 'day')?.value ?? '';
  const month = parts.find((p) => p.type === 'month')?.value ?? '';
  const year = parts.find((p) => p.type === 'year')?.value ?? '';

  return `${day} ${month} ${year}`;
}

/**
 * Formats a Date into "hh:mm AM/PM IST" in Asia/Kolkata timezone.
 */
export function formatTimeIST(input: string | Date): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  const formatted = new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(date);

  return `${formatted.toUpperCase()} IST`;
}
