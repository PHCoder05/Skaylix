'use client';

import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

interface PasswordInputProps {
    id: string;
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    required?: boolean;
    icon?: React.ReactNode;
    autoComplete?: string;
}

export default function PasswordInput({
    id,
    name,
    value,
    onChange,
    placeholder = '••••••••',
    required = false,
    icon,
    autoComplete = 'current-password'
}: PasswordInputProps) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div style={{ position: 'relative' }}>
            {icon && (
                <div style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-muted)',
                    pointerEvents: 'none',
                    zIndex: 1
                }}>
                    {icon}
                </div>
            )}

            <input
                id={id}
                name={name}
                type={showPassword ? 'text' : 'password'}
                className="input"
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
                autoComplete={autoComplete}
                style={{
                    paddingLeft: icon ? '40px' : '12px',
                    paddingRight: '40px',
                    width: '100%'
                }}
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
                    padding: '4px',
                    cursor: 'pointer',
                    color: 'var(--color-text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'color 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-text)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-muted)'}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
            </button>
        </div>
    );
}
