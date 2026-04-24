import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Munshin',
  description: 'A quiet room for your mind. Select tabs to keep open and focus on your work.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#FBF8F3] text-[#3D2B1F]" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
