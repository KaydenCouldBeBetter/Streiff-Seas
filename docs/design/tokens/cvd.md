# Color vision

Made by scripts/tokens.ts from tokens.json. Don't edit it by hand. Distances are CIEDE2000: under about 2 is hard to see, and under 10 is marked as close. The mark is a prompt to look at the pair, not proof that 10 is enough. The three kinds of color blindness are simulated at full strength (Machado and others, 2009).

Every status also has its own word and icon, so a close pair is a note, not a failure (`brief.md` 6.1).

## Status fills, light

| Pair | Full color | Red-blind | Green-blind | Blue-blind |
|---|---|---|---|---|
| Pending and Verified | 27.1 | 20.5 | 21.5 | 36.6 |
| Pending and Rejected | 29.0 | 20.4 | 16.5 | 8.1 (close) |
| Pending and Retracted | 27.5 | 27.8 | 27.6 | 23.9 |
| Verified and Rejected | 38.7 | 11.3 | 10.0 | 41.4 |
| Verified and Retracted | 15.1 | 9.3 (close) | 7.2 (close) | 11.4 |
| Rejected and Retracted | 24.3 | 14.8 | 16.1 | 22.4 |

## Status fills, dark

| Pair | Full color | Red-blind | Green-blind | Blue-blind |
|---|---|---|---|---|
| Pending and Verified | 26.8 | 8.7 (close) | 11.3 | 40.0 |
| Pending and Rejected | 23.4 | 16.7 | 12.7 | 11.5 |
| Pending and Retracted | 27.3 | 25.3 | 27.7 | 29.7 |
| Verified and Rejected | 44.2 | 16.7 | 10.7 | 46.0 |
| Verified and Retracted | 24.7 | 21.5 | 18.7 | 16.2 |
| Rejected and Retracted | 27.1 | 12.3 | 18.0 | 33.3 |

## The primary color against each status's text

20 or more, so a button never looks like a status.

| Status | Light | Dark |
|---|---|---|
| Pending | 27.7 | 28.3 |
| Verified | 27.7 | 23.1 |
| Rejected | 29.8 | 23.9 |
| Retracted (left out of the rule) | 14.5 | 9.9 |

Retracted is gray on purpose, and this look's primary is ink, so they are closer. The chip is a pale box with an edge, an icon and its word; a button is a solid block.
