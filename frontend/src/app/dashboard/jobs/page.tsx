'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiPlus, FiUsers, FiCopy, FiMoreVertical, FiEdit, FiTrash, FiPause, FiPlay } from 'react-icons/fi';
import { jobsApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function JobsPage() {
    const [jobs, setJobs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<string>('');

    useEffect(() => {
        loadJobs();
    }, [filter]);

    const loadJobs = async () => {
        setIsLoading(true);
        try {
            const response = await jobsApi.list(filter || undefined);
            setJobs(response.data);
        } catch (error) {
            toast.error('Failed to load jobs');
        } finally {
            setIsLoading(false);
        }
    };

    const copyApplyLink = (slug: string) => {
        const url = `${window.location.origin}/apply/${slug}`;
        navigator.clipboard.writeText(url);
        toast.success('Apply link copied!');
    };

    const toggleJobStatus = async (job: any) => {
        const newStatus = job.status === 'open' ? 'paused' : 'open';
        try {
            await jobsApi.update(job.id, { status: newStatus });
            toast.success(`Job ${newStatus === 'open' ? 'opened' : 'paused'}`);
            loadJobs();
        } catch (error) {
            toast.error('Failed to update job');
        }
    };

    const deleteJob = async (id: string) => {
        if (!confirm('Are you sure you want to delete this job?')) return;
        try {
            await jobsApi.delete(id);
            toast.success('Job deleted');
            loadJobs();
        } catch (error) {
            toast.error('Failed to delete job');
        }
    };

    return (
        <div>
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Jobs</h1>
                    <p className="text-secondary">Manage your job postings</p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                    <Link href="/dashboard/voice-create" className="btn btn-secondary">
                        🎙️ Voice Create
                    </Link>
                    <Link href="/dashboard/jobs/new" className="btn btn-primary">
                        <FiPlus /> New Job
                    </Link>
                </div>
            </div>

            {/* Filters */}
            <div style={{
                display: 'flex',
                gap: 'var(--space-sm)',
                marginBottom: 'var(--space-xl)'
            }}>
                {['', 'open', 'paused', 'closed', 'draft'].map((status) => (
                    <button
                        key={status}
                        className={`btn ${filter === status ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setFilter(status)}
                    >
                        {status || 'All'}
                    </button>
                ))}
            </div>

            {/* Jobs Grid */}
            {isLoading ? (
                <div className="grid grid-2">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="skeleton" style={{ height: '200px' }} />
                    ))}
                </div>
            ) : jobs.length > 0 ? (
                <div className="grid grid-2">
                    {jobs.map((job, index) => (
                        <motion.div
                            key={job.id}
                            className="card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                        >
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                marginBottom: 'var(--space-md)'
                            }}>
                                <div>
                                    <Link
                                        href={`/dashboard/jobs/${job.id}`}
                                        style={{
                                            fontWeight: 600,
                                            fontSize: '1.125rem',
                                            color: 'inherit',
                                            textDecoration: 'none'
                                        }}
                                    >
                                        {job.title}
                                    </Link>
                                    <div className="text-muted" style={{ fontSize: '0.875rem' }}>
                                        Created {format(new Date(job.created_at), 'MMM d, yyyy')}
                                    </div>
                                </div>
                                <span className={`badge badge-${job.status === 'open' ? 'success' :
                                        job.status === 'paused' ? 'warning' :
                                            job.status === 'draft' ? 'info' : 'danger'
                                    }`}>
                                    {job.status}
                                </span>
                            </div>

                            <p className="text-secondary" style={{
                                fontSize: '0.875rem',
                                marginBottom: 'var(--space-md)',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden'
                            }}>
                                {job.description}
                            </p>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-md)',
                                marginBottom: 'var(--space-md)',
                                padding: 'var(--space-md)',
                                background: 'var(--color-bg-tertiary)',
                                borderRadius: 'var(--radius-md)'
                            }}>
                                <FiUsers size={18} color="var(--color-primary)" />
                                <span style={{ fontWeight: 600 }}>{job.applicant_count}</span>
                                <span className="text-muted">applicants</span>
                            </div>

                            {/* Actions */}
                            <div style={{
                                display: 'flex',
                                gap: 'var(--space-sm)',
                                paddingTop: 'var(--space-md)',
                                borderTop: '1px solid var(--color-border)'
                            }}>
                                <button
                                    className="btn btn-ghost btn-icon"
                                    onClick={() => copyApplyLink(job.public_slug)}
                                    title="Copy apply link"
                                >
                                    <FiCopy size={16} />
                                </button>
                                <button
                                    className="btn btn-ghost btn-icon"
                                    onClick={() => toggleJobStatus(job)}
                                    title={job.status === 'open' ? 'Pause' : 'Open'}
                                >
                                    {job.status === 'open' ? <FiPause size={16} /> : <FiPlay size={16} />}
                                </button>
                                <Link
                                    href={`/dashboard/jobs/${job.id}/edit`}
                                    className="btn btn-ghost btn-icon"
                                    title="Edit"
                                >
                                    <FiEdit size={16} />
                                </Link>
                                <button
                                    className="btn btn-ghost btn-icon"
                                    onClick={() => deleteJob(job.id)}
                                    title="Delete"
                                    style={{ color: 'var(--color-danger)' }}
                                >
                                    <FiTrash size={16} />
                                </button>
                                <Link
                                    href={`/dashboard/jobs/${job.id}`}
                                    className="btn btn-secondary"
                                    style={{ marginLeft: 'auto', fontSize: '0.875rem' }}
                                >
                                    View Candidates
                                </Link>
                            </div>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="card" style={{ textAlign: 'center', padding: 'var(--space-3xl)' }}>
                    <h3>No jobs found</h3>
                    <p className="text-secondary" style={{ marginBottom: 'var(--space-lg)' }}>
                        Create your first job to start receiving applications.
                    </p>
                    <Link href="/dashboard/jobs/new" className="btn btn-primary">
                        <FiPlus /> Create Job
                    </Link>
                </div>
            )}
        </div>
    );
}
