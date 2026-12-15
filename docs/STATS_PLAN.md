# Game stats for accounts: plan

Status: steps 1–3 built on branch feat/game-stats (2026-12-13). Badges (step 4)
not started. Decisions are at the end.

## Goal

Give signed-in players a record for every multiplayer game: wins, losses,
streaks and head-to-head records against friends. Stats are free. They give
people a reason to make an account and come back, and they lay the groundwork
for badges and cosmetics later. Accounts stay optional: guests play exactly as
today, but their games aren't recorded.

## Where things stand today

- The game server has no idea who is signed in. Players join with a name and a
  session token (`playerName` and `sessionToken` in the WebSocket URL). A
  signed-in player's name is their username, but that's only a claim from the
  browser, so a guest could type the same name.
- The game server has no database. It keeps rooms in Redis (RoomStore) and
  tells the site nothing about results. `Room.finishGame()` is where every game
  ends: it broadcasts `game_over` with a `GameStatus`
  (`winnerId`, `null` for a draw, plus optional `scores`) and sends the
  `game-finished` Umami event.
- The site already trusts the game server for one thing using a signed pass
  (shared/packPass.ts, HMAC with `PACK_PASS_SECRET`). Stats would use the same
  pattern in both directions.
- Daily Rank already stores per-account results (`daily_play`). Stats would
  link to that, not repeat it.

## How it would work

### 1. The game server learns who is signed in (account pass)

- New site route `POST /api/rooms/account-pass {roomCode}`. If the visitor is
  signed in, it returns a short-lived signed pass: `{userId, username,
  roomCode, expiry}`, signed like pack passes but with its own purpose field so
  one can never be used as the other.
- The room page asks for it right before connecting and adds `accountPass` to
  the WebSocket URL. Guests send nothing.
- The game server checks the signature, room code and expiry, then stores
  `userId` on the `Player` (and in `PlayerSnapshot`, so it survives a restart
  or reconnect). A bad or missing pass just means a guest; it never blocks
  joining.
- Bonus from ACCOUNTS_PLAN.md: with this in place, the lobby can show a small
  "verified account" badge next to account players, which the browser can't
  fake.

### 2. The game server reports each finished game to the site

- In `finishGame()`, if at least one player has a `userId`, the game server
  `POST`s to a new internal site route `/api/internal/game-results`, signed
  with a shared secret (header HMAC over the body). It goes to the existing
  `GAME_SERVER_INTERNAL_URL` link in reverse, so a new env var
  `SITE_INTERNAL_URL` on the game server (docker network address in prod,
  `http://127.0.0.1:3000` in dev).
- Body: `{gameId, roomCode, gameNumber, startedAt, endedAt, players: [{userId |
  null, name, outcome, place, score}]}`. Guests are listed with `userId: null`
  so a record can still say "beat 3 players".
- Fire-and-forget with one retry. If the site is down, that game's result is
  lost, which is acceptable for stats. It never delays the game-over screen.

### 3. The site stores results

New tables (migration 0005):

- `game_result`: id, game_id, room_code, player_count, started_at, ended_at,
  ended_by (`win` | `draw` | `opponent-left`).
- `game_result_player`: result_id, user_id (accounts only), outcome (`win` |
  `loss` | `draw`), place, score. Indexes on (user_id, ended_at) and
  (user_id, game_id). Rows go when the account is deleted (cascade).
- `user_game_stats`: user_id, game_id, played, wins, losses, draws,
  current_streak, best_streak, last_played_at. Updated in the same transaction
  as the insert so the stats page is one cheap read.

Head-to-head records are a query over `game_result_player` for two user ids
(only between two accounts: guest names aren't stable).

### Outcome rules per game

- Two-player games (Tic-Tac-Toe, Connect Four, Battleship, Rock Paper
  Scissors, Rule Out): winner wins, the other loses; `winnerId: null` is a draw
  for both.
- Up to 8 players (Hangman, Word Scramble, Reaction Race): the winner gets a
  win, everyone else a loss; `place` comes from `scores` (ties share a
  place). A tie for first (`winnerId: null`) is a draw for the players tied
  for first and a loss for everyone below them.
- Head-to-head records compare places: finishing above someone is a win
  against them, below a loss, level a draw (the same as win/loss/draw in
  two-player games).
- Someone who leaves in the first 30 seconds of a game that goes on without
  them isn't recorded at all.
- Opponent left mid-game: open question below.
- Rule Out trial games count like any other game.

### 4. What players see

- **Game-over screen** (the biggest win): for account players, one line under
  the result, e.g. "You're 7–5 against Sam · 3 wins in a row". For guests: "Sign
  in to keep your record" (links to sign-in, then back to the room). Both get
  Umami events so the sign-up effect shows in the funnel.
- **Account → Stats page** (`/account/stats`): per game played / won / win
  rate / best streak, most-played opponents with records, recent games, and a
  link to Daily Rank history.
- **Game pages**: a small "Your record" card for signed-in players who have
  played that game.
- Public profile pages are left for later (see open questions).

### 5. Later: badges

Earned badges computed from `user_game_stats` (first win, 10/100 wins, 5-game
streak, played every game, Daily Rank streaks). Shown on the stats page and,
via the account pass, next to names in lobbies. This is where paid cosmetics
(name colors, piece skins) would plug in afterwards.

## Build order

1. Account pass + verified badge in lobbies (small, useful on its own).
2. Results callback + tables + migration.
3. Game-over line, guest sign-in prompt, stats page.
4. Badges (separate PR).

Steps 1–3 can be one PR or three; 1 and 2 are mostly server plumbing, 3 is the
visible part. Rough size: 2–3 sessions of work for 1–3.

## Other changes it needs

- Privacy policy: say that game results are stored with the account (and
  deleted with it). No new third parties.
- New secret for the results callback (or reuse `PACK_PASS_SECRET` with a
  different purpose field). Never in `.env.production`.
- ADDING_GAMES.md: new games get stats for free as long as the engine reports
  `winnerId` (and `scores` for multi-player games).

## Decisions (Mark, 2026-12-13)

1. **Opponent leaves mid-game:** win for whoever stayed, loss for the leaver,
   only if the game had run at least 30 seconds when they left. A disconnect
   ends the game only after the 60-second reconnect window, so the 30 seconds
   are measured to when they disconnected, not to when the game ended.
2. **No public profiles.** Stats are private (Account → Stats and the
   game-over line). Revisit only if players ask for them.
3. **Same account twice:** a second seat on the same account in one room plays
   unrecorded. Different accounts owned by one person aren't policed.
4. **No backfill:** stats start on deploy day.

## As built (differences from the plan above)

- The account pass and the results signature reuse `PACK_PASS_SECRET`, each
  with its own purpose, so there's no new secret. The game server needs
  `SITE_INTERNAL_URL` (set in docker-compose.yml; dev defaults to
  http://127.0.0.1:3000).
- `game_result_player` also keeps the name each account played under, so
  "recent games" can list the other players.
- The verified badge shows only when the name in the room is the account's
  username (an account that had to pick another name still gets stats).
