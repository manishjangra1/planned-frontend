/**
 * Safely render vault field values that may be encrypted
 * Encrypted fields have the structure {iv, content} and cannot be rendered directly
 */
export const safeVaultField = (value: any): string => {
  // Handle null/undefined
  if (value === null || value === undefined) {
    return "";
  }

  // Check if it's an encrypted object (has iv and content keys)
  if (
    typeof value === "object" &&
    !Array.isArray(value) &&
    value.iv !== undefined &&
    value.content !== undefined
  ) {
    // This is an encrypted field - return a masked value
    return "***";
  }

  // If it's already a string or number, return it as string
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  // For other types, return empty string
  return "";
};

/**
 * Safely extract vault field values for form pre-filling.
 * Unlike safeVaultField (which returns "***" for encrypted objects),
 * this returns "" so users don't accidentally save masked values.
 */
export const safeVaultFieldForEdit = (value: any): string => {
  if (value === null || value === undefined) {
    return "";
  }

  // Encrypted object — return empty so user re-enters the value
  if (
    typeof value === "object" &&
    !Array.isArray(value) &&
    value.iv !== undefined &&
    value.content !== undefined
  ) {
    return "";
  }

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  return "";
};

/**
 * Resolve a vault file URL to a full URL.
 * Handles absolute URLs, /storage/ paths, and passthrough.
 */
export const getVaultFileUrl = (fileUrl: string | null | undefined): string | null => {
  if (!fileUrl) return null;

  if (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) {
    return fileUrl;
  }

  if (fileUrl.startsWith('/storage/')) {
    const apiURL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL || '';
    const baseURL = apiURL.replace(/\/api\/v1$/, '');
    return `${baseURL}${fileUrl}`;
  }

  return fileUrl;
};

/**
 * Safely get a vault field value with a fallback
 */
export const getVaultField = (value: any, fallback: string = ""): string => {
  const safeValue = safeVaultField(value);
  return safeValue || fallback;
};

/**
 * Safely format a date value
 */
export const formatVaultDate = (dateValue: any): string => {
  if (!dateValue) {
    return "N/A";
  }

  try {
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) {
      return "N/A";
    }
    return date.toLocaleDateString();
  } catch (error) {
    return "N/A";
  }
};

/**
 * Safely convert a date value to YYYY-MM-DD format for date inputs
 * Handles Date objects, ISO strings, timestamps, and null/undefined
 */
export const formatDateForInput = (dateValue: any): string => {
  if (!dateValue) {
    return "";
  }

  try {
    // If it's already a string in YYYY-MM-DD format, return it
    if (typeof dateValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
      return dateValue;
    }

    // If it's a string with ISO format (contains 'T'), extract the date part
    if (typeof dateValue === "string" && dateValue.includes("T")) {
      return dateValue.split("T")[0];
    }

    // Try to parse as Date object
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) {
      return "";
    }

    // Format as YYYY-MM-DD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  } catch (error) {
    return "";
  }
};