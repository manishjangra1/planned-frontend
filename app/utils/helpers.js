import Cookies from "js-cookie";
export const formatDate = (date) => {
  if (!date) return "Recently";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "Recently";

  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const formatDateTime = (date) => {
  if (!date) return "Recently";
  try {
    return new Date(date).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Invalid Date";
  }
};

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const getInitials = (name) => {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePhone = (phone) => {
  const re = /^[\d\s-+()]+$/;
  return re.test(phone) && phone.replace(/\D/g, "").length >= 10;
};

export const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substr(0, maxLength) + "...";
};

export const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};


// ✅ Token setter
export const setToken = (data) => {
  // Detect production environment
  const isProduction = process.env.NODE_ENV === "production";

  // Set cookies with proper options that match what middleware expects
  const cookieOptions = {
    path: "/",
    sameSite: isProduction ? "lax" : "strict",
    secure: isProduction,
    domain: process.env.NEXT_PUBLIC_DOMAIN || undefined
  };

  Cookies.set("token", data?.accessToken || "", cookieOptions);
  Cookies.set("expiryTime", data?.expiresIn?.toString() || "", cookieOptions);
  Cookies.set("role", data?.user?.role || "", cookieOptions);
};
