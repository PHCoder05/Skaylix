'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import PasswordInput from '@/components/auth/PasswordInput';

export default function LoginPage() {
    const router = useRouter();
    const setAuth = useAuthStore((state) => state.setAuth);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await authApi.login(email, password);
            const { access_token } = response.data;

            // Get user info
            localStorage.setItem('token', access_token);
            const userResponse = await authApi.getMe();

            setAuth(access_token, userResponse.data);
            toast.success('Welcome back!');
            router.push('/dashboard');
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Login failed');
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
                style={{ width: '100%', maxWidth: '420px' }}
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
                            Welcome back
                        </h1>
                        <p className="text-secondary">
                            Sign in to your account to continue
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                            <label className="input-label" htmlFor="email">Email</label>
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
                                    type="email"
                                    className="input"
                                    placeholder="you@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    style={{ paddingLeft: '40px', width: '100%' }}
                                />
                            </div>
                        </div>

                        <div className="input-group" style={{ marginBottom: 'var(--space-lg)' }}>
                            <label className="input-label" htmlFor="password">Password</label>
                            <PasswordInput
                                id="password"
                                name="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                icon={<FiLock size={18} />}
                                autoComplete="current-password"
                            />
                            <div style={{ textAlign: 'right', marginTop: 'var(--space-xs)' }}>
                                <Link
                                    href="/forgot-password"
                                    style={{
                                        fontSize: '0.875rem',
                                        color: 'var(--color-primary-light)',
                                        textDecoration: 'none'
                                    }}
                                >
                                    Forgot password?
                                </Link>
                            </div>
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
                                <>Sign In <FiArrowRight /></>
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
                            Don't have an account?{' '}
                            <Link
                                href="/register"
                                style={{ color: 'var(--color-primary-light)' }}
                            >
                                Register your company
                            </Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </main>
    );
}
