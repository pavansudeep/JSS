"use client";

import Link from 'next/link';
import { User, Briefcase, Search, LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    // Check localStorage whenever the path changes to keep login state perfectly in sync
    const stored = localStorage.getItem('user');
    if (stored) {
      setCurrentUser(JSON.parse(stored));
    } else {
      setCurrentUser(null);
    }
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setCurrentUser(null);
    router.push('/');
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-slate-800">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <Link href="/" className="text-xl font-bold tracking-tighter text-gradient">
            ReferBridge
          </Link>
          <div className="hidden md:flex space-x-6">
            {!currentUser || currentUser.role === 'candidate' ? (
              <Link href="/candidate/search" className="text-sm font-medium text-slate-300 hover:text-white transition-colors flex items-center gap-2">
                <Search size={16} /> Find Referrers
              </Link>
            ) : null}
            {!currentUser || currentUser.role === 'employee' ? (
              <Link href={currentUser ? "/employee/requests" : "/employee/login"} className="text-sm font-medium text-slate-300 hover:text-white transition-colors flex items-center gap-2">
                <Briefcase size={16} /> For Employees
              </Link>
            ) : null}
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {currentUser ? (
             <div className="flex items-center gap-4">
               <Link 
                 href={currentUser.role === 'employee' ? "/employee/requests" : "/candidate/dashboard"} 
                 className="flex items-center gap-2 text-sm font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-4 py-2 rounded-xl transition-all hover:bg-indigo-500/20 shadow-sm"
               >
                 {currentUser.avatar ? <img src={currentUser.avatar} className="w-5 h-5 rounded-full" alt="avatar"/> : <User size={16} />}
                 <span className="hidden sm:inline">{currentUser.role === 'employee' ? 'Employee Dashboard' : 'Candidate Dashboard'}</span>
                 <span className="sm:hidden">Dashboard</span>
               </Link>
               <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 px-3 py-2 rounded-xl transition-colors font-medium border border-transparent hover:border-red-500/20">
                 <LogOut size={16} /> <span className="hidden sm:inline">Logout</span>
               </button>
             </div>
          ) : (
             <>
               <Link href="/candidate/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors hidden sm:block">
                 Candidate Login
               </Link>
               <Link href="/employee/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors hidden sm:block">
                 Employee Login
               </Link>
               <Link href="/candidate/register" className="text-sm font-bold bg-white text-slate-950 px-5 py-2 rounded-xl hover:bg-slate-200 transition-colors shadow-lg">
                 Sign Up Free
               </Link>
             </>
          )}
        </div>
      </div>
    </nav>
  );
}
