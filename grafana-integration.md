# Grafana and CI/CD Integration

## Grafana with InfluxDB

To visualize k6 results in Grafana:

1. Start the local monitoring stack with Docker Compose.
2. Run k6 and send results to InfluxDB.
3. Connect Grafana to InfluxDB.
4. Create dashboards for:
   - request rate
   - response time
   - error rate
   - custom metrics like login success

### Start the stack

```bash
docker-compose up -d
```

### Run k6 with InfluxDB output

```bash
k6 run scripts/smoke-test.js --out influxdb=http://localhost:8086/k6
```

You can also use the PowerShell helper:

```powershell
./run-k6-docker.ps1
```

## CI/CD

This project includes a GitHub Actions workflow in [.github/workflows/k6-ci.yml](.github/workflows/k6-ci.yml).

It runs the k6 test automatically on push or pull request and uploads the results as an artifact.
