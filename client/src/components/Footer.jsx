import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SITE_CONFIG } from '../config/siteConfig';
import { MapPin, Phone, Mail, MessageCircle, Share2, Globe, Heart } from 'lucide-react';

const Footer = () => {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <footer className="bg-[#fbf4f2] dark:bg-[#140b12] border-t border-[#ecd8d4] dark:border-[#3e2237] text-[#3d2832] dark:text-stone-300 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 sm:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Col 1: Brand & Philosophy */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-full bg-dustyRose flex items-center justify-center text-white shadow-sm shadow-dustyRose/30 group-hover:scale-105 transition-transform">
                <Heart aria-hidden="true" className="w-4 h-4 fill-white" />
              </div>
              <span className="font-editorial text-2xl italic tracking-wide text-stone-900 dark:text-rose-100 font-normal">
                {SITE_CONFIG.shortName}
              </span>
            </Link>
            <p className="text-base leading-[1.6] text-[#3d2832] dark:text-stone-300 font-normal">
              A serene sanctuary dedicated to emotional restoration, self-discovery, and evidence-based psychological wellness. Guided by compassion and clinical excellence.
            </p>
            <div className="flex items-center gap-2.5 pt-2">
              <Link
                to="/contact"
                className="w-9 h-9 rounded-full bg-white dark:bg-[#200f1c] hover:bg-dustyRose hover:text-white flex items-center justify-center text-[#5c404d] dark:text-stone-200 transition-all border border-[#dfc3bd] dark:border-pink-500/30 shadow-sm"
                aria-label="Contact MindEase community"
              >
                <MessageCircle aria-hidden="true" className="w-4 h-4" />
              </Link>
              <Link
                to="/blog"
                className="w-9 h-9 rounded-full bg-white dark:bg-[#200f1c] hover:bg-dustyRose hover:text-white flex items-center justify-center text-[#5c404d] dark:text-stone-200 transition-all border border-[#dfc3bd] dark:border-pink-500/30 shadow-sm"
                aria-label="Explore wellness articles"
              >
                <Share2 aria-hidden="true" className="w-4 h-4" />
              </Link>
              <Link
                to="/services"
                className="w-9 h-9 rounded-full bg-white dark:bg-[#200f1c] hover:bg-dustyRose hover:text-white flex items-center justify-center text-[#5c404d] dark:text-stone-200 transition-all border border-[#dfc3bd] dark:border-pink-500/30 shadow-sm"
                aria-label="Explore online therapy services"
              >
                <Globe aria-hidden="true" className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <nav aria-label="Footer sanctuary links">
            <h2 className="text-xs font-bold text-stone-900 dark:text-rose-100 tracking-[0.2em] uppercase mb-4">
              Explore Sanctuary
            </h2>
            <ul className="space-y-2.5 text-base">
              <li>
                <Link to="/about" className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors">
                  Our Story &amp; Philosophy
                </Link>
              </li>
              <li>
                <Link to="/therapists" className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors">
                  Certified Therapists &amp; Faculty
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors">
                  Specialized Healing Services
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors">
                  Wellness Articles &amp; Library
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:underline transition-colors font-semibold text-[#8f2940] dark:text-rose-300">
                  Book a Session
                </Link>
              </li>
            </ul>
          </nav>

          {/* Col 3: Portal & Account Links */}
          <nav aria-label="Footer member portal links">
            <h2 className="text-xs font-bold text-stone-900 dark:text-rose-100 tracking-[0.2em] uppercase mb-4">
              Member Portal
            </h2>
            <ul className="space-y-2.5 text-base">
              {isAuthenticated ? (
                <>
                  <li>
                    <Link to="/profile" className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors font-medium">
                      My Profile
                    </Link>
                  </li>
                  {isAdmin && (
                    <li>
                      <Link to="/dashboard" className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors font-medium">
                        Clinic Dashboard
                      </Link>
                    </li>
                  )}
                  <li>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login" className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors font-medium">
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors font-medium">
                      Register
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link to="/services/anxiety-therapy" className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors">
                  Anxiety Therapy
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </nav>

          {/* Col 4: Sanctuary Location & Tele-MANAS */}
          <div>
            <h2 className="text-xs font-bold text-stone-900 dark:text-rose-100 tracking-[0.2em] uppercase mb-4">
              Visit or Connect
            </h2>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-3">
                <MapPin aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0 mt-1" />
                <span>
                  {SITE_CONFIG.contact.addressLine1}
                  <span className="block text-xs text-[#5c404d] dark:text-stone-400">
                    ({SITE_CONFIG.contact.addressLine2})
                  </span>
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                <a href={SITE_CONFIG.contact.phoneHref} className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors">
                  {SITE_CONFIG.contact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail aria-hidden="true" className="w-4 h-4 text-[#8f2940] dark:text-rose-300 shrink-0" />
                <a href={`mailto:${SITE_CONFIG.email}`} className="hover:text-[#8f2940] dark:hover:text-rose-300 transition-colors">
                  {SITE_CONFIG.email}
                </a>
              </li>
              <li className="pt-1">
                <div className="p-3 rounded-xl bg-[#faecea] dark:bg-[#200f1c] border border-[#e3c3bd] dark:border-pink-500/20 text-xs text-[#5c202e] dark:text-pink-200 leading-relaxed">
                  <span className="font-bold block">{SITE_CONFIG.crisisHelpline.name}:</span>
                  Call{' '}
                  <a href={`tel:${SITE_CONFIG.crisisHelpline.number}`} className="font-bold underline text-[#8f2940] dark:text-rose-300">
                    {SITE_CONFIG.crisisHelpline.number}
                  </a>{' '}
                  or{' '}
                  <a href={`tel:${SITE_CONFIG.crisisHelpline.tollFree}`} className="font-bold underline text-[#8f2940] dark:text-rose-300">
                    {SITE_CONFIG.crisisHelpline.tollFree}
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[#ecd8d4] dark:border-pink-500/20 flex flex-col sm:flex-row items-center justify-between text-xs text-[#4a343f] dark:text-stone-300 gap-4">
          <p>© 2026 {SITE_CONFIG.brandName}. Designed for serenity and emotional well-being.</p>
          <p className="flex items-center gap-1.5">
            Crafted with{' '}
            <Heart aria-hidden="true" className="w-3.5 h-3.5 text-[#8f2940] fill-[#8f2940] animate-pulse" />{' '}
            for mental clarity
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
