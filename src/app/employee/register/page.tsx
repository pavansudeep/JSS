"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Users } from "lucide-react";
import Link from "next/link";

export default function EmployeeRegister() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      const newUser = {
        id: `e_${Date.now()}`,
        name,
        email,
        password,
        role: 'employee',
        company,
        jobTitle: 'Software Engineer',
        skills: ['React', 'TypeScript', 'Node.js'],
        referralCapacity: 5,
        monthlyReferralsUsed: 0,
        successRate: 100,
        activityScore: 80,
        location: 'Remote',
        avatar: `https://i.pravatar.cc/150?u=${email}`
      };

      const existing = JSON.parse(localStorage.getItem('users') || '[]');
      localStorage.setItem('users', JSON.stringify([...existing, newUser]));
      
      router.push('/employee/login');
    }, 800);
  };

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <form onSubmit={handleRegister} className="glass-card w-full max-w-md p-8 flex flex-col border border-slate-700/50">
        <div className="flex flex-col items-center mb-6">
          <Users size={40} className="text-purple-400 mb-3" />
          <h1 className="text-3xl font-bold text-center">Employee Sign Up</h1>
          <p className="text-slate-400 text-center mt-2">Create an account to review referral requests.</p>
        </div>

        <div className="space-y-4 flex flex-col items-start w-full">
          <div className="w-full">
            <label className="text-sm text-slate-400">Full Name</label>
            <input required value={name} onChange={e => setName(e.target.value)} type="text" className="w-full mt-1 p-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="Eve Williams" />
          </div>
          <div className="w-full">
            <label className="text-sm text-slate-400">Company Email (Username)</label>
            <input required value={email} onChange={e => setEmail(e.target.value)} type="email" className="w-full mt-1 p-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="eve@topmnc.com" />
          </div>
          <div className="w-full">
            <label className="text-sm text-slate-400">Company Name</label>
            <input required value={company} onChange={e => setCompany(e.target.value)} type="text" className="w-full mt-1 p-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="TechCorp" />
          </div>
          <div className="w-full">
            <label className="text-sm text-slate-400">Password</label>
            <input required minLength={4} value={password} onChange={e => setPassword(e.target.value)} type="password" className="w-full mt-1 p-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="••••••••" />
          </div>
        </div>

        <button disabled={loading} className="w-full bg-purple-600 hover:bg-purple-500 text-white p-4 rounded-xl font-semibold transition-all mt-6 disabled:opacity-50">
          {loading ? 'Creating Account...' : 'Create Account'}
        </button>
        
        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account? <Link href="/employee/login" className="text-purple-400 hover:underline">Log In</Link>
        </p>
      </form>
    </div>
  );
}
