import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Munshin Popup',
};

export default function PopupLayout({ children }: { children: React.ReactNode }) {
  // In a real extension, the body is 300px by default, but here we simulate it
  // and center it on the screen for preview purposes.
  return (
    <div className="min-h-screen bg-[#FBF8F3] flex items-center justify-center p-4">
      <div className="w-[300px] h-[480px] rounded-[18px] shadow-2xl overflow-hidden border border-[rgba(200,160,120,0.3)] bg-[rgba(251,248,243,0.72)] backdrop-blur-[12px] flex flex-col">
        {children}
      </div>
    </div>
  );
}
