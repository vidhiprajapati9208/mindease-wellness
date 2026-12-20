import React, { lazy, Suspense, useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Therapists from './pages/Therapists';
import TherapistDetail from './pages/TherapistDetail';
import Blog from './pages/Blog';
import BlogDetail from './pages/BlogDetail';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import BookAppointment from './pages/BookAppointment';
import Dashboard from './pages/Dashboard';
import PatientProfile from './pages/PatientProfile';

const ChatbotWidget = lazy(() => import('./components/ChatbotWidget'));

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    const isBookingRoute =
      location.pathname === '/book' || location.pathname === '/book-appointment';
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
          message: isBookingRoute
            ? 'Please login to book an appointment'
            : 'Please login to access this page.',
        }}
      />
    );
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/profile" replace />;
  }

  return children;
};

function App({ helmetContext }) {
  const [shouldLoadChat, setShouldLoadChat] = useState(false);

  useEffect(() => {
    let loaded = false;
    const triggerLoad = () => {
      if (loaded) return;
      loaded = true;
      setShouldLoadChat(true);
    };

    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((evt) =>
      window.addEventListener(evt, triggerLoad, { once: true, passive: true })
    );

    let idleId;
    let fallbackTimer;
    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(triggerLoad, { timeout: 2500 });
    } else {
      fallbackTimer = setTimeout(triggerLoad, 2500);
    }

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, triggerLoad));
      if (idleId && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, []);

  return (
    <HelmetProvider context={helmetContext}>
      <ThemeProvider>
        <AuthProvider>
          <div className="flex flex-col min-h-screen bg-mindDark-950 text-slate-100">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-dustyRose focus:text-white focus:text-xs focus:font-semibold"
            >
              Skip to main content
            </a>
            <Navbar />
            <main id="main-content" className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<Services />} />
                <Route path="/services/anxiety-therapy" element={<ServiceDetail slug="anxiety-therapy" />} />
                <Route path="/services/stress-burnout-recovery" element={<ServiceDetail slug="stress-burnout-recovery" />} />
                <Route path="/services/depression-counselling" element={<ServiceDetail slug="depression-counselling" />} />
                <Route path="/services/couples-counselling" element={<ServiceDetail slug="couples-counselling" />} />
                <Route path="/services/couples-therapy" element={<ServiceDetail slug="couples-counselling" />} />
                <Route path="/services/trauma-grief-recovery" element={<ServiceDetail slug="trauma-grief-recovery" />} />
                <Route path="/therapists" element={<Therapists />} />
                <Route path="/therapists/:slug" element={<TherapistDetail />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/category/:category" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogDetail />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/book"
                  element={
                    <ProtectedRoute>
                      <BookAppointment />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/book-appointment"
                  element={
                    <ProtectedRoute>
                      <BookAppointment />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute adminOnly>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <PatientProfile />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </main>
            <Footer />
            {shouldLoadChat && (
              <Suspense fallback={null}>
                <ChatbotWidget />
              </Suspense>
            )}
          </div>
        </AuthProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}

export default App;
