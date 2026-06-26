*This project has been created as part of the 42 curriculum by alouribi, anqabbal, zgtaib, aelbouab, mkaoukin.*

---

# ft_transcendence — Multiplayer Gaming Platform

<div align="center">

![Frontend](https://img.shields.io/badge/Frontend-Next.js-black)
![Backend](https://img.shields.io/badge/Backend-Express.js-green)
![Database](https://img.shields.io/badge/Database-SQLite-blue)
![Infra](https://img.shields.io/badge/Infra-Docker-blue)
![Monitoring](https://img.shields.io/badge/Monitoring-Prometheus%20%2B%20Grafana-orange)
![Logging](https://img.shields.io/badge/Logging-ELK%20Stack-yellow)
![Security](https://img.shields.io/badge/Security-ModSecurity%20%2B%20Vault-red)

</div>

---

## Description

**ft_transcendence** is a full-stack, real-time multiplayer gaming platform built with a microservices architecture. It is the final project of the 42 common core, challenging students to build a complete web application from scratch.

The platform allows users to register, authenticate, and play multiple games online against other players in real-time. It features three distinct games — **UNO**, **Tic-Tac-Toe**, and **Liar's Bar** — all playable in multiplayer mode via WebSockets. Users can chat, add friends, block players, view leaderboards, track match history, and customize their profiles.

### Key Features

- **Three multiplayer games**: UNO (2–4 players), Tic-Tac-Toe (2 players), Liar's Bar (2–4 players)
- **Real-time gameplay** via WebSockets (Socket.IO)
- **Live chat** with private messaging, friend system, blocking, and game invites
- **User management** with JWT authentication and 42 Intra OAuth 2.0
- **Leaderboards, rankings, and match history** per game
- **Microservices architecture** with Docker orchestration
- **Enterprise-grade security**: ModSecurity WAF, HashiCorp Vault, rate limiting, HTTPS
- **Full observability**: ELK stack for logging, Prometheus + Grafana for monitoring

---

## Team Information

| Member      | Role(s)                | Responsibilities |
|-------------|------------------------|------------------|
| **alouribi**  | PM/PO                 | Microservices architecture, ELK stack (Elasticsearch, Logstash, Kibana), Prometheus & Grafana monitoring, game statistics & match history |
| **zgtaib**    | PO                    | UNO game implementation, remote players, multiplayer support, game customization options |
| **aelbouab**  | Tech Lead             | User management & authentication, OAuth 2.0 (42 Intra), public API, gamification system |
| **anqabbal**  | Developer             | Liar's Bar game (second game), WAF/ModSecurity + HashiCorp Vault, game customization options |
| **mkaoukin**  | Developer             | Live chat system, real-time messaging, friend/block features, advanced chat features |

---

## Project Management

- **Task Distribution**: Work was divided by feature domains. Each member owned specific modules and services end-to-end.
- **Meetings**: Regular in-person meetings — the team worked side by side throughout the project.
- **Project Management Tool**: [GitHub](https://github.com) — issues, branches, and pull requests for tracking progress.
- **Communication**: [Discord](https://discord.com) for remote coordination and quick discussions.

---

## Technical Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **Next.js 13** (React 18) | App framework with App Router |
| **TypeScript** | Type safety |
| **TailwindCSS** | Utility-first styling |
| **Ant Design** | UI component library |
| **Zustand** | Lightweight state management |
| **Socket.IO Client** | Real-time WebSocket communication |
| **Framer Motion** | Animations |
| **Axios** | HTTP client with JWT interceptors |

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js + Express** | REST API and service framework |
| **TypeScript** | Type safety across all services |
| **Socket.IO** | Real-time game and chat communication |
| **Sequelize** | ORM for database access |
| **RabbitMQ** | Message broker between microservices |
| **JSON Web Tokens (JWT)** | Authentication (access + refresh tokens) |
| **bcrypt** | Password hashing |

### Database
| Technology | Purpose |
|------------|---------|
| **SQLite** | Lightweight, file-based relational database |

SQLite was chosen for its simplicity and zero-configuration setup. Each microservice manages its own SQLite database file, fitting the microservices pattern of independent data stores. It requires no separate database server, keeping the deployment footprint small.

### Infrastructure & Security
| Technology | Purpose |
|------------|---------|
| **Docker & Docker Compose** | Container orchestration |
| **Nginx** | Internal reverse proxy / API gateway |
| **ModSecurity** | Web Application Firewall (WAF) |
| **HashiCorp Vault** | Secret management (JWT keys, SSL certs) |
| **Self-signed SSL/TLS** | HTTPS encryption |

### Monitoring & Logging
| Technology | Purpose |
|------------|---------|
| **Elasticsearch** | Log storage and search |
| **Logstash** | Log processing pipeline |
| **Kibana** | Log visualization dashboard |
| **Prometheus** | Metrics collection |
| **Grafana** | Metrics visualization and alerting |
| **Node Exporter / cAdvisor** | System and container metrics |

---

## Architecture Overview

The application follows a microservices architecture. All external traffic enters through a **ModSecurity WAF**, which forwards to an internal **Nginx** reverse proxy that routes to the appropriate service.

```
User → WAF (ModSecurity) :8443/HTTPS
       ↓
    Nginx :80 (Internal)
       ├─→ Frontend           :3000
       ├─→ UNO Game Service   :3001  (WebSocket)
       ├─→ Chat Service       :3002  (WebSocket)
       ├─→ Tic-Tac-Toe Service:3003  (WebSocket)
       ├─→ Liar's Bar Service :3004  (WebSocket)
       └─→ User Service       :4002  (REST API)

Supporting Infrastructure:
       ├─→ RabbitMQ           :5672  (Message Queue)
       ├─→ Vault              :8200  (Secrets)
       ├─→ Elasticsearch      :9200  (Logs)
       ├─→ Kibana             :5601  (Log UI)
       ├─→ Prometheus         :9090  (Metrics)
       └─→ Grafana            :3010  (Metrics UI)
```

---

## Database Schema

### Users Table
| Field | Type | Description |
|-------|------|-------------|
| `user_id` | INTEGER (PK) | Auto-incremented user ID |
| `username` | TEXT (UNIQUE) | User's display name |
| `email` | TEXT (UNIQUE) | User's email address |
| `password` | TEXT | Hashed password (bcrypt) |
| `intra_auth` | BOOLEAN | Whether user signed up via 42 OAuth |
| `img` | TEXT | Profile avatar path |
| `banner` | TEXT | Profile banner path |
| `wins` / `loses` / `level` / `points` / `rank` | INTEGER | UNO game stats |
| `l_wins` / `l_loses` / `l_level` / `l_points` / `l_rank` | INTEGER | Liar's Bar stats |
| `t_wins` / `t_loses` / `t_level` / `t_points` / `t_rank` | INTEGER | Tic-Tac-Toe stats |

### Games Table
| Field | Type | Description |
|-------|------|-------------|
| `game_id` | INTEGER (PK) | Auto-incremented game ID |
| `player1_id` | INTEGER (FK → users) | First player |
| `player2_id` | INTEGER (FK → users) | Second player |
| `player3_id` | INTEGER (FK → users) | Third player (optional) |
| `game_type` | STRING | Game type (`uno`, `liars_bar`, `tic_tac_toe`) |
| `winner_id` | INTEGER (FK → users) | Winner of the match |
| `current_players` | INTEGER | Number of active players |
| `created_at` | DATE | Match timestamp |

### Chat Service Tables
| Table | Description |
|-------|-------------|
| **Message** | Chat message content, sender, conversation reference |
| **Conversation** | Private conversations between users |
| **Friendship** | Friend relationships between users |
| **Block** | Blocked user relationships |
| **Notification** | Game invites and message notifications |

### Relationships
- Each game references up to 3 players and 1 winner from the Users table (FK with `ON DELETE SET NULL`).
- Chat models reference users by ID for message ownership and conversation membership.

---

## Features List

| Feature | Description | Member(s) |
|---------|-------------|-----------|
| **User Registration & Login** | Email/password authentication with JWT (access + refresh tokens) | aelbouab |
| **42 Intra OAuth 2.0** | Login via 42's OAuth system, auto-creates account on first login | aelbouab |
| **Profile Management** | Edit username, email, password, avatar, and banner | aelbouab |
| **Public API** | Secured REST API with rate limiting and 5+ endpoints | aelbouab |
| **UNO Game** | Full card game with draw/play mechanics, 2–4 players online | zgtaib |
| **Remote Players** | Real-time multiplayer across separate machines via WebSockets | zgtaib |
| **Multiplayer (3+ players)** | UNO and Liar's Bar support up to 4 concurrent players | zgtaib |
| **Game Customization** | Customizable game settings and options | zgtaib |
| **Liar's Bar Game** | Bluffing card game with matchmaking and game history | anqabbal |
| **Tic-Tac-Toe Game** | Classic 3x3 grid game, online multiplayer | anqabbal |
| **WAF / ModSecurity** | Web Application Firewall protecting all incoming traffic | anqabbal |
| **HashiCorp Vault** | Centralized secret management for JWT keys, SSL certs, credentials | anqabbal |
| **Live Chat** | Real-time private messaging between users | mkaoukin |
| **Friends & Blocking** | Add/remove friends, block/unblock users | mkaoukin |
| **Game Invites & Notifications** | Invite friends to games, real-time notification system | mkaoukin |
| **Advanced Chat Features** | Conversation management, message history | mkaoukin |
| **Microservices Architecture** | Fully decoupled services communicating via RabbitMQ and HTTP | alouribi |
| **ELK Stack** | Elasticsearch + Logstash + Kibana for centralized logging | alouribi |
| **Prometheus + Grafana** | System, container, and application metrics with dashboards | alouribi |
| **Game Statistics & Match History** | Per-game stats tracking, recent matches, leaderboard | alouribi |

---

## Modules

### Points Summary

| Type | Count | Points Each | Total |
|------|-------|-------------|-------|
| Major Modules | 10 | 2 pts | 20 pts |
| Minor Modules | 6 | 1 pt | 6 pts |
| **Total** | **16** | | **26 pts** |

### Module Details

| # | Module | Type | Points | Member(s) | Implementation |
|---|--------|------|--------|-----------|----------------|
| 1 | Use a Frontend Framework | Minor | 1 | All | Next.js 13 with React 18 and TypeScript, using App Router for page routing |
| 2 | Use a Backend Framework | Minor | 1 | All | Express.js with TypeScript across all backend microservices |
| 3 | Allow Users to Interact with Other Users | Major | 2 | mkaoukin | Real-time chat via Socket.IO, friend system, blocking, game invites, notifications |
| 4 | Public API with Secured Key & Rate Limiting | Major | 2 | aelbouab | REST API with JWT authentication, Nginx rate limiting (auth: 10r/s, api: 30r/s), 5+ documented endpoints |
| 5 | Standard User Management & Authentication | Major | 2 | aelbouab | Registration, login, JWT access/refresh tokens, profile editing, account deletion |
| 6 | Game Statistics & Match History | Minor | 1 | alouribi | Per-game win/loss tracking, level/points/rank system, recent matches endpoint, leaderboard |
| 7 | Remote Authentication with OAuth 2.0 | Minor | 1 | aelbouab | 42 Intra OAuth integration with automatic account creation on first login |
| 8 | WAF/ModSecurity + HashiCorp Vault | Major | 2 | anqabbal | ModSecurity WAF as entry point with OWASP rules, Vault in dev mode for secrets (JWT, SSL certs, DB credentials) |
| 9 | Web-Based Game (UNO) | Major | 2 | zgtaib | Full UNO card game with deck management, turn logic, draw/play mechanics, and game state sync |
| 10 | Remote Players | Major | 2 | zgtaib | Socket.IO WebSocket connections enabling real-time play between players on separate machines |
| 11 | Multiplayer Game (3+ players) | Major | 2 | zgtaib | UNO and Liar's Bar support 2–4 concurrent players with proper turn management |
| 12 | Add Another Game | Major | 2 | anqabbal | Liar's Bar — bluffing card game with its own matchmaking, history, and dedicated service |
| 13 | Advanced Chat Features | Minor | 1 | mkaoukin | Conversation management, message history persistence, game invite modals |
| 14 | Game Customization Options | Minor | 1 | anqabbal, zgtaib | Configurable game settings and options for matches |
| 15 | Gamification System | Minor | 1 | aelbouab | Level progression, point accumulation, and rank calculation based on game performance |
| 16 | ELK Stack (Log Management) | Major | 2 | alouribi | Elasticsearch 8.11 for storage, Logstash for processing, Kibana for visualization |
| 17 | Prometheus + Grafana (Monitoring) | Major | 2 | alouribi | Prometheus scraping metrics from Node Exporter, cAdvisor, and Nginx Exporter; Grafana dashboards |
| 18 | Backend as Microservices | Major | 2 | alouribi | 5 independent services (User, UNO, Chat, Tic-Tac-Toe, Liar's Bar) with RabbitMQ messaging, individual databases, Docker orchestration |

---

## Individual Contributions

### alouribi
- Designed and implemented the **microservices architecture** — split the backend into 5 independent services with Docker Compose orchestration
- Set up **RabbitMQ** message broker for inter-service communication (game results → user stats)
- Deployed the **ELK stack** (Elasticsearch, Logstash, Kibana) for centralized log management
- Configured **Prometheus + Grafana** monitoring with Node Exporter, cAdvisor, and Nginx Exporter
- Implemented **game statistics**, match history tracking, and the leaderboard system
- Configured **Nginx** as internal reverse proxy with upstream routing and rate limiting

### anqabbal
- Built the **Liar's Bar** game service — bluffing card game with real-time multiplayer
- Implemented **ModSecurity WAF** as the external entry point with OWASP security rules
- Set up **HashiCorp Vault** for centralized secret management (JWT secrets, SSL certificates, service credentials)
- Contributed to **game customization** options

### zgtaib
- Developed the **UNO game** — complete card game logic (deck, draw, play, turn management)
- Implemented **remote player** support via Socket.IO WebSockets for real-time gameplay
- Built **multiplayer support** for 2–4 concurrent players with proper state synchronization
- Contributed to **game customization** options

### aelbouab
- Built the **User Service** — registration, login, profile editing, account deletion
- Implemented **JWT authentication** with access tokens (10min) and refresh tokens (7 days)
- Integrated **42 Intra OAuth 2.0** with automatic account creation
- Created the **public REST API** with secured endpoints and rate limiting
- Implemented the **gamification system** — levels, points, and rank progression

### mkaoukin
- Built the **Chat Service** — real-time messaging via Socket.IO
- Implemented **friend system** — add, remove, and manage friendships
- Implemented **user blocking** functionality
- Created **game invite system** with real-time notifications
- Developed **advanced chat features** — conversation management, message history, invite modals

---

## Instructions

### Prerequisites

| Requirement | Version |
|-------------|---------|
| **Docker** | 20.10+ |
| **Docker Compose** | 2.0+ |
| **Make** | any |

### Environment Setup

Create a `.env` file at the project root with the following variables:

```env
# RabbitMQ
RABBITMQ_DEFAULT_USER=your_rabbitmq_user
RABBITMQ_DEFAULT_PASS=your_rabbitmq_password
AMQL_URL=amqp://your_rabbitmq_user:your_rabbitmq_password@rabbitmq:5672

# Authentication
JWT_SECRET=your_jwt_secret_key

# User Service
USER_SERVICE_PORT=4002
USER_SERVICE_URL=http://user-service:4002

# 42 Intra OAuth (optional — required for Intra login)
INTRA_UID=your_42_client_id
INTRA_SECRET=your_42_client_secret
INTRA_CALLBACK=https://localhost:8443/api/callback

# ELK
ELASTICSEARCH_HOSTS=http://elasticsearch:9200
```

### Build and Run

```bash
# Build all containers
make build

# Start all services
make up

# Start in development mode (with hot-reload)
make dev
```

### Access the Application

| Service | URL |
|---------|-----|
| **Application** | `https://localhost:8443` |
| **Kibana** (Logs) | `http://localhost:5601` |
| **Grafana** (Metrics) | `http://localhost:3010` |
| **Prometheus** | `http://localhost:9090` |
| **RabbitMQ Management** | `http://localhost:15672` |

> **Note**: You will see a browser security warning because the application uses a self-signed SSL certificate. This is expected for local development.

### Useful Commands

```bash
make logs      # View all container logs
make down      # Stop all services
make clean     # Remove containers and volumes
make fclean    # Full cleanup including images
```

---

## Resources

### Documentation & References
- [Next.js Documentation](https://nextjs.org/docs)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [Socket.IO Documentation](https://socket.io/docs/v4/)
- [Sequelize ORM Documentation](https://sequelize.org/docs/v6/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [ModSecurity Reference Manual](https://github.com/owasp-modsecurity/ModSecurity/wiki/Reference-Manual)
- [HashiCorp Vault Documentation](https://developer.hashicorp.com/vault/docs)
- [Elasticsearch Guide](https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html)
- [Prometheus Documentation](https://prometheus.io/docs/)
- [Grafana Documentation](https://grafana.com/docs/grafana/latest/)
- [RabbitMQ Tutorials](https://www.rabbitmq.com/tutorials)
- [JWT Introduction](https://jwt.io/introduction)
- [OAuth 2.0 Simplified](https://aaronparecki.com/oauth-2-simplified/)

### AI Usage

AI tools (**Claude** and **ChatGPT**) were used throughout the project for the following purposes:

- **Debugging**: Identifying and resolving bugs, especially rare edge cases in WebSocket synchronization and microservice communication.
- **Code Assistance**: Helping write repetitive boilerplate code (API routes, model definitions, Docker configurations).
- **Documentation**: Understanding and documenting the tools and technologies used (ModSecurity rules, Vault configuration, ELK pipeline setup).
- **Explaining Tools**: Learning how to configure and integrate unfamiliar technologies (Prometheus exporters, Logstash pipelines, Nginx rate limiting).

AI was used as a productivity tool — all code was reviewed, understood, and adapted by team members before integration.

---

## Known Limitations

- Time management was a significant challenge — the team spent too much time on certain features, which limited polish on others.
- SQLite is suitable for this project's scale but would need to be replaced with PostgreSQL or similar for production use.
- Vault runs in development mode (non-persistent, single-key unseal) — not suitable for production.
- Self-signed SSL certificates require manual browser acceptance.
