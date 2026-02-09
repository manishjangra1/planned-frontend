"use client"
import dynamic from "next/dynamic"
const AboutUsContent = dynamic(() => import("@/app/components/content-manage/AboutUsContent"), { ssr: false })
const ContactUsContent = dynamic(() => import("@/app/components/content-manage/ContactUsContent"), { ssr: false })
const FaqContent = dynamic(() => import("@/app/components/content-manage/FaqContent"), { ssr: false })
const FooterContent = dynamic(() => import("@/app/components/content-manage/FooterContent"), { ssr: false })
const HomeContent = dynamic(() => import("@/app/components/content-manage/HomeContent"), { ssr: false })
const HowItWorksContent = dynamic(() => import("@/app/components/content-manage/HowItWorksContent"), { ssr: false })
const PrivacyPolicyContent = dynamic(() => import("@/app/components/content-manage/PrivacyPolicyContent"), { ssr: false })
const TermsAndConditionsContent = dynamic(() => import("@/app/components/content-manage/TermsAndConditionsContent"), { ssr: false })
import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Search, 
  FileText, 
  Users, 
  MessageSquare, 
  HelpCircle, 
  Wrench, 
  Shield,
  Scale,
  Home,
  Activity,
  Clock,
  CheckCircle
} from "lucide-react"

const tabs = [
  { id: "home", label: "Home", icon: Home, color: "bg-[#425586]" },
  { id: "aboutUs", label: "About", icon: Users, color: "bg-[#4A90E2]" },
  { id: "contactUs", label: "Contact", icon: MessageSquare, color: "bg-[#425586]" },
  { id: "faq", label: "FAQ", icon: HelpCircle, color: "bg-[#4A90E2]" },
  { id: "howItWorks", label: "How It Works", icon: Wrench, color: "bg-[#425586]" },
  { id: "footer", label: "Footer", icon: Activity, color: "bg-[#4A90E2]" },
  { id: "privacyPolicy", label: "Privacy", icon: Shield, color: "bg-[#425586]" },
  { id: "termsAndConditions", label: "Terms", icon: Scale, color: "bg-[#4A90E2]" },
]

const ContentManagerPage = () => {
  const [activeTab, setActiveTab] = useState("home")
  const [searchTerm, setSearchTerm] = useState("")

  const renderTabContent = () => {
    switch (activeTab) {
      case "home":
        return <HomeContent />
      case "aboutUs":
        return <AboutUsContent />
      case "contactUs":
        return <ContactUsContent />
      case "faq":
        return <FaqContent />
      case "howItWorks":
        return <HowItWorksContent />
      case 'footer':
        return <FooterContent />
      case 'privacyPolicy':
        return <PrivacyPolicyContent />
      case 'termsAndConditions':
        return <TermsAndConditionsContent />
      default:
        return null
    }
  }

  const filteredTabs = tabs.filter(tab => 
    tab.label.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Ultra Compact Header - Single Row */}
      <div className="bg-white border-b border-gray-200 px-3 py-2 flex items-center justify-between gap-3">
        {/* Title */}
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-gray-800">Content Hub</h1>
          <span className="text-xs text-gray-500 hidden sm:inline">8 pages</span>
        </div>
        
        {/* Quick Stats */}
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-gray-400" />
            <span className="text-gray-600">Updated: 2h</span>
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-green-500" />
            <span className="text-gray-600">Live</span>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-32 sm:w-48 pl-7 pr-2 py-1 text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#425586]/20 focus:border-[#425586]"
          />
        </div>
      </div>

      {/* Tab Navigation - Horizontal Scroll for Mobile */}
      <div className="bg-white border-b border-gray-200 px-3 py-2">
        <div className="flex gap-1 overflow-x-auto scrollbar-thin">
          {filteredTabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition
                  ${isActive 
                    ? tab.color + ' text-white' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                  }
                `}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Content Area - Fill remaining space */}
      <div className="flex-1 overflow-auto">
        <motion.div 
          key={activeTab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
          className="p-3"
        >
          <AnimatePresence mode="wait">
            {renderTabContent()}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}

export default ContentManagerPage