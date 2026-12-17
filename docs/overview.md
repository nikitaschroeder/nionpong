# nionpong – Structure Overview

nionpong is a beer pong scoring app. Sensors under the cups detect thrown balls, a Raspberry Pi Zero forwards those hits over MQTT, and a .NET backend runs the game modes and stores results. An Angular frontend shows live scores and manages players.

## Components

| Component | Technology | Responsibility |
|---|---|---|
| Sensor node | Raspberry Pi Zero, Python (gpiozero) | Detects ball hits via sensors under each cup, debounces them, publishes raw hit events |
| Message broker | Mosquitto (MQTT) | Receives sensor messages and forwards them to the backend |
| Backend | .NET (ASP.NET Core) | MQTT subscriber, game engine (game modes), REST API, SignalR hub |
| Database | PostgreSQL (or SQLite) via EF Core | Players, games, rounds, and raw hit events |
| Frontend | Angular | Game setup, player list, live scoreboard |

## Data flow

```
Pi Zero (sensors)
   │  MQTT publish: /hit/becher{n}
   ▼
Mosquitto broker
   │  MQTT subscribe: /hit/+
   ▼
.NET backend  ──► game engine ──► database
   │  │  SignalR (live updates)        │  MQTT publish: /led/becher{n} (retained)
   ▼  ▼                                ▼
Angular frontend                  ESP32 cup LEDs
```

## Key design decisions

- **Sensors report raw events only.** Each hit is published with its cup ID. The backend decides what the hit means for the score.
- **Game logic lives in the backend.** Each game mode is a separate class with the same interface, so new modes can be added without changing the hardware.
- **The home page lists the game modes.** Each mode is an `IGameMode` class (name, description, image file in `frontend/public/assets/games/`), registered in `GameModeRegistration` and served by `GET /api/game-modes`. The name is also the key. A playable mode needs its own `/play/<name>` page (name lowercased); without one, `/play/<name>` says there is no game yet.
- **Raw hit events are stored.** Results can be recalculated later and games can be replayed for debugging.
- **Survival rules.** The game starts with 30 s. One cup is red and moves to another cup every 5 s. Hitting any other cup adds 3 s, hitting the red cup removes 5 s, and the game ends at 0 s (the score is the seconds survived).
- **Last Breath rules.** The game starts with 60 s that drain in real time and ends at 0 s (the score is the seconds survived). One cup is green. Hitting any other cup adds 1 s, hitting the green cup adds 5 s (not stacked) and picks a new green cup at once. A green cup that is not hit within 5 s moves to another cup, without a penalty.
- **Games and leaderboards.** `POST /api/games` takes `{ playerId, mode }` with `mode` `minute rush`, `survival` or `last breath` (a minute rush game always lasts one minute). `GET /api/leaderboard/{mode}` returns `{ playerId, playerName, score }` per player: hits for minute rush, seconds for survival and last breath (the old `GET /api/leaderboard` is gone).
- **Live updates use SignalR**, not polling.

## MQTT topics

| Topic | Payload | Published by |
|---|---|---|
| `/hit/becher1` ... `/hit/becher6` | `1` (a hit on that cup) | Pi Zero |
| `/led/becher1` ... `/led/becher6` | JSON, retained, see below | Backend |

LED payloads are JSON. The ESP32 ignores messages it does not know. All cups are turned off when a game ends and when the backend starts.

```json
{"effect":"solid","color":"#FF0000","brightness":255}
{"effect":"off"}
```

`tools/NionPong.BoxSimulator` replaces the box during development: embedded MQTT broker on port 1883, page on http://localhost:5180 to send hits and LED messages.

## Planned backend modules

- `Mqtt/` – MQTT client as a background service, turns messages into hit events
- `GameModes/` – game mode implementations and the game state machine
- `Data/` – EF Core entities and database context
- `Api/` – REST endpoints for players, games, and modes
- `Hubs/` – SignalR hub for live scoreboard updates

## Planned frontend modules

- Game setup (choose mode and players)
- Live scoreboard
- Player management
