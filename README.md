# k6 Performance Testing Project

A complete k6 load testing setup with Docker, InfluxDB, Grafana, and GitHub Actions CI/CD.

## Project Overview

This project includes:
- **k6 smoke test script** — load testing with GET, POST, and login scenarios
- **Docker Compose** — InfluxDB for data storage
- **Grafana** — real-time performance dashboards
- **GitHub Actions** — automated testing on push/PR
- **Custom metrics** — response time tracking and login success rate

## What the k6 script includes

- Simple GET request example
- Response checks for success and content validation
- POST request example with JSON payload
- Login-style request with Authorization header
- Custom metrics for response timing
- Multi-stage load pattern (smoke → load → stress)
- Configurable via environment variables

---

## Quick Start

### 1) Prerequisites

- Docker Desktop installed
- Grafana installed locally (or will use Docker Grafana)
- PowerShell or bash terminal
- k6 knowledge (basic)

### 2) Start InfluxDB container

```powershell
cd c:\Users\Asus\OneDrive\Desktop\K6
docker compose up -d influxdb
```

Verify it's running:
```powershell
docker compose ps
```

Expected output:
```
k6-influxdb   Up   0.0.0.0:8086->8086/tcp
```

### 3) Run k6 test

```powershell
./run-k6-docker.ps1
```

This will:
- Execute the smoke test
- Send results to InfluxDB (database: k6)
- Take approximately 40 seconds

Expected output: ✓ All thresholds passed

### 4) Open Grafana

Navigate to: http://localhost:3000

Login:
- Username: admin
- Password: admin

---

## Grafana Setup

### Step 1: Configure InfluxDB Data Source

1. Click **Settings** (gear icon, bottom left)
2. Click **Data sources**
3. Click **Add data source**
4. Select **InfluxDB**

Fill in:
```
URL: http://influxdb:8086
Database: k6
HTTP Method: GET
Version: InfluxDB 1.x / InfluxQL
User: (leave blank)
Password: (leave blank)
```

5. Click **Save & test**
6. Verify: "Data source is working"

### Step 2: Create Dashboard

1. Click **Dashboards** (top left)
2. Click **New dashboard**
3. Click **Add visualization**

### Step 3: Add Query Panels

#### Panel 1: Request Rate
- Data source: influx
- Query:
```sql
SELECT count("value") FROM "http_reqs" WHERE $timeFilter GROUP BY time($interval) fill(null)
```
- Format: Time series
- Unit: Short
- Press Shift + Enter to run

#### Panel 2: Response Time
- Data source: influx
- Query:
```sql
SELECT mean("value") FROM "http_req_duration" WHERE $timeFilter GROUP BY time($interval) fill(null)
```
- Format: Time series
- Unit: ms
- Press Shift + Enter to run

#### Panel 3: Error Rate
- Data source: influx
- Query:
```sql
SELECT mean("value") * 100 FROM "http_req_failed" WHERE $timeFilter GROUP BY time($interval) fill(null)
```
- Format: Time series
- Unit: percent
- Press Shift + Enter to run

#### Panel 4: Check Success Rate (Optional)
- Data source: influx
- Query:
```sql
SELECT mean("value") * 100 FROM "checks" WHERE $timeFilter GROUP BY time($interval) fill(null)
```
- Format: Time series
- Unit: percent
- Press Shift + Enter to run

#### Panel 5: Virtual Users (Optional)
- Data source: influx
- Query:
```sql
SELECT mean("value") FROM "vus" WHERE $timeFilter GROUP BY time($interval) fill(null)
```
- Format: Time series
- Press Shift + Enter to run

### Step 4: Save Dashboard

1. Click **Save dashboard** (top right)
2. Name: **k6 Performance Dashboard**
3. Click **Save**

---

## Running Tests

### Local Testing

Run a single test:
```powershell
./run-k6-docker.ps1
```

Run with custom parameters:
```powershell
$env:VUS=10; $env:DURATION="30s"; ./run-k6-docker.ps1
```

Run different test scenarios:
```powershell
$env:EXAMPLE="smoke"; ./run-k6-docker.ps1
$env:EXAMPLE="check"; ./run-k6-docker.ps1
$env:EXAMPLE="post"; ./run-k6-docker.ps1
$env:EXAMPLE="login"; ./run-k6-docker.ps1
```

### Viewing Results

1. Open Grafana: http://localhost:3000
2. Go to k6 Performance Dashboard
3. Adjust time range (top right) to Last 15 minutes or Last 1 hour
4. Graphs update in real-time

---

## k6 Script Parameters

The script accepts environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `BASE_URL` | https://test.k6.io | Target URL to test |
| `EXAMPLE` | smoke | Test type: smoke, check, post, login |
| `VUS` | 3 | Virtual users |
| `DURATION` | 20s | Test duration |
| `THINK_TIME` | 1 | Delay between requests (seconds) |
| `P95_LIMIT` | 500 | P95 response time threshold (ms) |
| `LOGIN_SUCCESS_LIMIT` | 99 | Login success rate threshold (%) |

Example:
```powershell
$env:BASE_URL="http://localhost:3000"
$env:VUS=5
$env:DURATION="60s"
./run-k6-docker.ps1
```

---

## Docker & InfluxDB

### Start/Stop containers

Start:
```powershell
docker compose up -d influxdb
```

Stop:
```powershell
docker compose down
```

View logs:
```powershell
docker compose logs influxdb -f
```

View measurements in InfluxDB:
```powershell
docker exec k6-influxdb influx -database k6 -execute 'SHOW MEASUREMENTS'
```

Available measurements:
- http_reqs
- http_req_duration
- http_req_failed
- checks
- vus
- response_time_metric
- data_received
- data_sent
- iteration_duration

---

## GitHub Actions CI/CD

### Setup

1. Commit changes:
```powershell
git add .
git commit -m "Add k6 tests and monitoring"
```

2. Push to GitHub:
```powershell
git push origin main
```

3. Workflow file location: `.github/workflows/k6-ci.yml`

### What the workflow does

- Runs on every push and pull request to main branch
- Starts InfluxDB container
- Runs k6 smoke test
- Exports results as JSON artifact
- Uploads artifact for download

### View results

1. Go to GitHub repository
2. Click **Actions** tab
3. Click the latest workflow run
4. Download **k6-results** artifact
5. Extract and view `artifacts/results.json`

---

## Troubleshooting

### InfluxDB connection refused

**Error:**
```
dial tcp 127.0.0.1:8086: connect: connection refused
```

**Solution:**
- Verify container is running: `docker compose ps`
- Restart: `docker compose restart influxdb`
- Use correct datasource URL: `http://influxdb:8086` (not `127.0.0.1:8086`)

### Grafana datasource not working

**Solution:**
1. Go to Settings → Data sources
2. Edit InfluxDB
3. URL must be: `http://influxdb:8086`
4. Click Save & test
5. Should show: "Data source is working"

### No data in dashboard

**Solutions:**
1. Verify k6 test ran: `./run-k6-docker.ps1`
2. Wait 30 seconds for data to appear
3. Refresh Grafana (Ctrl + R)
4. Check InfluxDB has data:
   ```powershell
   docker exec k6-influxdb influx -database k6 -execute 'SELECT * FROM http_reqs LIMIT 5'
   ```

### k6 test fails

**Solutions:**
1. Check test.k6.io is reachable
2. View logs: `docker compose logs k6-influxdb`
3. Verify containers are running: `docker compose ps`
4. Check network: `curl.exe http://127.0.0.1:8086/ping`

---

## Complete Workflow Checklist

- [ ] Docker containers running: `docker compose ps`
- [ ] k6 test completes successfully: `./run-k6-docker.ps1`
- [ ] Grafana opens: http://localhost:3000
- [ ] InfluxDB datasource configured: `http://influxdb:8086`
- [ ] Datasource test passes: "Data source is working"
- [ ] Dashboard created with panels
- [ ] Each panel displays data correctly
- [ ] Dashboard saved as "k6 Performance Dashboard"
- [ ] Multiple test runs show data fluctuation
- [ ] GitHub Actions workflow runs on push
- [ ] Artifacts download successfully

---

## Project Structure

```
k6/
├── README.md                          # This file
├── docker-compose.yml                 # Docker services (InfluxDB, Grafana)
├── grafana-integration.md             # Grafana setup guide
├── run-k6-docker.ps1                  # PowerShell script to run k6 in Docker
├── script-flow-and-use-cases.txt      # Test scenarios documentation
├── .github/
│   └── workflows/
│       └── k6-ci.yml                  # GitHub Actions CI/CD workflow
├── data/
│   └── users.json                     # Test user data
└── scripts/
    └── smoke-test.js                  # k6 test script
```

---

## Next Steps

1. **Local testing** — Run tests regularly and monitor dashboards
2. **Customize script** — Modify smoke-test.js for your application
3. **Set thresholds** — Adjust P95_LIMIT and LOGIN_SUCCESS_LIMIT as needed
4. **Alerts** — Configure Grafana alerts for threshold breaches
5. **CI/CD** — Integrate with your development workflow

---

## Resources

- [k6 Documentation](https://k6.io/docs/)
- [InfluxDB Documentation](https://docs.influxdata.com/influxdb/v1.8/)
- [Grafana Documentation](https://grafana.com/docs/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

---

## Commands Quick Reference

```powershell
# Start InfluxDB
docker compose up -d influxdb

# Run k6 test
./run-k6-docker.ps1

# View containers
docker compose ps

# View InfluxDB logs
docker compose logs influxdb

# Stop containers
docker compose down

# Check measurements
docker exec k6-influxdb influx -database k6 -execute 'SHOW MEASUREMENTS'

# Query data directly
docker exec k6-influxdb influx -database k6 -execute 'SELECT * FROM http_reqs LIMIT 10'
```

---

## License

This project is open source and available under the MIT License.

---

## Support

For issues or questions:
1. Check troubleshooting section above
2. Review k6 documentation
3. Check Grafana/InfluxDB logs
4. Create an issue on GitHub
