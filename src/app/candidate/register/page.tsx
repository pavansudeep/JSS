"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserCircle } from "lucide-react";
import Link from "next/link";

export default function CandidateRegister() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      // Basic core data - remaining details will be asked in Dashboard
      const newUser = {
        id: `c_${Date.now()}`,
        name,
        email,
        password,
        role: 'candidate',
        skills: [],
        experienceYears: 0,
        college: '',
        expLevel: '',
        preferredRoles: [],
        credibilityScore: 40,
        location: 'Remote',
        avatar: `https://i.pravatar.cc/150?u=${email}`,
        resumeUploaded: false
      };

      const existing = JSON.parse(localStorage.getItem('users') || '[]');
      localStorage.setItem('users', JSON.stringify([...existing, newUser]));
      
      router.push('/candidate/login');
    }, 800);
  };

  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <form onSubmit={handleRegister} className="glass-card w-full max-w-md p-8 flex flex-col border border-slate-700/50">
        <div className="flex flex-col items-center mb-6">
          <UserCircle size={48} className="text-indigo-400 mb-4" />
          <h1 className="text-3xl font-bold text-center">Candidate Sign Up</h1>
          <p className="text-slate-400 text-center mt-2">Create an account to begin getting referrals.</p>
        </div>

        <div className="space-y-4 w-full">
          <div>
            <label className="text-sm font-semibold text-slate-300">Full Name</label>
            <input required value={name} onChange={e => setName(e.target.value)} type="text" className="w-full mt-1 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500" placeholder="John Doe" />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-300">Email Address (Username)</label>
            <input required value={email} onChange={e => setEmail(e.target.value)} type="email" className="w-full mt-1 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500" placeholder="john@example.com" />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-300">Create Password</label>
            <input required minLength={4} value={password} onChange={e => setPassword(e.target.value)} type="password" className="w-full mt-1 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500" placeholder="••••••••" />
          </div>
        </div>

        <button disabled={loading} type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white p-4 rounded-xl font-bold transition-all mt-8 disabled:opacity-50">
          {loading ? 'Creating Account...' : 'Continue'}
        </button>
        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account? <Link href="/candidate/login" className="text-indigo-400 font-semibold hover:underline">Log In</Link>
        </p>
      </form>
    </div>
  );
}
