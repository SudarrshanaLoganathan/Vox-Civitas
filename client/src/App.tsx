import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/Navigation";
import Landing from "@/pages/Landing";
import FileComplaint from "@/pages/FileComplaint";
import Dashboard from "@/pages/Dashboard";
import Tracking from "@/pages/Tracking";
import ComplaintDetails from "@/pages/ComplaintDetails";
import Login from "@/pages/Login";
import Evaluation from "@/pages/Evaluation";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/complaints/new" component={FileComplaint} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/tracking" component={Tracking} />
      <Route path="/complaints/:id" component={ComplaintDetails} />
      <Route path="/login" component={Login} />
      <Route path="/admin/evaluation" component={Evaluation} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
          <Navigation />
          <main>
            <Router />
          </main>
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
