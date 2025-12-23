'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiMail, FiArrowLeft, FiCheck } from 'react-icons/fi';
import { authApi } from '@/lib/api';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await authApi.forgotPassword(email);
            setIsSubmitted(true);
            toast.success('Password reset instructions sent!');
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Failed to send reset email');
        } finally {
            setIsLoading(false);
        }
    };

    if (isSubmitted) {
        return (
            <main style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 'var(--space-xl)'
            }}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    style={{ width: '100%', maxWidth: '420px' }}
                >
                    <div className="card" style={{ padding: 'var(--space-2xl)', textAlign: 'center' }}>
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                            style={{
                                width: '80px',
                                height: '80px',
                                margin: '0 auto var(--space-lg)',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            <FiCheck size={40} color="white" />
                        </motion.div>

                        <h1 style={{
                            fontSize: '1.5rem',
                            marginBottom: 'var(--space-md)',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}>
                            Check Your Email
                        </h1>

                        <p className="text-secondary" style={{ marginBottom: 'var(--space-lg)' }}>
                            If an account exists for <strong style={{ color: 'var(--color-text)' }}>{email}</strong>,
                            you will receive password reset instructions.
                        </p>

                        <p className="text-secondary" style={{ fontSize: '0.875rem', marginBottom: 'var(--space-xl)' }}>
                            Check your inbox and spam folder. The link will expire in 30 minutes.
                        </p>

                        <Link href="/login" className="btn btn-primary w-full">
                            Back to Login
                        </Link>
                    </div>
                </motion.div>
            </main>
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
                            Forgot Password?
                        </h1>
                        <p className="text-secondary">
                            No worries! Enter your email and we'll send you reset instructions.
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        <div className="input-group" style={{ marginBottom: 'var(--space-lg)' }}>
                            <label className="input-label" htmlFor="email">Email Address</label>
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
                                    autoFocus
                                    style={{ paddingLeft: '40px', width: '100%' }}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full"
                            disabled={isLoading}
                            style={{ padding: 'var(--space-md)', marginBottom: 'var(--space-md)' }}
                        >
                            {isLoading ? (
                                <span className="spinner" />
                            ) : (
                                'Send Reset Instructions'
                            )}
                        </button>

                        <Link
                            href="/login"
                            className="btn btn-ghost w-full"
                            style={{ padding: 'var(--space-md)' }}
                        >
                            <FiArrowLeft style={{ marginRight: 'var(--space-xs)' }} />
                            Back to Login
                        </Link>
                    </form>
                </div>
            </motion.div>
        </main>
    );
}
