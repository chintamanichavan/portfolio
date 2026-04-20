# Chintamani Chavan — Portfolio

A production-grade portfolio built with **React 18 + TypeScript + Vite**.

## Quick Start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview    # preview production build
npm run type-check # type-check without emitting
```

## Architecture

```
src/
├── components/          # One folder per component (colocated CSS modules)
│   ├── Navbar/          #   Navbar.tsx + Navbar.module.css + index.ts
│   ├── Hero/
│   ├── ProjectCard/
│   ├── Projects/        #   Section wrapper — composes ProjectCard[]
│   ├── MetricCard/
│   ├── Metrics/         #   Section wrapper — composes MetricCard[]
│   ├── SkillPill/
│   ├── Skills/          #   Section wrapper — composes SkillPill[]
│   ├── Contact/
│   ├── Footer/
│   ├── SectionHeader/   #   Reusable title + subtitle
│   └── index.ts         #   Barrel re-export
├── data/
│   └── content.ts       #   All text, links, projects — single source of truth
├── hooks/
│   ├── useReveal.ts     #   IntersectionObserver scroll-triggered visibility
│   ├── useScrollPosition.ts  # rAF-throttled scroll offset
│   └── index.ts
├── styles/
│   ├── globals.css      #   CSS reset, custom properties, @font-face
│   └── tokens.ts        #   JS-side design tokens (mirrors CSS vars)
├── types/
│   └── index.ts         #   Shared TypeScript interfaces
├── App.tsx              #   Root layout — composes sections
├── main.tsx             #   Vite entry point
└── vite-env.d.ts        #   CSS module + Vite type declarations
```

### Design Decisions

| Decision | Rationale |
|---|---|
| **CSS Modules** over Tailwind/styled-components | Zero runtime, scoped by default, works with plain CSS — minimal learning curve and no lock-in. |
| **Colocated component folders** | Each component owns its markup, styles, and barrel export. Moving or deleting a feature is a single folder operation. |
| **Centralised `data/content.ts`** | Non-engineers can edit copy without touching component code. Trivially replaceable with a CMS fetch. |
| **Design tokens in both CSS vars and JS** | CSS vars for stylesheets, JS tokens for inline styles and motion libraries — one visual language, two consumption modes. |
| **Path aliases (`@/`, `@components/`)** | Avoids brittle `../../../` imports. Configured in both `tsconfig.json` and `vite.config.ts`. |
| **`useReveal` hook** | Scroll-triggered animations via IntersectionObserver — fires once, then disconnects to avoid re-triggers. |
| **`useScrollPosition` with rAF** | Throttled to animation frames to prevent layout thrashing on scroll-heavy pages. |

### Extending the Project

- **Add a page/route**: Install `react-router-dom`, wrap `App` in `<BrowserRouter>`, convert sections to `<Route>` targets.
- **Add a CMS**: Replace static imports in section wrappers with `useEffect` + fetch (or React Query / SWR). Types in `types/index.ts` already match a typical CMS schema.
- **Add dark mode**: Duplicate the `:root` block in `globals.css` under `[data-theme="dark"]`, toggle with a context provider.
- **Add tests**: Install `vitest` + `@testing-library/react`. Each component folder can hold a `*.test.tsx` alongside the source.
