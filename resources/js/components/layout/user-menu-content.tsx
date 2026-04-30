import { LogOut, Settings } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link, router } from '@inertiajs/react';

import { UserInfo } from '@/components/layout/user-info';
import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useAppearance } from '@/hooks/use-appearance';
import type { Appearance } from '@/hooks/use-appearance';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { logout } from '@/routes';

type Props = {
    user: any;
};

export function UserMenuContent({ user }: Props) {
    const cleanup = useMobileNavigation();
    const { appearance, resolvedAppearance, updateAppearance } =
        useAppearance();

    const handleThemeChange = (value: string) => {
        updateAppearance(value as Appearance);
    };

    const handleLogout = () => {
        cleanup();
        router.flushAll();
    };

    return (
        <>
            <DropdownMenuGroup>
                <DropdownMenuLabel className="p-0 font-normal">
                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                        <UserInfo user={user} showEmail={true} />
                    </div>
                </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
                <DropdownMenuLabel className="flex items-center gap-2 px-1.5 py-1 text-xs">
                    <HugeiconsIcon icon={Settings} className="size-3.5" />
                    Theme
                    <span className="ml-auto text-[10px] text-muted-foreground capitalize">
                        {appearance === 'system'
                            ? `System (${resolvedAppearance})`
                            : appearance}
                    </span>
                </DropdownMenuLabel>
                <DropdownMenuRadioGroup
                    value={appearance}
                    onValueChange={handleThemeChange}
                >
                    <DropdownMenuRadioItem
                        value="system"
                        data-test="theme-system"
                    >
                        System
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem
                        value="light"
                        data-test="theme-light"
                    >
                        Light
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="dark" data-test="theme-dark">
                        Dark
                    </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuItem>
                <Link
                    className="flex w-full cursor-pointer items-center gap-2"
                    href={logout()}
                    as="button"
                    onClick={handleLogout}
                    data-test="logout-button"
                >
                    <HugeiconsIcon icon={LogOut} className="mr-2" />
                    Log out
                </Link>
            </DropdownMenuItem>
        </>
    );
}
