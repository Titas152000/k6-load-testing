# Multi-Environment Configuration Guide

This project supports testing against multiple environments: **di1** (lower) and **mo** (higher).

## Environment Setup

### Environment Configurations

#### DI1 (Lower Environment)
- **File:** `.env.di1`
- **Base URL:** https://httpbin.org (public staging endpoint)
- **VUs:** 3
- **Duration:** 20s
- **P95 Limit:** 1000ms (relaxed for lower env)
- **Login Success Limit:** 95%

#### MO (Higher Environment)
- **File:** `.env.mo`
- **Base URL:** https://test.k6.io (official k6 test endpoint)
- **VUs:** 5
- **Duration:** 30s
- **P95 Limit:** 500ms (strict for production)
- **Login Success Limit:** 99%

---

## Local Testing

### Run test against DI1 (default)
```powershell
.\run-k6-docker.ps1
```

Or explicitly:
```powershell
.\run-k6-docker.ps1 -Environment di1
```

### Run test against MO
```powershell
.\run-k6-docker.ps1 -Environment mo
```

### Run specific scenario on an environment
```powershell
.\run-k6-docker.ps1 -Environment di1 -Scenario check
.\run-k6-docker.ps1 -Environment mo -Scenario login
```

### Available scenarios
- `smoke` (default) — Basic smoke test
- `check` — Response validation checks
- `post` — POST request with JSON payload
- `login` — Login with Authorization header

---

## Customizing Environments

### Edit environment variables

Modify `.env.di1` or `.env.mo`:

```bash
# .env.di1
ENVIRONMENT=di1
BASE_URL=https://di1.example.com
EXAMPLE=smoke
VUS=3
DURATION=20s
THINK_TIME=1
P95_LIMIT=1000
LOGIN_SUCCESS_LIMIT=95
```

### Add more environments

1. Create new `.env` file:
   ```powershell
   Copy-Item .env.di1 .env.staging
   ```

2. Edit the new file with environment-specific values

3. Update the PowerShell script validation:
   ```powershell
   $validEnvironments = @("di1", "mo", "staging")
   ```

4. Use it:
   ```powershell
   .\run-k6-docker.ps1 -Environment staging
   ```

---

## GitHub Actions CI/CD

### Automatic Testing

The workflow in `.github/workflows/k6-ci.yml` automatically runs tests against **both environments** on every push/PR:

```yaml
strategy:
  matrix:
    environment: [di1, mo]
```

### View Results

1. Push to GitHub:
   ```powershell
   git add .
   git commit -m "Update tests"
   git push
   ```

2. Go to GitHub → **Actions** tab

3. Each environment creates separate artifacts:
   - `k6-results-di1`
   - `k6-results-mo`

4. Download and compare results

---

## Example Workflow

### Local Development (DI1)
```powershell
# Test on lower environment first
.\run-k6-docker.ps1 -Environment di1 -Scenario smoke

# See results in Grafana
# http://localhost:3000
```

### Before Production (MO)
```powershell
# Test on higher environment
.\run-k6-docker.ps1 -Environment mo -Scenario smoke

# Verify it passes stricter thresholds
```

### Push to GitHub
```powershell
git add .
git commit -m "Update test configuration"
git push origin main
```

**GitHub Actions will:**
- Run tests on both di1 and mo
- Generate separate result files
- Compare performance between environments
- Alert if thresholds fail

---

## Environment-Specific Thresholds

### Why different thresholds?

- **DI1 (Lower Env):** Relaxed thresholds for staging/testing
  - P95 Limit: 1000ms (allows slower responses)
  - Login Success: 95% (allows some failures)

- **MO (Higher Env):** Strict thresholds for production
  - P95 Limit: 500ms (faster required)
  - Login Success: 99% (nearly all must succeed)

### Modify thresholds

Edit `.env.di1` or `.env.mo`:
```bash
# More strict
P95_LIMIT=300
LOGIN_SUCCESS_LIMIT=99.5

# More relaxed
P95_LIMIT=2000
LOGIN_SUCCESS_LIMIT=90
```

---

## Troubleshooting

### Script says "Invalid environment"
```
Error: Invalid environment 'staging'
Valid environments: di1, mo
```

**Solution:** Create `.env.staging` first or use valid environment names.

### Config file not found
```
Error: Environment file not found: .\.env.di1
```

**Solution:** Ensure `.env.di1` and `.env.mo` exist in project root.

### Wrong Base URL being used
**Solution:** 
1. Check the `.env` file has correct URL
2. Verify it was loaded: `Get-Content .\.env.di1`
3. Restart the script

### Different results between environments?
- Expected! DI1 is lower environment, MO is production-like
- Compare artifacts in GitHub Actions
- Adjust thresholds if needed

---

## Quick Reference

| Command | Description |
|---------|-------------|
| `.\run-k6-docker.ps1` | Test DI1 with smoke scenario |
| `.\run-k6-docker.ps1 -Environment mo` | Test MO with smoke scenario |
| `.\run-k6-docker.ps1 -Environment di1 -Scenario login` | Test DI1 login scenario |
| `.\run-k6-docker.ps1 -Environment mo -Scenario post` | Test MO POST scenario |

---

## Environment Variables Explanation

| Variable | Purpose |
|----------|---------|
| `ENVIRONMENT` | Environment name (di1, mo, etc.) |
| `BASE_URL` | Target URL to test |
| `EXAMPLE` | Test scenario (smoke, check, post, login) |
| `VUS` | Virtual users count |
| `DURATION` | Test duration |
| `THINK_TIME` | Delay between requests |
| `P95_LIMIT` | 95th percentile response time limit (ms) |
| `LOGIN_SUCCESS_LIMIT` | Required login success rate (%) |

---

## Next Steps

1. Update `.env.di1` with your DI1 URL
2. Update `.env.mo` with your MO URL
3. Commit and push to GitHub
4. GitHub Actions will test both environments automatically
5. Monitor results in Grafana and GitHub Artifacts
