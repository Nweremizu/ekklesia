import { Cake, Home01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import {
    Fact,
    FactGrid,
    SectionRow,
} from '@/components/members/view/section-row';
import { capitalize } from '@/lib/utils';
import { TYPE_LABEL } from '@/pages/app/members/show/constants';
import type { PageProps } from '@/pages/app/members/sub-types';

interface MemberAboutTabProps {
    member: PageProps['member'];
}

export function MemberAboutTab({ member }: MemberAboutTabProps) {
    return (
        <>
            <SectionRow
                label="Personal"
                helper="The basics that identify them."
            >
                <FactGrid>
                    <Fact label="Full name" value={member.full_name} />
                    <Fact
                        label="Gender"
                        value={member.gender ? capitalize(member.gender) : null}
                    />
                    <Fact
                        label="Age"
                        value={member.age ? String(member.age) : null}
                    />
                    <Fact label="Date of birth" value={member.date_of_birth} />
                </FactGrid>
            </SectionRow>

            <SectionRow
                label="Membership"
                helper="Their standing in the community."
            >
                <FactGrid>
                    <Fact
                        label="Member number"
                        value={member.member_number}
                        mono
                    />
                    <Fact
                        label="Type"
                        value={
                            TYPE_LABEL[member.membership_type] ??
                            member.membership_type
                        }
                    />
                    <Fact label="Joined" value={member.joined_at} />
                </FactGrid>
            </SectionRow>

            <SectionRow
                label="Household"
                helper="Family and other connections."
            >
                <FactGrid>
                    <Fact
                        label="Family"
                        value={member.family?.name ?? null}
                        icon={
                            <HugeiconsIcon
                                icon={Home01Icon}
                                className="size-3.5"
                                aria-hidden
                            />
                        }
                    />
                    <Fact
                        label="Birthday"
                        value={member.date_of_birth}
                        icon={
                            <HugeiconsIcon
                                icon={Cake}
                                className="size-3.5"
                                aria-hidden
                            />
                        }
                    />
                </FactGrid>
            </SectionRow>
        </>
    );
}
