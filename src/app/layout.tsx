import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { StoryProvider } from '@/context/StoryContext';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: 'FX HISTORY | The Biography of Questions',
  description: 'An interactive story-driven digital autobiography of Firdavs Xalikov, structured around key emotional questions and abstract visual metaphors.',
  keywords: ['Firdavs Xalikov', 'FX History', 'Software Engineer', 'Digital Biography', 'ReadForge.uz', 'FX_701'],
  authors: [{ name: 'Firdavs Xalikov' }],
  openGraph: {
    title: 'FX HISTORY | Firdavs Xalikov',
    description: 'The Digital Biography of Firdavs Xalikov. Exploring software engineering, security, and expectation analysis.',
    type: 'website',
    locale: 'en_US',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full bg-black text-white selection:bg-accent selection:text-black">
      <body className="min-h-full bg-black text-white font-sans">
        <LanguageProvider>
          <StoryProvider>
            {children}
          </StoryProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
