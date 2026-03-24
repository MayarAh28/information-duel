# PRD: Trivia Clash (معركة المعلومات)

## Summary

Single-device, two-player Arabic trivia web app focused on soccer (football). Players select 6 categories, Gemini API generates 36 questions, players alternate turns answering with a countdown timer and a steal mechanic. Entire UI is in Arabic (RTL).

---

## Problem

No simple Arabic trivia game exists for two players on one device without app installation or account creation.

---

## Users

Two players in the same physical location sharing one device (mobile or desktop).

---

## App Flow

### Screen 1: Game Setup

- Input: game name, player 1 name, player 2 name
- Select exactly 6 categories from the category list (fixed list + custom input option)
- "Start Game" button disabled until all fields filled and 6 categories selected

### Screen 2: Loading

- Call Gemini API to generate 36 questions
- Show loading indicator
- On failure: show error message + retry button

### Screen 3: Game Board

- 6-column × 6-row grid (one column per category)
- Each cell shows: category name + point value (200 / 400 / 600)
- Both players' current scores always visible
- Active player's turn clearly highlighted
- Answered cells: disabled, visually distinct (muted color)

### Screen 4: Question Screen

- Display question text only — no hints, no answer
- 60-second countdown for the active player
- After 60s expires: 10-second steal countdown for the other player
- "Show Answer" button — visible at all times, pressable by either player
- After answer revealed: buttons to award points — "Player 1 answered correctly" / "Player 2 answered correctly" / "Nobody answered"
- Points awarded based on mutual agreement between players

### End Screen

- Final scores for both players
- Winner announcement
- "Play Again" button → returns to setup screen

---

## Game Logic

### Question Structure

| Level      | Points | Questions per Category |
| ---------- | ------ | ---------------------- |
| Medium     | 200    | 2                      |
| Hard       | 400    | 2                      |
| Impossible | 600    | 2                      |

**Total: 36 questions (6 categories × 6 questions)**

### Turn Rules

1. Player 1 always starts
2. Active player picks any available question from the board
3. 60-second timer starts
4. If timer expires without "Show Answer" pressed: turn passes to opponent with a 10-second steal timer
5. If steal timer also expires: question marked as unanswered, no points awarded
6. After each question: turn passes to the other player

### Scoring

- Either player presses "Show Answer" at any time
- Three award buttons appear: Player 1 correct / Player 2 correct / Nobody
- Full point value awarded to the correct player
- Steal scenario: stealing player receives full points

---

## Gemini API

### Prompt

```
You are a trivia question creator. Write all questions and answers in Arabic (Formal Modern Standard Arabic).

Selected categories: [category list]

For each category, generate 6 questions:
- 2 medium questions (200 points)
- 2 hard questions (400 points)
- 2 impossible questions (600 points)

Respond with JSON only, no preamble:
{
  "categories": [
    {
      "name": "category name in Arabic",
      "questions": [
        { "question": "question text", "answer": "answer text", "points": 200 },
        ...
      ]
    }
  ]
}
```

### Error Handling

- 15-second timeout
- 1 automatic retry on failure
- Clear Arabic error message + manual retry button on second failure

---

## Default Category List

### Football Categories (Soccer) — primary pool

| Category                | Description                                                         |
| ----------------------- | ------------------------------------------------------------------- |
| Club History & Legends  | Historic clubs, iconic players, trophies, records                   |
| World Cup & Tournaments | FIFA World Cup, Euros, Copa América, AFCON, Asian Cup               |
| Players & Stats         | Goals, appearances, awards, individual records                      |
| Tactics & Formations    | Systems, pressing styles, iconic tactical setups                    |
| Transfers & Market      | Transfer fees, agents, windows, record deals                        |
| Stadiums & Fans         | Capacities, atmospheres, ultras, chants                             |
| Referees & Rules        | Laws of the game, VAR, famous decisions                             |
| Arabic Football         | Saudi Pro League, Egyptian Premier League, Gulf leagues, Arab clubs |

### Non-Football Categories — secondary pool

History, Geography, Science, Art & Culture, Technology, Movies & TV

**Rules:**

- Players must select exactly 6 categories per game

- UI enforces this constraint with clear messaging
- Custom category: free-text input allowed; counts toward the football/non-football limit based on player declaration (football or other)

---

## UI/UX Requirements

- Text direction: RTL throughout entire app
- Font: Arabic-optimized (Cairo or Tajawal via Google Fonts)
- Question screen: large text, calm background, timer prominent
- Countdown turns red in the last 10 seconds
- Board: 6×6 grid responsive on small screens
- No backend, no database — all state in memory (session only)

---

## Out of Scope (V1)

- Multiplayer over network / multiple devices
- Saving game history or results
- User accounts
- More than 2 players
- Statistics tracking
- Sound effects or animations
