import { TbLayoutDashboard } from 'react-icons/tb';
import { FaGlobe, FaCog, FaSignInAlt, FaHistory, FaNewspaper, FaRobot, FaUsers, FaComments, FaHandHoldingHeart, FaMosque, FaEnvelope, FaMobileAlt, FaUserFriends, FaShoppingCart, FaExchangeAlt, FaCommentDots, FaLayerGroup, FaBrain, FaPlug } from 'react-icons/fa';

// Public site navigation (Navbar + Footer)
export const mainNav = [
  { label: 'হোম', href: '/' },
  { label: 'কুরআন', href: '/quran' },
  { label: 'হাদিস', href: '/hadith' },
  { label: 'নামাজ', href: '/namaz' },
  { label: 'যাকাত', href: '/zakat' },
  { label: 'ব্লগ', href: '/blog' },
  { label: 'দ্বীন AI', href: '/deen-ai' },
  { label: 'সব ফিচার', href: '/features' },
];

// Every feature (home grid + /features page). `icon` is a key in src/components/deen/FeatureIcon.jsx
export const features = [
  { label: 'কুরআন', href: '/quran', icon: 'quran' },
  { label: 'হাদিস', href: '/hadith', icon: 'hadith' },
  { label: 'দুয়া', href: '/dua', icon: 'dua' },
  { label: "আল্লাহ'র নাম", href: '/allah-names', icon: 'allah' },
  { label: 'নামাজ', href: '/namaz', icon: 'namaz' },
  { label: 'তাসবিহ', href: '/tasbih', icon: 'tasbih' },
  { label: 'দ্বীন AI', href: '/deen-ai', icon: 'ai' },
  { label: 'দৈনিক অগ্রগতি', href: '/progress', icon: 'progress' },
  { label: 'যাকাত', href: '/zakat', icon: 'zakat' },
  { label: 'ব্লগ', href: '/blog', icon: 'blog' },
  { label: 'ইসলামিক কুইজ', href: '/quiz', icon: 'quiz' },
  { label: 'স্বচ্ছতার হিসাব', href: '/transparency', icon: 'transparency' },
];

// Mobile bottom tab bar (like the app)
export const bottomNav = [
  { label: 'হোম', href: '/', icon: 'home' },
  { label: 'কুরআন', href: '/quran', icon: 'quran' },
  { label: 'নামাজ', href: '/namaz', icon: 'namaz' },
  { label: 'হাদিস', href: '/hadith', icon: 'hadith' },
  { label: 'ফিচার', href: '/features', icon: 'all' },
];

export const legalNav = [
  { label: 'দুয়া', href: '/dua' },
  { label: 'অনুদান দিন', href: '/donate' },
  { label: 'স্বচ্ছতার হিসাব', href: '/transparency' },
  { label: 'অনুদান নীতি', href: '/legal/refundpolicy' },
  { label: 'আমাদের সম্পর্কে', href: '/about' },
  { label: 'যোগাযোগ', href: '/contact' },
  { label: 'ব্যবহারের শর্তাবলী', href: '/legal/termsofuse' },
  { label: 'গোপনীয়তা নীতি', href: '/legal/appprivacypolicy' },
  { label: 'কুকি নীতি', href: '/legal/cookiepolicy' },
];

// Admin dashboard sidebar
export const dashboardNav = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: TbLayoutDashboard },
      { label: 'Traffic Analytics', href: '/dashboard/traffic', icon: FaGlobe },
    ],
  },
  {
    title: 'Content',
    items: [
      { label: 'Blog Posts', href: '/dashboard/blogs', icon: FaNewspaper },
      { label: 'Donations', href: '/dashboard/donations', icon: FaHandHoldingHeart },
      { label: 'Fajr Challenge', href: '/dashboard/fajr', icon: FaMosque },
      { label: 'Deen AI Q&A', href: '/dashboard/ai-questions', icon: FaComments },
      { label: 'Own AI (Train)', href: '/dashboard/ai-brain', icon: FaBrain },
      { label: 'Deen AI Settings', href: '/dashboard/ai', icon: FaRobot, exact: true },
    ],
  },
  {
    title: 'Mobile App',
    items: [
      { label: 'App Overview', href: '/dashboard/app', icon: FaMobileAlt, exact: true },
      { label: 'App Content', href: '/dashboard/app/content', icon: FaLayerGroup },
      { label: 'App Users', href: '/dashboard/app/users', icon: FaUserFriends },
      { label: 'App Purchases', href: '/dashboard/app/purchases', icon: FaShoppingCart },
      { label: 'Point Conversions', href: '/dashboard/app/conversions', icon: FaExchangeAlt },
      { label: 'App Feedback', href: '/dashboard/app/feedback', icon: FaCommentDots },
      { label: 'AI API', href: '/dashboard/ai-api', icon: FaPlug },
    ],
  },
  {
    title: 'Security',
    items: [
      { label: 'Users', href: '/dashboard/users', icon: FaUsers },
      { label: 'Login History', href: '/dashboard/login-history', icon: FaSignInAlt },
      { label: 'User Activity', href: '/dashboard/activity', icon: FaHistory },
      { label: 'Email Log', href: '/dashboard/emails', icon: FaEnvelope },
    ],
  },
  {
    title: 'System',
    items: [{ label: 'Settings', href: '/dashboard/settings', icon: FaCog }],
  },
];

// Routes where the public Navbar/Footer are hidden
export const appOnlyRoutes = ['/dashboard', '/login', '/register', '/fajr/certificate'];
