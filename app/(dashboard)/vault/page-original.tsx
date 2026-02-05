"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Archive,
  Building2,
  CreditCard,
  FileText,
  Heart,
  Scale,
  Shield,
  Users,
  Bot,
  Plus,
  Edit,
  Trash2,
  Eye,
  Download,
  Upload,
  Lock,
  Unlock,
  Search,
  Filter,
  Bell,
  MessageSquare,
  X,
  CheckCircle,
  AlertCircle,
  Calendar,
  FileCheck,
  Banknote,
  Home,
  Stethoscope,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from "lucide-react";
import { Dialog } from "@mui/material";
import { useRouter, usePathname } from "next/navigation";
import Button from "@/app/components/ui/Button";
import InputWithLabel from "@/app/components/ui/InputWithLabel";
import { toast } from "sonner";
import {
  useBankDetails,
  usePropertyDocuments,
  useInsurancePolicies,
  useHealthcareDirectives,
  useLegalFinancialInfo,
} from "@/app/hooks/useVaultData";
import BankDetailsModal from "@/app/components/vault/modals/BankDetailsModal";
import PropertyDocumentModal from "@/app/components/vault/modals/PropertyDocumentModal";
import InsurancePolicyModal from "@/app/components/vault/modals/InsurancePolicyModal";
import HealthcareDirectiveModal from "@/app/components/vault/modals/HealthcareDirectiveModal";
import LegalFinancialInfoModal from "@/app/components/vault/modals/LegalFinancialInfoModal";
import SkeletonLoader from "@/app/components/vault/SkeletonLoader";
import VaultDeleteConfirmationDialog from "@/app/components/vault/VaultDeleteConfirmationDialog";
import { safeVaultField, getVaultField, formatVaultDate } from "@/app/utils/vaultDisplayHelper";
import vaultServiceInstance from "@/app/services/vaultService";

interface AccessControl {
  id: string;
  contactName: string;
  contactEmail: string;
  accessLevel: "view" | "edit" | "full";
  sections: string[];
  grantedDate: string;
  status: "active" | "pending" | "revoked";
}

interface AIChatMessage {
  id: string;
  type: "user" | "assistant";
  message: string;
  timestamp: string;
}

const VaultPage = () => {
  const router = useRouter();
  const pathname = usePathname();
  const previousPathnameRef = useRef<string>("");
  
  // State for different sections
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAccessDialog, setShowAccessDialog] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [aiChatMessages, setAIChatMessages] = useState<AIChatMessage[]>([]);
  const [aiInput, setAIInput] = useState("");
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  
  // Lock/Unlock states - section-specific
	const [lockedSections, setLockedSections] = useState<Record<string, boolean>>({
		bank: false,
		property: false,
		insurance: false,
		healthcare: false,
		legal: false,
	});
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [unlockingSection, setUnlockingSection] = useState<string | null>(null); // Track which section is being unlocked
  const [unlockCode, setUnlockCode] = useState("");
  const [unlockError, setUnlockError] = useState("");
	const [hasVaultPassword, setHasVaultPassword] = useState(false);

	// Set Password dialog states
	const [showSetPasswordDialog, setShowSetPasswordDialog] = useState(false);
	const [newPassword, setNewPassword] = useState("");
	const [confirmNewPassword, setConfirmNewPassword] = useState("");
	const [setPasswordError, setSetPasswordError] = useState("");

	// Auto-lock constants
	const INACTIVITY_TIMEOUT = 60 * 1000; // 1 minute in milliseconds
	const STORAGE_KEY = "vault_unlocked_timestamp";
	const VAULT_UNLOCKED_KEY = "vault_is_unlocked";
  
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
					setLockedSections({
						bank: false,
						property: false,
						insurance: false,
						healthcare: false,
						legal: false,
					});
				}
			} catch (error) {
				console.error("Error checking password status:", error);
				setHasVaultPassword(false);
				setLockedSections({
					bank: false,
					property: false,
					insurance: false,
					healthcare: false,
					legal: false,
				});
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

	// Auto-lock after inactivity (1 minute)
	useEffect(() => {
		if (!hasVaultPassword) return;
		// Check if any section is unlocked
		const hasUnlockedSection = Object.values(lockedSections).some(locked => !locked);
		if (!hasUnlockedSection) return;

		let inactivityTimer: NodeJS.Timeout;
		let lastActivityTime = Date.now();

		const resetTimer = () => {
			lastActivityTime = Date.now();
			clearTimeout(inactivityTimer);
			
			inactivityTimer = setTimeout(() => {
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
	}, [hasVaultPassword, lockedSections]);

  // Data hooks with API integration - only fetch if respective section is unlocked
  const bankDetailsHook = useBankDetails({ autoFetch: !lockedSections.bank });
  const propertyDocumentsHook = usePropertyDocuments({ autoFetch: !lockedSections.property });
  const insurancePoliciesHook = useInsurancePolicies({ autoFetch: !lockedSections.insurance });
  const healthcareDirectivesHook = useHealthcareDirectives({ autoFetch: !lockedSections.healthcare });
  const legalFinancialInfoHook = useLegalFinancialInfo({ autoFetch: !lockedSections.legal });

  // Modal states
  const [editingItem, setEditingItem] = useState<any>(null);
  const [modalType, setModalType] = useState<string>("");
  const [showModal, setShowModal] = useState(false);
  const [accessControls, setAccessControls] = useState<AccessControl[]>([]);
  
  // Delete confirmation dialog states
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);
  const [deleteItemType, setDeleteItemType] = useState<string>("");
  const [deleteItemName, setDeleteItemName] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);
  
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    bank: true,
    property: true,
    insurance: true,
    healthcare: true,
    legal: true,
    access: true,
  });

  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // Handle add item
  const handleAddItem = (type: string) => {
    if (lockedSections[type as keyof typeof lockedSections]) {
      setUnlockingSection(type);
      setShowUnlockDialog(true);
      return;
    }
    setModalType(type);
    setEditingItem(null);
    setShowModal(true);
  };

  // Handle edit item
  const handleEditItem = (item: any, type: string) => {
    if (lockedSections[type as keyof typeof lockedSections]) {
      setUnlockingSection(type);
      setShowUnlockDialog(true);
      return;
    }
    setModalType(type);
    setEditingItem(item);
    setShowModal(true);
  };

  // Handle delete item click - opens confirmation dialog
  const handleDeleteItem = (id: string, type: string, itemName?: string) => {
    if (lockedSections[type as keyof typeof lockedSections]) {
      setUnlockingSection(type);
      setShowUnlockDialog(true);
      return;
    }

    setDeleteItemId(id);
    setDeleteItemType(type);
    setDeleteItemName(itemName || "");
    setShowDeleteDialog(true);
  };

  // Handle confirmed deletion
  const handleConfirmDelete = async () => {
    if (!deleteItemId || !deleteItemType) return;

    setIsDeleting(true);
    try {
      let success = false;
      switch (deleteItemType) {
        case "bank":
          success = await bankDetailsHook.deleteItem(deleteItemId);
          break;
        case "property":
          success = await propertyDocumentsHook.deleteItem(deleteItemId);
          break;
        case "insurance":
          success = await insurancePoliciesHook.deleteItem(deleteItemId);
          break;
        case "healthcare":
          success = await healthcareDirectivesHook.deleteItem(deleteItemId);
          break;
        case "legal":
          success = await legalFinancialInfoHook.deleteItem(deleteItemId);
          break;
      }

      if (success) {
        setShowDeleteDialog(false);
        setDeleteItemId(null);
        setDeleteItemType("");
        setDeleteItemName("");
      }
    } catch (error) {
      console.error("Delete error:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle modal submit
  const handleModalSubmit = async (data: any) => {
    let success = false;
    switch (modalType) {
      case "bank":
        if (editingItem) {
          success = await bankDetailsHook.update(editingItem._id, data);
        } else {
          success = await bankDetailsHook.create(data);
        }
        break;
      case "property":
        success = editingItem
          ? await propertyDocumentsHook.update(editingItem._id, data)
          : await propertyDocumentsHook.create(data);
        break;
      case "insurance":
        if (editingItem) {
          success = await insurancePoliciesHook.update(editingItem._id, data);
        } else {
          success = await insurancePoliciesHook.create(data);
        }
        break;
      case "healthcare":
        success = editingItem
          ? await healthcareDirectivesHook.update(editingItem._id, data)
          : await healthcareDirectivesHook.create(data);
        break;
      case "legal":
        success = editingItem
          ? await legalFinancialInfoHook.update(editingItem._id, data)
          : await legalFinancialInfoHook.create(data);
        break;
    }
    return success;
  };

  // Close modal handler
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setModalType("");
  };

  // Handle AI chat
  const handleAISend = () => {
    // Check if any section is unlocked for AI chat
    const hasUnlockedSection = Object.values(lockedSections).some(locked => !locked);
    if (!aiInput.trim() || !hasUnlockedSection) return;

    const userMessage: AIChatMessage = {
      id: Date.now().toString(),
      type: "user",
      message: aiInput,
      timestamp: new Date().toISOString(),
    };

    setAIChatMessages((prev) => [...prev, userMessage]);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: AIChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        message: "I can help you manage your vault documents. Would you like me to remind you about upcoming policy renewals or help organize your documents?",
        timestamp: new Date().toISOString(),
      };
      setAIChatMessages((prev) => [...prev, aiResponse]);
    }, 1000);

    setAIInput("");
  };

  // Handle unlock code verification - unlocks specific section or all sections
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
					
					toast.success("Section unlocked successfully");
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
					
					toast.success("Vault unlocked successfully");
				}
				
				setShowUnlockDialog(false);
				setUnlockCode("");
				setUnlockError("");
				
				// Execute pending action if any (only when unlocking all sections)
				const wasUnlockingAll = !unlockingSection;
				setUnlockingSection(null);
				
				if (pendingAction && wasUnlockingAll) {
					pendingAction();
					setPendingAction(null);
				}
			} else {
				const errorMessage = response?.data?.message || "Invalid password. Please try again.";
				setUnlockError(errorMessage);
				setUnlockCode("");
			}
		} catch (error: any) {
			const errorMessage = error?.response?.data?.message || "Unable to verify password. Please try again.";
			setUnlockError(errorMessage);
		}
  };

  // Handle lock vault - locks all sections
  const handleLock = () => {
    setLockedSections({
      bank: true,
      property: true,
      insurance: true,
      healthcare: true,
      legal: true,
    });
    // Don't show unlock dialog when manually locking - only show when user tries to access locked content
    sessionStorage.removeItem(VAULT_UNLOCKED_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem("vault_unlocked_sections");
    toast.info("Vault has been locked");
  };

	// Handle setting the password when locking for the first time
	const handleSetPassword = async () => {
		setSetPasswordError("");
		if (!newPassword.trim() || !confirmNewPassword.trim()) {
			setSetPasswordError("Please fill in both fields");
			return;
		}
		if (newPassword.length < 8) {
			setSetPasswordError("Password must be at least 8 characters long");
			return;
		}
		if (newPassword !== confirmNewPassword) {
			setSetPasswordError("Passwords do not match");
			return;
		}

		try {
			const response = await vaultServiceInstance.setVaultPassword({
				password: newPassword,
				confirmPassword: confirmNewPassword,
			});

			if (response?.status === 200 || response?.status === 201) {
				if (response?.data?.success) {
					setHasVaultPassword(true);
					setShowSetPasswordDialog(false);
					setNewPassword("");
					setConfirmNewPassword("");
					setLockedSections({
						bank: true,
						property: true,
						insurance: true,
						healthcare: true,
						legal: true,
					});
					setUnlockingSection(null); // Unlock all when setting password
					setShowUnlockDialog(true);
					sessionStorage.removeItem(VAULT_UNLOCKED_KEY);
					sessionStorage.removeItem(STORAGE_KEY);
					sessionStorage.removeItem("vault_unlocked_sections");
					toast.success("Password set successfully. Vault locked.");
				} else {
					setSetPasswordError(response?.data?.message || "Could not set password. Please try again.");
				}
			} else {
				const errorMessage = response?.data?.message || "Could not set password. Please try again.";
				setSetPasswordError(errorMessage);
			}
		} catch (error: any) {
			const errorMessage = error?.response?.data?.message || "Could not save password. Please try again.";
			setSetPasswordError(errorMessage);
		}
	};

  // Handle unlock button click - for "Unlock All" / "Lock All" button
  const handleUnlockClick = () => {
    // Check if any section is locked
    const hasLockedSection = Object.values(lockedSections).some(locked => locked);
    
    if (hasLockedSection) {
      // Unlock all sections
      setUnlockingSection(null); // null means unlock all
      setShowUnlockDialog(true);
      setUnlockCode("");
      setUnlockError("");
    } else {
			// If no password exists yet, prompt to create one before locking
			if (!hasVaultPassword) {
				setShowSetPasswordDialog(true);
				setNewPassword("");
				setConfirmNewPassword("");
				setSetPasswordError("");
			} else {
				handleLock();
			}
    }
  };

  // Reset form for access dialog
  const resetForm = () => {
    // Reset any form fields if needed
    // This can be expanded if there are form fields to reset
  };

  // Handle grant access click
  const handleGrantAccessClick = () => {
    // Check if any section is locked (vault is locked)
    const isLocked = Object.values(lockedSections).some(locked => locked);
    
    if (isLocked) {
      setPendingAction(() => {
        resetForm();
        setShowAccessDialog(true);
      });
      setShowUnlockDialog(true);
      setUnlockCode("");
      setUnlockError("");
    } else {
      resetForm();
      setShowAccessDialog(true);
    }
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: Archive },
    { id: "bank", label: "Bank Details", icon: CreditCard },
    { id: "property", label: "Property", icon: Home },
    { id: "insurance", label: "Insurance", icon: Shield },
    { id: "healthcare", label: "Healthcare", icon: Heart },
    { id: "legal", label: "Legal/Financial", icon: Scale },
    { id: "access", label: "Access Control", icon: Users },
  ];

  const stats = [
    { label: "Bank Accounts", value: bankDetailsHook.data.length, icon: CreditCard, color: "from-blue-500 to-blue-600" },
    { label: "Properties", value: propertyDocumentsHook.data.length, icon: Home, color: "from-green-500 to-green-600" },
    { label: "Insurance Policies", value: insurancePoliciesHook.data.length, icon: Shield, color: "from-purple-500 to-purple-600" },
    { label: "Healthcare Docs", value: healthcareDirectivesHook.data.length, icon: Heart, color: "from-red-500 to-red-600" },
    { label: "Legal Documents", value: legalFinancialInfoHook.data.length, icon: Scale, color: "from-amber-500 to-amber-600" },
    { label: "Authorized Users", value: accessControls.length, icon: Users, color: "from-indigo-500 to-indigo-600" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F9FAFB] via-[#F8FAFC] to-[#F1F5F9] p-3 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 sm:mb-6"
        >
          <div
            className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-5 md:p-6 border border-white/30"
            style={{
              background: "linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(248,250,252,0.92) 100%)",
              boxShadow: "0 12px 30px -12px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.15)",
            }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-3 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-xl">
                  <Archive className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                </div>
                <div>
                  <motion.h1
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#425586] via-[#FFB5A0] to-[#FF9B85] bg-clip-text text-transparent mb-1.5 sm:mb-2"
                  >
                    Secure Vault
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-[#425586] text-sm sm:text-base md:text-lg leading-snug"
                  >
                    Store and manage your important documents securely
                  </motion.p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleGrantAccessClick}
                  className="flex flex-row items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition-colors"
                >
                  <Users className="w-5 h-5 text-white" />
                  <span className="text-sm font-medium text-white">Control Access</span>
                </button>
                <button
                  onClick={handleUnlockClick}
                  className="flex flex-row items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition-colors"
                >
                  {Object.values(lockedSections).some(locked => locked) ? (
                    <>
                      <Unlock className="w-5 h-5 text-white" />
                      <span className="text-sm font-medium text-white">Unlock All</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5 text-white" />
                      <span className="text-sm font-medium text-white">Lock All</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6 sm:mb-8"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {stats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="bg-white/80 backdrop-blur-xl rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300"
                >
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-2 sm:mb-3`}>
                    <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-gray-800 mb-1">{stat.value}</div>
                  <div className="text-xs sm:text-sm text-gray-600">{stat.label}</div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Search and Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-6 sm:mb-8"
        >
          <div className="bg-white rounded-xl sm:rounded-2xl p-4 shadow-md border border-gray-100">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-center">
              <div className="flex-1 relative w-full">
                <Search className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search Documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-white border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#425586] focus:border-transparent transition-all text-sm sm:text-base"
                />
              </div>
              <button className="flex flex-col items-center justify-center gap-1 px-4 py-2.5 sm:px-2sm:py-3 bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors whitespace-nowrap">
                <Filter className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                <span className="text-xs sm:text-sm font-medium text-gray-500">Filter</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="space-y-4 sm:space-y-6">
          {/* Bank Details Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-xl border border-white/20 relative"
          >
            {lockedSections.bank && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl z-10 flex flex-col items-center justify-center">
                <Lock className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mb-3 sm:mb-4" />
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-2">Section Locked</h3>
                <p className="text-sm sm:text-base text-gray-500 text-center px-4 mb-4">Unlock the vault to access this section</p>
                <button
                  onClick={() => {
                    setUnlockingSection("bank");
                    setShowUnlockDialog(true);
                  }}
                  className="flex flex-row items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition-colors"
                >
                  <Unlock className="w-5 h-5 text-white" />
                  <span className="text-sm font-medium text-white">Unlock</span>
                </button>
              </div>
            )}
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg sm:rounded-xl">
                  <CreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">Bank Details</h2>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => toggleSection("bank")}
                  className="p-2"
                >
                  {expandedSections.bank ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
                <Button
                  size="small"
                  onClick={() => handleAddItem("bank")}
                  disabled={lockedSections.bank}
                >
                  Add Bank Details
                </Button>
              </div>
            </div>

            <AnimatePresence>
              {expandedSections.bank && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  {bankDetailsHook.loading ? (
                    <SkeletonLoader count={2} variant="card" />
                  ) : bankDetailsHook.data.length === 0 ? (
                    <div className="text-center py-8 sm:py-12">
                      <CreditCard className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                      <h3 className="text-base sm:text-lg font-medium text-gray-600 mb-2">No bank details added</h3>
                      <p className="text-sm sm:text-base text-gray-400 mb-4">Add your bank account information securely</p>
                      <Button onClick={() => handleAddItem("bank")} disabled={lockedSections.bank}>
                        Add Bank Details
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                      {bankDetailsHook.data.map((bank: any) => (
                        <div key={bank._id} className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl p-4 sm:p-5 border border-blue-200/50 hover:shadow-lg transition-all">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="font-semibold text-gray-800 text-base sm:text-lg mb-1">{safeVaultField(bank.bankName) || "Bank Detail"}</h3>
                              <p className="text-sm text-gray-600 capitalize">{safeVaultField(bank.accountType)}</p>
                            </div>
                            <div className="flex gap-1">
                              <button 
                                onClick={() => router.push(`/vault/view/bank/${bank._id}`)}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.bank}
                                title="View details"
                              >
                                <Eye className="w-4 h-4 text-gray-600" />
                              </button>
                              <button 
                                onClick={() => handleEditItem(bank, "bank")}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.bank}
                              >
                                <Edit className="w-4 h-4 text-gray-600" />
                              </button>
                              <button 
                                onClick={() => handleDeleteItem(bank._id, "bank", getVaultField(bank.bankName, "Bank Detail"))}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.bank}
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </button>
                            </div>
                          </div>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2">
                              <span className="text-gray-600">Account Holder:</span>
                              <span className="font-medium text-gray-800">{safeVaultField(bank.accountHolderName)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-gray-600">Account:</span>
                              <span className="font-mono text-gray-800">{safeVaultField(bank.accountNumber)}</span>
                            </div>
                            {bank.ifscCode && safeVaultField(bank.ifscCode) && (
                              <div className="flex items-center gap-2">
                                <span className="text-gray-600">IFSC Code:</span>
                                <span className="font-mono text-gray-800">{safeVaultField(bank.ifscCode)}</span>
                              </div>
                            )}
                            {bank.branchName && safeVaultField(bank.branchName) && (
                              <div className="flex items-center gap-2">
                                <span className="text-gray-600">Branch:</span>
                                <span className="text-gray-800">{safeVaultField(bank.branchName)}</span>
                              </div>
                            )}
                            <div className="text-xs text-gray-500 mt-3">
                              Last updated: {formatVaultDate(bank.updatedAt || bank.createdAt)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Property Documents Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-xl border border-white/20 relative"
          >
            {lockedSections.property && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl z-10 flex flex-col items-center justify-center">
                <Lock className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mb-3 sm:mb-4" />
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-2">Section Locked</h3>
                <p className="text-sm sm:text-base text-gray-500 text-center px-4 mb-4">Unlock the vault to access this section</p>
                <button
                  onClick={() => {
                    setUnlockingSection("property");
                    setShowUnlockDialog(true);
                  }}
                  className="flex flex-row items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition-colors"
                >
                  <Unlock className="w-5 h-5 text-white" />
                  <span className="text-sm font-medium text-white">Unlock</span>
                </button>
              </div>
            )}
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-lg sm:rounded-xl">
                  <Home className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">Property Documents</h2>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => toggleSection("property")}
                  className="p-2"
                >
                  {expandedSections.property ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
                <Button
                  size="small"
                  onClick={() => handleAddItem("property")}
                  disabled={lockedSections.property}
                >
                  Upload Document
                </Button>
              </div>
            </div>

            <AnimatePresence>
              {expandedSections.property && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  {propertyDocumentsHook.loading ? (
                    <SkeletonLoader count={3} variant="card" />
                  ) : propertyDocumentsHook.data.length === 0 ? (
                    <div className="text-center py-8 sm:py-12">
                      <Home className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                      <h3 className="text-base sm:text-lg font-medium text-gray-600 mb-2">No property documents</h3>
                      <p className="text-sm sm:text-base text-gray-400 mb-4">Upload property deeds, titles, and related documents</p>
                      <Button onClick={() => handleAddItem("property")} disabled={lockedSections.property}>
                        Upload Document
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                      {propertyDocumentsHook.data.map((doc: any) => (
                        <div key={doc._id} className="bg-gradient-to-br from-green-50 to-green-100/50 rounded-xl p-4 sm:p-5 border border-green-200/50 hover:shadow-lg transition-all">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-1 capitalize">{safeVaultField(doc.propertyType) || "Property Document"}</h3>
                              <p className="text-xs sm:text-sm text-gray-600 mb-2">{safeVaultField(doc.propertyAddress)}</p>
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <FileText className="w-3 h-3" />
                                <span>{safeVaultField(doc.fileName)}</span>
                              </div>
                            </div>
                            <div className="flex gap-1">
                              <button 
                                onClick={() => router.push(`/vault/view/property/${doc._id}`)}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.property}
                                title="View document"
                              >
                                <Eye className="w-4 h-4 text-gray-600" />
                              </button>
                              <button 
                                onClick={() => handleEditItem(doc, "property")}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.property}
                              >
                                <Edit className="w-4 h-4 text-gray-600" />
                              </button>
                              <button 
                                onClick={() => handleDeleteItem(doc._id, "property", getVaultField(doc.propertyType, getVaultField(doc.fileName, "Property Document")))}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.property}
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </button>
                            </div>
                          </div>
                          <div className="text-xs text-gray-500">
                            Uploaded: {formatVaultDate(doc.createdAt)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Insurance Policies Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-xl border border-white/20 relative"
          >
            {lockedSections.insurance && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl z-10 flex flex-col items-center justify-center">
                <Lock className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mb-3 sm:mb-4" />
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-2">Section Locked</h3>
                <p className="text-sm sm:text-base text-gray-500 text-center px-4 mb-4">Unlock the vault to access this section</p>
                <button
                  onClick={() => {
                    setUnlockingSection("insurance");
                    setShowUnlockDialog(true);
                  }}
                  className="flex flex-row items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition-colors"
                >
                  <Unlock className="w-5 h-5 text-white" />
                  <span className="text-sm font-medium text-white">Unlock</span>
                </button>
              </div>
            )}
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg sm:rounded-xl">
                  <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">Insurance Policies</h2>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => toggleSection("insurance")}
                  className="p-2"
                >
                  {expandedSections.insurance ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
                <Button
                  size="small"
                  onClick={() => handleAddItem("insurance")}
                  disabled={lockedSections.insurance}
                >
                  Add Policy
                </Button>
              </div>
            </div>

            <AnimatePresence>
              {expandedSections.insurance && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  {insurancePoliciesHook.loading ? (
                    <SkeletonLoader count={2} variant="card" />
                  ) : insurancePoliciesHook.data.length === 0 ? (
                    <div className="text-center py-8 sm:py-12">
                      <Shield className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                      <h3 className="text-base sm:text-lg font-medium text-gray-600 mb-2">No insurance policies</h3>
                      <p className="text-sm sm:text-base text-gray-400 mb-4">Add your insurance policy information</p>
                      <Button onClick={() => handleAddItem("insurance")} disabled={lockedSections.insurance}>
                        Add Policy
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                      {insurancePoliciesHook.data.map((policy: any) => (
                        <div key={policy._id} className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-xl p-4 sm:p-5 border border-purple-200/50 hover:shadow-lg transition-all">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-800 text-base sm:text-lg mb-1 capitalize">{safeVaultField(policy.policyType) || "Insurance Policy"}</h3>
                              <p className="text-sm text-gray-600 mb-2">{safeVaultField(policy.insuranceCompany)}</p>
                              <div className="space-y-1 text-sm">
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-600">Policy #:</span>
                                  <span className="font-mono text-gray-800">{safeVaultField(policy.policyNumber)}</span>
                                </div>
                                {policy.coverageAmount && (
                                  <div className="flex items-center gap-2">
                                    <span className="text-gray-600">Coverage:</span>
                                    <span className="font-semibold text-gray-800">${policy.coverageAmount.toLocaleString()}</span>
                                  </div>
                                )}
                                {policy.endDate && (
                                  <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-600">Expires: {formatVaultDate(policy.endDate)}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-1">
                              <button 
                                onClick={() => router.push(`/vault/view/insurance/${policy._id}`)}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.insurance}
                                title="View details"
                              >
                                <Eye className="w-4 h-4 text-gray-600" />
                              </button>
                              <button 
                                onClick={() => handleEditItem(policy, "insurance")}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.insurance}
                              >
                                <Edit className="w-4 h-4 text-gray-600" />
                              </button>
                              <button 
                                onClick={() => handleDeleteItem(policy._id, "insurance", getVaultField(policy.policyType, getVaultField(policy.insuranceCompany, "Insurance Policy")))}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.insurance}
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Healthcare Directives Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-xl border border-white/20 relative"
          >
            {lockedSections.healthcare && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl z-10 flex flex-col items-center justify-center">
                <Lock className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mb-3 sm:mb-4" />
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-2">Section Locked</h3>
                <p className="text-sm sm:text-base text-gray-500 text-center px-4 mb-4">Unlock the vault to access this section</p>
                <button
                  onClick={() => {
                    setUnlockingSection("healthcare");
                    setShowUnlockDialog(true);
                  }}
                  className="flex flex-row items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition-colors"
                >
                  <Unlock className="w-5 h-5 text-white" />
                  <span className="text-sm font-medium text-white">Unlock</span>
                </button>
              </div>
            )}
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-red-500 to-red-600 rounded-lg sm:rounded-xl">
                  <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">Healthcare Directives</h2>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => toggleSection("healthcare")}
                  className="p-2"
                >
                  {expandedSections.healthcare ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
                <Button
                  size="small"
                  onClick={() => handleAddItem("healthcare")}
                  disabled={lockedSections.healthcare}
                >
                  Upload Document
                </Button>
              </div>
            </div>

            <AnimatePresence>
              {expandedSections.healthcare && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  {healthcareDirectivesHook.loading ? (
                    <SkeletonLoader count={3} variant="card" />
                  ) : healthcareDirectivesHook.data.length === 0 ? (
                    <div className="text-center py-8 sm:py-12">
                      <Heart className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                      <h3 className="text-base sm:text-lg font-medium text-gray-600 mb-2">No healthcare directives</h3>
                      <p className="text-sm sm:text-base text-gray-400 mb-4">Upload living wills, healthcare proxies, and medical directives</p>
                      <Button onClick={() => handleAddItem("healthcare")} disabled={lockedSections.healthcare}>
                        Upload Document
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                      {healthcareDirectivesHook.data.map((directive: any) => (
                        <div key={directive._id} className="bg-gradient-to-br from-red-50 to-red-100/50 rounded-xl p-4 sm:p-5 border border-red-200/50 hover:shadow-lg transition-all">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-1 capitalize">{safeVaultField(directive.directiveType)?.replace('_', ' ') || "Healthcare Directive"}</h3>
                              <p className="text-xs sm:text-sm text-gray-600 mb-2">{safeVaultField(directive.title)}</p>
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <FileText className="w-3 h-3" />
                                <span>{safeVaultField(directive.fileName)}</span>
                              </div>
                            </div>
                            <div className="flex gap-1">
                              <button 
                                onClick={() => router.push(`/vault/view/healthcare/${directive._id}`)}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.healthcare}
                                title="View document"
                              >
                                <Eye className="w-4 h-4 text-gray-600" />
                              </button>
                              <button 
                                onClick={() => handleEditItem(directive, "healthcare")}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.healthcare}
                              >
                                <Edit className="w-4 h-4 text-gray-600" />
                              </button>
                              <button 
                                onClick={() => handleDeleteItem(directive._id, "healthcare", getVaultField(directive.title, getVaultField(directive.directiveType, getVaultField(directive.fileName, "Healthcare Directive"))))}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.healthcare}
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </button>
                            </div>
                          </div>
                          <div className="text-xs text-gray-500">
                            Uploaded: {formatVaultDate(directive.createdAt)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Legal/Financial Information Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-xl border border-white/20 relative"
          >
            {lockedSections.legal && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl z-10 flex flex-col items-center justify-center">
                <Lock className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mb-3 sm:mb-4" />
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-2">Section Locked</h3>
                <p className="text-sm sm:text-base text-gray-500 text-center px-4 mb-4">Unlock the vault to access this section</p>
                <button
                  onClick={() => {
                    setUnlockingSection("legal");
                    setShowUnlockDialog(true);
                  }}
                  className="flex flex-row items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition-colors"
                >
                  <Unlock className="w-5 h-5 text-white" />
                  <span className="text-sm font-medium text-white">Unlock </span>
                </button>
              </div>
            )}
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg sm:rounded-xl">
                  <Scale className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">Legal/Financial Information</h2>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => toggleSection("legal")}
                  className="p-2"
                >
                  {expandedSections.legal ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
                <Button
                  size="small"
                  onClick={() => handleAddItem("legal")}
                  disabled={lockedSections.legal}
                >
                  Add Document
                </Button>
              </div>
            </div>

            <AnimatePresence>
              {expandedSections.legal && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  {legalFinancialInfoHook.loading ? (
                    <SkeletonLoader count={2} variant="card" />
                  ) : legalFinancialInfoHook.data.length === 0 ? (
                    <div className="text-center py-8 sm:py-12">
                      <Scale className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                      <h3 className="text-base sm:text-lg font-medium text-gray-600 mb-2">No legal/financial documents</h3>
                      <p className="text-sm sm:text-base text-gray-400 mb-4">Store wills, trusts, power of attorney, and financial documents</p>
                      <Button onClick={() => handleAddItem("legal")} disabled={lockedSections.legal}>
                        Add Document
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                      {legalFinancialInfoHook.data.map((item: any) => (
                        <div key={item._id} className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-xl p-4 sm:p-5 border border-amber-200/50 hover:shadow-lg transition-all">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="px-2 py-1 bg-amber-200/50 text-amber-800 text-xs rounded-full capitalize">{safeVaultField(item.category)?.replace('_', ' ') || "Document"}</span>
                              </div>
                              <h3 className="font-semibold text-gray-800 text-base sm:text-lg mb-1">{safeVaultField(item.title) || "Legal/Financial Document"}</h3>
                              {item.description && safeVaultField(item.description) && (
                                <p className="text-sm text-gray-600 mb-2">{safeVaultField(item.description)}</p>
                              )}
                              {item.fileName && safeVaultField(item.fileName) && (
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                  <FileText className="w-3 h-3" />
                                  <span>{safeVaultField(item.fileName)}</span>
                                </div>
                              )}
                            </div>
                            <div className="flex gap-1">
                              <button 
                                onClick={() => router.push(`/vault/view/legal/${item._id}`)}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.legal}
                                title="View document"
                              >
                                <Eye className="w-4 h-4 text-gray-600" />
                              </button>
                              <button 
                                onClick={() => handleEditItem(item, "legal")}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.legal}
                              >
                                <Edit className="w-4 h-4 text-gray-600" />
                              </button>
                              <button 
                                onClick={() => handleDeleteItem(item._id, "legal", getVaultField(item.title, getVaultField(item.category, getVaultField(item.fileName, "Legal/Financial Document"))))}
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={lockedSections.legal}
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </button>
                            </div>
                          </div>
                          <div className="text-xs text-gray-500">
                            Added: {formatVaultDate(item.createdAt)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Access Control Section */}
          {/* <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
            className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-xl border border-white/20 relative"
          >
            {Object.values(lockedSections).every(locked => locked) && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl z-10 flex flex-col items-center justify-center">
                <Lock className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mb-3 sm:mb-4" />
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-2">Section Locked</h3>
                <p className="text-sm sm:text-base text-gray-500 text-center px-4 mb-4">Unlock the vault to access this section</p>
                <button
                  onClick={() => {
                    setUnlockingSection(null);
                    setShowUnlockDialog(true);
                  }}
                  className="flex flex-row items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition-colors"
                >
                  <Unlock className="w-5 h-5 text-white" />
                  <span className="text-sm font-medium text-white">Unlock</span>
                </button>
              </div>
            )}
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg sm:rounded-xl">
                  <Users className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">Controlled Access</h2>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => toggleSection("access")}
                  className="p-2"
                >
                  {expandedSections.access ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
                <Button
                  size="small"
                  onClick={() => setShowAccessDialog(true)}
                  disabled={Object.values(lockedSections).every(locked => locked)}
                >
                  Grant Access
                </Button>
              </div>
            </div>

            <AnimatePresence>
              {expandedSections.access && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  {accessControls.length === 0 ? (
                    <div className="text-center py-8 sm:py-12">
                      <Users className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                      <h3 className="text-base sm:text-lg font-medium text-gray-600 mb-2">No authorized users</h3>
                      <p className="text-sm sm:text-base text-gray-400">Grant access to executors, advisors, or trusted contacts</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                      {accessControls.map((access) => (
                        <div key={access.id} className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 rounded-xl p-4 sm:p-5 border border-indigo-200/50 hover:shadow-lg transition-all">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-semibold text-gray-800 text-base sm:text-lg">{access.contactName}</h3>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  access.status === "active" ? "bg-green-100 text-green-700" :
                                  access.status === "pending" ? "bg-yellow-100 text-yellow-700" :
                                  "bg-red-100 text-red-700"
                                }`}>
                                  {access.status}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{access.contactEmail}</p>
                              <div className="space-y-1 text-sm">
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-600">Access Level:</span>
                                  <span className="font-semibold text-gray-800 capitalize">{access.accessLevel}</span>
                                </div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-gray-600">Sections:</span>
                                  {access.sections.map((section, idx) => (
                                    <span key={idx} className="px-2 py-1 bg-indigo-200/50 text-indigo-800 text-xs rounded-full">
                                      {section}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button 
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={Object.values(lockedSections).every(locked => locked)}
                              >
                                <Edit className="w-4 h-4 text-gray-600" />
                              </button>
                              <button 
                                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={Object.values(lockedSections).every(locked => locked)}
                              >
                                <Lock className="w-4 h-4 text-red-600" />
                              </button>
                            </div>
                          </div>
                          <div className="text-xs text-gray-500">
                            Granted: {formatVaultDate(access.grantedDate)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div> */}
        </div>
      </div>

      {/* AI Chat Dialog */}
      <Dialog
        open={showAIChat}
        onClose={() => setShowAIChat(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: { xs: '0px', sm: '20px' },
            maxHeight: { xs: '100vh', sm: '80vh' },
          }
        }}
      >
        <div className="flex flex-col h-full max-h-[80vh]">
          <div className="p-4 sm:p-6 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-lg">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">AI Assistant</h3>
                <p className="text-sm text-gray-600">Get guidance and reminders</p>
              </div>
            </div>
            <button
              onClick={() => setShowAIChat(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {aiChatMessages.length === 0 ? (
              <div className="text-center py-8">
                <Bot className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600 mb-2">Ask me anything about your vault</p>
                <p className="text-sm text-gray-400">I can help with reminders, document organization, and guidance</p>
              </div>
            ) : (
              aiChatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      msg.type === "user"
                        ? "bg-gradient-to-br from-[#425586] to-[#4A90E2] text-white"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    <p className="text-sm">{msg.message}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="p-4 sm:p-6 border-t border-gray-200">
            <div className="flex gap-2">
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAIInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAISend()}
                placeholder="Ask a question..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586]"
              />
              <Button onClick={handleAISend} size="small">
                <MessageSquare className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </Dialog>

      {/* Vault Modals */}
      {modalType === "bank" && (
        <BankDetailsModal
          open={showModal}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
          editingItem={editingItem}
        />
      )}

      {modalType === "property" && (
        <PropertyDocumentModal
          open={showModal}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
          editingItem={editingItem}
        />
      )}

      {modalType === "insurance" && (
        <InsurancePolicyModal
          open={showModal}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
          editingItem={editingItem}
        />
      )}

      {modalType === "healthcare" && (
        <HealthcareDirectiveModal
          open={showModal}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
          editingItem={editingItem}
        />
      )}

      {modalType === "legal" && (
        <LegalFinancialInfoModal
          open={showModal}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
          editingItem={editingItem}
        />
      )}

	{/* Set Password Dialog */}
	<Dialog
		open={showSetPasswordDialog}
		onClose={() => {
			setShowSetPasswordDialog(false);
			setNewPassword("");
			setConfirmNewPassword("");
			setSetPasswordError("");
		}}
		maxWidth="sm"
		fullWidth
		PaperProps={{
			sx: {
				borderRadius: { xs: '0px', sm: '20px' },
			}
		}}
	>
		<div className="p-4 sm:p-6">
			<div className="flex items-center justify-between mb-4">
				<div className="flex items-center gap-3">
					<div className="p-2 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-lg">
						<Lock className="w-5 h-5 text-white" />
					</div>
					<div>
						<h3 className="text-lg sm:text-xl font-bold text-gray-800">Set Vault Password</h3>
						<p className="text-sm text-gray-600">Create a password to lock your vault</p>
					</div>
				</div>
				<button
					onClick={() => {
						setShowSetPasswordDialog(false);
						setNewPassword("");
						setConfirmNewPassword("");
						setSetPasswordError("");
					}}
					className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
				>
					<X className="w-5 h-5 text-gray-600" />
				</button>
			</div>
			<div className="space-y-4">
				<div>
					<InputWithLabel
						label="Create Password"
						type="password"
						placeholder="Enter new password"
						value={newPassword}
						onChange={(e) => {
							setNewPassword(e.target.value);
							setSetPasswordError("");
						}}
					/>
				</div>
				<div>
					<InputWithLabel
						label="Confirm Password"
						type="password"
						placeholder="Re-enter password"
						value={confirmNewPassword}
						onChange={(e) => {
							setConfirmNewPassword(e.target.value);
							setSetPasswordError("");
						}}
					/>
					{setPasswordError && (
						<p className="mt-2 text-sm text-red-600 flex items-center gap-1">
							<AlertCircle className="w-4 h-4" />
							{setPasswordError}
						</p>
					)}
				</div>
				<div className="flex gap-3 justify-end">
					<button
						onClick={() => {
							setShowSetPasswordDialog(false);
							setNewPassword("");
							setConfirmNewPassword("");
							setSetPasswordError("");
						}}
						className="px-4 py-2.5 rounded-xl bg-white border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
					>
						Cancel
					</button>
					<button
						onClick={handleSetPassword}
						className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium hover:from-blue-600 hover:to-blue-700 transition-all flex items-center gap-2 shadow-md"
					>
						<Lock className="w-4 h-4" />
						Save & Lock
					</button>
				</div>
			</div>
		</div>
	</Dialog>

      {/* Unlock Dialog */}
      <Dialog
        open={showUnlockDialog}
        onClose={() => {
          setShowUnlockDialog(false);
          setUnlockCode("");
          setUnlockError("");
          setUnlockingSection(null);
        }}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: { xs: '0px', sm: '20px' },
          }
        }}
      >
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-lg">
                <Lock className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-800">
                  {unlockingSection ? `Unlock ${unlockingSection === "bank" ? "Bank Details" : unlockingSection === "property" ? "Property Documents" : unlockingSection === "insurance" ? "Insurance Policies" : unlockingSection === "healthcare" ? "Healthcare Directives" : unlockingSection === "legal" ? "Legal/Financial Information" : "Section"}` : "Unlock Vault"}
                </h3>
                <p className="text-sm text-gray-600">
                  {unlockingSection ? `Enter your password to unlock this section` : "Enter your unlock code to access all vault details"}
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setShowUnlockDialog(false);
                setUnlockCode("");
                setUnlockError("");
                setUnlockingSection(null);
              }}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <InputWithLabel
                label="Unlock Code"
                type="password"
                placeholder="Enter unlock code"
                value={unlockCode}
                onChange={(e) => {
                  setUnlockCode(e.target.value);
                  setUnlockError("");
                }}
              />
              {unlockError && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {unlockError}
                </p>
              )}
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowUnlockDialog(false);
                  setUnlockCode("");
                  setUnlockError("");
                  setUnlockingSection(null);
                }}
                className="px-4 py-2.5 rounded-xl bg-white border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUnlock}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium hover:from-blue-600 hover:to-blue-700 transition-all flex items-center gap-2 shadow-md"
              >
                <Lock className="w-4 h-4" />
                Unlock
              </button>
            </div>
          </div>
        </div>
      </Dialog>

      {/* Access Control Dialog */}
      <Dialog
        open={showAccessDialog}
        onClose={() => setShowAccessDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: { xs: '0px', sm: '20px' },
          }
        }}
      >
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg sm:text-xl font-bold text-gray-800">Grant Access</h3>
            <button
              onClick={() => setShowAccessDialog(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
          <div className="space-y-4">
            <InputWithLabel label="Contact Name" placeholder="Enter contact name" />
            <InputWithLabel label="Email" placeholder="Enter email address" />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Access Level</label>
              <select className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#425586]">
                <option value="view">View Only</option>
                <option value="edit">Edit</option>
                <option value="full">Full Access</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sections</label>
              <div className="space-y-2">
                {["Bank Details", "Property", "Insurance", "Healthcare", "Legal/Financial"].map((section) => (
                  <label key={section} className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span className="text-sm text-gray-700">{section}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowAccessDialog(false)}>
                Cancel
              </Button>
              <Button onClick={() => {
                toast.success("Access granted successfully");
                setShowAccessDialog(false);
              }}>
                Grant Access
              </Button>
            </div>
          </div>
        </div>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <VaultDeleteConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setDeleteItemId(null);
          setDeleteItemType("");
          setDeleteItemName("");
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Vault Item"
        message="Are you sure you want to permanently delete this item from your vault?"
        itemName={deleteItemName}
        loading={isDeleting}
      />
    </div>
  );
};

export default VaultPage;
