# AGENTS.md - Trivia Clash Development Guide

## Project Overview

Trivia Clash (معركة المعلومات) is a single-device, two-player Arabic trivia web app focused on soccer. The app generates questions via Gemini API and features a turn-based game with timer mechanics.

---

## Build, Lint, and Test Commands

### Development
```bash
npm run dev        # Start Vite dev server with hot reload
```

### Building
```bash
npm run build      # Run TypeScript compiler check + Vite production build
npm run preview    # Preview production build locally
```

### Linting
```bash
npm run lint       # Run ESLint on all files
```

### Type Checking
```bash
npx tsc -b         # Run TypeScript compiler check (also runs as part of build)
```

---

## Code Style Guidelines

### General Rules

- **Language**: TypeScript with React 19 (JSX)
- **Module System**: ESNext with `verbatimModuleSyntax`
- **Target**: ES2022
- **Strict Mode**: Enabled (strict TypeScript)
- **No Unused Code**: `noUnusedLocals` and `noUnusedParameters` enabled

### File Organization

- Component files: `src/App.tsx`, `src/components/*.tsx`
- Styles: colocated CSS files (`App.css`, `components/*.css`)
- Assets: `src/assets/` or `public/`
- Types: Define in `src/types/` or at top of relevant files

### Imports

- Use absolute imports for project modules
- Group imports: React first, then external libs, then internal
- Use `.tsx` for components, `.ts` for utilities
- Example:
  ```typescript
  import { useState, useEffect } from 'react'
  import { z } from 'zod'
  import { GameBoard } from './components/GameBoard'
  import './App.css'
  ```

### TypeScript Conventions

- Use explicit types for function parameters and return types
- Prefer interfaces over types for object shapes
- Use `type` for unions, primitives
- Enable strict null checks (default)
- Example:
  ```typescript
  interface Player {
    id: string
    name: string
    score: number
  }

  type GameState = 'setup' | 'loading' | 'playing' | 'ended'
  ```

### React Patterns

- Use functional components with hooks
- Prefer `useState` for local state, consider `useReducer` for complex state
- Extract custom hooks for reusable logic (`useGame`, `useTimer`)
- Keep components focused (single responsibility)
- Example:
  ```typescript
  function GameBoard({ categories, onSelect }: GameBoardProps) {
    const [selected, setSelected] = useState<string | null>(null)
    
    return (
      <div className="game-board">
        {/* ... */}
      </div>
    )
  }
  ```

### Naming Conventions

- **Components**: PascalCase (`GameBoard`, `QuestionCard`)
- **Functions/Variables**: camelCase (`handleAnswer`, `currentPlayer`)
- **Constants**: UPPER_SNAKE_CASE or camelCase for config objects
- **Files**: kebab-case (`game-board.tsx`, `use-timer.ts`)
- **Types/Interfaces**: PascalCase (`Question`, `Player`)

### CSS/Styling

- Use Tailwind CSS for styling (configured in `src/index.css`)
- Use Tailwind utility classes, avoid custom CSS when possible
- For complex styles, use colocated CSS files (`App.css`, `components/*.css`)
- RTL support: Ensure all layouts work with `dir="rtl"`
- Use `text-right` or `ltr` modifier when needed for mixed content

### Error Handling

- Use try/catch for async operations
- Display user-friendly Arabic error messages in the UI
- Log errors appropriately for debugging
- Handle API failures gracefully with retry mechanisms

### Git Conventions

- Commit messages: concise, descriptive
- Branch naming: feature/description, bugfix/description

---

## Project Structure

```
ai-clash/
├── src/
│   ├── assets/         # Static assets (images, fonts)
│   ├── components/     # React components
│   ├── hooks/          # Custom React hooks
│   ├── types/          # TypeScript type definitions
│   ├── utils/          # Utility functions
│   ├── App.tsx         # Main app component
│   ├── main.tsx        # Entry point
│   └── index.css       # Global styles
├── public/             # Public static assets
├── docs/               # Documentation (PRD.md, etc.)
├── package.json        # Dependencies and scripts
├── vite.config.ts      # Vite configuration
├── tsconfig.json       # TypeScript configuration
└── eslint.config.js    # ESLint configuration
```

---

## Key Dependencies

- **React 19** - UI framework
- **Vite 7** - Build tool
- **TypeScript 5.9** - Type checking
- **ESLint 9** - Linting with react-hooks plugin
- **Tailwind CSS 4** - Styling
- **React Router 7** - Routing
- **Axios** - HTTP client
- **React Icons** - Icon library
- **Zod** (optional) - Schema validation

---

## Common Development Tasks

### Adding a new component
1. Create `src/components/ComponentName.tsx`
2. Add props interface if needed
3. Export as default or named export
4. Add corresponding CSS file if needed
5. Import and use in parent component

### Adding a new screen
1. Create component in `src/components/screens/`
2. Add route handling in App.tsx
3. Manage state transitions appropriately

### Working with API calls
1. Use Axios for HTTP requests
2. Add proper timeout (15s for Gemini API)
3. Implement retry logic (1 retry for Gemini)
4. Handle errors with Arabic UI messages

---

## Notes

- The app is RTL (Arabic) - all text and layouts must support `dir="rtl"`
- No backend required - all state is in memory
- Gemini API key should be provided via environment variables
- Questions are generated dynamically - no static question data needed
