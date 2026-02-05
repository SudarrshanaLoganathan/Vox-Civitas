import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, FileText, PlusCircle, Activity, ShieldCheck } from "lucide-react";

export function Navigation() {
  const [location] = useLocation();

  const NavItem = ({ href, icon: Icon, children }: { href: string; icon: any; children: React.ReactNode }) => {
    const isActive = location === href;
    return (
      <Link href={href}>
        <div className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 cursor-pointer",
          isActive 
            ? "bg-primary/10 text-primary font-semibold" 
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}>
          <Icon className="w-4 h-4" />
          <span>{children}</span>
        </div>
      </Link>
    );
  };

  return (
    <nav className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-8">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer group">
                <div className="bg-primary p-2 rounded-lg group-hover:scale-105 transition-transform">
                  <ShieldCheck className="w-6 h-6 text-white" />
                </div>
                <span className="font-display font-bold text-xl tracking-tight text-foreground">
                  VOX CIVITAS
                </span>
              </div>
            </Link>
            
            <div className="hidden md:flex items-center gap-2">
              <NavItem href="/dashboard" icon={LayoutDashboard}>Dashboard</NavItem>
              <NavItem href="/tracking" icon={Activity}>Tracking</NavItem>
              <NavItem href="/complaints/new" icon={PlusCircle}>New Complaint</NavItem>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="font-medium">Sign In</Button>
            </Link>
            <Link href="/complaints/new">
              <Button className="shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all">
                File Report
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
