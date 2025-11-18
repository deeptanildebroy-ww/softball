import moment from "moment";

// here date utility functions used

// Date Format is (January 2,2022)
export function formatDateWithMont(date: string | Date | null | undefined): string {
  try {
    if (!date) return "";

    const parsedMoment = moment.parseZone(date);
    return parsedMoment.format("MMMM D, YYYY");
  } catch (err) {
    console.error("Error formatting date:", err);
    return "";
  }
}
// Date Format is (17-10-2025)
export function formatDateDD_MM_YYYY(date: string | Date | null | undefined): string {
  try {
    if (!date) return "";

    const parsedMoment = moment.parseZone(date);
    return parsedMoment.format("DD-MM-YYYY");
  } catch (err) {
    console.error("Error formatting date:", err);
    return "";
  }
}
// Date Format is (10-17-2025)
export function formatDateMM_DD_YYYY(date: string | Date | null | undefined): string {
  try {
    if (!date) return "";

    const parsedMoment = moment.parseZone(date);
    return parsedMoment.format("MM-DD-YYYY");
  } catch (err) {
    console.error("Error formatting date:", err);
    return "";
  }
}
// usage
// const dataView = DateConverter.formatDateWithMont(new Date());