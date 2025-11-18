
// Email pattern
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Phone pattern (Indian 10-digit example)
export const PHONE_REGEX = /^[6-9]\d{9}$/;

// Password pattern: min 6 chars, at least 1 letter and 1 number
export const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/;

// Optional: Name pattern (letters only, spaces allowed)
export const NAME_REGEX = /^[A-Za-z ]+$/;