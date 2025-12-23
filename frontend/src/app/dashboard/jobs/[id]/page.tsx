'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    FiArrowLeft,
    FiCopy,
    FiExternalLink,
    FiCheck,
    FiX,
    FiStar,
    FiGithub,
    FiInfo
} from 'react-icons/fi';
import { jobsApi, applicationsApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function JobDetailPage() {
    const params = useParams();
    const router = useRouter();
    const jobId = params.id as string;

    const [job, setJob] = useState<any>(null);
    const [categories, setCategories] = useState<any[]>([]);
    const [applications, setApplications] = useState<any[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [showExplanation, setShowExplanation] = useState<string | null>(null);
    const [explanation, setExplanation] = useState<any>(null);

    useEffect(() => {
        loadJob();
        loadCategories();
    }, [jobId]);

    useEffect(() => {
        loadApplications();
    }, [jobId, selectedCategory]);

    const loadJob = async () => {
        try {
            const response = await jobsApi.get(jobId);
            setJob(response.data);
        } catch (error) {
            toast.error('Job not found');
            router.push('/dashboard/jobs');
        }
    };

    const loadCategories = async () => {
        try {
            const response = await jobsApi.getCategories(jobId);
            setCategories(response.data.categories);
        } catch (error) {
            console.error('Failed to load categories');
        }
    };

    const loadApplications = async () => {
        setIsLoading(true);
        try {
            const response = await applicationsApi.listByJob(
                jobId,
                undefined,
                selectedCategory || undefined
            );
            setApplications(response.data);
        } catch (error) {
            toast.error('Failed to load applications');
        } finally {
            setIsLoading(false);
        }
    };

    const copyApplyLink = () => {
        const url = `${window.location.origin}/apply/${job?.public_slug}`;
        navigator.clipboard.writeText(url);
        toast.success('Apply link copied!');
    };

    const updateStatus = async (appId: string, status: string) => {
        try {
            await applicationsApi.updateStatus(appId, status);
            toast.success(`Candidate ${status}`);
            loadApplications();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const viewExplanation = async (appId: string) => {
        try {
            const response = await applicationsApi.getExplanation(appId);
            setExplanation(response.data);
            setShowExplanation(appId);
        } catch (error) {
            toast.error('Failed to load explanation');
        }
    };

    if (!job) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-3xl)' }}>
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: 'var(--space-xl)' }}>
                <Link
                    href="/dashboard/jobs"
                    className="btn btn-ghost"
                    style={{ marginBottom: 'var(--space-md)' }}
                >
                    <FiArrowLeft /> Back to Jobs
                </Link>

                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start'
                }}>
                    <div>
                        <h1 className="page-title">{job.title}</h1>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--space-md)',
                            marginTop: 'var(--space-sm)'
                        }}>
                            <span className={`badge badge-${job.status === 'open' ? 'success' :
                                    job.status === 'paused' ? 'warning' : 'info'
                                }`}>
                                {job.status}
                            </span>
                            <span className="text-muted">
                                {job.applicant_count} applicants
                            </span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                        <button className="btn btn-secondary" onClick={copyApplyLink}>
                            <FiCopy /> Copy Link
                        </button>
                        <a
                            href={`/apply/${job.public_slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ghost"
                        >
                            <FiExternalLink /> Preview
                        </a>
                    </div>
                </div>
            </div>

            {/* Category Tabs */}
            <div style={{
                display: 'flex',
                gap: 'var(--space-sm)',
                marginBottom: 'var(--space-xl)',
                flexWrap: 'wrap'
            }}>
                <button
                    className={`btn ${!selectedCategory ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => setSelectedCategory('')}
                >
                    All ({applications.length})
                </button>
                {categories.map((cat) => (
                    <button
                        key={cat.name}
                        className={`btn ${selectedCategory === cat.name ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setSelectedCategory(cat.name)}
                    >
                        {cat.name.includes('Strong') && '✅ '}
                        {cat.name.includes('Learning') && '🔵 '}
                        {cat.name.includes('Logic') && '🟡 '}
                        {cat.name.includes('Claims') && '🔴 '}
                        {cat.name} ({cat.count})
                    </button>
                ))}
            </div>

            {/* Applications */}
            {isLoading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="skeleton" style={{ height: '150px' }} />
                    ))}
                </div>
            ) : applications.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                    {applications.map((app, index) => (
                        <motion.div
                            key={app.id}
                            className="candidate-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                        >
                            {/* Avatar */}
                            <div className="candidate-avatar">
                                {app.candidate?.name?.charAt(0) || '?'}
                            </div>

                            {/* Info */}
                            <div className="candidate-info" style={{ flex: 1 }}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    marginBottom: 'var(--space-sm)'
                                }}>
                                    <div>
                                        <h3 className="candidate-name">{app.candidate?.name}</h3>
                                        <div className="text-muted" style={{ fontSize: '0.875rem' }}>
                                            {app.candidate?.email}
                                            {app.candidate?.github_username && (
                                                <a
                                                    href={`https://github.com/${app.candidate.github_username}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    style={{
                                                        marginLeft: 'var(--space-md)',
                                                        color: 'var(--color-primary-light)'
                                                    }}
                                                >
                                                    <FiGithub style={{ verticalAlign: 'middle' }} /> {app.candidate.github_username}
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                    <span className={`badge badge-${app.status === 'shortlisted' ? 'success' :
                                            app.status === 'rejected' ? 'danger' :
                                                app.status === 'hired' ? 'primary' : 'info'
                                        }`}>
                                        {app.status}
                                    </span>
                                </div>

                                {/* AI Summary */}
                                {app.ai_summary && (
                                    <p className="candidate-summary">{app.ai_summary}</p>
                                )}

                                {/* Scores */}
                                <div className="candidate-scores">
                                    <div className="score-item">
                                        <span className="score-value">{Math.round(app.scores?.overall || 0)}</span>
                                        <span className="score-label">Overall</span>
                                    </div>
                                    <div className="score-item">
                                        <span className="score-value">{Math.round(app.scores?.trust || 0)}%</span>
                                        <span className="score-label">Trust</span>
                                    </div>
                                    <div className="score-item">
                                        <span className="score-value">{Math.round(app.scores?.skill_match || 0)}%</span>
                                        <span className="score-label">Skills</span>
                                    </div>
                                    <div className="score-item">
                                        <span className="score-value">{Math.round(app.scores?.github || 0)}</span>
                                        <span className="score-label">GitHub</span>
                                    </div>
                                </div>

                                {/* Category Badge */}
                                {app.ai_category && (
                                    <div style={{ marginTop: 'var(--space-md)' }}>
                                        <span className="badge badge-primary">
                                            {app.ai_category}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 'var(--space-sm)',
                                alignItems: 'flex-end'
                            }}>
                                {app.status === 'new' && (
                                    <>
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => updateStatus(app.id, 'shortlisted')}
                                            style={{ minWidth: '120px' }}
                                        >
                                            <FiCheck /> Shortlist
                                        </button>
                                        <button
                                            className="btn btn-danger"
                                            onClick={() => updateStatus(app.id, 'rejected')}
                                            style={{ minWidth: '120px' }}
                                        >
                                            <FiX /> Reject
                                        </button>
                                    </>
                                )}
                                {app.status === 'shortlisted' && (
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => updateStatus(app.id, 'hired')}
                                        style={{ minWidth: '120px' }}
                                    >
                                        <FiStar /> Hire
                                    </button>
                                )}
                                <button
                                    className="btn btn-ghost"
                                    onClick={() => viewExplanation(app.id)}
                                    style={{ fontSize: '0.875rem' }}
                                >
                                    <FiInfo /> Why AI?
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="card" style={{ textAlign: 'center', padding: 'var(--space-3xl)' }}>
                    <h3>No applications yet</h3>
                    <p className="text-secondary">
                        Share your apply link to start receiving applications.
                    </p>
                    <button className="btn btn-primary mt-lg" onClick={copyApplyLink}>
                        <FiCopy /> Copy Apply Link
                    </button>
                </div>
            )}

            {/* AI Explanation Modal */}
            {showExplanation && explanation && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0,0,0,0.8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 'var(--space-xl)',
                    zIndex: 1000
                }} onClick={() => setShowExplanation(null)}>
                    <div
                        className="card"
                        style={{ maxWidth: '500px', width: '100%' }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 style={{ marginBottom: 'var(--space-lg)' }}>Why AI Categorized This Candidate</h2>

                        <div style={{ marginBottom: 'var(--space-md)' }}>
                            <span className="badge badge-primary" style={{ fontSize: '1rem' }}>
                                {explanation.category}
                            </span>
                        </div>

                        <p style={{ marginBottom: 'var(--space-lg)' }}>{explanation.explanation}</p>

                        <div style={{
                            padding: 'var(--space-md)',
                            background: 'var(--color-bg-tertiary)',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: 'var(--space-lg)'
                        }}>
                            <h4 style={{ marginBottom: 'var(--space-sm)' }}>Scores</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-sm)' }}>
                                <div>Overall: <strong>{Math.round(explanation.scores?.overall || 0)}</strong></div>
                                <div>Trust: <strong>{Math.round(explanation.scores?.trust || 0)}%</strong></div>
                                <div>Skills: <strong>{Math.round(explanation.scores?.skill_match || 0)}%</strong></div>
                                <div>GitHub: <strong>{Math.round(explanation.scores?.github || 0)}</strong></div>
                            </div>
                        </div>

                        <button
                            className="btn btn-secondary w-full"
                            onClick={() => setShowExplanation(null)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
