"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import vaultServiceInstance from "@/app/services/vaultService";

const INACTIVITY_TIMEOUT = 5 * 60 * 1000; // 5 minutes in milliseconds
const STORAGE_KEY = "vault_unlocked_timestamp";
const VAULT_UNLOCKED_KEY = "vault_is_unlocked";

export const useVaultLock = () => {
  const pathname = usePathname();
  const previousPathnameRef = useRef<string>("");
  
  const [lockedSections, setLockedSections] = useState<Record<string, boolean>>({
    bank: false,
    property: false,
    insurance: false,
    healthcare: false,
    legal: false,
  });
  
  const [hasVaultPassword, setHasVaultPassword] = useState(false);
  const [isCheckingPassword, setIsCheckingPassword] = useState(true);
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [unlockingSection, setUnlockingSection] = useState<string | null>(null);
  const [unlockCode, setUnlockCode] = useState("");
  const [unlockError, setUnlockError] = useState("");

  // Throttle activity events (mousemove fires hundreds of times per second)
  const lastActivityRef = useRef<number>(0);
  const THROTTLE_MS = 1000; // Only process activity events once per second

  // Track whether any section is unlocked via ref to avoid re-setting up event listeners
  const hasUnlockedSectionRef = useRef(false);

  // Update ref whenever lockedSections changes
  useEffect(() => {
    hasUnlockedSectionRef.current = Object.values(lockedSections).some(locked => !locked);
  }, [lockedSections]);

  // Initialize lock state based on API password status and session storage
  useEffect(() => {
    const checkPasswordStatus = async () => {
      try {
        const response = await vaultServiceInstance.getVaultPasswordStatus();
        if (response?.status === 200 && response?.data?.success) {
          const { hasPassword } = response.data.data;
          setHasVaultPassword(hasPassword);
          
          if (hasPassword) {
            // Check if vault was unlocked in this session
            const vaultUnlocked = sessionStorage.getItem(VAULT_UNLOCKED_KEY) === "true";
            const unlockTimestamp = sessionStorage.getItem(STORAGE_KEY);
            
            // If not unlocked in session or timestamp is missing, lock all sections
            if (!vaultUnlocked || !unlockTimestamp) {
              setLockedSections({
                bank: true,
                property: true,
                insurance: true,
                healthcare: true,
                legal: true,
              });
            } else {
              // Check if unlock timestamp is still valid (not expired)
              const now = Date.now();
              const timestamp = parseInt(unlockTimestamp, 10);
              if (now - timestamp > INACTIVITY_TIMEOUT) {
                setLockedSections({
                  bank: true,
                  property: true,
                  insurance: true,
                  healthcare: true,
                  legal: true,
                });
                sessionStorage.removeItem(VAULT_UNLOCKED_KEY);
                sessionStorage.removeItem(STORAGE_KEY);
              } else {
                // Restore unlocked sections from sessionStorage
                const unlockedSectionsStr = sessionStorage.getItem("vault_unlocked_sections");
                if (unlockedSectionsStr) {
                  try {
                    const unlockedSections = JSON.parse(unlockedSectionsStr);
                    setLockedSections({
                      bank: !unlockedSections.bank,
                      property: !unlockedSections.property,
                      insurance: !unlockedSections.insurance,
                      healthcare: !unlockedSections.healthcare,
                      legal: !unlockedSections.legal,
                    });
                  } catch (e) {
                    setLockedSections({
                      bank: true,
                      property: true,
                      insurance: true,
                      healthcare: true,
                      legal: true,
                    });
                  }
                } else {
                  setLockedSections({
                    bank: true,
                    property: true,
                    insurance: true,
                    healthcare: true,
                    legal: true,
                  });
                }
              }
            }
          } else {
            setLockedSections({
              bank: false,
              property: false,
              insurance: false,
              healthcare: false,
              legal: false,
            });
          }
        } else {
          setHasVaultPassword(false);
        }
      } catch (error) {
        console.error("Error checking password status:", error);
        setHasVaultPassword(false);
      } finally {
        setIsCheckingPassword(false);
      }
    };
    checkPasswordStatus();
  }, []);

  // Auto-lock on route change (when navigating away from vault page)
  useEffect(() => {
    // Initialize previous pathname on mount
    if (previousPathnameRef.current === "") {
      previousPathnameRef.current = pathname;
      return;
    }

    // Check if we're navigating away from the vault page
    const wasOnVaultRoute = previousPathnameRef.current.startsWith("/vault");
    const isOnVaultRoute = pathname.startsWith("/vault");

    // If we were on vault route and now we're not, lock all sections
    if (wasOnVaultRoute && !isOnVaultRoute) {
      // User navigated away from vault page - lock all sections
      if (hasVaultPassword) {
        setLockedSections({
          bank: true,
          property: true,
          insurance: true,
          healthcare: true,
          legal: true,
        });
        sessionStorage.removeItem(VAULT_UNLOCKED_KEY);
        sessionStorage.removeItem(STORAGE_KEY);
        sessionStorage.removeItem("vault_unlocked_sections");
      }
    }

    // Update previous pathname
    previousPathnameRef.current = pathname;
  }, [pathname, hasVaultPassword]);

  // Lock when component unmounts (user navigates away from vault route)
  useEffect(() => {
    // Store hasVaultPassword in a ref to access it in cleanup
    const vaultPasswordRef = { hasPassword: hasVaultPassword };
    
    return () => {
      // Cleanup: lock all sections when component unmounts (navigating away)
      // This handles cases where route changes but component unmounts before pathname updates
      if (vaultPasswordRef.hasPassword) {
        sessionStorage.removeItem(VAULT_UNLOCKED_KEY);
        sessionStorage.removeItem(STORAGE_KEY);
        sessionStorage.removeItem("vault_unlocked_sections");
      }
    };
  }, [hasVaultPassword]);

  // Lock on page unload/reload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (hasVaultPassword) {
        sessionStorage.removeItem(VAULT_UNLOCKED_KEY);
        sessionStorage.removeItem(STORAGE_KEY);
        sessionStorage.removeItem("vault_unlocked_sections");
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasVaultPassword]);

  // Auto-lock after inactivity (5 minutes)
  useEffect(() => {
    if (!hasVaultPassword) return;

    let inactivityTimer: NodeJS.Timeout;
    let lastActivityTime = Date.now();

    const resetTimer = () => {
      lastActivityTime = Date.now();
      clearTimeout(inactivityTimer);

      inactivityTimer = setTimeout(() => {
        // Only lock if there are still unlocked sections
        if (!hasUnlockedSectionRef.current) return;
        // Check if user is still active
        const timeSinceLastActivity = Date.now() - lastActivityTime;
        if (timeSinceLastActivity >= INACTIVITY_TIMEOUT) {
          setLockedSections({
            bank: true,
            property: true,
            insurance: true,
            healthcare: true,
            legal: true,
          });
          sessionStorage.removeItem(VAULT_UNLOCKED_KEY);
          sessionStorage.removeItem(STORAGE_KEY);
          sessionStorage.removeItem("vault_unlocked_sections");
        }
      }, INACTIVITY_TIMEOUT);
    };

    const handleActivity = () => {
      const now = Date.now();
      if (now - lastActivityRef.current < THROTTLE_MS) return;
      lastActivityRef.current = now;
      sessionStorage.setItem(STORAGE_KEY, now.toString());
      resetTimer();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // User switched tabs or minimized window
        const unlockTimestamp = sessionStorage.getItem(STORAGE_KEY);
        if (unlockTimestamp) {
          const now = Date.now();
          const timestamp = parseInt(unlockTimestamp, 10);
          if (now - timestamp >= INACTIVITY_TIMEOUT) {
            setLockedSections({
              bank: true,
              property: true,
              insurance: true,
              healthcare: true,
              legal: true,
            });
            sessionStorage.removeItem(VAULT_UNLOCKED_KEY);
            sessionStorage.removeItem(STORAGE_KEY);
            sessionStorage.removeItem("vault_unlocked_sections");
          }
        }
      } else {
        // User came back to the tab
        const unlockTimestamp = sessionStorage.getItem(STORAGE_KEY);
        if (unlockTimestamp) {
          const now = Date.now();
          const timestamp = parseInt(unlockTimestamp, 10);
          if (now - timestamp >= INACTIVITY_TIMEOUT) {
            setLockedSections({
              bank: true,
              property: true,
              insurance: true,
              healthcare: true,
              legal: true,
            });
            sessionStorage.removeItem(VAULT_UNLOCKED_KEY);
            sessionStorage.removeItem(STORAGE_KEY);
            sessionStorage.removeItem("vault_unlocked_sections");
          } else {
            resetTimer();
          }
        }
      }
    };

    // Track user activity
    const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart", "click"];
    events.forEach((event) => {
      document.addEventListener(event, handleActivity, true);
    });

    // Track visibility changes
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Initialize timer
    resetTimer();

    return () => {
      clearTimeout(inactivityTimer);
      events.forEach((event) => {
        document.removeEventListener(event, handleActivity, true);
      });
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [hasVaultPassword]);

  const handleUnlock = async () => {
    setUnlockError("");
    if (unlockCode.trim() === "") {
      setUnlockError("Please enter your password");
      return;
    }
    
    try {
      const response = await vaultServiceInstance.verifyVaultPassword({
        password: unlockCode,
      });

      if (response?.status === 200 && response?.data?.success) {
        // Unlock specific section or all sections
        if (unlockingSection) {
          // Unlock only the specific section
          setLockedSections(prev => ({
            ...prev,
            [unlockingSection]: false,
          }));
          
          // Save unlock state to sessionStorage
          const now = Date.now();
          sessionStorage.setItem(VAULT_UNLOCKED_KEY, "true");
          sessionStorage.setItem(STORAGE_KEY, now.toString());
          
          // Save unlocked sections
          const currentUnlocked = JSON.parse(sessionStorage.getItem("vault_unlocked_sections") || "{}");
          currentUnlocked[unlockingSection] = true;
          sessionStorage.setItem("vault_unlocked_sections", JSON.stringify(currentUnlocked));
        } else {
          // Unlock all sections (from "Unlock All" button)
          setLockedSections({
            bank: false,
            property: false,
            insurance: false,
            healthcare: false,
            legal: false,
          });
          
          // Save unlock state to sessionStorage
          const now = Date.now();
          sessionStorage.setItem(VAULT_UNLOCKED_KEY, "true");
          sessionStorage.setItem(STORAGE_KEY, now.toString());
          sessionStorage.setItem("vault_unlocked_sections", JSON.stringify({
            bank: true,
            property: true,
            insurance: true,
            healthcare: true,
            legal: true,
          }));
        }
        
        setShowUnlockDialog(false);
        setUnlockCode("");
        setUnlockError("");
        setUnlockingSection(null);
        return true;
      } else {
        const errorMessage = response?.data?.message || "Invalid password. Please try again.";
        setUnlockError(errorMessage);
        setUnlockCode("");
        return false;
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || "Unable to verify password. Please try again.";
      setUnlockError(errorMessage);
      return false;
    }
  };

  const handleLock = () => {
    setLockedSections({
      bank: true,
      property: true,
      insurance: true,
      healthcare: true,
      legal: true,
    });
    sessionStorage.removeItem(VAULT_UNLOCKED_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem("vault_unlocked_sections");
  };

  return {
    lockedSections,
    setLockedSections,
    hasVaultPassword,
    setHasVaultPassword,
    isCheckingPassword,
    showUnlockDialog,
    setShowUnlockDialog,
    unlockingSection,
    setUnlockingSection,
    unlockCode,
    setUnlockCode,
    unlockError,
    setUnlockError,
    handleUnlock,
    handleLock,
  };
};
