"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Candidate, Employee, createReferralRequest, Job, mockJobs, mockEmployees } from "@/lib/mockDb";
import { Search, Building, ArrowRight, ShieldCheck, CheckCircle2, Filter, SlidersHorizontal, DollarSign, Clock, FileText } from "lucide-react";

export default function SearchReferrers() {
  const router = useRouter();
  const [user, setUser] = useState<Candidate | null>(null);
  
  const [allJobs, setAllJobs] = useState<(Job & { employee: Employee; matchScore: number })[]>([]);
  const [requestSent, setRequestSent] = useState<string | null>(null);

  const [searchRole, setSearchRole] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [companyType, setCompanyType] = useState("");
  const [payingScale, setPayingScale] = useState("");
  const [sortBy, setSortBy] = useState("match"); // 'match' | 'recent'

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.role !== "candidate") {
        router.push("/candidate/login");
        return;
      }
      setUser(parsed);

      const storedJobs = JSON.parse(localStorage.getItem("jobs") || 'null') || mockJobs;
      const storedUsers = JSON.parse(localStorage.getItem("users") || 'null') || mockEmployees;
      
      const enrichedJobs = storedJobs.map((j: Job) => {
        // Find employee by ID or fallback by Company
        const emp = storedUsers.find((u: any) => u.id === j.employeeId || u.company === j.companyName) || mockEmployees[0];
        
        // Simulating robust match AI based on candidate skills vs job requirements
        const candidateSkills = parsed.skills || [];
        const jobSkills = j.requiredSkills || [];
        const intersection = candidateSkills.filter((s: string) => jobSkills.map(js => js.toLowerCase()).includes(s.toLowerCase())).length;
        const total = jobSkills.length || 1;
        const rawScore = (intersection / total) * 100;
        
        // Ensure some baseline match for mock presentation
        const matchScore = Math.min(100, Math.floor(rawScore) + (rawScore > 0 ? 30 : 65)); 

        return { ...j, employee: emp, matchScore };
      });
      setAllJobs(enrichedJobs);
    } else {
      router.push("/candidate/login");
    }
  }, [router]);

  const handleRequest = (jobId: string, empId: string) => {
    if (!user) return;
    const job = allJobs.find(j => j.id === jobId);
    createReferralRequest({
      candidateId: user.id,
      employeeId: empId,
      jobId: jobId,
      message: `Hi, I am very interested in the ${job?.title} role. My skills closely match.`
    });
    setRequestSent(jobId);
  };

  if (!user) return <div className="p-10 flex justify-center"><div className="animate-pulse flex space-x-4"><div className="h-4 bg-slate-800 rounded w-48"></div></div></div>;

  const availableCompanies = Array.from(new Set(allJobs.map(m => m.companyName)));
  const payingScales = ["$90k - $130k", "$100k - $140k", "$120k - $160k", "$150k - $200k"];

  let filteredJobs = allJobs.filter(job => {
    const matchRole = searchRole ? job.title.toLowerCase().includes(searchRole.toLowerCase()) : true;
    const matchCompany = selectedCompany ? job.companyName === selectedCompany : true;
    
    // Support either job level companyType or employee level
    const cType = job.companyType || job.employee.companyType;
    const matchType = companyType ? cType === companyType : true;
    
    const pScale = job.payingScale || job.employee.payingScale;
    const matchScale = payingScale ? pScale === payingScale : true;
    
    return matchRole && matchCompany && matchType && matchScale;
  });

  if (sortBy === 'recent') {
    filteredJobs.sort((a, b) => {
      const timeA = a.postedAt ? new Date(a.postedAt).getTime() : (a.employee.postedAt ? new Date(a.employee.postedAt).getTime() : 0);
      const timeB = b.postedAt ? new Date(b.postedAt).getTime() : (b.employee.postedAt ? new Date(b.employee.postedAt).getTime() : 0);
      return timeB - timeA;
    });
  } else {
    filteredJobs.sort((a, b) => b.matchScore - a.matchScore);
  }

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-8 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-2">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <span className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl"><Search size={28} /></span>
            Job Listings & Referrers
          </h1>
          <p className="text-slate-400 mt-2 text-lg">Browse available roles posted directly by verified employees.</p>
        </div>
      </div>

      {/* Advanced Search Filters */}
      <div className="glass-card p-6 border border-slate-700/50 flex flex-col gap-4">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Role Required</label>
            <input 
              type="text" 
              value={searchRole} 
              onChange={(e) => setSearchRole(e.target.value)} 
              placeholder="e.g. Frontend Engineer" 
              className="w-full p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500 text-sm placeholder:text-slate-600"
            />
          </div>
          
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Company</label>
            <div className="relative">
              <select value={selectedCompany} onChange={(e) => setSelectedCompany(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500 text-sm appearance-none cursor-pointer">
                <option value="">All Companies</option>
                {availableCompanies.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                <Filter size={16} />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Company Type</label>
            <div className="relative">
              <select value={companyType} onChange={(e) => setCompanyType(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500 text-sm appearance-none cursor-pointer">
                <option value="">Any Type</option>
                <option value="MNC">MNC</option>
                <option value="Startup">Startup</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                <Building size={16} />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Paying Scale</label>
            <div className="relative">
              <select value={payingScale} onChange={(e) => setPayingScale(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500 text-sm appearance-none cursor-pointer">
                <option value="">Any Salary Range</option>
                {payingScales.map(scale => <option key={scale} value={scale}>{scale}</option>)}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                <DollarSign size={16} />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 pt-4 mt-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-slate-400" />
            <span className="text-sm font-semibold text-slate-300">Sort Results By:</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bg-slate-900 text-indigo-300 border border-slate-700 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500 cursor-pointer">
              <option value="match">Highest Match Score</option>
              <option value="recent">Recently Posted</option>
            </select>
          </div>
          
          <button 
            onClick={() => { setSearchRole(""); setSelectedCompany(""); setCompanyType(""); setPayingScale(""); setSortBy("match"); }} 
            className="text-xs text-indigo-400 font-medium hover:underline bg-indigo-500/10 px-3 py-1.5 rounded-lg"
          >
            Clear All Filters
          </button>
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="text-center py-16 glass-card border border-slate-700/50">
          <Search size={48} className="mx-auto text-slate-600 mb-4" />
          <p className="text-slate-300 text-lg font-medium">No job listings found matching your criteria.</p>
          <p className="text-slate-500 mt-1 text-sm">Wait for employees to post new roles or clear your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredJobs.map(job => (
            <div key={job.id} className="glass-card p-6 flex flex-col gap-4 relative overflow-hidden group border border-slate-700/50 hover:border-slate-600 transition-all shadow-lg hover:shadow-indigo-500/10">
              {job.matchScore > 80 && sortBy === 'match' && (
                <div className="absolute top-4 right-4 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                  <ShieldCheck size={14} /> Top Match
                </div>
              )}
              {job.postedAt && sortBy === 'recent' && (
                <div className="absolute top-4 right-4 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                  <Clock size={14} /> New
                </div>
              )}
              
              <div className="flex gap-4">
                <div className="w-14 h-14 shrink-0 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-slate-400 overflow-hidden shadow-inner">
                   {job.employee.avatar ? <img src={job.employee.avatar} alt="referrer" /> : <Building size={20} />}
                </div>
                <div className="flex-1 mt-1">
                  <h3 className="font-semibold text-lg text-white leading-tight">{job.title}</h3>
                  <p className="text-indigo-300 text-sm font-medium mt-0.5">{job.companyName}</p>
                </div>
              </div>

              <div className="flex gap-2">
                 <span className="text-[11px] font-bold tracking-wider uppercase bg-slate-800 text-slate-400 px-2 py-1 rounded">{job.companyType || job.employee.companyType || 'Company'}</span>
                 <span className="text-[11px] font-bold tracking-wider uppercase bg-slate-800 text-slate-400 px-2 py-1 rounded">{job.payingScale || job.employee.payingScale || 'Market Rate'}</span>
                 <span className="text-[11px] font-bold tracking-wider uppercase bg-slate-800 text-slate-400 px-2 py-1 rounded break-all truncate max-w-[80px]">{job.location}</span>
              </div>

              <div className="bg-slate-900/40 p-4 rounded-xl space-y-2 border border-slate-800/80">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Candidate / Role Match</span>
                  <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">{job.matchScore}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 shadow-inner overflow-hidden">
                  <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1.5 rounded-full" style={{ width: `${job.matchScore}%` }}></div>
                </div>
                
                <div className="mt-3">
                  <span className="text-xs text-slate-500 font-semibold uppercase block mb-1">Required Skills:</span>
                  <div className="flex flex-wrap gap-1.5 pt-1 text-xs">
                     {job.requiredSkills.slice(0, 4).map(skill => (
                       <span key={skill} className="bg-slate-800 px-2 py-1 rounded-md text-slate-300 border border-slate-700/50">{skill}</span>
                     ))}
                     {job.requiredSkills.length > 4 && <span className="bg-slate-800/50 px-2 py-1 rounded-md text-slate-500">+{job.requiredSkills.length - 4}</span>}
                  </div>
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-slate-800 flex flex-col gap-3">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="flex items-center gap-1">Posted By: <span className="text-white font-semibold">{job.employee.name}</span></span>
                  <span className="flex items-center gap-1">Capacity: <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">{job.employee.referralCapacity - job.employee.monthlyReferralsUsed}</span></span>
                </div>
                
                {requestSent === job.id ? (
                   <button disabled className="w-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 py-3 rounded-xl font-semibold flex justify-center items-center gap-2">
                     <CheckCircle2 size={18} /> Referral Request Sent!
                   </button>
                ) : (
                  <button 
                    onClick={() => handleRequest(job.id, job.employee.id)}
                    disabled={job.employee.referralCapacity - job.employee.monthlyReferralsUsed <= 0}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 flex-1 text-white py-3 rounded-xl font-semibold flex justify-center items-center gap-2 transition-all disabled:opacity-50 disabled:hover:bg-indigo-600 shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40"
                  >
                    <FileText size={16} /> Request Referral <ArrowRight size={18} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
