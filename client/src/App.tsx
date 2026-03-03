import { Switch, Route } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/Navigation";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";

import Landing from "@/pages/Landing";
import FileComplaint from "@/pages/FileComplaint";
import Dashboard from "@/pages/Dashboard";
import Tracking from "@/pages/Tracking";
import ComplaintDetails from "@/pages/ComplaintDetails";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Evaluation from "@/pages/Evaluation";
import AdminUsers from "@/pages/AdminUsers";
import AuthorityDashboard from "@/pages/AuthorityDashboard";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/dashboard">
        {() => (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/complaints/new">
        {() => (
          <ProtectedRoute>
            <FileComplaint />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/tracking">
        {() => (
          <ProtectedRoute>
            <Tracking />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/complaints/:id">
        {() => (
          <ProtectedRoute>
            <ComplaintDetails />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/admin/evaluation">
        {() => (
          <ProtectedRoute>
            <Evaluation />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/admin/users">
        {() => (
          <ProtectedRoute>
            <AdminUsers />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/authority">
        {() => (
          <ProtectedRoute>
            <AuthorityDashboard />
          </ProtectedRoute>
        )}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <AuthProvider>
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
    </AuthProvider>
  );
}
