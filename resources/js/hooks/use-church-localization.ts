import { usePage } from "@inertiajs/react";
import type { ChurchLocalization } from "@/lib/church-localization";

const FALLBACK_LOCALIZATION: ChurchLocalization = {
    timezone: "UTC",
    locale: "en",
    date_format: "Y-m-d",
    time_format: "24h",
};

export function useChurchLocalization(): ChurchLocalization {
    const { auth } = usePage<{
        auth?: {
            user?: {
                church?: {
                    settings?: {
                        localization?: Partial<ChurchLocalization> | null;
                    } | null;
                } | null;
            } | null;
        };
    }>().props;

    const localization = auth?.user?.church?.settings?.localization;

    return {
        ...FALLBACK_LOCALIZATION,
        ...localization,
    };
}
