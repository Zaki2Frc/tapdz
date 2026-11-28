import { Toaster } from "@/components/ui/sonner";
import { lazy, Suspense } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { offlineCopy, useLocale } from "./lib/i18n";
import { useOnline } from "./lib/offline";

const Home = lazy(() => import("./pages/Home"));
const Profile = lazy(() => import("./pages/Profile"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Shop = lazy(() => import("@/pages/Shop"));
const Offer = lazy(() => import("@/pages/Offer"));
const OwnerDemo = lazy(() => import("@/pages/OwnerDemo"));
const CustomerPacks = lazy(() => import("@/pages/CustomerPacks"));

function Router() {
  return <Suspense fallback={<div className="offline-status" role="status">Loading…</div>}><Switch>
    <Route path="/" component={Home} />
    <Route path="/p/:slug" component={Profile} />
    <Route path="/demo/bogota" component={OwnerDemo} />
    <Route path="/demo/bogota/customer" component={CustomerPacks} />
    <Route path="/dashboard" component={Dashboard} />
    <Route path="/shop" component={Shop} />
    <Route path="/offer/:slug" component={Offer} />
    <Route path="/404" component={NotFound} />
    <Route component={NotFound} />
  </Switch></Suspense>;
}

function OfflineStatus() {
  const online = useOnline();
  const { locale } = useLocale();

  if (online) return null;
  return <div className="offline-status" role="status" aria-live="polite">{offlineCopy[locale].banner}</div>;
}

function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster /><OfflineStatus /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>;
}

export default App;
