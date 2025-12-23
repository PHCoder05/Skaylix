'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiUser, FiGithub, FiBriefcase } from 'react-icons/fi';
import { aiApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function TalentSearchPage() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        setIsSearching(true);
        try {
            const response = await aiApi.talentSearch(query.trim());
            setResults(response.data);
            if (response.data.length === 0) {
                toast('No candidates found matching your search');
            }
        } catch (error) {
            toast.error('Search failed');
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <div>
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Talent Search</h1>
                    <p className="text-secondary">
                        Search your talent pool using natural language
                    </p>
                </div>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} style={{ marginBottom: 'var(--space-xl)' }}>
                <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <FiSearch
                            size={20}
                            style={{
                                position: 'absolute',
                                left: '16px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                color: 'var(--color-text-muted)'
                            }}
                        />
                        <input
                            type="text"
                            className="input"
                            placeholder='Try "backend node intern" or "react with good github"'
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            style={{
                                paddingLeft: '48px',
                                width: '100%',
                                fontSize: '1rem',
                                padding: 'var(--space-md) var(--space-md) var(--space-md) 48px'
                            }}
                        />
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary btn-lg"
                        disabled={isSearching || !query.trim()}
                    >
                        {isSearching ? <span className="spinner" /> : 'Search'}
                    </button>
                </div>
            </form>

            {/* Example Searches */}
            {results.length === 0 && !isSearching && (
                <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
                    <h3 style={{ marginBottom: 'var(--space-md)' }}>Example Searches</h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                        {[
                            'backend node intern',
                            'strong logic freshers',
                            'react with good github',
                            'python developer',
                            'full stack javascript'
                        ].map((example) => (
                            <button
                                key={example}
                                className="badge badge-primary"
                                style={{ cursor: 'pointer', fontSize: '0.875rem', padding: 'var(--space-sm) var(--space-md)' }}
                                onClick={() => {
                                    setQuery(example);
                                }}
                            >
                                {example}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Results */}
            {isSearching ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="skeleton" style={{ height: '120px' }} />
                    ))}
                </div>
            ) : results.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                    <p className="text-muted">
                        Found {results.length} candidates matching "{query}"
                    </p>

                    {results.map((result, index) => (
                        <motion.div
                            key={result.candidate.id}
                            className="card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                        >
                            <div style={{ display: 'flex', gap: 'var(--space-lg)' }}>
                                {/* Avatar */}
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    borderRadius: 'var(--radius-full)',
                                    background: 'var(--gradient-primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    fontWeight: 600,
                                    fontSize: '1.25rem'
                                }}>
                                    {result.candidate.name?.charAt(0) || <FiUser />}
                                </div>

                                {/* Info */}
                                <div style={{ flex: 1 }}>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'flex-start'
                                    }}>
                                        <div>
                                            <h3 style={{ fontWeight: 600 }}>{result.candidate.name}</h3>
                                            <p className="text-muted" style={{ fontSize: '0.875rem' }}>
                                                {result.candidate.email}
                                            </p>
                                        </div>
                                        <div style={{
                                            padding: 'var(--space-xs) var(--space-sm)',
                                            background: 'var(--gradient-primary)',
                                            borderRadius: 'var(--radius-md)',
                                            color: 'white',
                                            fontSize: '0.875rem',
                                            fontWeight: 600
                                        }}>
                                            {Math.round(result.relevance_score * 100)}% Match
                                        </div>
                                    </div>

                                    {/* GitHub */}
                                    {result.candidate.github_username && (
                                        <a
                                            href={`https://github.com/${result.candidate.github_username}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: 'var(--space-xs)',
                                                marginTop: 'var(--space-sm)',
                                                color: 'var(--color-primary-light)',
                                                fontSize: '0.875rem'
                                            }}
                                        >
                                            <FiGithub /> {result.candidate.github_username}
                                        </a>
                                    )}

                                    {/* Matching Skills */}
                                    {result.matching_skills.length > 0 && (
                                        <div style={{ marginTop: 'var(--space-md)' }}>
                                            <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                Matching Skills:
                                            </span>
                                            <div style={{ display: 'flex', gap: 'var(--space-xs)', marginTop: 'var(--space-xs)' }}>
                                                {result.matching_skills.map((skill: string) => (
                                                    <span key={skill} className="badge badge-success">
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Jobs Applied */}
                                    {result.jobs_applied.length > 0 && (
                                        <div style={{ marginTop: 'var(--space-md)' }}>
                                            <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                <FiBriefcase style={{ verticalAlign: 'middle' }} /> Applied to:
                                            </span>
                                            <div style={{ display: 'flex', gap: 'var(--space-xs)', marginTop: 'var(--space-xs)' }}>
                                                {result.jobs_applied.map((job: string, i: number) => (
                                                    <span key={i} className="badge badge-info">
                                                        {job}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            ) : null}
        </div>
    );
}
