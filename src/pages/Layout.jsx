
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Home, Search, Calendar, Crown, User } from 'lucide-react';
import { motion } from 'framer-motion';
import SplashScreen from '@/components/SplashScreen';

const navItems = [
  { name: 'Home', icon: Home, page: 'Home' },
  { name: 'Explore', icon: Search, page: 'Explore' },
  { name: 'Bookings', icon: Calendar, page: 'MyBookings' },
  { name: 'Royal Club', icon: Crown, page: 'RoyalClub' },
  { name: 'Profile', icon: User, page: 'Profile' },
];

export function useDarkMode() {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('darkMode') === 'true';
    }
    return false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('darkMode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('darkMode', 'false');
    }
  }, [darkMode]);

  return [darkMode, setDarkMode];
}

export default function Layout({ children, currentPageName }) {
  const hideNav = currentPageName === 'ProviderProfile' || currentPageName === 'Onboarding';
  const [showSplash, setShowSplash] = useState(() => {
    if (typeof window !== 'undefined') {
      return !sessionStorage.getItem('splashShown');
    }
    return true;
  });
  const [darkMode, setDarkMode] = useDarkMode();

  useEffect(() => {
    if (!showSplash) {
      sessionStorage.setItem('splashShown', 'true');
    }
  }, [showSplash]);

  return (
    <>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] transition-colors">
      <style>{`
        :root {
          --color-primary: #c9a050;
          --color-primary-dark: #b8923f;
        }
        
        body {
          font-family: 'Inter', system-ui, sans-serif;
        }
        
        .safe-area-bottom {
          padding-bottom: max(1rem, env(safe-area-inset-bottom));
        }
        
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>

      <main className={hideNav ? '' : 'pb-20'}>
        {children}
      </main>

      {/* Bottom Navigation */}
      {!hideNav && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-stone-900 border-t border-stone-100 dark:border-stone-800 safe-area-bottom z-50 transition-colors">
          <div className="max-w-lg mx-auto flex items-center justify-around py-1">
            {navItems.map((item) => {
              const isActive = currentPageName === item.page;
              const Icon = item.icon;

              return (
                <Link
                  key={item.page}
                  to={createPageUrl(item.page)}
                  className="flex flex-col items-center py-2 px-3"
                >
                  <Icon
                    className={`w-5 h-5 transition-colors ${
                      isActive ? 'text-[#1a1a1a] dark:text-white' : 'text-stone-400 dark:text-stone-500'
                    }`}
                    strokeWidth={isActive ? 2 : 1.5}
                  />
                  <span
                    className={`text-[10px] mt-1 transition-colors ${
                      isActive ? 'text-[#1a1a1a] dark:text-white font-medium' : 'text-stone-400 dark:text-stone-500'
                    }`}
                  >
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
    </>
  );
}
