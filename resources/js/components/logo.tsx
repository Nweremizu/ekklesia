import type { SVGAttributes } from 'react';
import { cn } from '@/lib/utils';

export default function LogoIcon(props: SVGAttributes<SVGSVGElement>) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 40 42"
            width={props.width || '100%'}
            height={props.height || '100%'}
            preserveAspectRatio="xMidYMid meet"
        >
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M20 1L35 9.4V30.6L20 39L5 30.6V9.4L20 1ZM20 4.6L8.2 11.2V28.8L20 35.4L31.8 28.8V11.2L20 4.6Z"
            />
            <path d="M18.4 10.8H21.6V15.6H26.4V18.8H21.6V25.2H18.4V18.8H13.6V15.6H18.4V10.8Z" />
            <path d="M10.6 26.2L13.8 24.4L17 26.2V30L13.8 31.8L10.6 30V26.2Z" />
            <path d="M16.8 28.8L20 27L23.2 28.8V32.6L20 34.4L16.8 32.6V28.8Z" />
            <path d="M23 26.2L26.2 24.4L29.4 26.2V30L26.2 31.8L23 30V26.2Z" />
        </svg>
    );
}

export function AppLogo(props: { className: string; iconClassName: string }) {
    return (
        <div className={props.className}>
            <LogoIcon
                className={cn(
                    'fill-current text-foreground',
                    props.iconClassName,
                )}
            />
            Ekklesia
        </div>
    );
}
