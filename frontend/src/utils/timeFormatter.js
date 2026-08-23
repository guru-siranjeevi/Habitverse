/**
 * Formats a time string (e.g., "07:00", "20:30", ISO string) according to the user's preferred format.
 * Supported formats:
 * - "12-hour" or "12h" (e.g. 08:30 PM, 07:00 AM)
 * - "24-hour" or "24h" (e.g. 20:30, 07:00)
 */
export const formatTime = (timeInput, format = "12h") => {
  if (!timeInput) return "";

  let hours = 0;
  let minutes = 0;

  if (typeof timeInput === "string") {
    // If format is "HH:MM"
    const match = timeInput.match(/^(\d{1,2}):(\d{2})/);
    if (match) {
      hours = parseInt(match[1], 10);
      minutes = parseInt(match[2], 10);
    } else {
      const d = new Date(timeInput);
      if (!isNaN(d.getTime())) {
        hours = d.getHours();
        minutes = d.getMinutes();
      } else {
        return timeInput;
      }
    }
  } else if (timeInput instanceof Date) {
    hours = timeInput.getHours();
    minutes = timeInput.getMinutes();
  } else {
    return String(timeInput);
  }

  const is12Hour = format === "12h" || format === "12-hour";

  if (is12Hour) {
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    const paddedHours = String(displayHours).padStart(2, "0");
    const paddedMinutes = String(minutes).padStart(2, "0");
    return `${paddedHours}:${paddedMinutes} ${period}`;
  } else {
    const paddedHours = String(hours).padStart(2, "0");
    const paddedMinutes = String(minutes).padStart(2, "0");
    return `${paddedHours}:${paddedMinutes}`;
  }
};

export default formatTime;
