'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    FiBriefcase,
    FiUsers,
    FiStar,
    FiTrendingUp,
    FiArrowRight,
    FiAlertTriangle,
    FiCheckCircle
} from 'react-icons/fi';
import { aiApi, jobsApi } from '@/lib/api';
import { useDashboardStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function DashboardPage() {
    const { stats, insights, skillHeatmap, setDashboard, isLoading, setLoading } = useDashboardStore();
    const [recentJobs, setRecentJobs] = useState<any[]>([]);

    useEffect(() => {
        loadDashboard();
        loadRecentJobs();
    }, []);

    const loadDashboard = async () => {
        setLoading(true);
        try {
            const response = await aiApi.getDashboard();
            const { stats, insights, skill_heatmap } = response.data;
            setDashboard(stats, insights, skill_heatmap);
        } catch (error) {
            toast.error('Failed to load dashboard');
        } finally {
            setLoading(false);
        }
    };

    const loadRecentJobs = async () => {
        try {
            const response = await jobsApi.list();
            setRecentJobs(response.data.slice(0, 5));
        } catch (error) {
            console.error('Failed to load jobs');
        }
    };

    const statCards = [
        {
            label: 'Active Jobs',
            value: stats?.total_active_jobs || 0,
            icon: FiBriefcase,
            color: 'var(--color-primary)'
        },
        {
            label: 'Total Applicants',
            value: stats?.total_applicants || 0,
            icon: FiUsers,
            color: 'var(--color-secondary)'
        },
        {
            label: 'Shortlisted',
            value: stats?.shortlisted_count || 0,
            icon: FiCheckCircle,
            color: 'var(--color-success)'
        },
        {
            label: 'High Potential',
            value: stats?.high_potential_count || 0,
            icon: FiStar,
            color: 'var(--color-warning)'
        },
    ];

    return (
        <div>
            {/* Page Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Dashboard</h1>
                    <p className="text-secondary">Welcome back! Here's your hiring overview.</p>
                </div>
                <Link href="/dashboard/jobs/new" className="btn btn-primary">
                    + Create Job
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-4" style={{ marginBottom: 'var(--space-xl)' }}>
                {statCards.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <motion.div
                            key={stat.label}
                            className="card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.1 }}
                        >
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start'
                            }}>
                                <div className="stat-card">
                                    <div className="stat-value">{stat.value}</div>
                                    <div className="stat-label">{stat.label}</div>
                                </div>
                                <div style={{
                                    width: '48px',
                                    height: '48px',
                                    borderRadius: 'var(--radius-md)',
                                    background: `${stat.color}20`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Icon size={24} color={stat.color} />
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Main Content Grid */}
            <div className="grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
                {/* AI Insights */}
                <div className="card">
                    <h2 style={{
                        fontSize: '1.125rem',
                        marginBottom: 'var(--space-lg)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-sm)'
                    }}>
                        <FiTrendingUp /> AI Insights
                    </h2>

                    {isLoading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="skeleton" style={{ height: '80px' }} />
                            ))}
                        </div>
                    ) : insights.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                            {insights.map((insight, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    style={{
                                        padding: 'var(--space-md)',
                                        background: 'var(--color-bg-tertiary)',
                                        borderRadius: 'var(--radius-md)',
                                        borderLeft: `3px solid ${insight.type === 'top_candidates'
                                                ? 'var(--color-success)'
                                                : insight.type === 'talent_shortage'
                                                    ? 'var(--color-warning)'
                                                    : 'var(--color-danger)'
                                            }`
                                    }}
                                >
                                    <h4 style={{ marginBottom: 'var(--space-xs)' }}>{insight.title}</h4>
                                    <p className="text-secondary" style={{ fontSize: '0.875rem' }}>
                                        {insight.description}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div style={{
                            textAlign: 'center',
                            padding: 'var(--space-2xl)',
                            color: 'var(--color-text-muted)'
                        }}>
                            <FiAlertTriangle size={48} style={{ marginBottom: 'var(--space-md)' }} />
                            <p>No insights yet. Start by creating a job and getting applicants!</p>
                        </div>
                    )}
                </div>

                {/* Recent Jobs */}
                <div className="card">
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 'var(--space-lg)'
                    }}>
                        <h2 style={{ fontSize: '1.125rem' }}>Recent Jobs</h2>
                        <Link
                            href="/dashboard/jobs"
                            className="btn btn-ghost"
                            style={{ fontSize: '0.875rem' }}
                        >
                            View All <FiArrowRight />
                        </Link>
                    </div>

                    {recentJobs.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                            {recentJobs.map((job) => (
                                <Link
                                    key={job.id}
                                    href={`/dashboard/jobs/${job.id}`}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: 'var(--space-md)',
                                        background: 'var(--color-bg-tertiary)',
                                        borderRadius: 'var(--radius-md)',
                                        textDecoration: 'none',
                                        color: 'inherit',
                                        transition: 'background var(--transition-fast)'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.background = 'var(--color-bg-secondary)'}
                                    onMouseOut={(e) => e.currentTarget.style.background = 'var(--color-bg-tertiary)'}
                                >
                                    <div>
                                        <div style={{ fontWeight: 500 }}>{job.title}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                                            {job.applicant_count} applicants
                                        </div>
                                    </div>
                                    <span className={`badge badge-${job.status === 'open' ? 'success' :
                                            job.status === 'paused' ? 'warning' : 'info'
                                        }`}>
                                        {job.status}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div style={{
                            textAlign: 'center',
                            padding: 'var(--space-xl)',
                            color: 'var(--color-text-muted)'
                        }}>
                            <p>No jobs yet</p>
                            <Link href="/dashboard/jobs/new" className="btn btn-primary mt-md">
                                Create Your First Job
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Skill Heatmap */}
            {Object.keys(skillHeatmap).length > 0 && (
                <div className="card" style={{ marginTop: 'var(--space-xl)' }}>
                    <h2 style={{ fontSize: '1.125rem', marginBottom: 'var(--space-lg)' }}>
                        Top Skills in Demand
                    </h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                        {Object.entries(skillHeatmap).map(([skill, count]) => (
                            <span
                                key={skill}
                                className="badge badge-primary"
                                style={{
                                    fontSize: '0.875rem',
                                    padding: 'var(--space-sm) var(--space-md)'
                                }}
                            >
                                {skill} ({count})
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
