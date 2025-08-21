export function isMobileDevice() {
  if (typeof window === 'undefined') return false; // SSR safe

  return /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}
