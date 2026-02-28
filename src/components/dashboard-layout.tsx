"use client"

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { BottomNav } from "./bottom-nav";
import { LayoutDashboard, Users, BarChart3, LogOut, Loader2 } from "lucide-react";
import Link from "next/link";
import { useUser, useAuth } from "@/firebase";
import { signOut } from "firebase/auth";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  if (isUserLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden md:flex w-64 flex-col border-r bg-card/50">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-primary tracking-tight">StrideAdmin</h1>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          <Link href="/" className={`flex items-center space-x-3 p-3 rounded-lg transition-all ${pathname === '/' ? 'bg-primary text-white shadow-lg' : 'hover:bg-muted'}`}>
            <LayoutDashboard className="h-5 w-5" />
            <span>Dashboard</span>
          </Link>
          <Link href="/members" className={`flex items-center space-x-3 p-3 rounded-lg transition-all ${pathname === '/members' ? 'bg-primary text-white shadow-lg' : 'hover:bg-muted'}`}>
            <Users className="h-5 w-5" />
            <span>Members</span>
          </Link>
          <Link href="/reports" className={`flex items-center space-x-3 p-3 rounded-lg transition-all ${pathname === '/reports' ? 'bg-primary text-white shadow-lg' : 'hover:bg-muted'}`}>
            <BarChart3 className="h-5 w-5" />
            <span>Reports</span>
          </Link>
        </nav>
        <div className="p-4 border-t">
          <button 
            onClick={handleLogout}
            className="flex w-full items-center space-x-3 p-3 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-all"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col pb-20 md:pb-0 overflow-x-hidden">
        <header className="h-16 flex items-center justify-between px-6 border-b md:hidden">
          <h1 className="text-xl font-bold text-primary">StrideAdmin</h1>
          <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
            <Users className="h-4 w-4" />
          </div>
        </header>
        <div className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
