import { ChurchIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';

const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Our Story', href: '#about' },
    { label: 'Community', href: '#about' },
];

type NavProps = {
    primaryHref: string;
    auth: any;
};
export default function Nav({ primaryHref, auth }: NavProps) {
    return (
        <nav
            className={
                'absolute top-0 left-1/2 z-20 -translate-x-1/2 rounded-b-2xl border border-t-0 border-white/10 bg-black/30 px-4 py-2 backdrop-blur-md md:rounded-b-3xl md:px-8'
            }
        >
            <ul
                className={
                    'flex items-center gap-3 text-[10px] text-white sm:gap-6 sm:text-xs md:gap-12 md:text-sm lg:gap-14'
                }
            >
                <li className="flex items-center gap-1.5 pr-1 font-medium">
                    <HugeiconsIcon
                        icon={ChurchIcon}
                        className="h-3.5 w-3.5 text-landing-accent sm:h-4 sm:w-4"
                    />
                    <span className="hidden sm:inline">Ekklesia</span>
                </li>
                {navLinks.map((link) => (
                    <li key={link.href}>
                        <a
                            href={link.href}
                            className={
                                'w-fit font-medium text-nowrap text-white/65 transition-colors hover:text-white'
                            }
                        >
                            {link.label}
                        </a>
                    </li>
                ))}
                <li>
                    <Link
                        href={primaryHref}
                        className={
                            'text-nowrap text-landing-accent transition-colors hover:text-white'
                        }
                    >
                        {auth.user ? 'Dashboard' : 'Get Started'}
                    </Link>
                </li>
            </ul>
        </nav>
    );
}
