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

/**
 * Resolves the real duration of a video, working around the browser bug where
 * WebM blobs from MediaRecorder report Infinity or an incorrect short duration.
 * Uses a seek-to-end trick to force the browser to compute the actual length.
 *
 * @param {string | File} source - A URL string or File/Blob to inspect.
 * @returns {Promise<number>} Duration in seconds (0 when undetermined).
 */
export const getAccurateVideoDuration = (source) => {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.preload = "metadata";

    const isFile = source instanceof Blob;
    const objectUrl = isFile ? URL.createObjectURL(source) : null;
    const src = objectUrl || source;

    const cleanup = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      video.removeAttribute("src");
      video.load();
    };

    const resolveWithSeekTrick = () => {
      // Always seek to a huge time so the browser resolves the real end.
      // WebM containers from MediaRecorder can report a finite but WRONG
      // duration in the header, so we can't trust the initial value.
      video.currentTime = Number.MAX_SAFE_INTEGER;
      video.ontimeupdate = () => {
        video.ontimeupdate = null;
        const real = video.duration;
        cleanup();
        resolve(
          Number.isFinite(real) && !isNaN(real) && real > 0 ? real : 0
        );
      };
    };

    video.onloadedmetadata = () => {
      // If the initial duration is obviously invalid, go straight to the
      // seek trick.  Otherwise still apply it — the header value may be
      // subtly wrong for browser-recorded WebM blobs.
      if (
        !Number.isFinite(video.duration) ||
        isNaN(video.duration) ||
        video.duration <= 0
      ) {
        resolveWithSeekTrick();
        return;
      }

      // For Blob/File sources (likely recorded) always verify via seek.
      // For remote URLs with a seemingly valid duration, trust the header
      // to avoid unnecessary network seeks.
      if (isFile) {
        resolveWithSeekTrick();
      } else {
        const dur = video.duration;
        cleanup();
        resolve(dur);
      }
    };

    video.onerror = () => {
      cleanup();
      resolve(0);
    };

    video.src = src;
  });
};

// ✅ Token setter (used after login / Google sign-in)
export const setToken = (data) => {
  const isProduction = process.env.NODE_ENV === "production";

  // Domain: use hostname only (no protocol/path) so cookies work on same-origin and subdomains
  let domain = process.env.NEXT_PUBLIC_DOMAIN || undefined;
  if (domain) {
    try {
      const url = domain.startsWith("http") ? domain : `https://${domain}`;
      domain = new URL(url).hostname || undefined;
    } catch {
      domain = undefined;
    }
  }

  const cookieOptions = {
    path: "/",
    sameSite: isProduction ? "lax" : "strict",
    secure: isProduction,
    domain,
  };

  // Role may be object { name: "legacy_creator" } from API – normalize to string for cookie
  const role = data?.user?.role;
  const roleStr = typeof role === "string" ? role : (role?.name ?? "");

  Cookies.set("token", data?.accessToken ?? "", cookieOptions);
  Cookies.set("expiryTime", (data?.expiresIn != null ? String(data.expiresIn) : ""), cookieOptions);
  Cookies.set("role", roleStr, cookieOptions);
};
