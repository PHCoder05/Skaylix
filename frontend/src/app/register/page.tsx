'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiHome, FiArrowRight } from 'react-icons/fi';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import PasswordInput from '@/components/auth/PasswordInput';
import PasswordStrengthIndicator from '@/components/auth/PasswordStrengthIndicator';

export default function RegisterPage() {
    const router = useRouter();
    const setAuth = useAuthStore((state) => state.setAuth);

    const [formData, setFormData] = useState({
        organization_name: '',
        organization_slug: '',
        admin_name: '',
        admin_email: '',
        admin_password: '',
    });
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));

        // Auto-generate slug from org name
        if (name === 'organization_name') {
            const slug = value
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            setFormData((prev) => ({ ...prev, organization_slug: slug }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate password confirmation
        if (formData.admin_password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        setIsLoading(true);

        try {
            const response = await authApi.register(formData);
            const { access_token, organization } = response.data;

            // Get user info
            localStorage.setItem('token', access_token);
            const userResponse = await authApi.getMe();

            setAuth(access_token, userResponse.data);
            toast.success(`Welcome to Skaylix, ${organization.name}!`);
            router.push('/dashboard');
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Registration failed');
        } finally {
            setIsLoading(false);
        }
    };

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
                style={{ width: '100%', maxWidth: '480px' }}
            >
                <div className="card" style={{ padding: 'var(--space-2xl)' }}>
                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: 'var(--space-xl)' }}>
                        <Link href="/" className="nav-brand" style={{ fontSize: '2rem' }}>
                            Skaylix
                        </Link>
                        <h1 style={{
                            fontSize: '1.5rem',
                            marginTop: 'var(--space-lg)',
                            marginBottom: 'var(--space-sm)'
                        }}>
                            Create your account
                        </h1>
                        <p className="text-secondary">
                            Start hiring smarter with AI
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        {/* Organization Section */}
                        <h3 style={{
                            fontSize: '0.875rem',
                            color: 'var(--color-text-muted)',
                            marginBottom: 'var(--space-md)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>
                            Organization
                        </h3>

                        <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                            <label className="input-label" htmlFor="organization_name">Company Name</label>
                            <div style={{ position: 'relative' }}>
                                <FiHome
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
                                    id="organization_name"
                                    name="organization_name"
                                    type="text"
                                    className="input"
                                    placeholder="Acme Inc"
                                    value={formData.organization_name}
                                    onChange={handleChange}
                                    required
                                    style={{ paddingLeft: '40px', width: '100%' }}
                                />
                            </div>
                        </div>

                        <div className="input-group" style={{ marginBottom: 'var(--space-lg)' }}>
                            <label className="input-label" htmlFor="organization_slug">URL Slug</label>
                            <input
                                id="organization_slug"
                                name="organization_slug"
                                type="text"
                                className="input"
                                placeholder="acme-inc"
                                value={formData.organization_slug}
                                onChange={handleChange}
                                required
                                pattern="[a-z0-9\-]+"
                                title="Only lowercase letters, numbers, and hyphens allowed"
                                style={{ width: '100%' }}
                            />
                            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                                skaylix.com/jobs/{formData.organization_slug || 'your-company'}
                            </span>
                        </div>

                        {/* Admin Section */}
                        <h3 style={{
                            fontSize: '0.875rem',
                            color: 'var(--color-text-muted)',
                            marginBottom: 'var(--space-md)',
                            marginTop: 'var(--space-lg)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>
                            Admin Account
                        </h3>

                        <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                            <label className="input-label" htmlFor="admin_name">Your Name</label>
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
                                    id="admin_name"
                                    name="admin_name"
                                    type="text"
                                    className="input"
                                    placeholder="John Doe"
                                    value={formData.admin_name}
                                    onChange={handleChange}
                                    required
                                    style={{ paddingLeft: '40px', width: '100%' }}
                                />
                            </div>
                        </div>

                        <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                            <label className="input-label" htmlFor="admin_email">Email</label>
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
                                    id="admin_email"
                                    name="admin_email"
                                    type="email"
                                    className="input"
                                    placeholder="john@acme.com"
                                    value={formData.admin_email}
                                    onChange={handleChange}
                                    required
                                    style={{ paddingLeft: '40px', width: '100%' }}
                                />
                            </div>
                        </div>

                        <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                            <label className="input-label" htmlFor="admin_password">Password</label>
                            <PasswordInput
                                id="admin_password"
                                name="admin_password"
                                value={formData.admin_password}
                                onChange={handleChange}
                                placeholder="Min 8 characters"
                                required
                                icon={<FiLock size={18} />}
                                autoComplete="new-password"
                            />
                            <PasswordStrengthIndicator password={formData.admin_password} />
                        </div>

                        <div className="input-group" style={{ marginBottom: 'var(--space-xl)' }}>
                            <label className="input-label" htmlFor="confirm_password">Confirm Password</label>
                            <PasswordInput
                                id="confirm_password"
                                name="confirm_password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Re-enter password"
                                required
                                icon={<FiLock size={18} />}
                                autoComplete="new-password"
                            />
                            {confirmPassword && formData.admin_password !== confirmPassword && (
                                <div style={{
                                    marginTop: 'var(--space-xs)',
                                    fontSize: '0.75rem',
                                    color: '#ef4444'
                                }}>
                                    Passwords do not match
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full"
                            disabled={isLoading}
                            style={{ padding: 'var(--space-md)' }}
                        >
                            {isLoading ? (
                                <span className="spinner" />
                            ) : (
                                <>Create Account <FiArrowRight /></>
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <div style={{
                        marginTop: 'var(--space-xl)',
                        textAlign: 'center',
                        paddingTop: 'var(--space-lg)',
                        borderTop: '1px solid var(--color-border)'
                    }}>
                        <p className="text-secondary">
                            Already have an account?{' '}
                            <Link
                                href="/login"
                                style={{ color: 'var(--color-primary-light)' }}
                            >
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </main>
    );
}
