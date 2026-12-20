import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  Phone,
  Heart,
  Sun,
  Moon,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  Stethoscope,
  Activity,
  BookOpen,
  Calendar,
  Menu,
  X,
  User
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, isStaff, isDoctor, logout } = useAuth();
  const dashboardPath = isDoctor ? '/doctor-dashboard' : '/dashboard';
  const accountPath = isDoctor ? '/doctor-dashboard' : isAdmin || isStaff ? '/dashboard' : '/profile';
  const { toggleTheme, isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [isOfferingsOpen, setIsOfferingsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const offeringsBtnRef = useRef(null);

  // Close dropdown on route change
  useEffect(() => {
    setIsOfferingsOpen(false);
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Outside click and Escape key listeners
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOfferingsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && isOfferingsOpen) {
        setIsOfferingsOpen(false);
        offeringsBtnRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOfferingsOpen]);

  const offeringItems = [
    {
      name: 'Therapists & Doctors',
      desc: 'Browse certified psychologists & booking',
      path: '/therapists',
      icon: Stethoscope,
      badge: 'Certified'
    },
    {
      name: 'Clinical Services',
      desc: 'Specialized therapy for anxiety, depression & healing',
      path: '/services',
      icon: Activity,
      badge: 'Specialties'
    },
    {
      name: 'Wellness Sanctuary & Blog',
      desc: 'Articles on mindfulness, meditation & recovery',
      path: '/blog',
      icon: BookOpen,
      badge: 'Library'
    },
    {
      name: 'Book a Private Session',
      desc: 'Instant online or in-person consultation scheduling',
      path: '/book',
      icon: Calendar,
      highlight: true
    }
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/book') return location.pathname === '/book' || location.pathname === '/book-appointment';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };
  const isOfferingActive = offeringItems.some((item) => isActive(item.path));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 m-0 bg-[#fdf9f7]/95 dark:bg-[#140b12]/95 backdrop-blur-md border-b border-[#f0dbd7] dark:border-[#3e2237] transition-colors duration-300">
      {/* Delicate Emergency Crisis Hotline Banner */}
      <div className="bg-[#fbf2f0] dark:bg-[#200f1c] text-[#6e2233] dark:text-pink-200 text-xs py-1.5 px-4 text-center border-b border-[#f0dbd7] dark:border-pink-500/20 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
        <Phone aria-hidden="true" className="w-3.5 h-3.5 text-[#8f2940] dark:text-pink-300 animate-pulse shrink-0" />
        <span className="font-normal">Need immediate support? Call {SITE_CONFIG.crisisHelpline.shortLabel}:</span>
        <a
          href={`tel:${SITE_CONFIG.crisisHelpline.number}`}
          className="font-bold underline text-[#8f2940] dark:text-pink-300 hover:text-dustyRose-hover transition-colors"
        >
          {SITE_CONFIG.crisisHelpline.number}
        </a>
      </div>

      {/* Main Sanctuary Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#b8465d] via-dustyRose to-[#8f2940] flex items-center justify-center text-white shadow-sm shadow-dustyRose/30 group-hover:scale-105 transition-transform duration-300">
              <Heart aria-hidden="true" className="w-4 h-4 fill-white animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-editorial text-2xl sm:text-3xl italic tracking-wide text-stone-900 dark:text-rose-100 font-normal">
                MindEase
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#7d2438] dark:text-pink-300 font-semibold -mt-1">
                Sanctuary &amp; Wellness
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center space-x-1 lg:space-x-2" ref={dropdownRef}>
            <Link
              to="/"
              aria-current={isActive('/') ? 'page' : undefined}
              className={`px-3.5 py-2 text-xs sm:text-sm uppercase tracking-widest font-semibold transition-all duration-200 relative ${
                isActive('/')
                  ? 'text-[#8f2940] dark:text-rose-200 font-bold after:content-[""] after:absolute after:bottom-0 after:left-3.5 after:right-3.5 after:h-0.5 after:bg-dustyRose'
                  : 'text-stone-800 dark:text-stone-200 hover:text-[#8f2940]'
              }`}
            >
              Home
            </Link>

            <Link
              to="/about"
              aria-current={isActive('/about') ? 'page' : undefined}
              className={`px-3.5 py-2 text-xs sm:text-sm uppercase tracking-widest font-semibold transition-all duration-200 relative ${
                isActive('/about')
                  ? 'text-[#8f2940] dark:text-rose-200 font-bold after:content-[""] after:absolute after:bottom-0 after:left-3.5 after:right-3.5 after:h-0.5 after:bg-dustyRose'
                  : 'text-stone-800 dark:text-stone-200 hover:text-[#8f2940]'
              }`}
            >
              About
            </Link>

            {/* Offerings Dropdown Trigger */}
            <div
              className="relative"
              onMouseLeave={() => setIsOfferingsOpen(false)}
            >
              <button
                ref={offeringsBtnRef}
                type="button"
                onClick={() => setIsOfferingsOpen((prev) => !prev)}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm uppercase tracking-widest font-semibold transition-all duration-200 cursor-pointer ${
                  isOfferingsOpen || isOfferingActive
                    ? 'text-[#8f2940] dark:text-rose-200 font-bold'
                    : 'text-stone-800 dark:text-stone-200 hover:text-[#8f2940]'
                }`}
                aria-expanded={isOfferingsOpen}
                aria-haspopup="true"
                aria-controls="offerings-menu"
              >
                <span>Offerings</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 text-[#8f2940] dark:text-rose-300 transition-transform duration-300 ${
                    isOfferingsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isOfferingsOpen && (
                <div
                  id="offerings-menu"
                  role="menu"
                  aria-label="Clinical Directory and Offerings"
                  className="absolute top-full left-0 pt-2 w-80 sm:w-96 z-50"
                >
                  <div className="rounded-2xl bg-white dark:bg-[#1e111b] border border-[#ecd8d4] dark:border-pink-500/30 p-2.5 shadow-xl backdrop-blur-xl">
                    <div className="px-3 py-2 border-b border-[#f0dbd7] dark:border-pink-500/15 mb-1.5 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[#8f2940] dark:text-rose-300 uppercase tracking-[0.2em]">
                        Clinical Directory &amp; Offerings
                      </span>
                      <span className="text-[10px] text-stone-600 dark:text-stone-400">MindEase</span>
                    </div>

                    <div className="space-y-1">
                      {offeringItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.path);
                        return (
                          <Link
                            key={item.name}
                            to={item.path}
                            role="menuitem"
                            aria-current={active ? 'page' : undefined}
                            onClick={() => setIsOfferingsOpen(false)}
                            className={`flex items-start gap-3 p-3 rounded-xl transition-all duration-200 ${
                              active
                                ? 'bg-[#faecea] dark:bg-pink-500/20 text-[#8f2940] dark:text-pink-200 font-semibold border border-[#e3c3bd] dark:border-pink-500/40'
                                : 'hover:bg-[#fbf2f0] dark:hover:bg-pink-500/10 text-stone-800 dark:text-stone-200 hover:text-[#8f2940]'
                            }`}
                          >
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                active
                                  ? 'bg-dustyRose text-white'
                                  : 'bg-[#faecea] dark:bg-[#2a1725] text-[#8f2940] dark:text-rose-200 border border-[#e3c3bd] dark:border-pink-500/20'
                              }`}
                            >
                              <Icon aria-hidden="true" className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className="text-xs sm:text-sm font-semibold truncate">
                                  {item.name}
                                </span>
                                {item.badge && (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#faecea] dark:bg-pink-500/15 text-[#8f2940] dark:text-pink-200 font-semibold border border-[#e3c3bd] dark:border-pink-500/30">
                                    {item.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-stone-600 dark:text-stone-300 truncate mt-0.5 font-normal">
                                {item.desc}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/contact"
              aria-current={isActive('/contact') ? 'page' : undefined}
              className={`px-3.5 py-2 text-xs sm:text-sm uppercase tracking-widest font-semibold transition-all duration-200 relative ${
                isActive('/contact')
                  ? 'text-[#8f2940] dark:text-rose-200 font-bold after:content-[""] after:absolute after:bottom-0 after:left-3.5 after:right-3.5 after:h-0.5 after:bg-dustyRose'
                  : 'text-stone-800 dark:text-stone-200 hover:text-[#8f2940]'
              }`}
            >
              Contact
            </Link>

            {/* Role-based Dashboard link (Doctor / Staff / Admin) */}
            {isAuthenticated && (isAdmin || isStaff || isDoctor) && (
              <Link
                to={dashboardPath}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs uppercase tracking-wider font-semibold transition-all ${
                  isActive(dashboardPath)
                    ? 'text-dustyRose bg-[#faecea] dark:bg-pink-500/20 border border-[#ecd8d4]'
                    : 'text-stone-600 dark:text-stone-300 hover:text-dustyRose'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-dustyRose" />
                <span>{isDoctor ? 'Doctor Portal' : 'Dashboard'}</span>
              </Link>
            )}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all bg-[#faecea] dark:bg-[#2a1725] hover:bg-[#f5d5d1] border border-[#ecd8d4] dark:border-pink-500/30 hover:scale-105 active:scale-95 cursor-pointer shadow-sm"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Theme"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300 hover:rotate-45" />
              ) : (
                <Moon className="w-4 h-4 text-dustyRose transition-transform duration-300 hover:-rotate-12" />
              )}
            </button>

            {/* Auth Controls */}
            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to={accountPath}
                  className="flex items-center gap-2 px-3 py-1.5 bg-[#faecea] dark:bg-[#2a1725] hover:bg-[#f5d5d1] rounded-full border border-[#ecd8d4] dark:border-pink-500/30 transition-all group"
                  title="View Account Portal"
                >
                  <div className="w-6 h-6 rounded-full bg-dustyRose flex items-center justify-center text-white text-[11px] font-bold">
                    {user?.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                  <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 group-hover:text-dustyRose transition-colors">
                    Profile
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:text-[#8f2940] rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut aria-hidden="true" className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs uppercase tracking-widest font-semibold text-stone-800 dark:text-stone-200 hover:text-[#8f2940] transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-full text-xs uppercase tracking-widest font-semibold text-[#8f2940] dark:text-rose-200 bg-[#faecea] dark:bg-[#2a1725] hover:bg-[#f5d5d1] border border-[#e3c3bd] dark:border-pink-500/30 transition-colors"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Primary Action Button */}
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-widest shadow-md shadow-dustyRose/25 hover:scale-105 active:scale-95 transition-all duration-300"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book a Session</span>
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-[#faecea] dark:bg-[#2a1725] text-stone-700 dark:text-stone-300 border border-[#ecd8d4] dark:border-pink-500/30 cursor-pointer"
              aria-label="Toggle Mobile Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-[#f0dbd7] dark:border-pink-500/20 bg-[#fdf9f7] dark:bg-[#1e111b] px-4 pt-3 pb-6 space-y-2 shadow-2xl">
          <Link
            to="/"
            aria-current={isActive('/') ? 'page' : undefined}
            className={`block px-4 py-2.5 rounded-xl text-sm font-semibold tracking-wider uppercase ${
              isActive('/') ? 'bg-[#faecea] text-[#8f2940] font-bold' : 'text-stone-800 dark:text-stone-200'
            }`}
          >
            Home
          </Link>
          <Link
            to="/about"
            aria-current={isActive('/about') ? 'page' : undefined}
            className={`block px-4 py-2.5 rounded-xl text-sm font-semibold tracking-wider uppercase ${
              isActive('/about') ? 'bg-[#faecea] text-[#8f2940] font-bold' : 'text-stone-800 dark:text-stone-200'
            }`}
          >
            About
          </Link>

          <div className="pt-2 pb-1 px-4">
            <span className="text-[10px] font-bold text-dustyRose uppercase tracking-[0.2em]">
              Offerings & Directory
            </span>
          </div>
          {offeringItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 px-4 py-2 rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2940] ${
                  active
                    ? 'bg-[#faecea] dark:bg-[#2d1a26] text-[#8f2940] dark:text-rose-200 font-bold'
                    : 'text-stone-700 dark:text-stone-300 hover:bg-[#faecea] hover:text-[#8f2940]'
                }`}
              >
                <Icon className="w-4 h-4 text-[#8f2940] dark:text-rose-300" aria-hidden="true" />
                <span>{item.name}</span>
              </Link>
            );
          })}

          <Link
            to="/contact"
            className={`block px-4 py-2.5 rounded-xl text-sm font-semibold tracking-wider uppercase ${
              isActive('/contact') ? 'bg-[#faecea] text-dustyRose font-bold' : 'text-stone-700 dark:text-stone-300'
            }`}
          >
            Contact
          </Link>

          <div className="pt-3 border-t border-[#f0dbd7] dark:border-pink-500/20 space-y-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={accountPath}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold uppercase tracking-wider text-dustyRose bg-[#faecea] dark:bg-[#2a1725]"
                >
                  <User className="w-4 h-4" />
                  <span>{user?.name || 'Account'}</span>
                </Link>
                {(isAdmin || isStaff || isDoctor) && (
                  <Link
                    to={dashboardPath}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-200 hover:bg-[#faecea]"
                  >
                    <LayoutDashboard className="w-4 h-4 text-dustyRose" />
                    <span>{isDoctor ? 'Doctor Portal' : 'Dashboard'}</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold uppercase tracking-wider text-rose-600 bg-rose-50 dark:bg-rose-950/40"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold uppercase tracking-wider text-dustyRose bg-[#faecea] text-center"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold uppercase tracking-wider text-white bg-dustyRose text-center"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
