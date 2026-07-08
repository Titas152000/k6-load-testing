docker-compose up -d
Write-Host "Starting k6 test..."
docker run --rm `
  --network host `
  -v ${PWD}:/src `
  -w /src `
  grafana/k6:latest run /src/scripts/smoke-test.js --out influxdb=http://localhost:8086/k6
