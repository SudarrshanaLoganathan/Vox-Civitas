import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Home,
  PlusCircle,
  LayoutDashboard,
  Search,
  LogIn,
  LogOut,
  BarChart2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function Navigation() {
  const [location, navigate] = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { href: "/", label: "Home", icon: Home, public: true },
    { href: "/tracking", label: "Tracking", icon: Search, public: false },
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, public: false },
    { href: "/authority", label: "Authority", icon: LayoutDashboard, public: false, roles: ["authority", "admin"] },
    { href: "/admin/users", label: "Admin Users", icon: BarChart2, public: false, roles: ["admin"] },
    { href: "/admin/evaluation", label: "Evaluation", icon: BarChart2, public: false, roles: ["admin"] },
    { href: "/complaints/new", label: "New Report", icon: PlusCircle, public: false },
  ];

  const visibleItems = navItems.filter(
    (item) =>
      item.public ||
      (!!user &&
        !item.public &&
        (!item.roles || item.roles.includes(user.role))),
  );

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/">
          <a className="flex items-center gap-2 hover-elevate transition-all">
            <div className="bg-primary p-1.5 rounded-lg shadow-sm">
              <span className="text-white font-display font-black text-xl leading-none">
                V
              </span>
            </div>
            <span className="font-display font-bold text-xl tracking-tight hidden sm:block">
              VOX CIVITAS
            </span>
          </a>
        </Link>

        <div className="flex items-center gap-1 md:gap-4">
          <div className="hidden md:flex items-center gap-1 mr-4">
            {visibleItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <a
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all hover-elevate",
                    location === item.href
                      ? "bg-slate-100 text-primary"
                      : "text-muted-foreground hover:text-slate-900",
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </a>
              </Link>
            ))}
          </div>

          {!user && (
            <Link href="/login">
              <Button
                variant="ghost"
                size="sm"
                className="hidden sm:flex gap-2"
              >
                <LogIn className="w-4 h-4" />
                Sign In
              </Button>
            </Link>
          )}

          {user && (
            <Button
              variant="ghost"
              size="sm"
              className="hidden sm:flex gap-2"
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          )}

          {user && (
            <Link href="/complaints/new">
              <Button size="sm" className="shadow-sm active-elevate-2">
                File a Report
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
