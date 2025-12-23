'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiArrowRight, FiMic, FiSearch, FiUsers, FiZap } from 'react-icons/fi';

export default function HomePage() {
    return (
        <main style={{ minHeight: '100vh' }}>
            {/* Navigation */}
            <nav className="nav">
                <div className="nav-brand">Skaylix</div>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 'var(--space-md)' }}>
                    <Link href="/login" className="btn btn-ghost">Login</Link>
                    <Link href="/register" className="btn btn-primary">Get Started</Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section style={{
                padding: 'var(--space-3xl) var(--space-xl)',
                textAlign: 'center',
                maxWidth: '900px',
                margin: '0 auto'
            }}>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <span className="badge badge-primary" style={{ marginBottom: 'var(--space-lg)' }}>
                        <FiZap /> AI-Powered Hiring
                    </span>

                    <h1 style={{
                        fontSize: '3.5rem',
                        marginBottom: 'var(--space-lg)',
                        lineHeight: 1.1
                    }}>
                        Hire <span className="text-gradient">Smarter</span>,<br />
                        Not Harder
                    </h1>

                    <p style={{
                        fontSize: '1.25rem',
                        color: 'var(--color-text-secondary)',
                        marginBottom: 'var(--space-xl)',
                        lineHeight: 1.6
                    }}>
                        Transform your hiring with AI-powered talent intelligence.
                        Voice-driven job creation, smart candidate scoring, and
                        semantic talent search — all in one platform.
                    </p>

                    <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'center' }}>
                        <Link href="/register" className="btn btn-primary btn-lg">
                            Start Free Trial <FiArrowRight />
                        </Link>
                        <Link href="/demo" className="btn btn-secondary btn-lg">
                            Watch Demo
                        </Link>
                    </div>
                </motion.div>
            </section>

            {/* Features Grid */}
            <section style={{
                padding: 'var(--space-3xl) var(--space-xl)',
                maxWidth: '1200px',
                margin: '0 auto'
            }}>
                <h2 style={{ textAlign: 'center', marginBottom: 'var(--space-2xl)' }}>
                    Why <span className="text-gradient">Skaylix</span>?
                </h2>

                <div className="grid grid-3">
                    <motion.div
                        className="card card-glow"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                    >
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: 'var(--radius-md)',
                            background: 'rgba(99, 102, 241, 0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 'var(--space-md)'
                        }}>
                            <FiMic size={24} color="var(--color-primary-light)" />
                        </div>
                        <h3 style={{ marginBottom: 'var(--space-sm)' }}>Voice Job Creation</h3>
                        <p className="text-secondary">
                            Just speak your requirements. AI creates the perfect job posting
                            with skills, scoring weights, and categories — in seconds.
                        </p>
                    </motion.div>

                    <motion.div
                        className="card card-glow"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: 'var(--radius-md)',
                            background: 'rgba(6, 182, 212, 0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 'var(--space-md)'
                        }}>
                            <FiUsers size={24} color="var(--color-secondary-light)" />
                        </div>
                        <h3 style={{ marginBottom: 'var(--space-sm)' }}>AI Candidate Scoring</h3>
                        <p className="text-secondary">
                            Automatic GitHub analysis, resume parsing, and trust scoring.
                            Candidates are ranked and categorized — zero manual screening.
                        </p>
                    </motion.div>

                    <motion.div
                        className="card card-glow"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: 'var(--radius-md)',
                            background: 'rgba(244, 114, 182, 0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 'var(--space-md)'
                        }}>
                            <FiSearch size={24} color="var(--color-accent-light)" />
                        </div>
                        <h3 style={{ marginBottom: 'var(--space-sm)' }}>Semantic Talent Search</h3>
                        <p className="text-secondary">
                            Search your talent pool naturally. "React freshers with good GitHub"
                            finds exactly who you need from past applicants.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Stats Section */}
            <section style={{
                padding: 'var(--space-3xl) var(--space-xl)',
                background: 'var(--color-bg-secondary)',
                borderTop: '1px solid var(--color-border)',
                borderBottom: '1px solid var(--color-border)'
            }}>
                <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                    <div className="grid grid-4" style={{ textAlign: 'center' }}>
                        <div className="stat-card">
                            <div className="stat-value">90%</div>
                            <div className="stat-label">Faster Screening</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">60s</div>
                            <div className="stat-label">Candidate Apply Time</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">3x</div>
                            <div className="stat-label">Better Quality Hires</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">0</div>
                            <div className="stat-label">Manual Filtering</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section style={{
                padding: 'var(--space-3xl) var(--space-xl)',
                textAlign: 'center'
            }}>
                <h2 style={{ marginBottom: 'var(--space-md)' }}>
                    Ready to transform your hiring?
                </h2>
                <p className="text-secondary" style={{ marginBottom: 'var(--space-xl)' }}>
                    Join forward-thinking companies using AI to find the best talent.
                </p>
                <Link href="/register" className="btn btn-primary btn-lg">
                    Get Started Free <FiArrowRight />
                </Link>
            </section>

            {/* Footer */}
            <footer style={{
                padding: 'var(--space-xl)',
                borderTop: '1px solid var(--color-border)',
                textAlign: 'center',
                color: 'var(--color-text-muted)'
            }}>
                <p>© 2024 Skaylix. Where Skills Speak for Themselves.</p>
            </footer>
        </main>
    );
}
