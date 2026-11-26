# Blood Bank Management System
## Database and Integration Guide

### 1. Overview

This project uses PostgreSQL, Redis and Neo4j to manage and access blood bank information.

- **PostgreSQL:** Primary relational database and source of truth.
- **Redis:** In-memory cache for faster blood stock retrieval.
- **Neo4j:** Graph database for donor, hospital, blood request and blood group relationships.

### 2. Project Structure

```text
Blood-Bank-Management-System/
│
├── postgresql/
│   ├── allocation_service.py
│   ├── audit_logs.sql
│   ├── connection.py
│   ├── schema.sql
│   ├── test_queries.sql
│   └── transactions.sql
│
├── redis_layer/
│   ├── cache.py
│   ├── redis_config.py
│   └── stock_service.py
│
├── neo4j_layer/
│   ├── graph_queries.py
│   ├── neo4j_config.py
│   ├── queries.cypher
│   ├── schema.cypher
│   └── sync.py
│
├── tests/
│   ├── test_database.py
│   ├── test_integration.py
│   ├── test_neo4j.py
│   └── test_redis.py
│
├── backups/
├── docs/
└── .env
```

### 3. Database Responsibilities

#### PostgreSQL
- Stores users, donors, hospitals, donations, blood units and requests.
- Maintains relationships using primary keys and foreign keys.
- Supports transactional blood allocation.
- Uses row-level locking and `SKIP LOCKED` to help prevent duplicate allocation.
- Maintains audit logs.

#### Redis
- Caches eligible blood stock retrieved from PostgreSQL.
- Uses a default cache expiration of 300 seconds.
- Retrieves cached data when available.
- Invalidates stock cache after new allocations.

#### Neo4j
- Stores graph representations of donors, blood groups, hospitals and blood requests.
- Represents relationships using:
  - `HAS_BLOOD_GROUP`
  - `PLACED`
  - `NEEDS_BLOOD_GROUP`
- Supports graph-based donor and hospital request queries.
- Synchronizes selected data from PostgreSQL.

### 4. Environment Configuration

The project uses a `.env` file in the root directory.

Required variables:

```env
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=blood_bank_db
PG_USER=postgres
PG_PASSWORD=your_password

NEO4J_URI=bolt://localhost:7687
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=your_password
NEO4J_DATABASE=neo4j
```

Keep actual passwords private. Never upload the `.env` file to a public repository.

Redis currently uses its default local connection settings:
- Host: localhost
- Port: 6379
- Database: 0

### 5. Starting the Services

Before running Python integration scripts:

1. Start PostgreSQL and confirm it is running.
2. Open Ubuntu (WSL) and start Redis:
   ```bash
   sudo service redis-server start
   ```
3. Start Neo4j:
   ```bash
   sudo service neo4j start
   ```
4. Return to PowerShell and navigate to the project root.

### 6. Running the Components

Test PostgreSQL:

```powershell
python -m postgresql.connection
```

Test Redis stock retrieval:

```powershell
python -m redis_layer.stock_service
```

Synchronize PostgreSQL data to Neo4j:

```powershell
python -m neo4j_layer.sync
```

Run graph queries:

```powershell
python -m neo4j_layer.graph_queries
```

Check the allocation service module:

```powershell
python -m postgresql.allocation_service
```

The last command checks that the service loads; it does not execute a blood allocation.

### 7. Running Tests

Run the database structure tests:

```powershell
python tests/test_database.py
```

Run Redis tests:

```powershell
python tests/test_redis.py
```

Run Neo4j connection tests:

```powershell
python tests/test_neo4j.py
```

Run the combined integration tests:

```powershell
python tests/test_integration.py
```

### 8. Verified Results

The following checks have passed:

- PostgreSQL connection and database structure.
- Transaction function and audit view existence.
- Redis storage, retrieval and invalidation.
- Neo4j connectivity and graph queries.
- PostgreSQL-to-Neo4j synchronization.
- Combined integration test: 4/4 checks passed.

**Note:** A new end-to-end allocation using available blood stock has not yet been tested. The current sample requests are fulfilled and the existing blood units are allocated.

### 9. Data Flow

1. PostgreSQL stores the original blood bank records.
2. Redis retrieves and caches eligible blood stock.
3. The allocation service invokes PostgreSQL transaction functions.
4. Redis stock cache is invalidated when new allocations occur.
5. Neo4j receives selected donor, hospital and request information through the synchronization service.
6. Graph queries retrieve relationship-based information.

### 10. Important Security Notes

- Keep database passwords in `.env`.
- Do not commit credentials to GitHub.
- Keep database services restricted to the local development environment unless secure remote access is configured.
- Do not store unnecessary personal donor information in the graph database.