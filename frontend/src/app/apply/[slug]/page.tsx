'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiSend, FiCheck, FiGithub, FiUser, FiMail, FiPhone } from 'react-icons/fi';
import { publicApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function PublicApplyPage() {
    const params = useParams();
    const slug = params.slug as string;

    const [job, setJob] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        github_username: '',
    });

    useEffect(() => {
        loadJob();
    }, [slug]);

    const loadJob = async () => {
        try {
            const response = await publicApi.getJob(slug);
            setJob(response.data);
        } catch (error) {
            toast.error('Job not found or no longer accepting applications');
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            await publicApi.apply(slug, formData);
            setIsSubmitted(true);
            toast.success('Application submitted!');
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Failed to submit application');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div className="spinner" />
            </div>
        );
    }

    if (!job) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: 'var(--space-xl)'
            }}>
                <div>
                    <h1>Job Not Found</h1>
                    <p className="text-secondary">
                        This job is no longer available or the link is invalid.
                    </p>
                </div>
            </div>
        );
    }

    if (isSubmitted) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: 'var(--space-xl)'
            }}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <div style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--color-success)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto var(--space-lg)'
                    }}>
                        <FiCheck size={40} color="white" />
                    </div>
                    <h1>Application Submitted!</h1>
                    <p className="text-secondary" style={{ marginTop: 'var(--space-md)' }}>
                        Thank you for applying to <strong>{job.title}</strong> at{' '}
                        <strong>{job.organization.name}</strong>.
                    </p>
                    <p className="text-muted" style={{ marginTop: 'var(--space-sm)' }}>
                        We'll review your application and get back to you soon.
                    </p>
                </motion.div>
            </div>
        );
    }

    return (
        <main style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--space-xl)'
        }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                style={{ width: '100%', maxWidth: '500px' }}
            >
                <div className="card" style={{ padding: 'var(--space-2xl)' }}>
                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: 'var(--space-xl)' }}>
                        <span className="badge badge-success" style={{ marginBottom: 'var(--space-md)' }}>
                            Now Hiring
                        </span>
                        <h1 style={{ fontSize: '1.75rem', marginBottom: 'var(--space-sm)' }}>
                            {job.title}
                        </h1>
                        <p className="text-secondary">
                            at {job.organization.name}
                        </p>
                    </div>

                    {/* Job Description */}
                    <div style={{
                        padding: 'var(--space-md)',
                        background: 'var(--color-bg-tertiary)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: 'var(--space-xl)'
                    }}>
                        <p style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>
                            {job.description}
                        </p>
                        {job.skills.length > 0 && (
                            <div style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: 'var(--space-xs)',
                                marginTop: 'var(--space-md)'
                            }}>
                                {job.skills.map((skill: string) => (
                                    <span key={skill} className="badge badge-primary">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Apply Form */}
                    <form onSubmit={handleSubmit}>
                        <h3 style={{
                            fontSize: '0.875rem',
                            color: 'var(--color-text-muted)',
                            marginBottom: 'var(--space-md)',
                            textTransform: 'uppercase'
                        }}>
                            Quick Apply (under 60 seconds)
                        </h3>

                        <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                            <label className="input-label" htmlFor="name">Full Name *</label>
                            <div style={{ position: 'relative' }}>
                                <FiUser
                                    size={18}
                                    style={{
                                        position: 'absolute',
                                        left: '12px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: 'var(--color-text-muted)'
                                    }}
                                />
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    className="input"
                                    placeholder="Jane Doe"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    style={{ paddingLeft: '40px', width: '100%' }}
                                />
                            </div>
                        </div>

                        <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                            <label className="input-label" htmlFor="email">Email *</label>
                            <div style={{ position: 'relative' }}>
                                <FiMail
                                    size={18}
                                    style={{
                                        position: 'absolute',
                                        left: '12px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: 'var(--color-text-muted)'
                                    }}
                                />
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    className="input"
                                    placeholder="jane@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    style={{ paddingLeft: '40px', width: '100%' }}
                                />
                            </div>
                        </div>

                        <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                            <label className="input-label" htmlFor="phone">Phone (optional)</label>
                            <div style={{ position: 'relative' }}>
                                <FiPhone
                                    size={18}
                                    style={{
                                        position: 'absolute',
                                        left: '12px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: 'var(--color-text-muted)'
                                    }}
                                />
                                <input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    className="input"
                                    placeholder="+1 234 567 8900"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    style={{ paddingLeft: '40px', width: '100%' }}
                                />
                            </div>
                        </div>

                        <div className="input-group" style={{ marginBottom: 'var(--space-xl)' }}>
                            <label className="input-label" htmlFor="github_username">
                                GitHub Username {job.organization.settings.github_mandatory ? '*' : '(optional)'}
                            </label>
                            <div style={{ position: 'relative' }}>
                                <FiGithub
                                    size={18}
                                    style={{
                                        position: 'absolute',
                                        left: '12px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: 'var(--color-text-muted)'
                                    }}
                                />
                                <input
                                    id="github_username"
                                    name="github_username"
                                    type="text"
                                    className="input"
                                    placeholder="janedoe"
                                    value={formData.github_username}
                                    onChange={handleChange}
                                    required={job.organization.settings.github_mandatory}
                                    style={{ paddingLeft: '40px', width: '100%' }}
                                />
                            </div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                                💡 Adding your GitHub helps us understand your skills better
                            </span>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full"
                            disabled={isSubmitting}
                            style={{ padding: 'var(--space-md)' }}
                        >
                            {isSubmitting ? (
                                <span className="spinner" />
                            ) : (
                                <>Submit Application <FiSend /></>
                            )}
                        </button>
                    </form>

                    <p style={{
                        marginTop: 'var(--space-lg)',
                        fontSize: '0.75rem',
                        color: 'var(--color-text-muted)',
                        textAlign: 'center'
                    }}>
                        By applying, you agree to our Privacy Policy
                    </p>
                </div>

                <p style={{
                    marginTop: 'var(--space-lg)',
                    textAlign: 'center',
                    fontSize: '0.875rem',
                    color: 'var(--color-text-muted)'
                }}>
                    Powered by <span className="text-gradient" style={{ fontWeight: 600 }}>Skaylix</span>
                </p>
            </motion.div>
        </main>
    );
}
