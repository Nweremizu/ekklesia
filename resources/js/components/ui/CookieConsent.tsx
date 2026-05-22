import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';

export default function CookieConsent() {
    const props = usePage().props as any;
    const compliance = props.compliance ?? null;
    const text = compliance?.cookie_banner_text ?? null;
    const privacy = compliance?.privacy_policy_url ?? '/privacy';
    const terms = compliance?.terms_url ?? '/terms';

    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (!text) return;
        const stored = localStorage.getItem('ek_cookie_consent');
        if (!stored) setVisible(true);
    }, [text]);

    if (!text || !visible) return null;

    const accept = () => {
        localStorage.setItem('ek_cookie_consent', '1');
        setVisible(false);
    };

    return (
        <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl rounded-md bg-white/95 p-4 shadow-lg">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-slate-800" dangerouslySetInnerHTML={{ __html: text }} />
                <div className="flex items-center gap-3">
                    <Link href={privacy} className="text-sm text-slate-600 underline">
                        Privacy
                    </Link>
                    <Link href={terms} className="text-sm text-slate-600 underline">
                        Terms
                    </Link>
                    <button
                        onClick={accept}
                        className="rounded bg-primary px-4 py-2 text-sm font-semibold text-black"
                    >
                        Accept
                    </button>
                </div>
            </div>
        </div>
    );
}
