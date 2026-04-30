# Ekklesia Settings Design System

## Design Philosophy

Based on the Ofspace Co reference design, the settings interface should feel **professional, clean, and intentional** rather than template-like. We eliminate card-based layouts in favor of a **flat, horizontal structure** that emphasizes content and clarity.

### Core Principles

1. **No Cards** — Avoid rounded corners and background boxes that visually isolate content. Use whitespace and subtle borders instead.
2. **Horizontal Flow** — Content flows top-to-bottom as clear sections, each earning its space through answering a specific question.
3. **Section-Based Organization** — Each section has:
   - A clear title (sentence case, 18px)
   - A descriptive subtitle explaining the section's purpose
   - Related form fields or content grouped together
4. **Minimal Visual Decoration** — Rely on typography, whitespace, and 1px borders for hierarchy
5. **Tab-Based Content** — When multiple related settings exist (e.g., organization, localization, services), use horizontal tabs at the top
6. **Direct Form Interaction** — Form inputs are displayed directly without wrapper containers

---

## Layout Structure

### Page-Level Layout

```
┌─────────────────────────────────────────┐
│  SectionHeader (with badge + title)     │
├─────────────────────────────────────────┤
│                                         │
│  SettingsSection 1                      │
│  ├─ Title + Description                 │
│  └─ Content                             │
│                                         │
│  ◆ Divider (whitespace)                 │
│                                         │
│  SettingsSection 2                      │
│  ├─ Title + Description                 │
│  └─ Content                             │
│                                         │
│  ◆ Divider (whitespace)                 │
│                                         │
│  [Submit Button]  [Cancel Button]       │
│                                         │
└─────────────────────────────────────────┘
```

### Section Content Patterns

**Pattern 1: Simple Form Fields**
```
Title
Description

[Input Field 1]
[Input Field 2]
[Input Field 3]
```

**Pattern 2: Two-Column Grid (for related pairs)**
```
Title
Description

[Input 1]  [Input 2]
[Input 3]  [Input 4]
```

**Pattern 3: Repeating Items (e.g., templates, service times)**
```
Title
Description

[Item 1 Header]
├─ [Item 1 Fields...]
├─ [Actions]

[Divider]

[Item 2 Header]
├─ [Item 2 Fields...]
├─ [Actions]

[Add Item Button]
```

**Pattern 4: Matrix/Table (e.g., permissions, roles)**
```
Title
Description

┌──────────────┬─────┬─────┬─────┐
│ Role         │ R   │ W   │ D   │
├──────────────┼─────┼─────┼─────┤
│ Admin        │ ✓   │ ✓   │ ✓   │
│ Editor       │ ✓   │ ✓   │ -   │
│ Viewer       │ ✓   │ -   │ -   │
└──────────────┴─────┴─────┴─────┘
```

---

## Component Styling Guidelines

### SettingsSection

**Purpose**: Group related settings under a title/description

**Current Issues**:
- Using `space-y-4` which adds unnecessary margins
- No clear visual distinction between sections

**New Approach**:
```tsx
// SettingsSection should:
- Title: 18px, font-semibold, sentence case, tracking-tight
- Description: 14px, muted-foreground, max-width 60ch
- Content gap: 16-20px (not 32px+)
- Bottom margin: 48-64px (generous, not crowded)
- No background or border within the section itself
```

### Section Dividers

**Approach 1**: Pure whitespace
- 40-48px margin-top/bottom between sections

**Approach 2**: Subtle top border (optional)
- `border-t border-border/50` (barely visible)
- 32px margin above, 24px below

**NO**: Thick borders, colored dividers, or visual separators that draw attention

### Form Fields

**Grouping**:
- Vertical fields: 20px gap within a group
- Horizontal fields (2-column): 16px gap between columns, 20px between rows
- Never nest fields inside boxes or containers with backgrounds

**Styling**:
- Input backgrounds: white (light mode) / subtle gray (dark mode)
- Input borders: `border-border` (not lighter), 1px
- Input focus: standard focus-ring (no extra styling)
- Labels: 14px, font-medium, sentence case
- Error messages: 12px, red/destructive color, inline below input

### Repeating Items (Service Times, Emails, etc.)

**Current Issue**: Using `rounded-xl border bg-card/80` which looks like a card

**New Approach**:
```
┌─ Item Header (e.g., "Service Time 1")
│  ├─ [Form fields for this item]
│  └─ [Delete] [Edit]
│
├─ Divider: border-t border-border/50, 24px margin above/below
│
└─ Item Header (e.g., "Service Time 2")
   ├─ [Form fields for this item]
   └─ [Delete] [Edit]

[+ Add Item Button]
```

**Styling each item**:
- NO rounded corners
- NO background color
- Use subtle borders: `border-t border-border/50` between items
- Use whitespace (24px) for separation
- Actions (delete, edit) right-aligned or bottom-aligned

### Data Tables

**Approach** (for billing history, permission matrix, etc.):
- Use standard table styling from UI components
- Header row: font-semibold, subtle background (`bg-muted/30`)
- Row borders: `border-b border-border/50`
- NO rounded corners on table cells
- Hover state: `hover:bg-muted/20`
- Alternating row colors: optional, use `nth-child` with `bg-muted/10`

---

## Color & Contrast

### Palette
- **Backgrounds**: White (light) / Near-black (dark)
- **Borders**: `border-border` at 1px, 50% opacity for subtle dividers
- **Text**: 
  - Primary: Black (light) / White (dark)
  - Secondary (descriptions, hints): `muted-foreground`
  - Disabled: `text-muted-foreground` with `opacity-50`
- **Accent**: Blue or brand color, used sparingly on:
  - Primary CTA button
  - Active tab indicator
  - Focused input ring
  - Success states

### No Color on Status/Comparisons
- ✗ Don't use pills/badges: `<span className="bg-green-100 text-green-700">+12.5%</span>`
- ✓ Do use plain text: `<span className="text-muted-foreground">+12.5% from last month</span>`

---

## Typography Rules

- **Section Titles**: 18px, font-semibold, sentence case, tracking-tight
- **Subsection/Item Headers**: 15px, font-medium, sentence case
- **Body Text**: 14px, regular weight, text-pretty
- **Descriptions**: 14px, font-regular, muted-foreground
- **Labels**: 14px, font-medium, sentence case
- **Hints/Errors**: 12px, muted-foreground (hints) / destructive (errors)
- **Table Headers**: 13px, font-semibold, uppercase tracking (0.05em), text-muted-foreground
- **Table Data**: 14px, regular, tabular-nums for numbers

**No All-Caps** except for tiny category labels (11-13px) above major sections with wide tracking

---

## Spacing Scale

```
4px   — xs (between icon and text)
8px   — sm (tight group spacing)
12px  — md (standard internal spacing)
16px  — lg (field-to-field, column gaps)
20px  — xl (within-section spacing)
24px  — 2xl (between items, light dividers)
32px  — 3xl (between major section groups)
48px  — 4xl (between SettingSections)
```

---

## Interactive States

### Buttons
- **Primary**: Solid, brand color
- **Secondary**: Ghost (outline), muted border
- **Destructive**: Ghost, red border + red text
- **Disabled**: `opacity-50`, `cursor-not-allowed`

### Form Inputs
- **Rest**: White bg, `border-border` 1px
- **Hover**: No visual change (hover only on interactive elements)
- **Focus**: Focus-ring (using `:focus-visible`)
- **Disabled**: `opacity-50`, light gray bg
- **Error**: `border-destructive`, error message below

### Cards/Grouped Content
- **Rest**: No background, no border (pure whitespace separation)
- **Hover**: Slight background tint (`bg-muted/10`) if clickable
- **Selected/Active**: Bold or accent color indicator, NOT a thick left border

---

## Anti-Patterns (Do NOT Use)

- ✗ Rounded corners on every element (`rounded-lg` on cards, wrappers, items)
- ✗ Heavy background colors on grouped content (`bg-card/80`)
- ✗ Colored pills/badges for metrics (`<span className="bg-blue-100">`)
- ✗ All-caps section headings (except tiny category labels)
- ✗ Thick left/top borders as item distinguishers
- ✗ Drop shadows on everything (`shadow-sm`, `shadow-md`)
- ✗ Decorative gradients or glow effects
- ✗ Grid-based icon + text repeated 3-6 times (monotonous cards)
- ✗ "Learn More", "Click Here", "Get Started" CTAs (be specific)

---

## Implementation Checklist

- [ ] Remove `rounded-lg`, `rounded-xl` from group wrappers
- [ ] Remove `bg-card/*`, `bg-muted/40+` backgrounds from item containers
- [ ] Replace thick dividers with subtle `border-t border-border/50` + whitespace
- [ ] Ensure consistent 48-64px spacing between `SettingsSection` components
- [ ] Update repeating item containers (service times, emails, templates) to flat layout
- [ ] Update data tables to use border-top/bottom, no rounded corners
- [ ] Ensure all headings are sentence case (not "Organization Profile", just "Organization profile")
- [ ] Review form field grouping — ensure inputs align without container wrappers
- [ ] Test dark mode — verify borders and backgrounds are subtle
- [ ] Check for any gradient text or decorative styling — remove

---

## Reference Files

- Ofspace Co Settings: See attached image
- Current Codebase: `/resources/js/pages/app/settings/**/*.tsx`
- Shared Components: `/resources/js/pages/app/settings/_shared/`
- UI Components: `/resources/js/components/ui/`

