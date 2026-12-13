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
   │  MQTT publish: pong/sensor/{cupId}
   ▼
Mosquitto broker
   │  MQTT subscribe: pong/sensor/#
   ▼
.NET backend  ──► game engine ──► database
   │  SignalR (live updates)
   ▼
Angular frontend
```

## Key design decisions

- **Sensors report raw events only.** Each hit is published with its cup ID. The backend decides what the hit means for the score.
- **Game logic lives in the backend.** Each game mode is a separate class with the same interface, so new modes can be added without changing the hardware.
- **The home page lists the game modes.** Each mode is an `IGameMode` class (name, description, image file in `frontend/public/assets/games/`), registered in `GameModeRegistration` and served by `GET /api/game-modes`. The name is also the key. A playable mode needs its own `/play/<name>` page (name lowercased); without one, `/play/<name>` says there is no game yet.
- **Raw hit events are stored.** Results can be recalculated later and games can be replayed for debugging.
- **Live updates use SignalR**, not polling.

## MQTT topics

| Topic | Payload | Published by |
|---|---|---|
| `pong/sensor/{cupId}` | Hit event (timestamp, optional sensor data) | Pi Zero |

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
