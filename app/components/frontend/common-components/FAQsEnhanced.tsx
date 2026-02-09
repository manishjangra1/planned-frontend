"use client";

import React, { useEffect, useState, useRef } from "react";
import { useAppSelector } from "@/app/store/hooks";
import { getUserInfoData } from "@/app/store/reducers/life.selector";
import { 
  Search, 
  ChevronDown, 
  ChevronUp, 
  HelpCircle, 
  MessageCircle, 
  ThumbsUp, 
  ThumbsDown,
  BookOpen,
  Shield,
  Clock,
  Users,
  CreditCard,
  Settings,
  Mail,
  Phone,
  Star,
  Filter,
  X
} from "lucide-react";

// Default FAQ data organized by categories
const defaultFAQs = {
  "Getting Started": [
    {
      question: "How do I create my first digital legacy?",
      answer: "Creating your digital legacy is simple! Start by signing up for a free account, then follow our guided setup process. You'll be able to upload photos, videos, write stories, and organize them into beautiful memory collections. Our intuitive interface makes it easy to preserve your memories for future generations.",
      helpful: 45,
      notHelpful: 2
    },
    {
      question: "What types of content can I upload?",
      answer: "You can upload a wide variety of content including photos (JPEG, PNG), videos (MP4, MOV), audio recordings (MP3, WAV), and written stories. We support files up to 500MB for videos and 50MB for photos. You can also create photo slideshows with background music and record voice messages directly in the platform.",
      helpful: 38,
      notHelpful: 1
    },
    {
      question: "Is there a limit to how much I can store?",
      answer: "Storage limits depend on your subscription plan. Free accounts include 5GB of storage, our Premium plan offers 50GB, and Professional plans include 200GB. Need more? We offer unlimited storage with our Enterprise plan. All plans include lifetime preservation of your content.",
      helpful: 52,
      notHelpful: 3
    }
  ],
  "Security & Privacy": [
    {
      question: "How secure is my data?",
      answer: "We take security very seriously. All data is encrypted using bank-level 256-bit AES encryption both in transit and at rest. We use AWS S3 for secure cloud storage with multiple backups across different geographic locations. Your memories are protected with enterprise-grade security measures.",
      helpful: 67,
      notHelpful: 0
    },
    {
      question: "Who can see my content?",
      answer: "You have complete control over who sees your content. You can keep memories private, share with specific trusted contacts, or make them public. Each memory collection can have different privacy settings, and you can change these settings at any time.",
      helpful: 41,
      notHelpful: 2
    },
    {
      question: "What happens to my data if I cancel?",
      answer: "If you cancel your subscription, your data remains accessible for 90 days in read-only mode. During this time, you can download all your content or reactivate your account. After 90 days, data may be deleted unless you've opted for our legacy preservation option.",
      helpful: 29,
      notHelpful: 5
    }
  ],
  "Trusted Contacts": [
    {
      question: "What are trusted contacts?",
      answer: "Trusted contacts are people you designate to manage and access your digital legacy. They can be family members, friends, or anyone you trust. You can assign different permission levels and specify when they should gain access to your content (e.g., upon a specific date or event).",
      helpful: 55,
      notHelpful: 1
    },
    {
      question: "How many trusted contacts can I add?",
      answer: "The number of trusted contacts depends on your plan. Free accounts can add up to 3 trusted contacts, Premium accounts up to 10, and Professional/Enterprise accounts have unlimited trusted contacts. You can change or remove trusted contacts at any time.",
      helpful: 33,
      notHelpful: 2
    },
    {
      question: "Can trusted contacts edit my content?",
      answer: "By default, trusted contacts have view-only access. However, you can grant specific permissions such as adding new content, editing existing memories, or managing other trusted contacts. You maintain full control over these permissions and can modify them anytime.",
      helpful: 28,
      notHelpful: 3
    }
  ],
  "Billing & Plans": [
    {
      question: "What payment methods do you accept?",
      answer: "We accept all major credit cards (Visa, MasterCard, American Express), debit cards, and PayPal. For annual plans, we also accept bank transfers for amounts over $500. All payments are processed securely through Stripe.",
      helpful: 42,
      notHelpful: 1
    },
    {
      question: "Can I change my plan anytime?",
      answer: "Yes! You can upgrade or downgrade your plan at any time. When upgrading, you'll be charged the prorated difference immediately. When downgrading, the change takes effect at the next billing cycle, and you'll retain your current plan benefits until then.",
      helpful: 36,
      notHelpful: 2
    },
    {
      question: "Do you offer refunds?",
      answer: "We offer a 30-day money-back guarantee for all new subscriptions. If you're not satisfied within the first 30 days, contact our support team for a full refund. After 30 days, we handle refund requests on a case-by-case basis.",
      helpful: 31,
      notHelpful: 4
    }
  ],
  "Technical Support": [
    {
      question: "What browsers are supported?",
      answer: "Our platform works best on the latest versions of Chrome, Firefox, Safari, and Edge. We also support mobile browsers on iOS and Android devices. For the best experience, we recommend keeping your browser updated to the latest version.",
      helpful: 25,
      notHelpful: 1
    },
    {
      question: "Is there a mobile app?",
      answer: "Currently, our platform is fully responsive and works great on mobile browsers. Native iOS and Android apps are in development and expected to launch in Q2 2024. You can use all features through your mobile browser in the meantime.",
      helpful: 48,
      notHelpful: 8
    },
    {
      question: "How do I report a technical issue?",
      answer: "If you encounter any technical issues, you can report them through our support center, email support@mylifemystory.com, or use the live chat feature. Please include details about your browser, device, and steps to reproduce the issue for faster resolution.",
      helpful: 22,
      notHelpful: 0
    }
  ]
};

interface FAQItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
  onHelpful: (helpful: boolean) => void;
  helpful?: number;
  notHelpful?: number;
}

const FAQItem: React.FC<FAQItemProps> = ({ 
  question, 
  answer, 
  isOpen, 
  onToggle, 
  onHelpful,
  helpful = 0,
  notHelpful = 0
}) => {
  const [voted, setVoted] = useState<'helpful' | 'not-helpful' | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setHeight(isOpen ? contentRef.current.scrollHeight : 0);
    }
  }, [isOpen]);

  const handleVote = (isHelpful: boolean) => {
    if (!voted) {
      setVoted(isHelpful ? 'helpful' : 'not-helpful');
      onHelpful(isHelpful);
    }
  };

  return (
    <div className={`group border rounded-2xl transition-all duration-300 ${
      isOpen 
        ? 'border-[#425586]/30 bg-gradient-to-br from-blue-50/50 to-purple-50/50 shadow-lg' 
        : 'border-gray-200 bg-white hover:border-[#425586]/20 hover:shadow-md'
    }`}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-6 text-left transition-colors duration-300"
      >
        <div className="flex items-start gap-4 flex-1">
          <div className={`p-2 rounded-full transition-all duration-300 ${
            isOpen 
              ? 'bg-gradient-to-br from-[#425586] to-[#7B68EE] text-white' 
              : 'bg-gray-100 text-gray-600 group-hover:bg-blue-100 group-hover:text-[#425586]'
          }`}>
            <HelpCircle className="w-5 h-5" />
          </div>
          <h3 className={`font-semibold text-[18px] md:text-[20px] transition-colors duration-300 ${
            isOpen ? 'text-[#425586]' : 'text-gray-800'
          }`}>
            {question}
          </h3>
        </div>
        <div className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
          <ChevronDown className={`w-5 h-5 ${isOpen ? 'text-[#425586]' : 'text-gray-400'}`} />
        </div>
      </button>

      <div 
        style={{ height: `${height}px` }}
        className="overflow-hidden transition-all duration-500 ease-in-out"
      >
        <div ref={contentRef}>
          <div className="px-6 pb-6">
            <div className="pl-14 space-y-4">
              <p className="text-gray-700 text-[16px] leading-relaxed">
                {answer}
              </p>
              
              {/* Helpful voting */}
              <div className="flex items-center gap-6 pt-4 border-t border-gray-100">
                <span className="text-sm text-gray-500">Was this helpful?</span>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleVote(true)}
                    disabled={voted !== null}
                    className={`flex items-center gap-2 px-3 py-1 rounded-full transition-all duration-300 ${
                      voted === 'helpful'
                        ? 'bg-green-100 text-green-700'
                        : 'hover:bg-gray-100 text-gray-600'
                    } ${voted !== null ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <ThumbsUp className="w-4 h-4" />
                    <span className="text-sm">{helpful + (voted === 'helpful' ? 1 : 0)}</span>
                  </button>
                  <button
                    onClick={() => handleVote(false)}
                    disabled={voted !== null}
                    className={`flex items-center gap-2 px-3 py-1 rounded-full transition-all duration-300 ${
                      voted === 'not-helpful'
                        ? 'bg-red-100 text-red-700'
                        : 'hover:bg-gray-100 text-gray-600'
                    } ${voted !== null ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <ThumbsDown className="w-4 h-4" />
                    <span className="text-sm">{notHelpful + (voted === 'not-helpful' ? 1 : 0)}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const FAQsEnhanced = ({ data }: any) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());
  const [showSearch, setShowSearch] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const userInfo = useAppSelector(getUserInfoData);
  
  // Get user email for mailto link
  const userEmail = userInfo?.email || '';
  
  // Generate mailto link with user's email pre-filled
  const getEmailSupportLink = () => {
    const supportEmail = 'support@mylifemystory.com';
    const subject = encodeURIComponent('Support Request');
    let body = 'Hello Support Team,\n\n';
    
    if (userEmail) {
      body += `My Email: ${userEmail}\n\n`;
    }
    
    body += 'I need help with the following:\n\n\n\nThank you!';
    
    return `mailto:${supportEmail}?subject=${subject}&body=${encodeURIComponent(body)}`;
  };

  // Use provided data or default FAQs
  const faqData = data?.faqItems && data.faqItems.length > 0 
    ? { "FAQs": data.faqItems } 
    : defaultFAQs;

  const categories = ["All", ...Object.keys(faqData)];

  const categoryIcons: { [key: string]: React.ReactNode } = {
    "Getting Started": <BookOpen className="w-5 h-5" />,
    "Security & Privacy": <Shield className="w-5 h-5" />,
    "Trusted Contacts": <Users className="w-5 h-5" />,
    "Billing & Plans": <CreditCard className="w-5 h-5" />,
    "Technical Support": <Settings className="w-5 h-5" />,
    "FAQs": <HelpCircle className="w-5 h-5" />
  };

  // Filter FAQs based on category and search
  const getFilteredFAQs = () => {
    let allFAQs: Array<{ question: string; answer: string; category: string; helpful?: number; notHelpful?: number }> = [];
    
    if (selectedCategory === "All") {
      Object.entries(faqData).forEach(([category, items]) => {
        (items as any[]).forEach(item => {
          allFAQs.push({ ...item, category });
        });
      });
    } else {
      const items = faqData[selectedCategory] || [];
      allFAQs = items.map((item: any) => ({ ...item, category: selectedCategory }));
    }

    if (searchQuery) {
      allFAQs = allFAQs.filter(
        faq =>
          faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return allFAQs;
  };

  const filteredFAQs = getFilteredFAQs();

  const toggleItem = (id: string) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(id)) {
      newOpenItems.delete(id);
    } else {
      newOpenItems.add(id);
    }
    setOpenItems(newOpenItems);
  };

  const handleHelpful = (id: string, helpful: boolean) => {
    // In a real app, this would update the backend
    console.log(`FAQ ${id} marked as ${helpful ? 'helpful' : 'not helpful'}`);
  };

  useEffect(() => {
    if (showSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showSearch]);

  return (
    <section className="py-16 md:py-20 bg-gradient-to-b from-white via-blue-50/10 to-white">
      <div className="px-[20px] md:px-[30px] max-w-[1400px] mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full mb-6">
            <HelpCircle className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-semibold text-blue-900">Help Center</span>
          </div>
          
          <h1 className="font-bold font-custom-playfair text-[40px] md:text-[56px] leading-tight text-transparent bg-clip-text bg-gradient-to-r from-[#425586] to-[#7B68EE] mb-4">
            {data?.section1?.heading || "Frequently Asked Questions"}
          </h1>
          
          <p className="text-[18px] text-gray-700 max-w-3xl mx-auto mb-8">
            {data?.section1?.subHeading || "Find answers to common questions about our platform, features, and services"}
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <div className={`relative transition-all duration-300 ${showSearch ? 'scale-105' : ''}`}>
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search for answers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setShowSearch(true)}
                onBlur={() => setShowSearch(false)}
                className="w-full pl-12 pr-12 py-4 rounded-full border-2 border-gray-200 focus:border-[#425586] focus:outline-none transition-all duration-300 text-gray-800 placeholder-gray-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-colors duration-300"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              )}
            </div>
            {searchQuery && (
              <div className="absolute top-full mt-2 text-sm text-gray-600">
                Found {filteredFAQs.length} result{filteredFAQs.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-medium transition-all duration-300 ${
                selectedCategory === category
                  ? 'bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white shadow-lg scale-105'
                  : 'bg-white border border-gray-200 text-gray-700 hover:border-[#425586]/30 hover:bg-blue-50/50'
              }`}
            >
              {categoryIcons[category]}
              <span>{category}</span>
              {category !== "All" && (
                <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${
                  selectedCategory === category
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {faqData[category]?.length || 0}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* FAQ Items */}
        <div className="grid lg:grid-cols-2 gap-6 mb-16">
          {filteredFAQs.length === 0 ? (
            <div className="col-span-2 text-center py-20">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-4">
                <Search className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No results found</h3>
              <p className="text-gray-600">Try adjusting your search or browse all categories</p>
            </div>
          ) : (
            filteredFAQs.map((faq, index) => {
              const itemId = `${faq.category}-${index}`;
              return (
                <FAQItem
                  key={itemId}
                  question={faq.question}
                  answer={faq.answer}
                  isOpen={openItems.has(itemId)}
                  onToggle={() => toggleItem(itemId)}
                  onHelpful={(helpful) => handleHelpful(itemId, helpful)}
                  helpful={faq.helpful}
                  notHelpful={faq.notHelpful}
                />
              );
            })
          )}
        </div>

        {/* Contact Support Section */}
        <div className="relative bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-3xl p-12 md:p-16 overflow-hidden">
          <div className="absolute inset-0 bg-[url('/img/pattern.png')] opacity-10" />
          <div className="relative z-10 text-center text-white">
            <MessageCircle className="w-16 h-16 mx-auto mb-6 opacity-90" />
            <h2 className="font-bold text-3xl md:text-4xl mb-4">Still Need Help?</h2>
            <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
              Can't find the answer you're looking for? Our support team is here to help you 24/7
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href={getEmailSupportLink()}
                className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-[#425586] rounded-full font-bold hover:scale-105 transition-transform duration-300 shadow-lg"
              >
                <Mail className="w-5 h-5" />
                Email Support
              </a>
              {/* <button className="flex items-center justify-center gap-2 px-8 py-4 bg-white/20 backdrop-blur text-white rounded-full font-bold border-2 border-white/50 hover:bg-white/30 transition-all duration-300">
                <MessageCircle className="w-5 h-5" />
                Live Chat
              </button> */}
            </div>
            <div className="flex items-center justify-center gap-8 mt-8 text-white/80">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>24/7 Support</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 fill-current" />
                <span>4.9/5 Rating</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQsEnhanced;