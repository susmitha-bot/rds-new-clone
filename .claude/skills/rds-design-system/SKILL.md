---
name: rds-design-system
description: Design system and UI patterns for the RDS DEV project. Use this skill whenever building, editing, or reviewing any UI component, page, or layout in this project. Invoke it before writing any Tailwind classes, styling any new page, creating new components, or checking visual consistency. This skill ensures all new code matches the established look and feel of the company, bank, employee, project, and asset pages.
---

# RDS Design System

This project uses React + TypeScript + Tailwind CSS 4 + shadcn/ui. Always match these patterns exactly when building or editing pages and components.

## Color Palette

### CSS Variables (defined in index.css)
- Background: `--background: oklch(1 0 0)` — pure white
- Foreground: `--foreground: oklch(0.13 0.028 261.692)` — very dark blue-navy
- Primary: `--primary: oklch(0.21 0.034 264.665)` — dark navy
- Primary foreground: `--primary-foreground: oklch(0.985 0.002 247.839)` — near white
- Muted: `--muted: oklch(0.967 0.003 264.542)` — light gray
- Muted foreground: `--muted-foreground: oklch(0.551 0.027 264.364)` — medium gray
- Border: `--border: oklch(0.928 0.006 264.531)` — very light blue-gray
- Destructive: `--destructive: oklch(0.577 0.245 27.325)` — red-orange

### Semantic Colors Used Throughout
| Purpose | Background | Text | Border |
|---------|-----------|------|--------|
| Success/Active | `bg-emerald-50` | `text-emerald-600` | — |
| Neutral/Default | `bg-slate-50` | `text-slate-500` | `border-slate-100` |
| Primary accent | `bg-indigo-50` | `text-indigo-600` | `border-indigo-100` |
| Danger | `bg-red-100` | `text-red-500` | — |
| Custom teal | `bg-[#8fd2cc]/10` | `text-[#8fd2cc]` | — |
| Custom pink | `bg-[#dd8083]/10` | `text-[#dd8083]` | — |

### Slate Scale (most-used neutral)
`text-slate-400` `text-slate-500` `text-slate-600` `text-slate-800` `text-slate-900`
`bg-slate-50` `bg-slate-100` `bg-slate-200`
`border-slate-100` `border-slate-200`

---

## Typography

### Font Sizes
| Size | Value | Usage |
|------|-------|-------|
| `text-[9px]` | 9px | IDs, tiny labels |
| `text-[10px]` | 10px | Section labels, table headers, uppercase tags |
| `text-[11px]` | 11px | Body text, secondary content |
| `text-[12px]` | 12px | Primary content, names |
| `text-xs` | 12px | Button labels, captions |
| `text-sm` | 14px | Body, descriptions |
| `text-base` | 16px | Primary text, section headers |
| `text-lg` | 18px | Sub-page headings |
| `text-2xl` | 24px | Page titles |
| `text-3xl` | 30px | Hero / detail page headers |

### Font Weights
- `font-medium` — general content
- `font-semibold` — sub-headers
- `font-bold` — emphasis, buttons
- `font-black` — uppercase label style: `text-[10px] font-black uppercase`
- `font-mono` — IDs, numbers, codes

### Letter Spacing
- `tracking-tighter` — IDs, mono text
- `tracking-tight` — compact text
- `tracking-wider` — section titles
- `tracking-widest` — ALL-CAPS labels
- `tracking-[0.2em]` — table headers

### Standard Label Pattern
```tsx
<Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">
  Field Name
</Label>
```

### Section Header Pattern
```tsx
<div className="flex items-center gap-3 border-b pb-3">
  <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Section Title</h3>
  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">subtitle</p>
</div>
```

---

## Layout & Spacing

### Page Shell (every page uses SidebarInset)
```tsx
<SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
  <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
    {/* breadcrumb + actions */}
  </header>
  <div className="flex flex-col gap-4 p-6 pb-0 max-w-400 mx-auto w-full h-[calc(100vh-3rem)] overflow-y-auto">
    {/* page content */}
  </div>
</SidebarInset>
```

### Detail Page Layout
```tsx
<div className="flex flex-1 flex-col p-8 lg:p-12 max-w-350 w-full mx-auto">
  <section className="space-y-6 my-12">
    {/* sections */}
  </section>
</div>
```

### Max Width Constraints
- `max-w-350` — detail/form pages (narrow)
- `max-w-400` — list/table pages (wider)

### Grid Layouts
- 3-col info grid: `grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-6`
- 4-col stat grid: `grid grid-cols-2 md:grid-cols-4 gap-6`
- 2-3 col responsive: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-5`

### Common Spacing
| Use | Classes |
|-----|---------|
| Page padding | `p-6`, `p-8`, `p-12` |
| Section gap | `gap-6`, `space-y-6`, `my-12` |
| Inline gap | `gap-2`, `gap-3`, `gap-4` |
| Item padding | `py-2 px-4`, `py-3 px-4` |
| Badge padding | `py-0.5 px-2.5` |

---

## Component Patterns

### Card
```tsx
<Card className="border-slate-100 shadow-md bg-slate-50/10">
  <CardContent className="p-6">
    {/* content */}
  </CardContent>
</Card>
```

### Table
```tsx
<div className="bg-white mt-4 overflow-hidden border border-slate-100 rounded-xl shadow-sm">
  <Table
    className="relative border-spacing-0 table-fixed w-full"
    containerClassName="max-h-[50vh] 2xl:max-h-[63vh] overflow-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent"
  >
    <TableHeader className="bg-slate-50 sticky top-0 z-20 shadow-sm">
      <TableHead className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight border-none">
        Column
      </TableHead>
    </TableHeader>
    <TableBody>
      <TableRow className="group transition-colors hover:bg-slate-50 border-b border-slate-100 last:border-0">
        <TableCell className="py-2 px-4 border-none">
          {/* content */}
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
</div>
```

### Status Badge
```tsx
{/* Active */}
<Badge className="shadow-none border-none py-0.5 px-2.5 bg-emerald-50 text-emerald-600">
  <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-emerald-400 inline-block" />
  Active
</Badge>

{/* Inactive */}
<Badge className="shadow-none border-none py-0.5 px-2.5 bg-slate-50 text-slate-500">
  <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-slate-300 inline-block" />
  Inactive
</Badge>
```

### Buttons
```tsx
{/* Primary */}
<Button className="bg-slate-900 text-white hover:bg-slate-800 gap-2 font-bold">
  Action
</Button>

{/* Outline secondary */}
<Button variant="outline" size="sm" className="h-9 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100">
  Secondary
</Button>

{/* Icon button */}
<Button variant="outline" size="icon" className="h-9 w-9 text-primary hover:text-primary rounded-lg border-muted-foreground/10">
  <Icon className="h-4 w-4" />
</Button>

{/* Ghost */}
<Button variant="ghost" className="text-xs font-bold text-slate-500">
  Cancel
</Button>
```

### Avatar
```tsx
<Avatar className="h-8 w-8 border shadow-sm">
  <AvatarImage src={url} />
  <AvatarFallback className="bg-primary/5 text-primary text-[10px]">AB</AvatarFallback>
</Avatar>
```

### Logo / Image Container
```tsx
<div className="h-32 w-32 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center shrink-0 overflow-hidden group">
  <img className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" src={url} />
</div>
```

### Input
```tsx
<Input className="h-11 rounded-xl" placeholder="..." />

{/* Search input */}
<Input className="h-9 w-64 pl-9 text-xs border-muted-foreground/10 bg-muted/5 focus-visible:ring-1 focus-visible:ring-primary/20" placeholder="Search..." />
```

### Info Row (detail page field)
```tsx
<div>
  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Label</p>
  <p className="text-sm font-medium text-slate-900">Value</p>
</div>
```

### Mono Number / Code Display
```tsx
<span className="font-mono font-bold text-slate-900 tracking-wider bg-slate-100/50 w-fit px-2 py-0.5 rounded">
  CODE-001
</span>
```

### Info Box
```tsx
<div className="flex items-center gap-2.5 text-sm text-slate-600 font-medium bg-slate-50 border border-slate-100 py-1.5 px-3 rounded-lg w-fit">
  <Icon className="h-4 w-4 text-slate-400" />
  Content
</div>
```

### Full-Screen Modal / Create Page
```tsx
<div className="fixed inset-0 z-100 flex flex-col bg-slate-900/10 backdrop-blur-sm animate-in fade-in duration-200 overflow-hidden">
  <nav className="flex h-16 items-center justify-between px-6 bg-white border-b shadow-sm shrink-0">
    {/* Modal nav */}
  </nav>
  <div className="flex-1 flex overflow-hidden justify-center items-center bg-transparent p-8">
    {/* Modal content */}
  </div>
</div>
```

---

## Scrolling

### Hide scrollbar entirely
```css
/* In global CSS or via plugin */
scrollbar-hide
```

### Styled thin scrollbar (tables, panels)
```
scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent
```

### Page scroll containers
```tsx
{/* List page */}
className="h-[calc(100vh-3rem)] overflow-y-auto"

{/* Table max height */}
containerClassName="max-h-[50vh] 2xl:max-h-[63vh] overflow-auto"

{/* Modal content */}
className="h-[calc(100vh-12rem)] overflow-y-auto"
```

---

## Borders & Radius

| Token | Usage |
|-------|-------|
| `rounded-lg` | Buttons, inputs, small cards |
| `rounded-xl` | Table wrappers, larger inputs |
| `rounded-2xl` | Logo containers, image frames |
| `rounded-full` | Avatar, status dots |
| `border-slate-100` | Card borders, subtle dividers |
| `border-slate-200` | Inputs, secondary borders |
| `border-muted-foreground/10` | Very subtle borders |
| `border-dashed` | Upload areas, placeholder containers |

---

## Shadows

| Token | Usage |
|-------|-------|
| `shadow-sm` | Table container, subtle cards |
| `shadow-md` | Cards, primary elements |
| `shadow-xl` | Modals, floating elements |
| `shadow-2xl` | Dropdowns, popovers |
| `shadow-none` | Badges (override) |

---

## Animations & Transitions

- Fade in: `animate-in fade-in duration-200`
- Slide in: `animate-in fade-in slide-in-from-top-1 duration-200`
- Color transitions: `transition-colors`
- All: `transition-all`
- Hover scale: `group-hover:scale-110`
- Loading spinner: `animate-spin`

---

## Icon Sizes
| Class | Usage |
|-------|-------|
| `h-3 w-3` | Tiny, inline |
| `h-3.5 w-3.5` | Navigation items |
| `h-4 w-4` | Standard buttons, table |
| `h-5 w-5` | Medium icons |
| `h-6 w-6` | Larger icons |
| `h-8 w-8` | Icon buttons |

---

## Do's and Don'ts

**Do:**
- Use `text-[10px] font-black uppercase tracking-widest` for all field labels
- Use `slate-*` for neutrals, `emerald-*` for success, `red-*` for danger
- Wrap tables in `rounded-xl shadow-sm border border-slate-100`
- Make table headers sticky: `sticky top-0 z-20 bg-slate-50`
- Use `scrollbar-thin scrollbar-thumb-slate-200` on scroll containers
- Use `max-w-350` for detail pages, `max-w-400` for list pages
- Center content with `mx-auto w-full`

**Don't:**
- Use raw hex colors when a Tailwind semantic exists
- Mix different button styles on the same page
- Use `text-base` or larger for field labels — labels are always tiny uppercase
- Forget `shadow-none border-none` on Badge components (they default to bordered)
- Skip `transition-colors` on interactive elements
