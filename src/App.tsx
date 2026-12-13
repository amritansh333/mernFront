import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { useEffect } from "react";
import { updateClientMetadata } from "@/lib/seoMetadata";

import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MachineComponentsDataProvider } from "@/contexts/MachineComponentsDataContext";

import ScrollToTop from "@/components/ScrollToTop";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import FloatingCTA from "@/components/FloatingCTA";
import { CookieConsentManager } from "@/components/cookie-consent";
import ScrollProgressBar from "@/components/ScrollProgressBar";

import SplashScreen from "@/components/splash/SplashScreen";

import Index from "@/pages/Index";
import AboutPage from "@/pages/AboutPage";
import BlogPage from "@/pages/BlogPage";
import EventsPage from "@/pages/EventsPage";
import EventDetailPage from "@/pages/EventDetailPage";
import BlogDetailPage from "@/pages/BlogDetailPage";
import CareersPage from "@/pages/CareersPage";
import ContactPage from "@/pages/ContactPage";
import CSRPage from "@/pages/CSRPage";
import IndustriesPage from "@/pages/IndustriesPage";
import IndustryDetailPage from "@/pages/IndustryDetailPage";
import MaterialsPage from "@/pages/MaterialsPage";
import MaterialSelectorPage from "@/pages/MaterialSelectorPage";
import ResourcesPage from "@/pages/ResourcesPage";
import ManufacturingCapabilitiesPage from "@/pages/ManufacturingCapabilitiesPage";

import ProductExperienceRouter from "@/pages/ProductExperienceRouter";
import NotFound from "@/pages/NotFound";
import BrochureViewerPage from "@/pages/BrochureViewerPage";

import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsAndConditions from "./pages/TermsAndConditions";

function AppContent() {
  const location = useLocation();
  useEffect(() => {
    void updateClientMetadata(location.pathname);
  }, [location.pathname]);
  const isBrochureViewer =
    location.pathname.startsWith("/brochure/view/") ||
    location.pathname.startsWith("/brochure/view-resource/");

  const [splashComplete, setSplashComplete] = useState(false);

  const siteContentRef = useRef<HTMLDivElement>(null);
  const previousPathRef = useRef(location.pathname);

  // Show splash whenever the user enters the homepage.
  useLayoutEffect(() => {
    const enteredHomepage =
      location.pathname === "/" && previousPathRef.current !== "/";

    previousPathRef.current = location.pathname;

    if (enteredHomepage) {
      setSplashComplete(false);
    }
  }, [location.pathname]);

  // Pause/resume website animations during the splash.
  useLayoutEffect(() => {
    const siteContent = siteContentRef.current;

    if (!siteContent) return;

    const animations = siteContent.getAnimations({
      subtree: true,
    });

    if (!splashComplete) {
      animations.forEach((animation) => {
        animation.pause();
      });
    } else {
      animations.forEach((animation) => {
        animation.play();
      });
    }
  }, [splashComplete, location.pathname]);

  const handleSplashComplete = useCallback(() => {
    setSplashComplete(true);
  }, []);

  return (
    <MachineComponentsDataProvider>
      {/* Website remains visible behind the glass splash */}
      <div
        ref={siteContentRef}
        className={`site-content ${
          !splashComplete ? "site-content--paused" : ""
        }`}
      >
        {!isBrochureViewer && <ScrollToTop />}
        {!isBrochureViewer && <ScrollProgressBar />}

        {!isBrochureViewer && <Header />}

        <Routes>
          <Route
            path="/brochure/view/:productSlug"
            element={<BrochureViewerPage />}
          />
          <Route
            path="/brochure/view-resource/:brochureSlug"
            element={<BrochureViewerPage />}
          />
          {/* Static pages */}
          <Route path="/" element={<Index />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:slug" element={<EventDetailPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/csr" element={<CSRPage />} />
          <Route path="/industries" element={<IndustriesPage />} />
          <Route path="/industries/:slug" element={<IndustryDetailPage />} />
          <Route path="/materials/:slug?" element={<MaterialsPage />} />

          <Route
            path="/tools/material-selector"
            element={<MaterialSelectorPage />}
          />

          <Route path="/resources" element={<ResourcesPage />} />
          <Route
            path="/manufacturing-capabilities"
            element={<ManufacturingCapabilitiesPage />}
          />

          {/* PRODUCT FLOW */}
          <Route path="/products/*" element={<ProductExperienceRouter />} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />

          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route
            path="/terms-and-conditions"
            element={<TermsAndConditions />}
          />
        </Routes>

        {!isBrochureViewer && <FloatingCTA />}
        {!isBrochureViewer && <ScrollToTopButton />}
        {!isBrochureViewer && <CookieConsentManager />}

        {!isBrochureViewer && <Footer />}
      </div>

      {/* Global splash overlay */}
      {!isBrochureViewer && !splashComplete && (
        <SplashScreen onComplete={handleSplashComplete} />
      )}
    </MachineComponentsDataProvider>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
