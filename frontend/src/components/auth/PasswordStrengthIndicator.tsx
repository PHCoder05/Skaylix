'use client';

import { useState, useMemo } from 'react';
import { FiCheck, FiX } from 'react-icons/fi';

interface PasswordStrengthIndicatorProps {
    password: string;
    showRequirements?: boolean;
}

interface PasswordRequirement {
    label: string;
    test: (password: string) => boolean;
}

const requirements: PasswordRequirement[] = [
    { label: 'At least 8 characters', test: (pwd) => pwd.length >= 8 },
    { label: 'One uppercase letter', test: (pwd) => /[A-Z]/.test(pwd) },
    { label: 'One lowercase letter', test: (pwd) => /[a-z]/.test(pwd) },
    { label: 'One number', test: (pwd) => /\d/.test(pwd) },
    { label: 'One special character', test: (pwd) => /[!@#$%^&*(),.?":{}|<>]/.test(pwd) },
];

export default function PasswordStrengthIndicator({
    password,
    showRequirements = true
}: PasswordStrengthIndicatorProps) {

    const strength = useMemo(() => {
        if (!password) return { level: 0, label: '', color: '' };

        const passedRequirements = requirements.filter(req => req.test(password)).length;
        const percentage = (passedRequirements / requirements.length) * 100;

        if (percentage === 100) {
            return { level: 4, label: 'Strong', color: '#10b981' }; // green
        } else if (percentage >= 80) {
            return { level: 3, label: 'Good', color: '#3b82f6' }; // blue
        } else if (percentage >= 60) {
            return { level: 2, label: 'Fair', color: '#f59e0b' }; // orange
        } else {
            return { level: 1, label: 'Weak', color: '#ef4444' }; // red
        }
    }, [password]);

    if (!password) return null;

    return (
        <div style={{ marginTop: 'var(--space-sm)' }}>
            {/* Strength Meter */}
            <div style={{ marginBottom: 'var(--space-sm)' }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 'var(--space-xs)'
                }}>
                    <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        color: strength.color
                    }}>
                        Password Strength: {strength.label}
                    </span>
                </div>

                <div style={{
                    height: '4px',
                    backgroundColor: 'var(--color-border)',
                    borderRadius: '2px',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        height: '100%',
                        width: `${(strength.level / 4) * 100}%`,
                        backgroundColor: strength.color,
                        transition: 'all 0.3s ease'
                    }} />
                </div>
            </div>

            {/* Requirements Checklist */}
            {showRequirements && (
                <div style={{
                    marginTop: 'var(--space-md)',
                    padding: 'var(--space-sm)',
                    backgroundColor: 'var(--color-surface)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)'
                }}>
                    <div style={{
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        marginBottom: 'var(--space-xs)',
                        color: 'var(--color-text-secondary)'
                    }}>
                        Password requirements:
                    </div>
                    {requirements.map((req, index) => {
                        const passed = req.test(password);
                        return (
                            <div
                                key={index}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 'var(--space-xs)',
                                    fontSize: '0.75rem',
                                    marginTop: 'var(--space-2xs)',
                                    color: passed ? '#10b981' : 'var(--color-text-muted)'
                                }}
                            >
                                {passed ? (
                                    <FiCheck size={14} style={{ flexShrink: 0 }} />
                                ) : (
                                    <FiX size={14} style={{ flexShrink: 0, opacity: 0.5 }} />
                                )}
                                <span>{req.label}</span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
