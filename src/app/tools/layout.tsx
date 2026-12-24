import { ReviewForm } from '@/components/reviews/ReviewForm';
import Link from 'next/link';
export default function ToolsLayout({children}: {children: React.ReactNode}) {
  return <>{children}<section className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-6"><div className="rounded-xl border border-gray-200 p-4"><ReviewForm /><Link href="/reviews" className="inline-block mt-3 text-sm text-blue-700 underline">Read user reviews</Link></div></section></>;
}
