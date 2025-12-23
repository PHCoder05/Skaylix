/**
 * Global State Store using Zustand
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    organization_id: string;
}

interface AuthState {
    token: string | null;
    user: User | null;
    isAuthenticated: boolean;
    setAuth: (token: string, user: User) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            token: null,
            user: null,
            isAuthenticated: false,

            setAuth: (token, user) => {
                if (typeof window !== 'undefined') {
                    localStorage.setItem('token', token);
                }
                set({ token, user, isAuthenticated: true });
            },

            logout: () => {
                if (typeof window !== 'undefined') {
                    localStorage.removeItem('token');
                }
                set({ token: null, user: null, isAuthenticated: false });
            },
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                token: state.token,
                user: state.user,
                isAuthenticated: state.isAuthenticated
            }),
        }
    )
);

// Dashboard stats store
interface DashboardStats {
    total_active_jobs: number;
    total_applicants: number;
    shortlisted_count: number;
    high_potential_count: number;
}

interface DashboardState {
    stats: DashboardStats | null;
    insights: any[];
    skillHeatmap: Record<string, number>;
    isLoading: boolean;
    setDashboard: (stats: DashboardStats, insights: any[], skillHeatmap: Record<string, number>) => void;
    setLoading: (loading: boolean) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
    stats: null,
    insights: [],
    skillHeatmap: {},
    isLoading: false,

    setDashboard: (stats, insights, skillHeatmap) =>
        set({ stats, insights, skillHeatmap }),

    setLoading: (isLoading) => set({ isLoading }),
}));

// Jobs store
interface Job {
    id: string;
    title: string;
    description: string;
    status: string;
    public_slug: string;
    applicant_count: number;
    created_at: string;
}

interface JobsState {
    jobs: Job[];
    currentJob: Job | null;
    isLoading: boolean;
    setJobs: (jobs: Job[]) => void;
    setCurrentJob: (job: Job | null) => void;
    setLoading: (loading: boolean) => void;
}

export const useJobsStore = create<JobsState>((set) => ({
    jobs: [],
    currentJob: null,
    isLoading: false,

    setJobs: (jobs) => set({ jobs }),
    setCurrentJob: (currentJob) => set({ currentJob }),
    setLoading: (isLoading) => set({ isLoading }),
}));
