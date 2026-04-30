# Family Management PRD

## Assumptions
- `v1 audience`: internal church staff only (`church admin`, `membership team`, `pastoral care lead`).
- `primary success outcome`: improve household data quality and operational efficiency, not member self-service.
- `technical baseline`: build on the existing Laravel + Inertia React app, existing `families` and `members.family_id` model, church-scoped permissions, and existing member-management patterns.
- `phase discipline`: ship the MVP subset first, then add split/merge intelligence and deeper relationship tooling in later phases.

## 1. Executive Summary

### Problem Statement
Ekklesia currently treats family data as lightweight metadata attached to members, which makes it hard for church staff to manage real households, maintain data quality, and handle pastoral workflows such as guardianship, household changes, and duplicate family records.

### Proposed Solution
Introduce a dedicated `Family Management` feature centered on a household workspace. The feature will provide a full family directory, guided family creation, member linking, relationship assignment, validation, and long-term household management actions such as archive, split, and merge.

### Success Criteria
- `Adoption`: at least `70%` of churches with `50+` members create or update at least one family record within `60 days` of release.
- `Coverage`: at least `80%` of active members in participating churches are linked to a family record within `90 days`.
- `Data quality`: fewer than `10%` of active family records remain in an `incomplete` state after `30 days` of creation.
- `Workflow efficiency`: median time to create and save a family with `3 members` is `<= 3 minutes`.
- `Auditability`: `100%` of archive, merge, split, and household-head changes are recorded in an auditable history trail.

## 2. User Experience & Functionality

### User Personas
- `Church Admin`: maintains household records, resolves duplicates, oversees data quality.
- `Membership Team`: creates families during intake and links members to correct households.
- `Pastoral Care Lead`: needs a reliable view of households, guardianship, and relationship context.

### User Stories
- As a `church admin`, I want to browse a fast, scannable directory of families so that I can locate a household and assess its data quality quickly.
- As a `membership team user`, I want to create a family before attaching members so that I can capture the household shell first and complete the structure in stages.
- As a `membership team user`, I want to link existing members or create new ones inside a family so that household membership can be managed from one place.
- As a `church admin`, I want to assign family roles and relationships so that the system reflects real household structure instead of a flat member list.
- As a `pastoral care lead`, I want the family detail view to show household summary, members, issues, and notes so that I can understand the family context without navigating multiple features.
- As a `church admin`, I want to archive, merge, and later split families so that household history remains usable when real-life changes occur.

### Acceptance Criteria

#### Families Index
- Displays a searchable and filterable list of families scoped to the authenticated church.
- Each row shows `family name`, `head(s) of household`, `member count`, `primary contact`, `address summary`, and `status flags`.
- Supports empty, loading, and no-results states.
- Supports opening a family detail page from the list.
- Supports bulk selection for future merge/export actions, even if merge is deferred beyond MVP.

#### Create Family
- Uses a full-page form with grouped sections for `identity`, `contact`, `address`, and `notes`.
- Supports `Save family`, `Cancel`, and `Save as draft`.
- Requires only the minimum viable structure for save.
- Saves household metadata before any member-linking step.
- Redirects to `Link Members` after save, or to `Family Detail` when saved as draft.

#### Link Members
- Allows adding `existing members` and creating `new members` without leaving the flow.
- Shows linked members in a live household roster.
- Detects and surfaces conflicts for:
  - existing family assignment
  - likely duplicates by shared phone/email
  - invalid cross-church linkage
- Prevents linking a member from another church.
- Allows draft save without a fully complete household.

#### Assign Relationships
- Supports assigning household roles:
  - `head`
  - `co-head`
  - `dependent`
  - `guardian`
  - `other`
- Supports assigning member-to-member relationships:
  - `spouse`
  - `child`
  - `parent`
  - `sibling`
  - `ward`
  - `grandparent`
  - `other`
- Shows unresolved issues in a persistent summary banner.
- Enforces validation rules:
  - minors must have a guardian
  - only one head unless co-head policy applies
  - dependents cannot be set as head
  - reciprocal spouse relationships must stay consistent

#### Review & Save
- Shows a consolidated review of family details, linked members, roles, relationships, missing data, and warnings.
- Distinguishes between `blocking issues` and `warnings`.
- Allows save only when no blockers remain.
- Allows warning-level save with a visible family status badge.

#### Family Detail
- Serves as the operational source of truth for a household.
- Includes tabs for:
  - `Overview`
  - `Members`
  - `Relationships`
  - `Activity`
  - `Notes`
- Shows unresolved issues and data quality alerts prominently.
- Supports editing family info and adding members without forcing users back into creation flow.
- Supports archive in MVP.

#### Edit Family Info
- Reuses the create-family form shell with prefilled values.
- Allows optional address cascade prompt when family address changes.
- Allows primary contact reassignment from linked members or manual entry.

#### Add Member to Existing Family
- Opens as a drawer or modal from the family detail page.
- Supports both `Existing member` and `New member` tabs.
- Updates the family members list immediately after save.
- Displays conflict warnings before final confirmation.

#### Archive Family
- Requires an explicit confirmation step.
- Supports archive options:
  - archive household only
  - keep members active
  - mark members for review
- Removes archived families from active views by default while retaining historical visibility and audit trail.

### Non-Goals
- Member self-service family editing in v1.
- Automated duplicate-resolution engine in MVP.
- Full drag-and-drop visual household graph in MVP.
- Family-level attendance analytics in MVP.
- Public family directory or church-wide sharing outside authorized staff roles.

## 3. AI System Requirements (If Applicable)

### Tool Requirements
- `MVP`: no AI requirement.
- `Future phases` may use heuristics or AI-assisted duplicate-family suggestions based on `name`, `address`, `phone`, `email`, and household overlap patterns.
- If AI-assisted duplicate detection is introduced later, it must remain `advisory`, not auto-destructive.

### Evaluation Strategy
- `MVP`: evaluate with product metrics and deterministic validation rules only.
- `Future duplicate suggestion phase`:
  - benchmark on a labeled church dataset with known duplicate and non-duplicate families
  - target `>= 90% precision` on surfaced duplicate suggestions
  - require manual confirmation before merge

## 4. Technical Specifications

### Architecture Overview
- `Frontend`
  - New Inertia React pages for:
    - `Families Index`
    - `Create Family`
    - `Family Detail`
  - Supporting overlays/components:
    - `AddMemberDrawer`
    - `ArchiveFamilyModal`
    - validation and household summary components
- `Backend`
  - Extend the current `Family` domain beyond `name` and `head_id` to support household contact, address, tags, notes, status, and audit metadata.
  - Reuse the existing `members.family_id` link for core membership association.
  - Add explicit relationship and household-role modeling for dependable validations and future split/merge behavior.
- `Validation layer`
  - Request validation for creation and editing
  - policy checks for family CRUD and archive actions
  - domain rules for minors, guardians, heads of household, and relationship consistency
- `Operational flow`
  - create family shell
  - attach/link members
  - assign roles/relationships
  - validate and persist
  - maintain audit history for structural changes

### Integration Points
- `Database`
  - existing `families` table
  - existing `members.family_id`
  - likely new structures required:
    - family metadata columns
    - household role fields or pivot structure
    - relationship records between members within a family
    - audit trail/events table or activity log integration
- `Auth`
  - church-scoped access using the existing user church boundary and permission model
- `Members feature`
  - family linking must integrate with current member create/edit flows
  - member forms should continue to support optional family assignment, but the family feature becomes the preferred household workflow
- `Attendance and Groups`
  - read-only family context should remain available where family filters already exist
  - no direct change to attendance/group logic in MVP
- `Export / Compliance`
  - archived and active family state must remain compatible with the existing export job and compliance tooling

### Security & Privacy
- All family records must remain scoped to the authenticated user’s church.
- Family notes must support private/internal visibility rules where pastoral notes are present.
- Merge, split, and archive actions must create an audit record with actor, timestamp, and before/after state.
- Contact data and household relationships must be treated as sensitive church data and included in existing export/compliance pathways.
- Cross-church member linking must be explicitly blocked at validation and authorization layers.

## 5. Risks & Roadmap

### Phased Rollout

#### MVP
- `Families Index`
- `Create Family`
- `Family Detail`
- `Add Member Drawer`
- `Archive Family Modal`
- Core components:
  - `FamiliesTable`
  - `FamilyCreateForm`
  - `FamilySummaryCard`
  - `HouseholdRosterList`
  - `FamilyValidationBanner`
  - `AddMemberDrawer`

#### v1.1
- `Link Members` full guided flow
- `Assign Relationships`
- `Review & Save`
- richer family status flags
- activity timeline and improved conflict warnings

#### v2.0
- `Split Family`
- `Merge Families`
- duplicate suggestion engine
- visual relationship matrix
- family activity analytics

### Technical Risks
- `Data model under-specification`: the current `Family` model is too lightweight for the proposed workflow, so schema expansion must be planned carefully.
- `Relationship complexity`: household role and relationship consistency can become brittle without a clear domain model.
- `Merge/split safety`: these actions are high-risk and can corrupt family history if not fully audited and reversible at the operational level.
- `Adoption friction`: staff may continue editing `family_id` only from member screens unless the family workspace is clearly positioned as the canonical household tool.
- `Incomplete drafts`: if draft creation is too permissive, churches may accumulate incomplete households without cleanup workflows.

### Recommended Release Notes for Internal Teams
- Position the family feature as the `canonical household workspace`.
- Keep member screens compatible, but encourage household edits from the family workspace.
- Train church staff on:
  - when to create a family shell
  - how to link members safely
  - how warnings differ from blockers
  - when archive is appropriate versus future split/merge flows

