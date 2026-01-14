import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

// Pages
import Welcome from "./pages/Welcome";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import TrainingLog from "./pages/TrainingLog";
import Rankings from "./pages/Rankings";
import Analytics from "./pages/Analytics";
import Injuries from "./pages/Injuries";
import Profile from "./pages/Profile";
import TechniqueDatabase from "./pages/TechniqueDatabase";
import Missions from "./pages/Missions";
import CoachAI from "./pages/CoachAI";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Welcome} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/log" component={TrainingLog} />
      <Route path="/rankings" component={Rankings} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/injuries" component={Injuries} />
      <Route path="/profile" component={Profile} />
      <Route path="/techniques" component={TechniqueDatabase} />
      <Route path="/missions" component={Missions} />
      <Route path="/coach" component={CoachAI} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
