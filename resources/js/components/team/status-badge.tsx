import type { TeamUser } from '@/components/team/types';
import { Badge } from '@/components/ui/badge';

export function TeamStatusBadge({ status }: { status: TeamUser['status'] }) {
    const label = status.charAt(0).toUpperCase() + status.slice(1);

    if (status === 'active') {
        return <Badge className="bg-emerald-600 text-white">{label}</Badge>;
    }

    if (status === 'disabled') {
        return <Badge variant="secondary">{label}</Badge>;
    }

    return <Badge variant="outline">{label}</Badge>;
}
