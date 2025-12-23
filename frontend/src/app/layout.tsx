import '@/styles/globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';

const inter = Inter({
    subsets: ['latin'],
    display: 'swap',
    preload: true,
});

export const metadata: Metadata = {
    title: 'Skaylix — Where Skills Speak for Themselves',
    description: 'Skaylix = Skill + Analysis + Intelligence. Transform hiring with AI-powered talent intelligence. Voice-driven job creation, smart candidate scoring, and semantic talent search.',
    keywords: ['hiring', 'recruitment', 'AI', 'talent', 'HR', 'candidates', 'skills', 'analysis'],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className={inter.className}>
                {children}
                <Toaster
                    position="top-right"
                    toastOptions={{
                        style: {
                            background: 'var(--color-bg-tertiary)',
                            color: 'var(--color-text-primary)',
                            border: '1px solid var(--color-border)',
                        },
                        success: {
                            iconTheme: {
                                primary: 'var(--color-success)',
                                secondary: 'white',
                            },
                        },
                        error: {
                            iconTheme: {
                                primary: 'var(--color-danger)',
                                secondary: 'white',
                            },
                        },
                    }}
                />
            </body>
        </html>
    );
}
