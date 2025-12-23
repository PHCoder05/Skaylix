'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiMic, FiMicOff, FiCheck, FiEdit, FiRefreshCw } from 'react-icons/fi';
import { jobsApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function VoiceCreatePage() {
    const router = useRouter();
    const [isRecording, setIsRecording] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [jobPreview, setJobPreview] = useState<any>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isConfirming, setIsConfirming] = useState(false);

    const startRecording = () => {
        // Check for browser support
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            toast.error('Speech recognition not supported in this browser');
            return;
        }

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();

        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            setIsRecording(true);
            setTranscript('');
            toast.success('Listening... Speak your job requirements');
        };

        recognition.onresult = (event: any) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }
            if (finalTranscript) {
                setTranscript((prev) => prev + ' ' + finalTranscript);
            }
        };

        recognition.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error);
            setIsRecording(false);
            toast.error('Failed to recognize speech');
        };

        recognition.onend = () => {
            setIsRecording(false);
        };

        recognition.start();

        // Store reference to stop later
        (window as any).currentRecognition = recognition;
    };

    const stopRecording = () => {
        if ((window as any).currentRecognition) {
            (window as any).currentRecognition.stop();
        }
        setIsRecording(false);

        if (transcript.trim()) {
            processTranscript();
        }
    };

    const processTranscript = async () => {
        if (!transcript.trim()) {
            toast.error('Please speak your job requirements first');
            return;
        }

        setIsProcessing(true);
        try {
            // For demo, create a mock preview
            // In production, this would call an AI service
            const mockPreview = {
                title: extractTitle(transcript),
                description: transcript.trim(),
                skills: extractSkills(transcript),
                scoring_weights: {
                    github: transcript.toLowerCase().includes('github') ? 0.4 : 0.3,
                    resume: 0.2,
                    skills: 0.3,
                    logic: 0.2
                }
            };

            setJobPreview(mockPreview);
            toast.success('Job preview generated!');
        } catch (error) {
            toast.error('Failed to process transcript');
        } finally {
            setIsProcessing(false);
        }
    };

    const extractTitle = (text: string): string => {
        const lowerText = text.toLowerCase();

        if (lowerText.includes('backend') || lowerText.includes('node')) {
            return 'Backend Developer';
        }
        if (lowerText.includes('frontend') || lowerText.includes('react')) {
            return 'Frontend Developer';
        }
        if (lowerText.includes('fullstack') || lowerText.includes('full stack')) {
            return 'Full Stack Developer';
        }
        if (lowerText.includes('intern')) {
            return 'Software Development Intern';
        }

        return 'Software Developer';
    };

    const extractSkills = (text: string): any[] => {
        const skillWords = [
            'javascript', 'typescript', 'python', 'java', 'node', 'react',
            'angular', 'vue', 'mongodb', 'sql', 'postgres', 'aws', 'docker',
            'kubernetes', 'git', 'github', 'css', 'html'
        ];

        const found: any[] = [];
        const lowerText = text.toLowerCase();

        skillWords.forEach((skill) => {
            if (lowerText.includes(skill)) {
                found.push({
                    name: skill.charAt(0).toUpperCase() + skill.slice(1),
                    weight: lowerText.includes('important') || lowerText.includes('must') ? 0.8 : 0.5,
                    required: lowerText.includes('must') || lowerText.includes('required')
                });
            }
        });

        return found;
    };

    const confirmJob = async () => {
        if (!jobPreview) return;

        setIsConfirming(true);
        try {
            const response = await jobsApi.create({
                title: jobPreview.title,
                description: jobPreview.description,
                skills: jobPreview.skills,
                status: 'open'
            });

            toast.success('Job created successfully!');
            router.push(`/dashboard/jobs/${response.data.id}`);
        } catch (error) {
            toast.error('Failed to create job');
        } finally {
            setIsConfirming(false);
        }
    };

    const reset = () => {
        setTranscript('');
        setJobPreview(null);
    };

    return (
        <div>
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Voice Job Creation</h1>
                    <p className="text-secondary">
                        Speak your job requirements — AI creates the posting
                    </p>
                </div>
            </div>

            <div style={{ maxWidth: '700px', margin: '0 auto' }}>
                {/* Recording Section */}
                {!jobPreview && (
                    <motion.div
                        className="card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{ textAlign: 'center', padding: 'var(--space-3xl)' }}
                    >
                        <h2 style={{ marginBottom: 'var(--space-lg)' }}>
                            {isRecording ? '🎙️ Listening...' : '🎤 Ready to Record'}
                        </h2>

                        <p className="text-secondary" style={{ marginBottom: 'var(--space-xl)' }}>
                            {isRecording
                                ? 'Speak your job requirements clearly. Click again to stop.'
                                : 'Click the microphone and describe the job you want to create.'}
                        </p>

                        {/* Mic Button */}
                        <motion.button
                            className={`mic-button ${isRecording ? 'recording' : ''}`}
                            onClick={isRecording ? stopRecording : startRecording}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            style={{ margin: '0 auto var(--space-xl)' }}
                        >
                            {isRecording ? (
                                <FiMicOff size={48} />
                            ) : (
                                <FiMic size={48} />
                            )}
                        </motion.button>

                        {/* Transcript */}
                        {transcript && (
                            <div style={{
                                padding: 'var(--space-lg)',
                                background: 'var(--color-bg-tertiary)',
                                borderRadius: 'var(--radius-md)',
                                textAlign: 'left',
                                marginTop: 'var(--space-xl)'
                            }}>
                                <h4 style={{ marginBottom: 'var(--space-sm)', color: 'var(--color-text-muted)' }}>
                                    Transcript:
                                </h4>
                                <p>{transcript}</p>
                            </div>
                        )}

                        {/* Process Button */}
                        {transcript && !isRecording && (
                            <button
                                className="btn btn-primary mt-lg"
                                onClick={processTranscript}
                                disabled={isProcessing}
                            >
                                {isProcessing ? (
                                    <span className="spinner" />
                                ) : (
                                    <>Generate Job Preview</>
                                )}
                            </button>
                        )}

                        {/* Example prompts */}
                        <div style={{ marginTop: 'var(--space-xl)' }}>
                            <p className="text-muted" style={{ fontSize: '0.875rem', marginBottom: 'var(--space-sm)' }}>
                                Try saying:
                            </p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                                <span className="badge badge-info" style={{ fontSize: '0.75rem' }}>
                                    "I need a backend developer with Node.js experience, GitHub is important"
                                </span>
                                <span className="badge badge-info" style={{ fontSize: '0.75rem' }}>
                                    "Looking for React intern, fresher okay, must know Git"
                                </span>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Job Preview */}
                {jobPreview && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: 'var(--space-lg)'
                            }}>
                                <h2>Job Preview</h2>
                                <button className="btn btn-ghost" onClick={reset}>
                                    <FiRefreshCw /> Start Over
                                </button>
                            </div>

                            {/* Title */}
                            <div style={{ marginBottom: 'var(--space-lg)' }}>
                                <label className="input-label">Job Title</label>
                                <input
                                    type="text"
                                    className="input w-full"
                                    value={jobPreview.title}
                                    onChange={(e) => setJobPreview({ ...jobPreview, title: e.target.value })}
                                />
                            </div>

                            {/* Description */}
                            <div style={{ marginBottom: 'var(--space-lg)' }}>
                                <label className="input-label">Description</label>
                                <textarea
                                    className="input w-full"
                                    rows={4}
                                    value={jobPreview.description}
                                    onChange={(e) => setJobPreview({ ...jobPreview, description: e.target.value })}
                                    style={{ resize: 'vertical' }}
                                />
                            </div>

                            {/* Skills */}
                            <div style={{ marginBottom: 'var(--space-lg)' }}>
                                <label className="input-label">Detected Skills</label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)', marginTop: 'var(--space-sm)' }}>
                                    {jobPreview.skills.length > 0 ? (
                                        jobPreview.skills.map((skill: any, index: number) => (
                                            <span key={index} className="badge badge-primary">
                                                {skill.name} {skill.required && '(Required)'}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-muted">No specific skills detected</span>
                                    )}
                                </div>
                            </div>

                            {/* Scoring Weights */}
                            <div style={{ marginBottom: 'var(--space-lg)' }}>
                                <label className="input-label">AI Scoring Weights</label>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(2, 1fr)',
                                    gap: 'var(--space-md)',
                                    marginTop: 'var(--space-sm)'
                                }}>
                                    {Object.entries(jobPreview.scoring_weights).map(([key, value]: [string, any]) => (
                                        <div key={key} style={{
                                            padding: 'var(--space-sm)',
                                            background: 'var(--color-bg-tertiary)',
                                            borderRadius: 'var(--radius-sm)'
                                        }}>
                                            <span style={{ textTransform: 'capitalize' }}>{key}:</span>
                                            <strong style={{ marginLeft: 'var(--space-sm)' }}>
                                                {Math.round(value * 100)}%
                                            </strong>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Confirm Button */}
                        <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                            <button
                                className="btn btn-primary btn-lg"
                                style={{ flex: 1 }}
                                onClick={confirmJob}
                                disabled={isConfirming}
                            >
                                {isConfirming ? (
                                    <span className="spinner" />
                                ) : (
                                    <><FiCheck /> Confirm & Create Job</>
                                )}
                            </button>
                            <button
                                className="btn btn-secondary btn-lg"
                                onClick={() => setJobPreview(null)}
                            >
                                <FiEdit /> Edit More
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
