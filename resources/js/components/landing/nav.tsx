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
                'absolute top-0 left-1/2 z-20 -translate-x-1/2 rounded-b-2xl bg-background px-4 py-2 md:rounded-b-3xl md:px-8'
            }
        >
            <ul
                className={
                    'flex items-center gap-3 text-[10px] sm:gap-6 sm:text-xs md:gap-12 md:text-sm lg:gap-14'
                }
            >
                {navLinks.map((link) => (
                    <li key={link.href}>
                        <a
                            href={link.href}
                            className={
                                'w-fit font-medium text-nowrap text-muted-foreground transition-colors hover:text-foreground'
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
                            'text-nowrap text-primary transition-colors hover:text-accent'
                        }
                    >
                        {auth.user ? 'Dashboard' : 'Get Started'}
                    </Link>
                </li>
            </ul>
        </nav>
    );
}
