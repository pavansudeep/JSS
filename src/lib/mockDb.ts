export type UserRole = 'candidate' | 'employee' | 'recruiter';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  avatar?: string;
}

export interface Candidate extends User {
  role: 'candidate';
  skills: string[];
  experienceYears: number;
  portfolioUrl?: string;
  preferredRoles: string[];
  credibilityScore: number;
  location: string;
  age?: number;
  college?: string;
  expLevel?: string;
  resumeUploaded?: boolean;
}

export interface Employee extends User {
  role: 'employee';
  company: string;
  jobTitle: string;
  skills: string[];
  referralCapacity: number;
  monthlyReferralsUsed: number;
  successRate: number; // 0-100
  activityScore: number; // 0-100
  location: string;
  bio?: string;
  companyType?: 'MNC' | 'Startup';
  payingScale?: string;
  postedAt?: string;
}

export interface Job {
  id: string;
  companyName: string;
  title: string;
  location: string;
  requiredSkills: string[];
  description: string;
  employeeId?: string;
  companyType?: string;
  payingScale?: string;
  postedAt?: string;
}

export interface ReferralRequest {
  id: string;
  candidateId: string;
  employeeId: string;
  jobId?: string; // Optional if generic referral
  status: 'pending' | 'accepted' | 'rejected' | 'interviewing' | 'hired';
  message?: string;
  appliedDate: string;
}

// Mock Data
export const mockCandidates: Candidate[] = [
  {
    id: 'c1',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    role: 'candidate',
    skills: ['React', 'Next.js', 'TypeScript', 'Node.js'],
    experienceYears: 4,
    preferredRoles: ['Frontend Engineer', 'Fullstack Engineer'],
    credibilityScore: 85,
    location: 'Remote',
    avatar: 'https://i.pravatar.cc/150?u=c1'
  },
  {
    id: 'c2',
    name: 'Bob Smith',
    email: 'bob@example.com',
    role: 'candidate',
    skills: ['Python', 'Django', 'AWS', 'Docker'],
    experienceYears: 2,
    preferredRoles: ['Backend Engineer'],
    credibilityScore: 72,
    location: 'New York, NY',
    avatar: 'https://i.pravatar.cc/150?u=c2'
  }
];

export const mockEmployees: Employee[] = [
  {
    id: 'e1',
    name: 'Eve Williams', // Initially hidden in UI unless requested/accepted
    email: 'eve@topmnc.com',
    role: 'employee',
    company: 'TechCorp',
    jobTitle: 'Senior Software Engineer',
    skills: ['React', 'Next.js', 'GraphQL', 'TypeScript'],
    referralCapacity: 5,
    monthlyReferralsUsed: 1,
    successRate: 90,
    activityScore: 95,
    location: 'San Francisco, CA',
    avatar: 'https://i.pravatar.cc/150?u=e1',
    companyType: 'MNC',
    payingScale: '$150k - $200k',
    postedAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'e2',
    name: 'David Chen',
    email: 'david@innovate.co',
    role: 'employee',
    company: 'Innovate LLC',
    jobTitle: 'Backend Lead',
    skills: ['Python', 'Django', 'PostgreSQL', 'AWS'],
    referralCapacity: 3,
    monthlyReferralsUsed: 3, // At capacity
    successRate: 60,
    activityScore: 70,
    location: 'New York, NY',
    avatar: 'https://i.pravatar.cc/150?u=e2',
    companyType: 'Startup',
    payingScale: '$120k - $160k',
    postedAt: new Date(Date.now() - 172800000).toISOString()
  },
  {
    id: 'e3',
    name: 'Sarah Rahman',
    email: 'sarah@startup.io',
    role: 'employee',
    company: 'Fintech Startup',
    jobTitle: 'Fullstack Developer',
    skills: ['React', 'Node.js', 'MongoDB', 'AWS'],
    referralCapacity: 5,
    monthlyReferralsUsed: 0,
    successRate: 100,
    activityScore: 85,
    location: 'Remote',
    avatar: 'https://i.pravatar.cc/150?u=e3',
    companyType: 'Startup',
    payingScale: '$90k - $130k',
    postedAt: new Date(Date.now() - 40000000).toISOString()
  }
];

export const mockJobs: Job[] = [
  {
    id: 'j1',
    companyName: 'TechCorp',
    title: 'Frontend Engineer',
    location: 'San Francisco, CA',
    requiredSkills: ['React', 'TypeScript', 'Next.js'],
    description: 'Looking for a strong frontend engineer with React and Next.js experience.'
  },
  {
    id: 'j2',
    companyName: 'Innovate LLC',
    title: 'Backend Developer',
    location: 'New York, NY',
    requiredSkills: ['Python', 'Django', 'AWS'],
    description: 'Join our backend team to build scalable microservices.'
  }
];

export let mockRequests: ReferralRequest[] = [
  {
    id: 'r1',
    candidateId: 'c2',
    employeeId: 'e2',
    jobId: 'j2',
    status: 'pending',
    message: 'I have 2 years of experience in Django and AWS and would love a referral!',
    appliedDate: new Date().toISOString()
  }
];

// Matching Logic Simulation
export function getRecommendedEmployees(candidate: Candidate): Array<Employee & { matchScore: number }> {
  // Simple algorithm based on skill intersection
  const cSkills = new Set(candidate.skills.map(s => s.toLowerCase()));
  
  return mockEmployees.map(emp => {
    const eSkills = new Set(emp.skills.map(s => s.toLowerCase()));
    let matchCount = 0;
    for (const skill of cSkills) {
      if (eSkills.has(skill)) {
        matchCount++;
      }
    }
    // Base score from skills match
    let score = Math.round((matchCount / Math.max(1, eSkills.size)) * 100);
    
    // Add bonus for role matching
    if (candidate.preferredRoles.some(role => emp.jobTitle.toLowerCase().includes(role.toLowerCase().split(' ')[0]))) {
      score = Math.min(100, score + 20);
    }

    return {
      ...emp,
      matchScore: Math.min(100, score)
    };
  }).sort((a, b) => b.matchScore - a.matchScore);
}

// Utility to fetch candidate's own requests
export function getCandidateRequests(candidateId: string) {
  return mockRequests.filter(r => r.candidateId === candidateId);
}

// Utility to fetch employee's incoming requests
export function getEmployeeRequests(employeeId: string) {
  return mockRequests.filter(r => r.employeeId === employeeId);
}

export function handleRequestStatus(requestId: string, newStatus: ReferralRequest['status']) {
  mockRequests = mockRequests.map(r => 
    r.id === requestId ? { ...r, status: newStatus } : r
  );
}

export function createReferralRequest(req: Omit<ReferralRequest, 'id' | 'status' | 'appliedDate'>) {
  const newReq: ReferralRequest = {
    ...req,
    id: `r${mockRequests.length + 1}`,
    status: 'pending',
    appliedDate: new Date().toISOString()
  };
  mockRequests.push(newReq);
  return newReq;
}
