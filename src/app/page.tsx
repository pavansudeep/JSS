import Link from "next/link";
import { ArrowRight, CheckCircle2, Users, Shield, TrendingUp } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full py-24 flex flex-col items-center text-center space-y-8 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-indigo-500/20 blur-[120px] rounded-full z-[-1]" />
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl">
          Get referred by <span className="text-gradient">verified employees</span> at top companies.
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl">
          ReferBridge matches high-quality candidates with verified employees through a trusted, privacy-first referral marketplace.
        </p>
        
        <div className="flex items-center gap-6 pt-4">
          <Link href="/candidate/login" className="glass-card bg-indigo-600/90 hover:bg-indigo-500 text-white px-8 py-4 rounded-full font-semibold transition-all flex items-center gap-2">
            I'm a Job Seeker <ArrowRight size={18} />
          </Link>
          <Link href="/employee/login" className="glass-card hover:bg-slate-800 text-slate-200 px-8 py-4 rounded-full font-semibold transition-all flex items-center gap-2">
            I'm an Employee <Users size={18} />
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="w-full py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Why ReferBridge?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="glass-card p-8 flex flex-col items-center text-center space-y-4">
            <div className="p-4 bg-indigo-500/20 rounded-2xl text-indigo-400">
              <Shield size={32} />
            </div>
            <h3 className="text-xl font-semibold">Privacy First</h3>
            <p className="text-slate-400">Employees remain anonymous until a referral request is accepted. Focus on quality, not spam.</p>
          </div>
          
          <div className="glass-card p-8 flex flex-col items-center text-center space-y-4">
            <div className="p-4 bg-purple-500/20 rounded-2xl text-purple-400">
              <Users size={32} />
            </div>
            <h3 className="text-xl font-semibold">Smart Matching</h3>
            <p className="text-slate-400">Our AI matching engine pairs candidates with the most relevant referrers based on skills and experience.</p>
          </div>

          <div className="glass-card p-8 flex flex-col items-center text-center space-y-4">
            <div className="p-4 bg-pink-500/20 rounded-2xl text-pink-400">
              <TrendingUp size={32} />
            </div>
            <h3 className="text-xl font-semibold">Higher Conversion</h3>
            <p className="text-slate-400">Referred candidates have a 10x higher chance of being hired. Build a trusted referral ecosystem.</p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="w-full py-20 border-t border-slate-800">
        <div className="max-w-4xl mx-auto space-y-12">
          <h2 className="text-3xl font-bold text-center">How it works</h2>
          
          <div className="flex flex-col space-y-8">
            {[ 
              "Create a detailed profile highlighting your skills and experience",
              "Our AI connects you with verified employees at your target companies",
              "Send a personalized referral request without spamming",
              "Once accepted, track your referral status all the way to hiring"
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-6 glass p-6 rounded-2xl">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xl">
                  {i + 1}
                </div>
                <p className="text-lg text-slate-300">{step}</p>
                <CheckCircle2 className="ml-auto text-emerald-500 opacity-50" size={24} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
