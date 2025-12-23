'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiLock, FiEye, FiEyeOff, FiCheck, FiX } from 'react-icons/fi';
import { authApi } from '@/lib/api';

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [tokenValid, setTokenValid] = useState(true);

    useEffect(() => {
        // Check if token exists
        if (!token) {
            setTokenValid(false);
            toast.error('Invalid reset link');
        }
    }, [token]);

    const getPasswordStrength = (password: string) => {
        if (password.length === 0) return { strength: 0, label: '', color: '' };
        if (password.length < 8) return { strength: 25, label: 'Too short', color: '#ef4444' };

        let strength = 0;
        if (password.length >= 8) strength += 25;
        if (password.length >= 12) strength += 25;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 25;
        if (/\d/.test(password)) strength += 15;
        if (/[^a-zA-Z0-9]/.test(password)) strength += 10;

        if (strength < 50) return { strength, label: 'Weak', color: '#ef4444' };
        if (strength < 75) return { strength, label: 'Good', color: '#f59e0b' };
        return { strength, label: 'Strong', color: '#10b981' };
    };

    const passwordStrength = getPasswordStrength(newPassword);
    const passwordsMatch = newPassword && confirmPassword && newPassword === confirmPassword;
    const canSubmit = token && newPassword.length >= 8 && passwordsMatch && !isLoading;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!token) {
            toast.error('Invalid reset token');
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        setIsLoading(true);

        try {
            await authApi.resetPassword(token, newPassword);
            toast.success('Password reset successfully!');
            setTimeout(() => {
                router.push('/login');
            }, 1500);
        } catch (error: any) {
            const message = error.response?.data?.detail || 'Failed to reset password';
            toast.error(message);

            if (message.includes('expired') || message.includes('invalid')) {
                setTokenValid(false);
            }
        } finally {
            setIsLoading(false);
        }
    };

    if (!tokenValid) {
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
                    style={{ width: '100%', maxWidth: '420px' }}
                >
                    <div className="card" style={{ padding: 'var(--space-2xl)', textAlign: 'center' }}>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            margin: '0 auto var(--space-lg)',
                            borderRadius: '50%',
                            background: 'rgba(239, 68, 68, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <FiX size={40} color="#ef4444" />
                        </div>

                        <h1 style={{
                            fontSize: '1.5rem',
                            marginBottom: 'var(--space-md)',
                            color: '#ef4444'
                        }}>
                            Invalid or Expired Link
                        </h1>

                        <p className="text-secondary" style={{ marginBottom: 'var(--space-xl)' }}>
                            This password reset link is invalid or has expired. Please request a new one.
                        </p>

                        <Link href="/forgot-password" className="btn btn-primary w-full" style={{ marginBottom: 'var(--space-sm)' }}>
                            Request New Link
                        </Link>

                        <Link href="/login" className="btn btn-ghost w-full">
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
                            Set New Password
                        </h1>
                        <p className="text-secondary">
                            Choose a strong password for your account
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        {/* New Password */}
                        <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                            <label className="input-label" htmlFor="newPassword">New Password</label>
                            <div style={{ position: 'relative' }}>
                                <FiLock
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
                                    id="newPassword"
                                    type={showPassword ? 'text' : 'password'}
                                    className="input"
                                    placeholder="Minimum 8 characters"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    autoFocus
                                    style={{ paddingLeft: '40px', paddingRight: '40px', width: '100%' }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        position: 'absolute',
                                        right: '12px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        color: 'var(--color-text-muted)',
                                        padding: '4px'
                                    }}
                                >
                                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                                </button>
                            </div>

                            {/* Password Strength Indicator */}
                            {newPassword && (
                                <div style={{ marginTop: 'var(--space-sm)' }}>
                                    <div style={{
                                        height: '4px',
                                        background: 'var(--color-bg-lighter)',
                                        borderRadius: '2px',
                                        overflow: 'hidden',
                                        marginBottom: 'var(--space-xs)'
                                    }}>
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${passwordStrength.strength}%` }}
                                            style={{
                                                height: '100%',
                                                background: passwordStrength.color,
                                                transition: 'all 0.3s ease'
                                            }}
                                        />
                                    </div>
                                    <p style={{
                                        fontSize: '0.75rem',
                                        color: passwordStrength.color,
                                        margin: 0
                                    }}>
                                        {passwordStrength.label}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div className="input-group" style={{ marginBottom: 'var(--space-lg)' }}>
                            <label className="input-label" htmlFor="confirmPassword">Confirm Password</label>
                            <div style={{ position: 'relative' }}>
                                <FiLock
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
                                    id="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    className="input"
                                    placeholder="Confirm your password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    style={{ paddingLeft: '40px', paddingRight: '40px', width: '100%' }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    style={{
                                        position: 'absolute',
                                        right: '12px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        color: 'var(--color-text-muted)',
                                        padding: '4px'
                                    }}
                                >
                                    {showConfirmPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                                </button>
                            </div>

                            {/* Password Match Indicator */}
                            {confirmPassword && (
                                <p style={{
                                    fontSize: '0.75rem',
                                    color: passwordsMatch ? '#10b981' : '#ef4444',
                                    marginTop: 'var(--space-xs)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 'var(--space-xs)'
                                }}>
                                    {passwordsMatch ? (
                                        <><FiCheck size={14} /> Passwords match</>
                                    ) : (
                                        <><FiX size={14} /> Passwords do not match</>
                                    )}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full"
                            disabled={!canSubmit}
                            style={{ padding: 'var(--space-md)' }}
                        >
                            {isLoading ? (
                                <span className="spinner" />
                            ) : (
                                'Reset Password'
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
                            Remember your password?{' '}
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

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>}>
            <ResetPasswordForm />
        </Suspense>
    );
}
