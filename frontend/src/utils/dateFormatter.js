/**
 * Formats a Date object, ISO string, or date string according to the user's preferred format.
 * Supported formats:
 * - "YYYY-MM-DD" (e.g. 2026-08-23)
 * - "DD-MM-YYYY" (e.g. 23-08-2026)
 * - "MM-DD-YYYY" (e.g. 08-23-2026)
 * - "DD/MM/YYYY" (e.g. 23/08/2026)
 * - "MM/DD/YYYY" (e.g. 08/23/2026)
 */
export const formatDate = (dateInput, format = "YYYY-MM-DD") => {
  if (!dateInput) return "";

  let d;
  if (dateInput instanceof Date) {
    d = dateInput;
  } else if (typeof dateInput === "string") {
    // Handle YYYY-MM-DD strings directly without timezone drift
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
      const [yearStr, monthStr, dayStr] = dateInput.split("-");
      const y = yearStr;
      const m = monthStr;
      const day = dayStr;

      switch (format) {
        case "DD-MM-YYYY":
          return `${day}-${m}-${y}`;
        case "MM-DD-YYYY":
          return `${m}-${day}-${y}`;
        case "DD/MM/YYYY":
          return `${day}/${m}/${y}`;
        case "MM/DD/YYYY":
          return `${m}/${day}/${y}`;
        case "YYYY-MM-DD":
        default:
          return `${y}-${m}-${day}`;
      }
    }
    d = new Date(dateInput);
  } else {
    d = new Date(dateInput);
  }

  if (isNaN(d.getTime())) return String(dateInput);

  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  switch (format) {
    case "DD-MM-YYYY":
      return `${day}-${m}-${y}`;
    case "MM-DD-YYYY":
      return `${m}-${day}-${y}`;
    case "DD/MM/YYYY":
      return `${day}/${m}/${y}`;
    case "MM/DD/YYYY":
      return `${m}/${day}/${y}`;
    case "YYYY-MM-DD":
    default:
      return `${y}-${m}-${day}`;
  }
};

export default formatDate;
