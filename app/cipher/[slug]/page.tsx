import { notFound } from 'next/navigation';
import { ciphers, getCipher } from '@/lib/ciphers';
import CipherForm from '@/app/components/CipherForm';
import type { Metadata } from 'next';

interface PageProps {
    params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
    return ciphers.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const cipher = getCipher(slug);
    if (!cipher) return { title: 'Not Found' };
    return {
        title: `${cipher.name} — CiDec`,
        description: cipher.description,
    };
}

export default async function CipherPage({ params }: PageProps) {
    const { slug } = await params;
    const cipher = getCipher(slug);
    if (!cipher) notFound();

    return (
        <div className="animate-fade-in">
            <div className="mb-8 pb-5 border-b border-border">
                <h1 className="text-2xl font-bold tracking-tight mb-2">
                    {cipher.name}
                </h1>
                <p className="text-muted-foreground text-sm leading-relaxed">
                    {cipher.description}
                </p>
            </div>

            <CipherForm slug={slug} />
        </div>
    );
}
