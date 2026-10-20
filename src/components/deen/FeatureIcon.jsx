import { FaQuran, FaBookOpen, FaPrayingHands, FaHome, FaRobot, FaChartPie, FaHandHoldingHeart, FaNewspaper, FaTrophy, FaChartBar } from 'react-icons/fa';
import { FaPersonPraying } from 'react-icons/fa6';
import { GiPrayerBeads } from 'react-icons/gi';
import { TbGridDots } from 'react-icons/tb';

// "الله" in Arabic script as an icon
function AllahIcon({ className }) {
  return (
    <span className={`arabic inline-block font-bold leading-none ${className || ''}`} style={{ fontSize: '1.15em', lineHeight: 1 }} aria-hidden>
      الله
    </span>
  );
}

const ICONS = {
  home: FaHome,
  quran: FaQuran,
  hadith: FaBookOpen,
  dua: FaPrayingHands,
  allah: AllahIcon,
  namaz: FaPersonPraying,
  tasbih: GiPrayerBeads,
  ai: FaRobot,
  progress: FaChartPie,
  zakat: FaHandHoldingHeart,
  blog: FaNewspaper,
  quiz: FaTrophy,
  transparency: FaChartBar,
  all: TbGridDots,
};

export default function FeatureIcon({ name, className, size }) {
  const Icon = ICONS[name] || TbGridDots;
  return <Icon className={className} size={size} aria-hidden />;
}
