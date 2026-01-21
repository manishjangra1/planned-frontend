"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/app/store/hooks";
import appServiceInstance from "@/app/services/AppServices";
import {
  Card,
  Grid,
  Typography,
  LinearProgress,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp,
  CheckCircle,
  Calendar,
  Star,
  Activity,
  Bell,
  Settings,
  Plus,
  ArrowRight,
  BarChart3,
  Users,
  Upload,
  FileText,
  Heart,
  Target,
  Award,
  Clock,
  Sparkles,
  Zap,
  Images,
  Lock,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import Button from "@/app/components/ui/Button";

interface DashboardStats {
  totalMedia: number;
  mediaBreakdown?: {
    image: { count: number; totalSize: number };
    video: { count: number; totalSize: number };
    audio: { count: number; totalSize: number };
    text: { count: number; totalSize: number };
  };
  totalObituaries: number;
  trustedContacts: number;
  timelineEvents: number;
  accountCompletion: number;
  recentActivity: any[];
}
const DashboardPage = () => {
  const router = useRouter();
  const user = useAppSelector((state) => state.lifeReducer.userinfo);
  const userPlan = useAppSelector((state) => state.lifeReducer.userPlan);
  const [loading, setLoading] = useState(true);
  const [currentPlan, setCurrentPlan] = useState<any>(null);
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalMedia: 0,
    mediaBreakdown: undefined,
    totalObituaries: 0,
    trustedContacts: 0,
    timelineEvents: 0,
    accountCompletion: 60,
    recentActivity: [],
  });

  // Check if user has an active subscription or plan
  const hasActivePlan = Boolean(userPlan?._id || userPlan?.activePlan?._id);

  // Handle upgrade dialog
  const handleUpgradeClick = () => {
    setShowUpgradeDialog(true);
  };

  const handleUpgradeConfirm = () => {
    router.push("/plans");
    setShowUpgradeDialog(false);
  };

  const handleUpgradeCancel = () => {
    setShowUpgradeDialog(false);
  };

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    fetchDashboardData();
  }, [user, userPlan, router]);

  // Helper function to get plan badge color
  const getPlanBadgeColor = (planName: string) => {
    switch (planName) {
      case "Basic":
      case "Basic Package":
        return "from-gray-400 to-gray-600";
      case "Tier One":
        return "from-blue-400 to-blue-600";
      case "Tier Two":
        return "from-green-400 to-green-600";
      case "Tier Three":
        return "from-purple-400 to-purple-600";
      case "Tier Four":
        return "from-amber-400 to-amber-600";
      default:
        return "from-[#425586] to-[#4A90E2]";
    }
  };

  //fetch data for shown on Dashboard
  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // PARALLEL ROUTING (ALL REQUESTS START TOGETHER)
      const [
        planResult,
        mediaResult,
        contactsResult,
        contentResult,
        obituariesResult,
        timelineResult,
      ] = await Promise.allSettled([
        appServiceInstance.getUserPlanDetails(),
        appServiceInstance.getMediaStats(),
        appServiceInstance.getTrustedContacts(),
        appServiceInstance.getContent(),
        appServiceInstance.getUserAllObituaries(),
        appServiceInstance.getTimeline(),
      ]);

      // PLAN HANDLING
      if (
        planResult.status === "fulfilled" &&
        planResult.value?.status === 200
      ) {
        setCurrentPlan(planResult.value.data.data?.activePlan);
      } else {
        // fallback
        setCurrentPlan(userPlan);
      }

      // COUNTERS
      let totalMedia = 0;
      let mediaBreakdown = undefined;
      let trustedContacts = 0;
      let totalContent = 0;
      let timelineEvents = 0;

      // Media
      if (mediaResult.status === "fulfilled" && mediaResult.value?.status === 200) {
        const mediaData = mediaResult.value.data.data;
        totalMedia = mediaData.totalFiles || 0;
        mediaBreakdown = mediaData.byFileType;
      }

      // Trusted Contacts
      if (contactsResult.status === "fulfilled") {
        trustedContacts =
          contactsResult.value?.data?.data?.trustedContacts?.length || 0;
      }

      // Obituaries - Count only booklet obituaries from database
      if (obituariesResult.status === "fulfilled" && obituariesResult.value) {
        const httpStatus = obituariesResult.value.status;
        const obituaryResponse = obituariesResult.value.data;
        
        if (httpStatus >= 200 && httpStatus < 300 && obituaryResponse) {
          let obituaryList: any[] = [];
          
          // Handle different response structures
          if (obituaryResponse.success && obituaryResponse.data) {
            obituaryList = Array.isArray(obituaryResponse.data.obituaries) 
              ? obituaryResponse.data.obituaries 
              : [];
          } else if (obituaryResponse.obituaries) {
            obituaryList = Array.isArray(obituaryResponse.obituaries) 
              ? obituaryResponse.obituaries 
              : [];
          } else if (Array.isArray(obituaryResponse)) {
            obituaryList = obituaryResponse;
          } else if (obituaryResponse.data?.obituaries) {
            obituaryList = Array.isArray(obituaryResponse.data.obituaries) 
              ? obituaryResponse.data.obituaries 
              : [];
          } else if (obituaryResponse.data && Array.isArray(obituaryResponse.data)) {
            obituaryList = obituaryResponse.data;
          }
          
          // Filter only booklet obituaries
          const bookletObituaries = obituaryList.filter((obit: any) => obit.type === 'booklet');
          
          // If there's at least one booklet obituary, show 1, otherwise show 0
          totalContent = bookletObituaries.length > 0 ? 1 : 0;
        }
      }

      // Timeline
      if (timelineResult.status === "fulfilled") {
        timelineEvents = timelineResult.value?.data?.data?.moments?.length || 0;
      }

      // ACCOUNT COMPLETION
      let completion = 0;

      if (user?.name) completion += 15;
      if (user?.email) completion += 15;
      if (user?.phoneNumber) completion += 10;
      if (totalMedia > 0) completion += 20;
      if (trustedContacts > 0) completion += 20;
      if (totalContent > 0) completion += 20;

      // RECENT ACTIVITY
      const recentActivity: any[] = [];

      if (totalMedia > 0) {
        recentActivity.push({
          type: "upload",
          message: `${totalMedia} media file${totalMedia > 1 ? "s" : ""
            } uploaded`,
          date: "In Gallery",
        });
      }

      if (trustedContacts > 0) {
        recentActivity.push({
          type: "contact",
          message: `${trustedContacts} trusted contact${trustedContacts > 1 ? "s" : ""
            } added`,
          date: "Active",
        });
      }

      if (totalContent > 0) {
        recentActivity.push({
          type: "obituary",
          message: `${totalContent} obituar${totalContent > 1 ? "ies" : "y"
            } created`,
          date: "Drafts",
        });
      }

      if (timelineEvents > 0) {
        recentActivity.push({
          type: "timeline",
          message: `${timelineEvents} timeline event${timelineEvents > 1 ? "s" : ""
            } added`,
          date: "Timeline",
        });
      }

      // FINAL STATE
      setStats({
        totalMedia,
        mediaBreakdown,
        totalObituaries: totalContent,
        trustedContacts,
        timelineEvents,
        accountCompletion: Math.min(completion, 100),
        recentActivity:
          recentActivity.length > 0
            ? recentActivity
            : [
              {
                type: "info",
                message: "Start by uploading media or adding contacts",
                date: "Get Started",
              },
            ],
      });

      setLoading(false);
    } catch (error) {
      toast.error("Failed to load dashboard data");
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: "Create Obituary",
      description: "Start creating your digital memorial",
      icon: FileText,
      link: "/obituary/booklet",
      gradient: "from-[#425586] to-[#4A90E2]",
      hoverGradient: "from-[#425586] to-[#7B68EE]",
      bgGradient: "from-[#F9FAFB] to-[#F8FAFC]",
      requiresPlan: true,
    },
    {
      title: "Upload Media",
      description: "Add photos, videos, and audio",
      icon: Upload,
      link: "/gallery",
      gradient: "from-[#7B68EE] to-[#4A90E2]",
      hoverGradient: "from-[#7B68EE] to-[#425586]",
      bgGradient: "from-[#F9FAFB] to-[#F1F5F9]",
      requiresPlan: true,
    },
    {
      title: "Timeline",
      description: "Build your life story timeline",
      icon: Calendar,
      link: "/timeline",
      gradient: "from-[#4A90E2] to-[#425586]",
      hoverGradient: "from-[#4A90E2] to-[#7B68EE]",
      bgGradient: "from-[#F8FAFC] to-[#F1F5F9]",
      requiresPlan: true,
    },
    {
      title: "Trusted Contacts",
      description: "Manage your legacy trustees",
      icon: Users,
      link: "/trusted-contacts",
      gradient: "from-[#425586] to-[#7B68EE]",
      hoverGradient: "from-[#425586] to-[#4A90E2]",
      bgGradient: "from-[#F1F5F9] to-[#F9FAFB]",
      requiresPlan: false,
    },
  ];

  const statsCards = [
    {
      title: "Total Media",
      value: stats.totalMedia,
      icon: Images,
      gradient: "from-[#425586] to-[#4A90E2]",
      bgGradient: "from-[#F9FAFB] to-[#F8FAFC]",
      link: "/gallery",
      change: "+2 this week",
      changeType: "positive",
    },
    {
      title: "Obituaries",
      value: stats.totalObituaries,
      icon: FileText,
      gradient: "from-[#7B68EE] to-[#4A90E2]",
      bgGradient: "from-[#F9FAFB] to-[#F1F5F9]",
      link: "/obituary/booklet",
      change: "+1 draft",
      changeType: "positive",
    },
    {
      title: "Trusted Contacts",
      value: stats.trustedContacts,
      icon: Users,
      gradient: "from-[#4A90E2] to-[#425586]",
      bgGradient: "from-[#F8FAFC] to-[#F1F5F9]",
      link: "/trusted-contacts",
      change: "All verified",
      changeType: "neutral",
    },
    {
      title: "Timeline Events",
      value: stats.timelineEvents,
      icon: Calendar,
      gradient: "from-[#425586] to-[#7B68EE]",
      bgGradient: "from-[#F1F5F9] to-[#F9FAFB]",
      link: "/timeline",
      change: "+3 recent",
      changeType: "positive",
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-[#F9FAFB] via-[#F8FAFC] to-[#F1F5F9]">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-[#425586] border-t-transparent rounded-full mx-auto mb-4"
          />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-[#425586] font-medium"
          >
            Loading your digital legacy dashboard...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F9FAFB] via-[#F8FAFC] to-[#F1F5F9] p-3 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 sm:mb-6"
        >
          <div
            className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-5 md:p-6 border border-white/30"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(248,250,252,0.92) 100%)",
              boxShadow:
                "0 12px 30px -12px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.15)",
            }}
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4">
              {/* Left Content */}
              <div>
                <motion.h1
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold 
                     bg-gradient-to-r from-[#425586] via-[#FFB5A0] to-[#FF9B85] 
                     bg-clip-text text-transparent mb-1.5 sm:mb-2"
                >
                  Welcome back, {user?.name || "User"}!
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-[#425586] text-sm sm:text-base md:text-lg leading-snug"
                >
                  Your digital legacy dashboard — preserving memories,
                  connecting generations
                </motion.p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Enhanced Account Completion */}
        {/* <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        > */}
        {/* <div className="bg-gradient-to-br from-white/90 to-[#F8FAFC]/90 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20 relative overflow-hidden">
            {/* Background Pattern */}
        {/* <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0 bg-gradient-to-br from-[#425586] to-[#4A90E2]" />
            </div> */}

        {/* <div className="relative z-10"> */}
        {/* <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-xl">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Profile Completion</h3>
                  <p className="text-[#425586]">Complete your profile to unlock all features</p>
                </div>
              </div> */}

        {/* <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-[#425586]">Progress</span>
                  <span className="text-sm font-bold text-[#FF9B85]">{stats.accountCompletion}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.accountCompletion}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="bg-gradient-to-r from-[#425586] to-[#4A90E2] h-3 rounded-full relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-white/20 animate-pulse" />
                  </motion.div>
                </div>
              </div> */}

        {/* <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <p className="text-[#425586] flex-1">
                  Complete your profile to unlock all features and ensure your legacy is preserved properly.
                </p>
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.push('/profile-settings')}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-xl font-medium shadow-lg hover:shadow-xl hover:scale-105 hover:[box-shadow:-1px_-1px_0_#000,0px_1px_0_#000,1px_0px_0_#000,-1px_3px_0_#000,0px_5px_0_#000] transition-all duration-300"
                >
                  <Zap size={18} />
                  Complete Profile
                  <ArrowRight size={16} />
                </motion.button>
              </div> */}
        {/* </div> */}
        {/* </div> */}
        {/* </motion.div> */}

        {/* Enhanced Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6 sm:mb-8"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {statsCards.map((stat, index) => {
              const IconComponent = stat.icon as any;

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="group cursor-pointer"
                >
                  <Link href={stat.link}>
                    <div
                      className={`bg-gradient-to-br ${stat.bgGradient} backdrop-blur-xl rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-xl hover:shadow-3xl transition-all duration-300 border border-white/50 relative overflow-hidden`}
                    >
                      {/* Hover Glow Effect */}
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
                      />

                      {/* CONTENT */}
                      <div className="relative z-10 flex items-center gap-3">
                        {/* Icon */}
                        <div
                          className={`flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br ${stat.gradient} shadow-lg flex-shrink-0`}
                        >
                          <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                        </div>

                        {/* Title + Value */}
                        <div className="flex flex-col flex-1 min-w-0">
                          <span className="text-[#425586] font-medium text-xs sm:text-sm">
                            {stat.title}
                          </span>
                          <span className="text-xl sm:text-2xl font-bold text-gray-800 leading-tight">
                            {stat.value}
                          </span>
                          {stat.title === "Total Media" && stats.mediaBreakdown && (
                            <div className="flex gap-2 mt-0.5 text-xs text-gray-500">
                              {stats.mediaBreakdown.image?.count > 0 && (
                                <span title="Images">{} </span>
                              )}
                              {stats.mediaBreakdown.video?.count > 0 && (
                                <span title="Videos">{} </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Enhanced Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-6 sm:mb-8"
        >
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl border border-white/20">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="p-2 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-lg sm:rounded-xl">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                Quick Actions
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
              {quickActions.map((action, index) => {
                const IconComponent = action.icon as any;
                const isLocked = action.requiresPlan && !hasActivePlan;

                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    whileHover={{
                      scale: isLocked ? 1.02 : 1.05,
                      y: isLocked ? -2 : -5,
                    }}
                    className={`group ${isLocked ? "cursor-not-allowed" : "cursor-pointer"
                      }`}
                    onClick={isLocked ? handleUpgradeClick : undefined}
                  >
                    {!isLocked ? (
                      <Link href={action.link}>
                        <div
                          className={`bg-gradient-to-br ${action.bgGradient} backdrop-blur-xl rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg hover:shadow-xl hover:scale-105 hover:[box-shadow:-1px_-1px_0_#000,0px_1px_0_#000,1px_0px_0_#000,-1px_3px_0_#000,0px_5px_0_#000] transition-all duration-300 border border-white/50 relative overflow-hidden h-full`}
                        >
                          {/* Hover Background Effect */}
                          <div
                            className={`absolute inset-0 bg-gradient-to-br ${action.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
                          />

                          <div className="relative z-10 flex items-center gap-3">
                            <div
                              className={`p-2 sm:p-3 rounded-lg sm:rounded-xl bg-gradient-to-br ${action.gradient} shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0`}
                            >
                              <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                            </div>

                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-sm sm:text-base text-gray-800 mb-0.5 group-hover:text-gray-900 transition-colors">
                                {action.title}
                              </h3>

                              <p className="text-[#425586] text-xs leading-tight mb-1.5 hidden sm:block">
                                {action.description}
                              </p>

                              <div className="flex items-center text-xs font-medium text-gray-500 group-hover:text-gray-700 transition-colors">
                                <span>Get started</span>
                                <ArrowRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ) : (
                      <div
                        className={`bg-gradient-to-br from-gray-100 to-gray-200 backdrop-blur-xl rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg border border-gray-300 relative overflow-hidden h-full opacity-70`}
                      >
                        {/* Locked Background Effect */}
                        <div className="absolute inset-0 bg-gradient-to-br from-red-500 to-red-600 opacity-5" />

                        <div className="relative z-10 flex items-center gap-3">
                          <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-gradient-to-br from-gray-400 to-gray-500 shadow-lg flex-shrink-0">
                            <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-sm sm:text-base text-gray-600 mb-0.5">
                              {action.title}
                            </h3>

                            <p className="text-gray-500 text-xs leading-tight mb-1.5 hidden sm:block">
                              {action.description}
                            </p>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center text-xs font-medium text-gray-500">
                                <Lock className="w-3 h-3 mr-1" />
                                <span className="hidden sm:inline">
                                  Upgrade required
                                </span>
                                <span className="sm:hidden">Upgrade</span>
                              </div>
                              <div className="p-1 bg-red-100 rounded-full">
                                <Lock className="w-2 h-2 sm:w-3 sm:h-3 text-red-600" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Enhanced Activity and Tips Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="col-span-1 sm:col-span-2 lg:col-span-4 w-full"
          >
            <div className="w-full bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-5 shadow-xl border border-white/20">
              {/* Header */}
              <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                <div className="p-2 bg-gradient-to-br from-green-500 to-green-600 rounded-lg sm:rounded-xl">
                  <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-800">
                  Recent Activity
                </h3>
              </div>

              {/* Content */}
              {stats.recentActivity.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {stats.recentActivity.map((activity, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      className="flex flex-col items-start gap-2 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100 hover:from-green-100 hover:to-emerald-100 transition-all duration-300 hover:shadow-md"
                    >
                      <div className="flex items-center gap-2 w-full">
                        <div className="p-1.5 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex-shrink-0">
                          <CheckCircle className="w-4 h-4 text-white" />
                        </div>
                        <p className="font-medium text-gray-800 text-sm break-words leading-snug flex-1">
                          {activity.message}
                        </p>
                      </div>
                      <p className="text-xs text-gray-500 flex items-center gap-1.5 leading-snug w-full pl-8">
                        <Clock className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{activity.date}</span>
                      </p>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 sm:py-8">
                  <div className="p-3 bg-gray-100 rounded-xl inline-block mb-3">
                    <Activity className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-gray-500 mb-2 text-sm">
                    No recent activity yet
                  </p>
                  <p className="text-xs text-gray-400 px-3">
                    Start by creating your first obituary or uploading media
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Getting Started Tips */}
          {/* <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="bg-gradient-to-br from-[#F9FAFB] to-[#F8FAFC] backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl border border-white/20 h-full">
              <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg sm:rounded-xl">
                  <Star className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-800">Getting Started</h3>
              </div>

              <div className="space-y-3 sm:space-y-4">
                {[
                  { step: '1', text: 'Upload your favorite photos and videos to the gallery', icon: Upload },
                  { step: '2', text: 'Create your first obituary draft', icon: FileText },
                  { step: '3', text: 'Add trusted contacts who can manage your legacy', icon: Users },
                  { step: '4', text: 'Build your life timeline with important events', icon: Calendar },
                ].map((tip, index) => {
                  const IconComponent = tip.icon as any
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                      className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 bg-white/50 rounded-lg sm:rounded-xl hover:bg-white/70 transition-all duration-300 border border-white/30"
                    >
                      <div className="flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm">
                        {tip.step}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1 sm:gap-2 mb-1">
                          <IconComponent className="w-3 h-3 sm:w-4 sm:h-4 text-purple-600 flex-shrink-0" />
                        </div>
                        <p className="text-xs sm:text-sm text-gray-700 leading-relaxed break-words">{tip.text}</p>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </motion.div> */}
        </div>

        {/* Enhanced Subscription Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-6 sm:mt-8"
        >
          <div className="bg-gradient-to-br from-[#F9FAFB] to-[#F8FAFC] backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl border border-white/20 relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0 bg-gradient-to-br from-[#FFB5A0] to-[#FF9B85]" />
            </div>

            <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 sm:gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 w-full lg:w-auto">
                <div
                  className={`p-2 sm:p-3 bg-gradient-to-br ${getPlanBadgeColor(
                    currentPlan?.name || userPlan?.name || "Basic"
                  )} rounded-lg sm:rounded-xl flex-shrink-0`}
                >
                  <Award className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-1">
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">
                      Current Plan:
                    </h3>
                    <span
                      className={`px-3 sm:px-4 py-1 bg-gradient-to-r ${getPlanBadgeColor(
                        currentPlan?.name || userPlan?.name || "Basic"
                      )} text-white font-bold rounded-full text-xs sm:text-sm shadow-lg inline-block w-fit`}
                    >
                      {currentPlan?.displayName ||
                        currentPlan?.name ||
                        userPlan?.displayName ||
                        userPlan?.name ||
                        "Basic Package"}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-xs sm:text-sm">
                    {currentPlan?.price !== undefined && (
                      <span className="text-[#425586] font-semibold">
                        One-time: ${currentPlan.price}{" "}
                        {currentPlan.monthlyFee > 0 &&
                          `• Monthly: $${currentPlan.monthlyFee}`}
                      </span>
                    )}
                    <p className="text-[#425586] break-words">
                      {currentPlan?.name === "Basic" ||
                        currentPlan?.name === "Basic Package"
                        ? "• Essential features for getting started"
                        : currentPlan?.name === "Tier Four"
                          ? "• Premium plan with all features unlocked"
                          : "• Upgrade to unlock more features"}
                    </p>
                  </div>
                </div>
              </div>

              <motion.button
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push("/plans")}
                className="flex items-center justify-center gap-2 px-4 sm:px-6 md:px-8 py-3 sm:py-4 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg sm:rounded-xl font-bold shadow-lg hover:shadow-xl hover:scale-105 hover:[box-shadow:-1px_-1px_0_#000,0px_1px_0_#000,1px_0px_0_#000,-1px_3px_0_#000,0px_5px_0_#000] transition-all duration-300 text-sm sm:text-base w-full sm:w-auto"
              >
                <Sparkles size={16} className="sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">
                  {currentPlan?.name === "Tier Four"
                    ? "View Plans"
                    : "Upgrade Plan"}
                </span>
                <span className="sm:hidden">
                  {currentPlan?.name === "Tier Four" ? "View Plans" : "Upgrade"}
                </span>
                <ArrowRight size={14} className="sm:w-[18px] sm:h-[18px]" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Upgrade Required Modal */}
      {/* <Dialog open={showUpgradeDialog} onClose={handleUpgradeCancel} maxWidth="sm" fullWidth>
        <DialogContent className="!px-8 !py-6">
          <DialogTitle className="!px-0 !text-2xl !font-bold !text-gray-800 !mb-4">
            Upgrade Required
          </DialogTitle>
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-gradient-to-br from-red-500 to-red-600 rounded-xl">
                <Lock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Feature Locked</h3>
                <p className="text-sm text-gray-600">This feature requires a plan upgrade</p>
              </div>
            </div>
            <p className="text-gray-600 leading-relaxed">
              To access this feature, you'll need to upgrade your plan. Choose from our available plans to unlock all the tools you need to preserve your digital legacy.
            </p>
          </div>
          <DialogActions className="!px-0 !gap-3">
            <Button
              onClick={handleUpgradeCancel}
              variant="outlined"
              className="!px-6 !py-2 !border-gray-300 !text-gray-700 hover:!bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpgradeConfirm}
              className="!px-6 !py-2 !bg-gradient-to-r !from-[#425586] !to-[#4A90E2] !text-white hover:!shadow-lg"
            >
              View Plans
            </Button>
          </DialogActions>
        </DialogContent>
      </Dialog> */}

      <Dialog
        open={showUpgradeDialog}
        onClose={handleUpgradeCancel}
        maxWidth="sm"
        fullWidth
      >
        <DialogContent className="!px-4 sm:!px-6 !py-4 sm:!py-6">
          <DialogTitle className="!px-0 !text-lg sm:!text-xl md:!text-2xl !font-semibold !mb-3 sm:!mb-4">
            Upgrade Required
          </DialogTitle>
          <div className="mb-4 sm:mb-6">
            <div className="flex items-center gap-3 mb-3 sm:mb-4">
              <div className="p-2 sm:p-3 bg-gradient-to-br from-red-500 to-red-600 rounded-lg sm:rounded-xl flex-shrink-0">
                <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                  Feature Locked
                </h3>
                <p className="text-xs sm:text-sm text-gray-600">
                  This feature requires a plan upgrade
                </p>
              </div>
            </div>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              This feature is not available in your current plan. Please upgrade
              your plan to access it and unlock all the tools you need to
              preserve your digital legacy.
            </p>
          </div>
          <DialogActions className="!px-0 !gap-2 sm:!gap-3 !flex-col sm:!flex-row">
            <Button
              variant="outline"
              onClick={handleUpgradeCancel}
              className="!px-4 sm:!px-6 !py-2 sm:!py-3 !border-gray-300 !text-gray-700 hover:!bg-gray-50 !text-sm sm:!text-base !w-full sm:!w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpgradeConfirm}
              className="!px-4 sm:!px-6 !py-2 sm:!py-3 !bg-gradient-to-r !from-[#425586] !to-[#4A90E2] !text-white hover:!shadow-lg !text-sm sm:!text-base !w-full sm:!w-auto"
            >
              Go to Plans
            </Button>
          </DialogActions>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DashboardPage;
