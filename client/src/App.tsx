import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Dashboard from "@/pages/Dashboard";
import Shop from "@/pages/Shop";
import Offer from "@/pages/Offer";
import OwnerDemo from "@/pages/OwnerDemo";
import CustomerPacks from "@/pages/CustomerPacks";
import { offlineCopy, useLocale } from "./lib/i18n";
import { useOnline } from "./lib/offline";

function Router() {
  return <Switch>
    <Route path="/" component={Home} />
    <Route path="/p/:slug" component={Profile} />
    <Route path="/demo/bogota" component={OwnerDemo} />
    <Route path="/demo/bogota/customer" component={CustomerPacks} />
    <Route path="/dashboard" component={Dashboard} />
    <Route path="/shop" component={Shop} />
    <Route path="/offer/:slug" component={Offer} />
    <Route path="/404" component={NotFound} />
    <Route component={NotFound} />
  </Switch>;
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
