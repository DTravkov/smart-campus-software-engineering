# Room Availability Checker

React prototype app for checking Smart Campus room availability. Only feature is availability lookup, for now its impossible to create new booking.

## Setup

Requires Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. 
(in most cases: http://localhost:5173)

## Test

Use the following checks:

```bash
npm test          # Vitest, regression tests in src/lib/booking.test.ts
npm run typecheck
npm run lint
npm run build
```

Then manually enter start and end times in minutes to see the room occupation.
