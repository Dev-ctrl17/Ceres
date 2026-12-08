import React, { Suspense, lazy, useEffect } from "react";
import { Route, Routes, BrowserRouter as Router, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import { Toaster } from "@/components/ui/sonner";
import { setCsrfToken } from "./utils/csrf.js";
import WhatsAppButton from "./components/WhatsAppButton.jsx";
import { getCanonicalUrl } from "./lib/siteConfig.js";
import { generateOrganizationSchema } from "./lib/structuredData.js";

const RouteCanonicalMetadata = () => {
  const { pathname, search } = useLocation();
  const canonicalUrl = getCanonicalUrl(pathname);
  const isDataDrivenRoute = /^\/(?:properties\/(?!page\/)[^/]+|blog\/[^/]+)\/?$/.test(pathname);
  const isNoindexRoute = /^\/(?:login|admin(?:\/|$)|consultant-portal(?:\/|$)|register(?:\/|$)|thank-you(?:\/|$))/.test(pathname);
  const isNoindexVariant = isNoindexRoute || Boolean(search);

  useEffect(() => {
    if (
      typeof window.captureAdAttribution !== "function" ||
      typeof window.trackPageView !== "function"
    ) {
      console.error("[tracking] Google tag route tracking is unavailable.");
      return;
    }

    window.captureAdAttribution();
    window.trackPageView(pathname);
  }, [pathname, search]);

  return (
    <Helmet>
      {!isDataDrivenRoute && <link rel="canonical" href={canonicalUrl} />}
      {!isDataDrivenRoute && <meta property="og:url" content={canonicalUrl} />}
      {isNoindexVariant && <meta name="robots" content="noindex, follow" />}
      <script type="application/ld+json">{JSON.stringify(generateOrganizationSchema())}</script>
    </Helmet>
  );
};

// Lazy load all pages for route-level code splitting
const HomePage = lazy(() => import("./pages/HomePage.jsx"));
const BuyPage = lazy(() => import("./pages/BuyPage.jsx"));
const RentPage = lazy(() => import("./pages/RentPage.jsx"));
const SellPage = lazy(() => import("./pages/SellPage.jsx"));
const PropertiesPage = lazy(() => import("./pages/PropertiesPage.jsx"));
const PropertyDetailsPage = lazy(() => import("./pages/PropertyDetailsPage.jsx"));
const ServicesPage = lazy(() => import("./pages/ServicesPage.jsx"));
const BlogPage = lazy(() => import("./pages/BlogPage.jsx"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage.jsx"));
const EPANPage = lazy(() => import("./pages/EPANPage.jsx"));
const LuxuryAgentPage = lazy(() => import("./pages/LuxuryAgentPage.jsx"));
const AgentsPage = lazy(() => import("./pages/AgentsPage.jsx"));
const ReviewsPage = lazy(() => import("./pages/ReviewsPage.jsx"));
const AboutPage = lazy(() => import("./pages/AboutPage.jsx"));
const ContactPage = lazy(() => import("./pages/ContactPage.jsx"));
const FAQPage = lazy(() => import("./pages/FAQPage.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard.jsx"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage.jsx"));
const TermsConditionsPage = lazy(() => import("./pages/TermsConditionsPage.jsx"));
const RefundPolicyPage = lazy(() => import("./pages/RefundPolicyPage.jsx"));
const CookiePolicyPage = lazy(() => import("./pages/CookiePolicyPage.jsx"));
const CompanyRegistrationPage = lazy(() => import("./pages/CompanyRegistrationPage.jsx"));
const OfficeLocationsPage = lazy(() => import("./pages/OfficeLocationsPage.jsx"));
const ClientSuccessPage = lazy(() => import("./pages/ClientSuccessPage.jsx"));
const ClientSuccessDetailPage = lazy(() => import("./pages/ClientSuccessDetailPage.jsx"));
const InvestmentBriefPage = lazy(() => import("./pages/InvestmentBriefPage.jsx"));
const OngoingProjectsPage = lazy(() => import("./pages/OngoingProjectsPage.jsx"));
const OngoingProjectDetailsPage = lazy(() => import("./pages/OngoingProjectDetailsPage.jsx"));
const ConsultantRegistrationPage = lazy(() => import("./pages/ConsultantRegistrationPage.jsx"));
const ConsultantPortalPage = lazy(() => import("./pages/ConsultantPortalPage.jsx"));
const ReferralAdminPage = lazy(() => import("./pages/ReferralAdminPage.jsx"));
const NyscLegalAdminPage = lazy(() => import("./pages/NyscLegalAdminPage.jsx"));
const ProspectReferralForm = lazy(() => import("./pages/ProspectReferralPage.jsx"));
const ProspectReferralAdminPage = lazy(() => import("./pages/ProspectReferralAdminPage.jsx"));

// Loading fallback component
const PageLoading = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="text-center">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      <p className="text-muted-foreground text-sm">Loading...</p>
    </div>
  </div>
);

const AnimatedRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/buy" element={<BuyPage />} />
      <Route path="/rent" element={<RentPage />} />
      <Route path="/sell" element={<SellPage />} />
      <Route path="/properties" element={<PropertiesPage />} />
      <Route path="/properties/page/:page" element={<PropertiesPage />} />
      <Route path="/properties/:slug" element={<PropertyDetailsPage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/blog" element={<BlogPage />} />
      <Route path="/blog/:slug" element={<BlogPostPage />} />
      <Route path="/epan" element={<EPANPage />} />
      <Route path="/become-an-agent" element={<LuxuryAgentPage />} />
      <Route path="/refer-and-earn" element={<ProspectReferralForm />} />
      <Route path="/agents" element={<AgentsPage />} />
      <Route path="/register" element={<ConsultantRegistrationPage />} />
      <Route path="/consultant-portal" element={<ConsultantPortalPage />} />
      <Route path="/reviews" element={<ReviewsPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/careers/nysc-legal-admin" element={<NyscLegalAdminPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/faq" element={<FAQPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/terms-conditions" element={<TermsConditionsPage />} />
      <Route path="/refund-policy" element={<RefundPolicyPage />} />
      <Route path="/cookie-policy" element={<CookiePolicyPage />} />
      <Route path="/company-registration" element={<CompanyRegistrationPage />} />
      <Route path="/office-locations" element={<OfficeLocationsPage />} />
      <Route path="/client-success" element={<ClientSuccessPage />} />
      <Route path="/client-success/:slug" element={<ClientSuccessDetailPage />} />
      <Route path="/ongoing-projects" element={<OngoingProjectsPage />} />
      <Route path="/ongoing-projects/:id" element={<OngoingProjectDetailsPage />} />
      <Route path="/investment-brief" element={<InvestmentBriefPage />} />
      <Route path="/investment-brief/:id" element={<InvestmentBriefPage />} />
      <Route path="/investment-briefs/:slug" element={<InvestmentBriefPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/admin/referrals" element={<ProtectedRoute><ReferralAdminPage /></ProtectedRoute>} />
      <Route path="/admin/prospect-referrals" element={<ProtectedRoute><ProspectReferralAdminPage /></ProtectedRoute>} />
    </Routes>
  );
};

function App() {
  // Generate CSRF token once on app load
  useEffect(() => {
    setCsrfToken();
  }, []);

  // Dispatch render-event for prerendering (vite-plugin-prerender / Puppeteer)
  // This tells Puppeteer the page has finished rendering so it can snapshot the HTML.
  // Individual pages (PropertyDetailsPage, BlogPostPage) also dispatch this event
  // after their data has loaded to ensure real content is captured.
  useEffect(() => {
    // Give the lazy-loaded page a moment to mount and start fetching data.
    // The individual pages dispatch the event again once their data is ready.
    const timer = setTimeout(() => {
      document.dispatchEvent(new Event('render-event'));
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AuthProvider>
      <Router>
        <RouteCanonicalMetadata />
        <ScrollToTop />
        <Suspense fallback={<PageLoading />}>
          <AnimatedRoutes />
        </Suspense>
        <Toaster />
        <WhatsAppButton />
      </Router>
    </AuthProvider>
  );
}

export default App;
