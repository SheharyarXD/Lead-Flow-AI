import { useLayoutEffect, lazy, Suspense, type ComponentType, type LazyExoticComponent } from "react";
import { useLocation, Routes, Route } from "react-router";
import { Toaster } from "@/components/ui/sonner";
import LandingRoute from "./landing/LandingRoute";

// Route-level code splitting: each page is its own chunk, and the public landing page never
// downloads dashboard code (and vice versa).
const Layout = lazy(() => import("./components/Layout"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Leads = lazy(() => import("./pages/Leads"));
const LeadDetail = lazy(() => import("./pages/LeadDetail"));
const Conversations = lazy(() => import("./pages/Conversations"));
const ConversationThread = lazy(() => import("./pages/ConversationThread"));
const Calls = lazy(() => import("./pages/Calls"));
const Calendar = lazy(() => import("./pages/Calendar"));
const Tasks = lazy(() => import("./pages/Tasks"));
const Settings = lazy(() => import("./pages/Settings"));
const Admin = lazy(() => import("./pages/Admin"));
const Reports = lazy(() => import("./pages/Reports"));
const Workflows = lazy(() => import("./pages/Workflows"));
const Login = lazy(() => import("./pages/Login"));
const NotFound = lazy(() => import("./pages/NotFound"));
const CustomerDetail = lazy(() => import("./pages/CustomerDetail"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const AcceptInvite = lazy(() => import("./pages/AcceptInvite"));

function PageLoading() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function page(C: LazyExoticComponent<ComponentType>) {
  return (
    <Suspense fallback={<PageLoading />}>
      <C />
    </Suspense>
  );
}

export default function App() {
  const { pathname, search } = useLocation();
  useLayoutEffect(() => {
    window.dispatchEvent(new Event("leadflow:route"));
  }, [pathname, search]);

  return (
    <>
      <Toaster position="top-right" richColors />
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingRoute />} />
        <Route path="/login" element={page(Login)} />
        <Route path="/accept-invite" element={page(AcceptInvite)} />
        {/* Authenticated (Layout redirects to /login when signed out) */}
        <Route
          element={
            <Suspense fallback={<div className="flex items-center justify-center min-h-screen bg-[#fcfcfd]"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>}>
              <Layout />
            </Suspense>
          }
        >
          <Route path="/dashboard" element={page(Dashboard)} />
          <Route path="/onboarding" element={page(Onboarding)} />
          <Route path="/leads" element={page(Leads)} />
          <Route path="/leads/:id" element={page(LeadDetail)} />
          <Route path="/customers/:id" element={page(CustomerDetail)} />
          <Route path="/conversations" element={page(Conversations)} />
          <Route path="/conversations/:id" element={page(ConversationThread)} />
          <Route path="/calls" element={page(Calls)} />
          <Route path="/calendar" element={page(Calendar)} />
          <Route path="/tasks" element={page(Tasks)} />
          <Route path="/reports" element={page(Reports)} />
          <Route path="/workflows" element={page(Workflows)} />
          <Route path="/settings" element={page(Settings)} />
          <Route path="/admin" element={page(Admin)} />
        </Route>
        <Route path="*" element={page(NotFound)} />
      </Routes>
    </>
  );
}
