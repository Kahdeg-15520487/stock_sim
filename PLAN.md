# MMO Stock Trading Simulator - PLAN.MD

## Overview
A web-based MMO trading game where players place positions on a 2D grid, and payouts occur when the stock price line crosses through their positions.

## Core Features

### 1. Stock Price Movement
- **Fixed 1-week cycle pattern**: Prices follow a predictable up/down trend cycle
- **Tick-based system**: 5 ticks per second
- **Time conversion**: 5 minutes real-time = 1 game day
- **2-minute downtime**: Between each game day
- **Random daily variation**: Each day has random fluctuations around the fixed trend
- **Admin/GM controls**: Can trigger events and manipulate stock prices

### 2. Position Grid System
- **2D Grid**: Cells with X/Y coordinates
- **Position Costs**: Each cell has a cost in $
- **Click-to-place**: Users click cells to place positions
- **Crossing Detection**: When price line crosses a cell, user gets payout

### 3. Multiplayer Features
- **Global Chat**: Real-time chat between players
- **15s Cooldown**: Message cooldown to prevent spam
- **Real-time Updates**: WebSocket-based state synchronization

### 4. Trading System
- **Buy Positions**: Place positions at specific X/Y coordinates
- **Sell Positions**: Close positions for profit/loss
- **Portfolio Tracking**: View current holdings and P&L
- **Transaction History**: Record all trades

## Tech Stack

### Frontend
- **Framework**: React + TypeScript
- **Build Tool**: Vite
- **State Management**: React Context + Hooks
- **Real-time**: Socket.io-client
- **Styling**: CSS Modules or Tailwind

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **WebSocket**: Socket.io
- **Database**: SQLite (for MVP)

### Architecture
```
stock_trade_sim/
├── client/           # React frontend
├── server/           # Node.js backend
│   ├── api/          # REST endpoints
│   ├── sockets/      # WebSocket handlers
│   └── models/       # Database models
├── database/         # SQLite schema
└── PLAN.md           # This file
```

## Implementation Plan

### Phase 1: Backend Foundation
1. Initialize Node.js Express server
2. Set up Socket.io for real-time communication
3. Create database schema (SQLite)
4. Implement user authentication (for MVP: simple session-based)
5. Create price movement engine
6. Implement position tracking

### Phase 2: Frontend Core
1. Set up React + TypeScript with Vite
2. Create 2D grid component
3. Implement price line visualization
4. Add click-to-place positions
5. Real-time price updates

### Phase 3: Multiplayer & Chat
1. Implement Socket.io clients
2. Create global chat component
3. Add 15s cooldown logic
4. Message synchronization

### Phase 4: Trading Features
1. Buy/sell position logic
2. P&L calculation
3. Transaction history
4. Portfolio dashboard

### Phase 5: Admin/GM Tools
1. Price manipulation controls
2. Event triggering system
3. Admin dashboard

## Database Schema (SQLite)

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  balance REAL DEFAULT 100000.00,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Positions Table
```sql
CREATE TABLE positions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  x_coordinate REAL NOT NULL,
  y_coordinate REAL NOT NULL,
  cost REAL NOT NULL,
  status TEXT DEFAULT 'OPEN', -- OPEN, CLOSED
  closed_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### Transactions Table
```sql
CREATE TABLE transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  type TEXT NOT NULL, -- BUY, SELL, PAYOUT, LOSS
  amount REAL NOT NULL,
  position_id INTEGER,
  tick_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### Game State Table
```sql
CREATE TABLE game_state (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tick_id INTEGER UNIQUE,
  price REAL NOT NULL,
  day INTEGER,
  day_offset REAL, -- 0-100 (100 = full day)
  is_downtime BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Price Movement Algorithm

### Fixed 1-Week Cycle
- **Week cycle**: 7 days of predefined trend pattern
- **Daily variation**: Random ±10% fluctuation around fixed trend
- **Tick generation**: 
  - Base trend from cycle
  - Add random noise
  - Smooth transitions between ticks

### Time Mapping
- **Real-time**: 5 minutes = 1 game day (300 seconds)
- **Tick rate**: 5 ticks/second
- **Total ticks per day**: 5 × 300 = 1500 ticks
- **Downtime**: 2 minutes (120 seconds) between days

### Price Range
- **Grid bounds**: X [0, 100], Y [0, 100]
- **Price normalization**: Map actual prices to grid coordinates
- **Trend direction**: Upward or downward based on cycle phase

## API Endpoints

### User Management
- `POST /api/auth/login` - Login with username
- `GET /api/user/me` - Get current user

### Positions
- `POST /api/positions` - Create new position
- `GET /api/positions` - Get user's positions
- `DELETE /api/positions/:id` - Close position

### Game State
- `GET /api/game/tick` - Get current tick data
- `GET /api/game/history` - Get price history
- `POST /api/game/tick` - Admin: Set tick manually

### Transactions
- `GET /api/transactions` - Get user's transaction history

### Chat
- `POST /api/chat/message` - Send message
- `GET /api/chat/messages` - Get chat history

## File Structure

```
stock_trade_sim/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Grid/
│   │   │   ├── PriceLine/
│   │   │   ├── PositionCell/
│   │   │   ├── Chat/
│   │   │   └── Portfolio/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── context/
│   │   └── App.tsx
│   └── package.json
├── server/
│   ├── src/
│   │   ├── routes/
│   │   ├── sockets/
│   │   ├── models/
│   │   └── services/
│   └── package.json
├── database/
│   └── schema.sql
├── package.json
└── PLAN.md
```

## MVP Scope (Minimum Viable Product)

1. ✅ Single user for now (no auth yet)
2. ✅ Basic 2D grid with position placement
3. ✅ Price line visualization
4. ✅ Random daily variation around fixed trend
5. ✅ Basic tick-based price updates
6. ✅ Simple transaction tracking
7. ⚠️ No real-time multiplayer (add later)
8. ⚠️ No admin controls (add later)

## Next Steps

1. Create database schema
2. Build backend server with Express
3. Implement price movement engine
4. Create React grid component
5. Connect frontend to backend
6. Add basic trading logic
7. Test and refine
