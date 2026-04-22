# Page-Specific Patterns

Reference for exact structure used on key pages. Use this when building new pages of the same type.

---

## List Page (Companies, Banks, Employees, Assets)

```
SidebarInset [bg-white max-h-[95vh] overflow-hidden]
├── header [flex h-12 shrink-0 items-center gap-2 border-b px-4]
│   ├── Breadcrumb
│   └── Actions row [ml-auto flex items-center gap-2]
│       ├── Search input [h-9 w-64 pl-9 text-xs ...]
│       ├── Filter button [outline sm h-9]
│       └── Create button [bg-slate-900 text-white gap-2 font-bold]
└── content [flex flex-col gap-4 p-6 pb-0 max-w-400 mx-auto w-full h-[calc(100vh-3rem)] overflow-y-auto]
    ├── Page title section
    │   ├── h1 [text-2xl font-bold]
    │   └── p [text-sm text-muted-foreground]
    └── Table container [bg-white mt-4 overflow-hidden border border-slate-100 rounded-xl shadow-sm]
        └── Table [scrollbar-thin max-h-[50vh] 2xl:max-h-[63vh]]
            ├── TableHeader [bg-slate-50 sticky top-0 z-20 shadow-sm]
            │   └── TableHead [py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest]
            └── TableBody
                └── TableRow [hover:bg-slate-50 border-b border-slate-100]
                    └── TableCell [py-2 px-4 border-none]
```

---

## Detail Page (Company Detail, Bank Detail, Employee Detail, Project Detail)

```
SidebarInset [bg-white max-h-[95vh] overflow-hidden]
├── header [flex h-12 shrink-0 items-center gap-2 border-b px-4]
│   ├── Breadcrumb (with back link)
│   └── Actions [ml-auto flex items-center gap-2]
│       ├── Edit button [outline sm]
│       └── Delete button [destructive sm]
└── content [flex flex-col p-8 lg:p-12 max-w-350 w-full mx-auto]
    ├── Hero section [flex items-start gap-6 mb-8]
    │   ├── Logo [h-32 w-32 rounded-2xl bg-white border border-slate-200 shadow-sm]
    │   └── Info block
    │       ├── Name [text-3xl font-bold text-slate-900]
    │       ├── ID badge [font-mono text-[10px] text-muted-foreground]
    │       └── Status badge [emerald or slate]
    └── Sections [space-y-6 my-12]
        └── Section
            ├── Section header [flex items-center gap-3 border-b pb-3]
            │   └── h3 [font-bold text-sm uppercase tracking-wider text-slate-900]
            └── Grid [grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-6]
                └── Field item
                    ├── Label [text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1]
                    └── Value [text-sm font-medium text-slate-900]
```

---

## Create / Edit Page (Full-screen overlay modal)

```
div [fixed inset-0 z-100 flex flex-col bg-slate-900/10 backdrop-blur-sm animate-in fade-in duration-200]
├── nav [flex h-16 items-center justify-between px-6 bg-white border-b shadow-sm shrink-0]
│   ├── Left: Logo + Title [text-sm font-bold]
│   ├── Center: Step indicators (if multi-step)
│   └── Right: Cancel + Save buttons
└── content [flex-1 flex overflow-hidden justify-center items-center p-8]
    └── Form card [bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-2xl]
        ├── Card header [p-6 border-b]
        │   ├── h2 [text-lg font-bold]
        │   └── p [text-sm text-muted-foreground]
        └── Card content [p-6]
            └── Form grid [grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5]
                └── Form field
                    ├── Label [text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5]
                    └── Input [h-11 rounded-xl] or Select [h-11! rounded-xl]
```

---

## Employee List Specifics

- Table has columns: ID, Name (with avatar), Department, Role, Status, Actions
- Name cell pattern:
  ```tsx
  <div className="flex items-center gap-3 cursor-pointer group/name hover:text-primary transition-colors">
    <Avatar className="h-8 w-8 border shadow-sm">
      <AvatarFallback className="bg-primary/5 text-primary text-[10px]">AB</AvatarFallback>
    </Avatar>
    <span className="font-medium text-[12px] text-slate-900 group-hover/name:text-primary">Name</span>
  </div>
  ```
- ID cell: `font-medium text-[10px] text-muted-foreground whitespace-nowrap font-mono`
- Department/Role: `text-[11px] text-slate-600`
- Status: badge with dot (emerald=active, slate=inactive)

---

## Company / Bank Detail Specifics

- Hero always has logo on the left, info block on the right
- Info block has: company name (text-3xl font-bold), ID in mono, then tags/badges
- Below hero: tabbed sections OR stacked sections with border-b headers
- Contact info fields use the standard grid layout
- Related entities (contacts, banks) shown as sub-tables within the detail page

---

## Project Detail Specifics

- Has a status bar / progress indicator at the top
- Uses chart components (Recharts) in summary cards
- Budget / financial data shows in stat cards: `grid grid-cols-2 md:grid-cols-4 gap-6`
- Stat card pattern:
  ```tsx
  <Card className="border-slate-100 shadow-md bg-slate-50/10">
    <CardContent className="p-6">
      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Stat Label</p>
      <p className="text-2xl font-bold text-slate-900">$0.00</p>
      <p className="text-[11px] text-slate-500 mt-1">supporting text</p>
    </CardContent>
  </Card>
  ```
