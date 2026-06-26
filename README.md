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

![ft_transcendence Demo](ft_transcendence.gif)

</div>

---

## Overview

**ft_transcendence** is a full-stack, real-time multiplayer gaming platform built with a microservices architecture. It is the capstone project of the 42 common core curriculum, challenging students to design, develop, and deploy a complete production-grade web application from scratch — covering frontend, backend, infrastructure, security, and observability.

The platform allows users to register (via email/password or 42 Intra OAuth 2.0), authenticate with JWT-based session management, and play multiple games online against other players in real-time. It features three distinct games — **UNO** (2–4 players), **Tic-Tac-Toe** (2 players), and **Liar's Bar** (2–4 players) — all powered by WebSocket connections through Socket.IO for low-latency, bi-directional game state synchronization. Beyond gameplay, users can engage through a real-time chat system with private messaging, friend management, player blocking, and in-game invite notifications. The platform tracks per-game statistics, maintains match history, calculates player rankings through a gamification system (levels, points, and ranks), and displays competitive leaderboards.

Under the hood, the backend is decomposed into **5 independent microservices** (User, UNO, Chat, Tic-Tac-Toe, Liar's Bar), each with its own SQLite database, communicating asynchronously via **RabbitMQ** message queues. All traffic is routed through a **ModSecurity WAF** with OWASP rules into an internal **Nginx** reverse proxy. Secrets (JWT keys, SSL certificates, service credentials) are centrally managed by **HashiCorp Vault**. The entire stack is containerized and orchestrated with **Docker Compose**, with full observability provided by an **ELK stack** (Elasticsearch, Logstash, Kibana) for centralized logging and **Prometheus + Grafana** for real-time metrics and alerting.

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

## Known Limitations

- Time management was a significant challenge — the team spent too much time on certain features, which limited polish on others.
- SQLite is suitable for this project's scale but would need to be replaced with PostgreSQL or similar for production use.
- Vault runs in development mode (non-persistent, single-key unseal) — not suitable for production.
- Self-signed SSL certificates require manual browser acceptance.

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

### Technical Stack

#### Frontend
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

#### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js + Express** | REST API and service framework |
| **TypeScript** | Type safety across all services |
| **Socket.IO** | Real-time game and chat communication |
| **Sequelize** | ORM for database access |
| **RabbitMQ** | Message broker between microservices |
| **JSON Web Tokens (JWT)** | Authentication (access + refresh tokens) |
| **bcrypt** | Password hashing |

#### Database
| Technology | Purpose |
|------------|---------|
| **SQLite** | Lightweight, file-based relational database |

SQLite was chosen for its simplicity and zero-configuration setup. Each microservice manages its own SQLite database file, fitting the microservices pattern of independent data stores. It requires no separate database server, keeping the deployment footprint small.

#### Infrastructure & Security
| Technology | Purpose |
|------------|---------|
| **Docker & Docker Compose** | Container orchestration |
| **Nginx** | Internal reverse proxy / API gateway |
| **ModSecurity** | Web Application Firewall (WAF) |
| **HashiCorp Vault** | Secret management (JWT keys, SSL certs) |
| **Self-signed SSL/TLS** | HTTPS encryption |

#### Monitoring & Logging
| Technology | Purpose |
|------------|---------|
| **Elasticsearch** | Log storage and search |
| **Logstash** | Log processing pipeline |
| **Kibana** | Log visualization dashboard |
| **Prometheus** | Metrics collection |
| **Grafana** | Metrics visualization and alerting |
| **Node Exporter / cAdvisor** | System and container metrics |

---

## Individual Contributions

### [alouribi](https://github.com/anasslouribi)
- Designed and implemented the **microservices architecture** — split the backend into 5 independent services with Docker Compose orchestration
- Set up **RabbitMQ** message broker for inter-service communication (game results → user stats)
- Deployed the **ELK stack** (Elasticsearch, Logstash, Kibana) for centralized log management
- Configured **Prometheus + Grafana** monitoring with Node Exporter, cAdvisor, and Nginx Exporter
- Implemented **game statistics**, match history tracking, and the leaderboard system
- Configured **Nginx** as internal reverse proxy with upstream routing and rate limiting

### [anqabbal](https://github.com/Anasqabbal)
- Built the **Liar's Bar** game service — bluffing card game with real-time multiplayer
- Implemented **ModSecurity WAF** as the external entry point with OWASP security rules
- Set up **HashiCorp Vault** for centralized secret management (JWT secrets, SSL certificates, service credentials)
- Contributed to **game customization** options

### [zgtaib](https://github.com/zatrange)
- Developed the **UNO game** — complete card game logic (deck, draw, play, turn management)
- Implemented **remote player** support via Socket.IO WebSockets for real-time gameplay
- Built **multiplayer support** for 2–4 concurrent players with proper state synchronization
- Contributed to **game customization** options

### [aelbouab](https://github.com/Aelbouabi)
- Built the **User Service** — registration, login, profile editing, account deletion
- Implemented **JWT authentication** with access tokens (10min) and refresh tokens (7 days)
- Integrated **42 Intra OAuth 2.0** with automatic account creation
- Created the **public REST API** with secured endpoints and rate limiting
- Implemented the **gamification system** — levels, points, and rank progression

### [mkaoukin](https://github.com/mohamedKoukine)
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

---

## AI Usage

AI tools and agents were used extensively throughout the project as a core part of our development workflow:

- **AI Assistants**: **Claude** and **ChatGPT** were used for understanding concepts, writing boilerplate, and exploring unfamiliar technologies.
- **AI Coding Agents**: **Claude Code**, **Antigravity**, and **Codex** were used as agentic coding assistants — helping with debugging complex issues, adding new features, and accelerating development to deliver the project within the team's set deadline.
- **Debugging**: Identifying and resolving bugs, especially rare edge cases in WebSocket synchronization and microservice communication.
- **Code Assistance**: Helping write repetitive boilerplate code (API routes, model definitions, Docker configurations).
- **Documentation**: Understanding and documenting the tools and technologies used (ModSecurity rules, Vault configuration, ELK pipeline setup).
- **Explaining Tools**: Learning how to configure and integrate unfamiliar technologies (Prometheus exporters, Logstash pipelines, Nginx rate limiting).

AI was used as a productivity tool — all code was reviewed, understood, and adapted by team members before integration.
