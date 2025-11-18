import moment from "moment";

// here date utility functions used

// Date Format is (9:00 am)
export function formatTimeWithMont(date: string | Date | null | undefined): string {
  try {
    if (!date) return "";

    const parsedMoment = moment.parseZone(date);
    return parsedMoment.format("h:mm a"); // ✅ Example: "9:00 am"
  } catch (err) {
    console.error("Error formatting date:", err);
    return "";
  }
}

// usage
// const dataView = DateConverter.formatTimeWithMont(new Date());