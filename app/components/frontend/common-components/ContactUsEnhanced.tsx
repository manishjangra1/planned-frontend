'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  MessageCircle, 
  HeadphonesIcon,
  CheckCircle,
  AlertCircle,
  Calendar,
  FileText,
  Heart,
  Shield,
  Award,
  Globe,
  Users,
  Star
} from 'lucide-react';
import { 
  FaFacebook, 
  FaTwitter, 
  FaInstagram, 
  FaLinkedin, 
  FaYoutube 
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';

interface ContactUsEnhancedProps {
  useEnhancedDesign?: boolean;
}

interface FormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  contactMethod: 'email' | 'phone' | 'both';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  department: 'general' | 'technical' | 'billing' | 'legacy-support';
}

interface ContactMethod {
  icon: React.ElementType;
  title: string;
  value: string;
  description: string;
  color: string;
  available: string;
}

interface SocialLink {
  icon: React.ElementType;
  name: string;
  url: string;
  color: string;
}

interface OfficeHour {
  day: string;
  hours: string;
  available: boolean;
}

const ContactUsEnhanced: React.FC<ContactUsEnhancedProps> = ({ useEnhancedDesign = true }) => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    contactMethod: 'email',
    priority: 'medium',
    department: 'general'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showTicketDialog, setShowTicketDialog] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const formRef = useRef<HTMLFormElement>(null);

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Contact methods data
  const contactMethods: ContactMethod[] = [
    {
      icon: Mail,
      title: 'Email Support',
      value: 'hello@mylifemystory.com',
      description: 'Get detailed help via email',
      color: 'text-coral-600 bg-coral-50',
      available: '24/7 Response'
    },
    {
      icon: Phone,
      title: 'Phone Support',
      value: '1-800-LEGACY (534-2297)',
      description: 'Speak directly with our team',
      color: 'text-green-600 bg-green-50',
      available: 'Mon-Fri 9AM-6PM EST'
    },
    {
      icon: MessageCircle,
      title: 'Live Chat',
      value: 'Available Now',
      description: 'Instant help when you need it',
      color: 'text-blue-600 bg-blue-50',
      available: 'Mon-Fri 9AM-9PM EST'
    },
    {
      icon: HeadphonesIcon,
      title: 'Video Call',
      value: 'Schedule a Call',
      description: 'Face-to-face assistance',
      color: 'text-purple-600 bg-purple-50',
      available: 'By Appointment'
    }
  ];

  // Social media links
  const socialLinks: SocialLink[] = [
    { icon: FaFacebook, name: 'Facebook', url: 'https://facebook.com/mylifemystory', color: 'hover:text-blue-600' },
    { icon: FaTwitter, name: 'Twitter', url: 'https://twitter.com/mylifemystory', color: 'hover:text-sky-500' },
    { icon: FaInstagram, name: 'Instagram', url: 'https://instagram.com/mylifemystory', color: 'hover:text-pink-600' },
    { icon: FaLinkedin, name: 'LinkedIn', url: 'https://linkedin.com/company/mylifemystory', color: 'hover:text-blue-700' },
    { icon: FaYoutube, name: 'YouTube', url: 'https://youtube.com/mylifemystory', color: 'hover:text-red-600' }
  ];

  // Office hours
  const officeHours: OfficeHour[] = [
    { day: 'Monday - Friday', hours: '9:00 AM - 6:00 PM EST', available: true },
    { day: 'Saturday', hours: '10:00 AM - 4:00 PM EST', available: true },
    { day: 'Sunday', hours: 'Emergency Support Only', available: false },
    { day: 'Holidays', hours: 'Limited Support', available: false }
  ];

  // Form validation
  // const validateForm = (): boolean => {
  //   const newErrors: Record<string, string> = {};

  //   if (!formData.name.trim()) {
  //     newErrors.name = 'Name is required';
  //   }

  //   if (!formData.email.trim()) {
  //     newErrors.email = 'Email is required';
  //   } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
  //     newErrors.email = 'Please enter a valid email address';
  //   }

  //   if (!formData.subject.trim()) {
  //     newErrors.subject = 'Subject is required';
  //   }

  //   if (!formData.message.trim()) {
  //     newErrors.message = 'Message is required';
  //   } else if (formData.message.trim().length < 10) {
  //     newErrors.message = 'Message must be at least 10 characters long';
  //   }

  //   if (formData.contactMethod === 'phone' || formData.contactMethod === 'both') {
  //     if (!formData.phone.trim()) {
  //       newErrors.phone = 'Phone number is required for phone contact';
  //     } else if (!/^[\+]?[1-9][\d]{0,15}$/.test(formData.phone.replace(/\s/g, ''))) {
  //       newErrors.phone = 'Please enter a valid phone number';
  //     }
  //   }

  //   setErrors(newErrors);
  //   return Object.keys(newErrors).length === 0;
  // };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
      newErrors.name = 'Name should only contain letters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    } else if (formData.subject.length < 3) {
      newErrors.subject = 'Subject must be at least 3 characters';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters long';
    }

    if (formData.contactMethod === 'phone' || formData.contactMethod === 'both') {
      if (!formData.phone.trim()) {
        newErrors.phone = 'Phone number is required for phone contact';
      } else if (!/^\+?[0-9]{7,15}$/.test(formData.phone)) {
        newErrors.phone = 'Please enter a valid phone number';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Here you would make the actual API call
      // const response = await appServiceInstance.submitContactForm(formData);
      
      setSubmitStatus('success');
      toast.success('Message sent successfully! We\'ll get back to you within 24 hours.');
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        contactMethod: 'email',
        priority: 'medium',
        department: 'general'
      });
      
      // Scroll to success message
      if (formRef.current) {
        formRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (error) {
      setSubmitStatus('error');
      toast.error('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle input changes
  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Floating particles animation
  const FloatingParticles = () => {
    const width = typeof window !== 'undefined' ? window.innerWidth : 1000;
    const height = typeof window !== 'undefined' ? window.innerHeight : 800;
    
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-gradient-to-br from-warm-coral/20 to-soft-peach/20"
            initial={{
              x: Math.random() * width,
              y: Math.random() * height,
              opacity: 0
            }}
            animate={{
              x: Math.random() * width,
              y: Math.random() * height,
              opacity: [0, 0.6, 0]
            }}
            transition={{
              duration: 15 + Math.random() * 10,
              repeat: Infinity,
              ease: 'linear',
              delay: i * 2
            }}
          />
        ))}
      </div>
    );
  };

  if (!useEnhancedDesign) {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Contact Us</h1>
            <p className="text-lg text-gray-600">Get in touch with our team</p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-2xl font-semibold mb-6">Send us a message</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <input
                  type="text"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full p-3 border rounded-lg"
                  required
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full p-3 border rounded-lg"
                  required
                />
                <input
                  type="text"
                  placeholder="Subject"
                  value={formData.subject}
                  onChange={(e) => handleInputChange('subject', e.target.value)}
                  className="w-full p-3 border rounded-lg"
                  required
                />
                <textarea
                  placeholder="Your Message"
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  rows={5}
                  className="w-full p-3 border rounded-lg resize-none"
                  required
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#425586] text-white py-3 px-6 rounded-lg hover:bg-[#364767] transition-colors"
                >
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>

            <div>
              <h2 className="text-2xl font-semibold mb-6">Get in touch</h2>
              <div className="space-y-6">
                {contactMethods.slice(0, 3).map((method, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <method.icon className="w-6 h-6 text-[#425586] mt-1" />
                    <div>
                      <h3 className="font-semibold text-gray-900">{method.title}</h3>
                      <p className="text-gray-600">{method.value}</p>
                      <p className="text-sm text-gray-500">{method.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <style jsx global>{`
        @keyframes float-gentle {
          0%, 100% {
            transform: translateY(0) translateX(0) rotate(0deg);
            opacity: 0.6;
          }
          25% {
            transform: translateY(-20px) translateX(10px) rotate(90deg);
            opacity: 0.8;
          }
          50% {
            transform: translateY(10px) translateX(-10px) rotate(180deg);
            opacity: 0.6;
          }
          75% {
            transform: translateY(-10px) translateX(5px) rotate(270deg);
            opacity: 0.8;
          }
        }

        @keyframes pulse-glow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(255, 155, 133, 0.3);
          }
          50% {
            box-shadow: 0 0 30px rgba(255, 155, 133, 0.6);
          }
        }

        @keyframes slide-up {
          0% {
            opacity: 0;
            transform: translateY(30px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes gradient-shift {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .animate-float-gentle {
          animation: float-gentle 8s ease-in-out infinite;
        }

        .animate-pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }

        .animate-slide-up {
          animation: slide-up 0.6s ease-out forwards;
        }

        .gradient-text {
          background: linear-gradient(135deg, #FF9B85 0%, #FFB5A0 25%, #B8A9D9 50%, #A8C4E1 75%, #9EBAA8 100%);
          background-size: 200% 200%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: gradient-shift 8s ease infinite;
        }

        .glass-morphism {
          backdrop-filter: blur(10px);
          background: rgba(255, 255, 255, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.3);
        }

        .input-focus-glow:focus {
          box-shadow: 0 0 0 3px rgba(255, 155, 133, 0.2);
          border-color: #FF9B85;
        }

        .contact-card-hover:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 20px 40px rgba(255, 155, 133, 0.2);
        }

        .floating-elements {
          position: absolute;
          width: 100%;
          height: 100%;
          overflow: hidden;
          pointer-events: none;
        }

        .floating-elements::before,
        .floating-elements::after {
          content: '';
          position: absolute;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(255, 155, 133, 0.1), rgba(184, 169, 217, 0.1));
          animation: float-gentle 20s ease-in-out infinite;
        }

        .floating-elements::before {
          top: -150px;
          right: -150px;
          animation-delay: -10s;
        }

        .floating-elements::after {
          bottom: -150px;
          left: -150px;
          animation-delay: -5s;
        }
      `}</style>

      {/* <div className="relative min-h-screen bg-gradient-to-br from-[#FFF8F3] via-[#FFF5F0] to-[#FFFEFB] overflow-hidden"> */}
      <div className="relative min-h-screen bg-gradient-to-br from-[#FFFFFF] via-[#F9FAFB] to-[#FFFFFF] overflow-hidden">
        {/* Floating Background Elements */}
        <div className="floating-elements" />
        <FloatingParticles />

        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative z-10 pt-20 pb-16 text-center"
        >
          <div className="max-w-4xl mx-auto px-6">
            <motion.h1
              className="text-5xl md:text-7xl font-bold mb-6 gradient-text"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
            >
              Get In Touch
            </motion.h1>
            <motion.p
              className="text-xl md:text-2xl text-gray-600 mb-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              We're here to help you preserve your precious memories
            </motion.p>
            <motion.div
              className="flex items-center justify-center gap-2 text-sm text-gray-500"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <Clock className="w-4 h-4" />
              <span>Response time: Usually within 2 hours</span>
            </motion.div>
          </div>
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 pb-20">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:col-span-2"
            >
              <div className="glass-morphism rounded-3xl p-8 md:p-12 shadow-2xl">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF9B85] to-[#FFB5A0] flex items-center justify-center animate-pulse-glow">
                    <MessageCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900">Send us a Message</h2>
                    <p className="text-gray-600">We'd love to hear from you</p>
                  </div>
                </div>

                <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
                  {/* Success/Error Messages */}
                  <AnimatePresence>
                    {submitStatus === 'success' && (
                      <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl text-green-800"
                      >
                        <CheckCircle className="w-5 h-5" />
                        <span>Message sent successfully! We'll get back to you soon.</span>
                      </motion.div>
                    )}
                    {submitStatus === 'error' && (
                      <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800"
                      >
                        <AlertCircle className="w-5 h-5" />
                        <span>Failed to send message. Please try again.</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Name Field */}
                    <motion.div
                      className="space-y-2"
                      whileFocus={{ scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
                      <label className="block text-sm font-semibold text-gray-700">
                        Full Name *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          onFocus={() => setFocusedField('name')}
                          onBlur={() => setFocusedField(null)}
                          className={`w-full p-4 border-2 rounded-xl transition-all duration-300 input-focus-glow ${
                            errors.name ? 'border-red-400' : 'border-gray-200'
                          } ${focusedField === 'name' ? 'bg-[#FFF8F3]' : 'bg-white'}`}
                          placeholder="Your full name"
                        />
                        {focusedField === 'name' && (
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '100%' }}
                            className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-[#FF9B85] to-[#FFB5A0] rounded-full"
                          />
                        )}
                      </div>
                      {errors.name && (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-red-500 text-sm"
                        >
                          {errors.name}
                        </motion.p>
                      )}
                    </motion.div>

                    {/* Email Field */}
                    <motion.div
                      className="space-y-2"
                      whileFocus={{ scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
                      <label className="block text-sm font-semibold text-gray-700">
                        Email Address *
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          onFocus={() => setFocusedField('email')}
                          onBlur={() => setFocusedField(null)}
                          className={`w-full p-4 border-2 rounded-xl transition-all duration-300 input-focus-glow ${
                            errors.email ? 'border-red-400' : 'border-gray-200'
                          } ${focusedField === 'email' ? 'bg-[#FFF8F3]' : 'bg-white'}`}
                          placeholder="your@email.com"
                        />
                        {focusedField === 'email' && (
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '100%' }}
                            className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-[#FF9B85] to-[#FFB5A0] rounded-full"
                          />
                        )}
                      </div>
                      {errors.email && (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-red-500 text-sm"
                        >
                          {errors.email}
                        </motion.p>
                      )}
                    </motion.div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Phone Field */}
                    <motion.div
                      className="space-y-2"
                      whileFocus={{ scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
                      <label className="block text-sm font-semibold text-gray-700">
                        Phone Number {(formData.contactMethod === 'phone' || formData.contactMethod === 'both') && '*'}
                      </label>
                      <div className="relative">
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          onFocus={() => setFocusedField('phone')}
                          onBlur={() => setFocusedField(null)}
                          className={`w-full p-4 border-2 rounded-xl transition-all duration-300 input-focus-glow ${
                            errors.phone ? 'border-red-400' : 'border-gray-200'
                          } ${focusedField === 'phone' ? 'bg-[#FFF8F3]' : 'bg-white'}`}
                          placeholder="+1 (555) 123-4567"
                        />
                        {focusedField === 'phone' && (
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '100%' }}
                            className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-[#FF9B85] to-[#FFB5A0] rounded-full"
                          />
                        )}
                      </div>
                      {errors.phone && (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-red-500 text-sm"
                        >
                          {errors.phone}
                        </motion.p>
                      )}
                    </motion.div>

                    {/* Department Selection */}
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">
                        Department
                      </label>
                      <select
                        value={formData.department}
                        onChange={(e) => handleInputChange('department', e.target.value)}
                        className="w-full p-4 border-2 border-gray-200 rounded-xl bg-white transition-all duration-300 input-focus-glow"
                      >
                        <option value="general">General Inquiry</option>
                        <option value="technical">Technical Support</option>
                        <option value="billing">Billing & Payments</option>
                        <option value="legacy-support">Legacy Support</option>
                      </select>
                    </div>
                  </div>

                  {/* Contact Method Preference */}
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700">
                      Preferred Contact Method
                    </label>
                    <div className="flex flex-wrap gap-3">
                      {[
                        { value: 'email', label: 'Email', icon: Mail },
                        { value: 'phone', label: 'Phone', icon: Phone },
                        { value: 'both', label: 'Both', icon: MessageCircle }
                      ].map(({ value, label, icon: Icon }) => (
                        <motion.label
                          key={value}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className={`flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                            formData.contactMethod === value
                              ? 'border-[#FF9B85] bg-[#FF9B85]/10 text-[#FF9B85]'
                              : 'border-gray-200 bg-white text-gray-700 hover:border-[#FF9B85]/50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="contactMethod"
                            value={value}
                            checked={formData.contactMethod === value}
                            onChange={(e) => handleInputChange('contactMethod', e.target.value)}
                            className="hidden"
                          />
                          <Icon className="w-4 h-4" />
                          <span className="font-medium">{label}</span>
                        </motion.label>
                      ))}
                    </div>
                  </div>

                  {/* Priority Level */}
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700">
                      Priority Level
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { value: 'low', label: 'Low', color: 'border-green-300 text-green-700' },
                        { value: 'medium', label: 'Medium', color: 'border-yellow-300 text-yellow-700' },
                        { value: 'high', label: 'High', color: 'border-orange-300 text-orange-700' },
                        { value: 'urgent', label: 'Urgent', color: 'border-red-300 text-red-700' }
                      ].map(({ value, label, color }) => (
                        <motion.label
                          key={value}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className={`px-4 py-2 rounded-full border-2 cursor-pointer transition-all duration-300 ${
                            formData.priority === value
                              ? `${color} bg-current/10`
                              : 'border-gray-200 text-gray-700 hover:border-gray-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name="priority"
                            value={value}
                            checked={formData.priority === value}
                            onChange={(e) => handleInputChange('priority', e.target.value)}
                            className="hidden"
                          />
                          <span className="text-sm font-medium">{label}</span>
                        </motion.label>
                      ))}
                    </div>
                  </div>

                  {/* Subject Field */}
                  <motion.div
                    className="space-y-2"
                    whileFocus={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <label className="block text-sm font-semibold text-gray-700">
                      Subject *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={formData.subject}
                        onChange={(e) => handleInputChange('subject', e.target.value)}
                        onFocus={() => setFocusedField('subject')}
                        onBlur={() => setFocusedField(null)}
                        className={`w-full p-4 border-2 rounded-xl transition-all duration-300 input-focus-glow ${
                          errors.subject ? 'border-red-400' : 'border-gray-200'
                        } ${focusedField === 'subject' ? 'bg-[#FFF8F3]' : 'bg-white'}`}
                        placeholder="What can we help you with?"
                      />
                      {focusedField === 'subject' && (
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: '100%' }}
                          className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-[#FF9B85] to-[#FFB5A0] rounded-full"
                        />
                      )}
                    </div>
                    {errors.subject && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-red-500 text-sm"
                      >
                        {errors.subject}
                      </motion.p>
                    )}
                  </motion.div>

                  {/* Message Field */}
                  <motion.div
                    className="space-y-2"
                    whileFocus={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <label className="block text-sm font-semibold text-gray-700">
                      Message *
                    </label>
                    <div className="relative">
                      <textarea
                        value={formData.message}
                        onChange={(e) => handleInputChange('message', e.target.value)}
                        onFocus={() => setFocusedField('message')}
                        onBlur={() => setFocusedField(null)}
                        rows={6}
                        className={`w-full p-4 border-2 rounded-xl transition-all duration-300 resize-none input-focus-glow ${
                          errors.message ? 'border-red-400' : 'border-gray-200'
                        } ${focusedField === 'message' ? 'bg-[#FFF8F3]' : 'bg-white'}`}
                        placeholder="Please describe your question or concern in detail..."
                      />
                      {focusedField === 'message' && (
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: '100%' }}
                          className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-[#FF9B85] to-[#FFB5A0] rounded-full"
                        />
                      )}
                    </div>
                    {errors.message && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-red-500 text-sm"
                      >
                        {errors.message}
                      </motion.p>
                    )}
                    <div className="text-right text-sm text-gray-500">
                      {formData.message.length}/500 characters
                    </div>
                  </motion.div>

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full py-4 px-8 rounded-xl font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-3 ${
                      isSubmitting
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-[#FF9B85] to-[#FFB5A0] hover:from-[#FFB5A0] hover:to-[#FF9B85] hover:shadow-lg transform hover:scale-105'
                    } text-white shadow-lg`}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        <span>Send Message</span>
                      </>
                    )}
                  </motion.button>
                </form>
              </div>
            </motion.div>

            {/* Contact Information & Methods */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="space-y-8"
            >
              {/* Contact Methods */}
              <div className="glass-morphism rounded-3xl p-8 shadow-2xl">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <Phone className="w-6 h-6 text-[#FF9B85]" />
                  Contact Methods
                </h3>
                <div className="space-y-6">
                  {contactMethods.map((method, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * index }}
                      whileHover={{ scale: 1.02 }}
                      className="p-4 rounded-xl border border-gray-100 bg-white/50 contact-card-hover transition-all duration-300 cursor-pointer"
                    >
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl ${method.color} flex items-center justify-center flex-shrink-0`}>
                          <method.icon className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-1">{method.title}</h4>
                          <p className="text-gray-800 font-medium mb-1">{method.value}</p>
                          <p className="text-sm text-gray-600 mb-2">{method.description}</p>
                          <div className="flex items-center gap-1 text-xs text-green-600">
                            <CheckCircle className="w-3 h-3" />
                            <span>{method.available}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Office Hours */}
              {/* <div className="glass-morphism rounded-3xl p-8 shadow-2xl">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <Clock className="w-6 h-6 text-[#FF9B85]" />
                  Office Hours
                </h3>
                <div className="space-y-4">
                  {officeHours.map((hour, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        hour.available ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'
                      }`}
                    >
                      <span className="font-medium text-gray-900">{hour.day}</span>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm ${hour.available ? 'text-green-700' : 'text-gray-600'}`}>
                          {hour.hours}
                        </span>
                        {hour.available ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-2 text-blue-800">
                    <Globe className="w-4 h-4" />
                    <span className="text-sm font-medium">
                      Current Time: {currentTime.toLocaleString('en-US', {
                        timeZone: 'America/New_York',
                        hour: '2-digit',
                        minute: '2-digit',
                        timeZoneName: 'short'
                      })}
                    </span>
                  </div>
                </div>
              </div> */}

              {/* Interactive Map Placeholder */}
              {/* <div className="glass-morphism rounded-3xl p-8 shadow-2xl">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <MapPin className="w-6 h-6 text-[#FF9B85]" />
                  Our Location
                </h3>
                <div className="relative h-48 bg-gradient-to-br from-[#FF9B85]/20 to-[#B8A9D9]/20 rounded-xl overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <MapPin className="w-12 h-12 text-[#FF9B85] mx-auto mb-3 animate-bounce" />
                      <p className="text-gray-700 font-semibold">Serving Families Nationwide</p>
                      <p className="text-sm text-gray-600">United States</p>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="mt-3 px-4 py-2 bg-[#FF9B85] text-white rounded-lg text-sm font-medium hover:bg-[#FFB5A0] transition-colors"
                      >
                        View Interactive Map
                      </motion.button>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-white/30 to-transparent" />
                </div>
              </div> */}

              {/* Social Media Links */}
              {/* <div className="glass-morphism rounded-3xl p-8 shadow-2xl">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <Users className="w-6 h-6 text-[#FF9B85]" />
                  Connect With Us
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {socialLinks.map((social, index) => (
                    <motion.a
                      key={index}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      className={`flex items-center gap-3 p-4 rounded-xl bg-white border border-gray-200 text-gray-700 hover:border-[#FF9B85] transition-all duration-300 ${social.color}`}
                    >
                      <social.icon className="w-5 h-5" />
                      <span className="font-medium">{social.name}</span>
                    </motion.a>
                  ))}
                </div>
                <div className="mt-6 text-center">
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                    <Heart className="w-4 h-4 text-red-500" />
                    <span>Join our community of 10,000+ families</span>
                  </div>
                </div>
              </div> */}

              {/* Support Ticket System UI */}
              {/* <div className="glass-morphism rounded-3xl p-8 shadow-2xl">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <FileText className="w-6 h-6 text-[#FF9B85]" />
                  Support Center
                </h3>
                <div className="space-y-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowTicketDialog(true)}
                    className="w-full p-4 bg-gradient-to-r from-[#FF9B85] to-[#FFB5A0] text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:shadow-lg transition-all duration-300"
                  >
                    <FileText className="w-5 h-5" />
                    Create Support Ticket
                  </motion.button>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="p-3 bg-green-50 rounded-lg text-center">
                      <div className="font-semibold text-green-800">Average Response</div>
                      <div className="text-green-600">2 hours</div>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg text-center">
                      <div className="font-semibold text-blue-800">Satisfaction Rate</div>
                      <div className="text-blue-600 flex items-center justify-center gap-1">
                        <Star className="w-4 h-4 fill-current" />
                        4.9/5
                      </div>
                    </div>
                  </div>
                </div>
              </div> */}

              {/* Trust Indicators */}
              <div className="glass-morphism rounded-3xl p-8 shadow-2xl">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <Shield className="w-6 h-6 text-[#FF9B85]" />
                  Why Choose Us
                </h3>
                <div className="space-y-4">
                  {[
                    { icon: Shield, text: '100% Secure & Private', color: 'text-green-600' },
                    { icon: Award, text: 'Award-Winning Service', color: 'text-yellow-600' },
                    { icon: Users, text: '10,000+ Happy Families', color: 'text-blue-600' },
                    { icon: Heart, text: 'Made with Love', color: 'text-red-500' }
                  ].map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className="flex items-center gap-3"
                    >
                      <item.icon className={`w-5 h-5 ${item.color}`} />
                      <span className="text-gray-700 font-medium">{item.text}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Support Ticket Dialog - Placeholder for future implementation */}
        {showTicketDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
            >
              <div className="text-center">
                <FileText className="w-12 h-12 text-[#FF9B85] mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Support Ticket System</h3>
                <p className="text-gray-600 mb-6">
                  This feature is coming soon! For now, please use the contact form above to reach out to our team.
                </p>
                <button
                  onClick={() => setShowTicketDialog(false)}
                  className="px-6 py-3 bg-gradient-to-r from-[#FF9B85] to-[#FFB5A0] text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300"
                >
                  Got it
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </>
  );
};

export default ContactUsEnhanced;