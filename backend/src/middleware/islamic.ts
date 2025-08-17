import { Request, Response, NextFunction } from 'express';

// Extend Request interface to include Islamic features
declare global {
  namespace Express {
    interface Request {
      islamicFeatures?: IslamicFeatures;
    }
  }
}

interface IslamicFeatures {
  prayerTimes: {
    fajr: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  islamicDate: {
    hijriDate: string;
    islamicEvents: string[];
  };
  quranicQuotes: {
    daily: string;
    matrimonial: string[];
  };
  isPrayerTime: boolean;
  isRamadan: boolean;
  isJumah: boolean;
}

// Sample prayer times for Singapore (this would come from an API in production)
const getSingaporePrayerTimes = () => {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  
  return {
    fajr: '05:30',
    dhuhr: '13:10',
    asr: '16:30',
    maghrib: '19:15',
    isha: '20:30'
  };
};

// Sample Islamic date calculation (simplified)
const getIslamicDate = () => {
  const gregorianDate = new Date();
  // This is a simplified calculation - in production, use a proper Islamic calendar library
  const hijriYear = gregorianDate.getFullYear() - 579;
  const hijriMonth = gregorianDate.getMonth() + 1;
  const hijriDay = gregorianDate.getDate();
  
  return {
    hijriDate: `${hijriDay} ${getIslamicMonthName(hijriMonth)} ${hijriYear} AH`,
    islamicEvents: getIslamicEventsForDate(gregorianDate)
  };
};

const getIslamicMonthName = (month: number): string => {
  const months = [
    'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
    'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban',
    'Ramadan', 'Shawwal', 'Dhul Qadah', 'Dhul Hijjah'
  ];
  return months[month - 1] || 'Unknown';
};

const getIslamicEventsForDate = (date: Date): string[] => {
  // Sample events - in production, this would come from an Islamic calendar API
  const events: string[] = [];
  
  const dayOfWeek = date.getDay();
  if (dayOfWeek === 5) { // Friday
    events.push('Jummah Prayer');
  }
  
  // Add more Islamic events based on date
  return events;
};

const getQuranicQuotes = () => {
  const matrimonialQuotes = [
    "And among His signs is that He created for you mates from among yourselves, that you may dwell in tranquility with them, and He has put love and mercy between your hearts. Verily in that are signs for those who reflect. (Quran 30:21)",
    "And Allah has made for you from yourselves mates and has made for you from your mates sons and daughters and has provided for you from the good things. Then in falsehood do they believe and in the favor of Allah they disbelieve? (Quran 16:72)",
    "The best of you are those who are best to their families, and I am the best among you to my family. (Hadith - Al-Tirmidhi)"
  ];
  
  const dailyQuote = matrimonialQuotes[Math.floor(Math.random() * matrimonialQuotes.length)] || '';
  
  return {
    daily: dailyQuote,
    matrimonial: matrimonialQuotes
  };
};

const isPrayerTime = (prayerTimes: any): boolean => {
  const now = new Date();
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  
  // Check if current time is within 15 minutes of any prayer time
  const prayers = Object.values(prayerTimes) as string[];
  return prayers.some(prayerTime => {
    const parts = prayerTime.split(':');
    if (parts.length !== 2) return false;
    
    const hour = parseInt(parts[0]!, 10);
    const minute = parseInt(parts[1]!, 10);
    
    if (isNaN(hour) || isNaN(minute)) return false;
    
    const prayerMinutes = hour * 60 + minute;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    // Within 15 minutes before or after prayer time
    return Math.abs(currentMinutes - prayerMinutes) <= 15;
  });
};

const isRamadan = (): boolean => {
  // Simplified check - in production, use proper Islamic calendar
  const now = new Date();
  const month = now.getMonth() + 1;
  // This is just a placeholder - actual Ramadan dates vary each year
  return false;
};

const isJumah = (): boolean => {
  const now = new Date();
  return now.getDay() === 5; // Friday
};

export const islamicMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const prayerTimes = getSingaporePrayerTimes();
    const islamicDate = getIslamicDate();
    const quranicQuotes = getQuranicQuotes();
    
    req.islamicFeatures = {
      prayerTimes,
      islamicDate,
      quranicQuotes,
      isPrayerTime: isPrayerTime(prayerTimes),
      isRamadan: isRamadan(),
      isJumah: isJumah()
    };
    
    // Add Islamic headers for cultural sensitivity
    res.setHeader('X-Islamic-Date', islamicDate.hijriDate);
    res.setHeader('X-Prayer-Time-Soon', req.islamicFeatures?.isPrayerTime ? 'true' : 'false');
    
    // During prayer times, add a gentle reminder header
    if (req.islamicFeatures?.isPrayerTime) {
      res.setHeader('X-Prayer-Reminder', 'Prayer time is approaching. May Allah bless your time.');
    }
    
    next();
  } catch (error) {
    // Don't break the request if Islamic features fail
    console.error('Islamic middleware error:', error);
    next();
  }
};

export { IslamicFeatures };