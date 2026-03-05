# Trivia Clash - Detailed Tasks

## Phase 1: Project Setup

### 1.1 Initialize Project
- [ ] Run `npm create vite@latest ai-clash -- --template react-ts`
- [ ] Install dependencies: axios, react-icons, zod (optional)
- [ ] Install dev dependencies: eslint, @eslint/js, typescript-eslint

### 1.2 Configure Tailwind CSS
- [ ] Install Tailwind CSS v4 with Vite
- [ ] Configure tailwind.config.js with content paths
- [ ] Add RTL support in index.css
- [ ] Test Tailwind utilities work

### 1.3 Set Up Fonts
- [ ] Import Cairo and Tajawal fonts from Google Fonts in index.html
- [ ] Set default font family in Tailwind config
- [ ] Apply font to root element

### 1.4 Configure Linting & TypeScript
- [ ] Configure eslint.config.js with React rules
- [ ] Enable strict mode in tsconfig.json
- [ ] Verify no lint errors on empty project

### 1.5 Create Folder Structure
- [ ] Create src/components/ directory
- [ ] Create src/hooks/ directory
- [ ] Create src/types/ directory
- [ ] Create src/utils/ directory
- [ ] Create src/services/ directory

---

## Phase 2: Game Setup Screen

### 2.1 Create Setup Form
- [ ] Create SetupScreen.tsx component
- [ ] Add game name input field with Arabic label
- [ ] Add player 1 name input field
- [ ] Add player 2 name input field
- [ ] Add validation for all name fields (required, non-empty)

### 2.2 Build Category Selection
- [ ] Create CategoryList.tsx component
- [ ] Add 14 default categories data (8 football + 6 non-football)
- [ ] Create CategoryCard component with select/deselect toggle
- [ ] Display selected count (e.g., "5/6 محددة")
- [ ] Disable selection after 6 categories selected

### 2.3 Custom Category Input
- [ ] Add "إضافة فئة مخصصة" button
- [ ] Create custom category input modal/inline field
- [ ] Allow free-text category name input
- [ ] Add custom category to selection list
- [ ] Mark custom category for football/non-football tracking

### 2.4 Start Game Button
- [ ] Create StartButton component
- [ ] Implement validation: all fields filled + exactly 6 categories
- [ ] Disable button until validation passes
- [ ] Add visual feedback for validation state
- [ ] Connect to game start callback

---

## Phase 3: Gemini API Integration

### 3.1 Create API Client
- [ ] Create src/services/api.ts
- [ ] Set up Axios instance with base configuration
- [ ] Add 15-second timeout to axios config
- [ ] Add request interceptor for API key header

### 3.2 Question Generation Service
- [ ] Create generateQuestions() function
- [ ] Build prompt with selected categories
- [ ] Parse JSON response from Gemini
- [ ] Validate response structure (6 categories × 6 questions)

### 3.3 Error Handling
- [ ] Implement 1 automatic retry on failure
- [ ] Create error state types
- [ ] Add timeout error handling
- [ ] Create Arabic error messages

### 3.4 Loading Screen
- [ ] Create LoadingScreen.tsx component
- [ ] Add Arabic loading text ("جاري تحميل الأسئلة...")
- [ ] Create spinner/loading animation
- [ ] Add timeout handling (show error after 15s even if loading)

### 3.5 Error & Retry UI
- [ ] Create ErrorScreen.tsx component
- [ ] Display Arabic error message
- [ ] Add retry button
- [ ] Implement manual retry on second failure

---

## Phase 4: Game Board Screen

### 4.1 Grid Layout
- [ ] Create GameBoard.tsx main component
- [ ] Build 6-column grid using CSS Grid
- [ ] Add category headers (column titles)
- [ ] Create 6 rows (2 medium, 2 hard, 2 impossible per category)

### 4.2 Cell Display
- [ ] Create QuestionCell component
- [ ] Display point value (200, 400, 600)
- [ ] Show category name above points
- [ ] Style cell for unanswered state (clickable)

### 4.3 Cell States
- [ ] Implement answered cell styling (muted/disabled)
- [ ] Add disabled state for answered cells
- [ ] Prevent clicks on answered cells

### 4.4 Player Info Panel
- [ ] Create PlayerScore component
- [ ] Display both player scores
- [ ] Highlight active player with visual indicator
- [ ] Show player names

### 4.5 Question Selection
- [ ] Add onClick handler to cells
- [ ] Validate cell is unanswered before selection
- [ ] Navigate to QuestionScreen on selection
- [ ] Pass selected question data

---

## Phase 5: Question Screen

### 5.1 Question Display
- [ ] Create QuestionScreen.tsx component
- [ ] Display question text in large Arabic font
- [ ] Style background for calm appearance
- [ ] Add category name display

### 5.2 Timer Implementation
- [ ] Create useTimer custom hook
- [ ] Implement 60-second countdown
- [ ] Display timer prominently
- [ ] Add visual warning at 10 seconds (red color)
- [ ] Handle timer expiration

### 5.3 Show Answer Button
- [ ] Create ShowAnswerButton component
- [ ] Position button for easy access by both players
- [ ] On click: stop timer, reveal answer
- [ ] Allow either player to press

### 5.4 Steal Mechanic
- [ ] Implement 10-second steal timer after main timer expires
- [ ] Show "Steal" prompt for opponent
- [ ] Handle steal timer expiration
- [ ] Mark question as unanswered if steal expires

### 5.5 Answer Reveal & Award
- [ ] Display answer in large text
- [ ] Create AwardButtons component
- [ ] Add "Player 1 answered correctly" button
- [ ] Add "Player 2 answered correctly" button
- [ ] Add "Nobody answered" button
- [ ] Handle point award logic

### 5.6 Turn Navigation
- [ ] After award: navigate back to game board
- [ ] Switch active player
- [ ] Mark question as answered
- [ ] Update scores

---

## Phase 6: End Screen

### 6.1 Final Scores Display
- [ ] Create EndScreen.tsx component
- [ ] Display Player 1 final score
- [ ] Display Player 2 final score
- [ ] Show score comparison

### 6.2 Winner Announcement
- [ ] Compare scores
- [ ] Display winner name
- [ ] Handle tie scenario
- [ ] Add celebratory styling

### 6.3 Play Again
- [ ] Create "Play Again" button
- [ ] Reset all game state
- [ ] Navigate to setup screen

---

## Phase 7: Game Logic & State Management

### 7.1 Game State Types
- [ ] Define GameState type ('setup' | 'loading' | 'playing' | 'ended')
- [ ] Define Player type with id, name, score
- [ ] Define Question type with question, answer, points, answered
- [ ] Define Category type with name, questions array

### 7.2 State Management
- [ ] Create useGame custom hook
- [ ] Manage game state in parent component
- [ ] Implement state transitions
- [ ] Handle setup → loading → playing → ended flow

### 7.3 Turn Logic
- [ ] Implement Player 1 starts first
- [ ] Toggle active player after each question
- [ ] Track current turn number

### 7.4 Scoring System
- [ ] Award full points to correct player
- [ ] Award full points to successful steal
- [ ] Award 0 points for "Nobody answered"
- [ ] Update player scores correctly

### 7.5 Question Tracking
- [ ] Track answered questions per category
- [ ] Prevent re-answering questions
- [ ] Handle all questions answered (end game)

---

## Phase 8: Polish & Testing

### 8.1 RTL Verification
- [ ] Test all screens in RTL mode
- [ ] Verify text alignment
- [ ] Check input field directions
- [ ] Test navigation flows

### 8.2 Responsive Design
- [ ] Test on mobile viewport (375px)
- [ ] Test on tablet viewport (768px)
- [ ] Test on desktop viewport (1024px+)
- [ ] Fix grid overflow issues on small screens

### 8.3 Arabic Text
- [ ] Verify all UI text in Arabic
- [ ] Check font rendering
- [ ] Test long question text wrapping

### 8.4 Timer Testing
- [ ] Test 60-second timer accuracy
- [ ] Test 10-second steal timer
- [ ] Test timer display updates
- [ ] Test red color at 10 seconds

### 8.5 Error Flow Testing
- [ ] Test API timeout
- [ ] Test retry mechanism
- [ ] Test manual retry
- [ ] Verify error messages display

### 8.6 Build Verification
- [ ] Run `npm run build`
- [ ] Fix any build errors
- [ ] Verify TypeScript compilation
- [ ] Run `npm run lint` and fix issues
