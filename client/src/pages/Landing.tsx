import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, CheckCircle, Shield, Users, BarChart3 } from "lucide-react";
import { useComplaints } from "@/hooks/use-complaints";
import { ComplaintCard } from "@/components/ComplaintCard";
import { useAuth } from "@/context/AuthContext";

export default function Landing() {
  const { data: complaints, isLoading } = useComplaints();
  const { user } = useAuth();

  // Show only last 3 complaints
  const recentComplaints = complaints?.slice(0, 3) || [];

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white pt-16 pb-24 lg:pt-32 lg:pb-40">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920&q=80&fit=crop')] bg-cover bg-center opacity-5 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-transparent"></div>
        
        <div className="container relative mx-auto px-4 text-center z-10">
          <div className="flex flex-col items-center gap-3 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-medium text-blue-800">
              <span className="flex h-2 w-2 rounded-full bg-blue-600 mr-2"></span>
              Civic AI Powered Platform
            </div>
            {user && (
              <p className="text-sm text-slate-700">
                Signed in as <span className="font-semibold">{user.username}</span>
              </p>
            )}
          </div>
          
          <h1 className="mx-auto max-w-4xl font-display text-5xl font-bold tracking-tight text-slate-900 sm:text-7xl animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
            Empowering Citizens, <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-700">Transforming Communities</span>
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            VOX CIVITAS uses advanced AI to analyze, categorize, and prioritize civic complaints. 
            We bridge the gap between citizens and authorities for faster resolution.
          </p>
          
          <div className="mt-10 flex justify-center gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
            <Link href="/complaints/new">
              <Button size="lg" className="h-12 px-8 text-base shadow-xl shadow-primary/20 hover:shadow-primary/30 hover:-translate-y-0.5 transition-all">
                File a Complaint
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="outline" className="h-12 px-8 text-base bg-white/50 backdrop-blur-sm hover:bg-white/80">
                View Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center space-y-4 p-6 rounded-2xl bg-slate-50/50 hover:bg-slate-50 transition-colors">
              <div className="w-14 h-14 mx-auto bg-blue-100 rounded-xl flex items-center justify-center text-primary">
                <Shield className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold font-display">AI-Powered Analysis</h3>
              <p className="text-muted-foreground">
                Automatic sentiment detection and categorization ensures your complaint reaches the right department instantly.
              </p>
            </div>
            
            <div className="text-center space-y-4 p-6 rounded-2xl bg-slate-50/50 hover:bg-slate-50 transition-colors">
              <div className="w-14 h-14 mx-auto bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
                <BarChart3 className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold font-display">Real-time Tracking</h3>
              <p className="text-muted-foreground">
                Monitor complaint status, view analytics, and see how your community is improving over time.
              </p>
            </div>

            <div className="text-center space-y-4 p-6 rounded-2xl bg-slate-50/50 hover:bg-slate-50 transition-colors">
              <div className="w-14 h-14 mx-auto bg-green-100 rounded-xl flex items-center justify-center text-green-600">
                <Users className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold font-display">Community First</h3>
              <p className="text-muted-foreground">
                Designed to amplify citizen voices and streamline authority responses for a better civic life.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="py-24 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold font-display mb-2">Recent Reports</h2>
              <p className="text-muted-foreground">Latest submissions from your community</p>
            </div>
            <Link href="/tracking">
              <Button variant="ghost" className="text-primary hover:text-primary/80">
                View All <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {recentComplaints.map((complaint) => (
                <ComplaintCard key={complaint.id} complaint={complaint} />
              ))}
              {recentComplaints.length === 0 && (
                <div className="col-span-3 text-center py-12 text-muted-foreground">
                  No complaints filed yet. Be the first one!
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
