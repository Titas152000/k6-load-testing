# GitHub Repository Setup Guide

## Prerequisites

- Git installed on your machine: https://git-scm.com/download/win
- GitHub account: https://github.com

---

## Step 1: Initialize Git Repository Locally

```powershell
cd c:\Users\Asus\OneDrive\Desktop\K6

# Initialize git
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Add k6 load testing with Docker, InfluxDB, and Grafana"
```

---

## Step 2: Create Repository on GitHub

1. Go to https://github.com/new
2. Repository name: `k6-load-testing` (or your preferred name)
3. Description: `k6 Load Testing with Docker, InfluxDB, and Grafana`
4. Choose: **Public** or **Private**
5. Do NOT initialize with README (we already have one)
6. Click **Create repository**

---

## Step 3: Connect Local Repo to GitHub

Copy the HTTPS URL from GitHub (looks like: `https://github.com/YOUR-USERNAME/k6-load-testing.git`)

```powershell
cd c:\Users\Asus\OneDrive\Desktop\K6

# Add remote origin
git remote add origin https://github.com/YOUR-USERNAME/k6-load-testing.git

# Rename branch to main (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

---

## Step 4: Configure GitHub Secrets

These are used by GitHub Actions workflows to store sensitive information.

### Navigate to Secrets

1. Go to your GitHub repository
2. Click **Settings** (top right)
3. Click **Secrets and variables** (left sidebar)
4. Click **Actions**

### Add Secrets

GitHub Secrets are encrypted and only available to GitHub Actions. Add these if you need:

#### 1. INFLUXDB_URL (Optional)
If using a cloud InfluxDB:
```
https://your-influxdb-cloud.influxdata.com
```

**To add:**
- Click **New repository secret**
- Name: `INFLUXDB_URL`
- Value: Your InfluxDB URL
- Click **Add secret**

#### 2. INFLUXDB_TOKEN (Optional)
If using InfluxDB authentication:
```
your-influxdb-api-token
```

**To add:**
- Name: `INFLUXDB_TOKEN`
- Value: Your InfluxDB API token
- Click **Add secret**

#### 3. SLACK_WEBHOOK (Optional)
For Slack notifications:
```
https://hooks.slack.com/services/YOUR/WEBHOOK/URL
```

**To add:**
- Name: `SLACK_WEBHOOK`
- Value: Your Slack webhook URL
- Click **Add secret**

---

## Step 5: Configure GitHub Variables

These are public environment variables accessible to workflows.

### Navigate to Variables

1. Go to GitHub repository
2. Click **Settings**
3. Click **Secrets and variables** → **Actions**
4. Click **Variables** tab

### Add Variables

#### 1. ENVIRONMENT_DI1_URL
Base URL for DI1 environment:
```
https://httpbin.org
```

**To add:**
- Click **New repository variable**
- Name: `ENVIRONMENT_DI1_URL`
- Value: `https://httpbin.org`
- Click **Add variable**

#### 2. ENVIRONMENT_MO_URL
Base URL for MO environment:
```
https://test.k6.io
```

**To add:**
- Name: `ENVIRONMENT_MO_URL`
- Value: `https://test.k6.io`
- Click **Add variable**

#### 3. INFLUXDB_URL_LOCAL
Local InfluxDB URL (for GitHub Actions):
```
http://127.0.0.1:8086
```

**To add:**
- Name: `INFLUXDB_URL_LOCAL`
- Value: `http://127.0.0.1:8086`
- Click **Add variable**

#### 4. K6_REPORT_EMAIL (Optional)
Email for test reports:
```
your-email@example.com
```

**To add:**
- Name: `K6_REPORT_EMAIL`
- Value: `your-email@example.com`
- Click **Add variable**

---

## Step 6: Verify Workflow Runs

1. Go to **Actions** tab
2. Select **k6 CI** workflow
3. On your next push, workflow should trigger automatically
4. Check status and download artifacts

---

## Complete Secrets & Variables Summary

### GitHub Secrets (Private, Encrypted)
```
INFLUXDB_TOKEN=your-api-token
SLACK_WEBHOOK=https://hooks.slack.com/services/...
```

### GitHub Variables (Public)
```
ENVIRONMENT_DI1_URL=https://httpbin.org
ENVIRONMENT_MO_URL=https://test.k6.io
INFLUXDB_URL_LOCAL=http://127.0.0.1:8086
K6_REPORT_EMAIL=your-email@example.com
```

---

## Using Secrets/Variables in Workflow

In `.github/workflows/k6-ci.yml`, you can access them:

```yaml
- name: Example using secret
  run: |
    echo "Token: ${{ secrets.INFLUXDB_TOKEN }}"

- name: Example using variable
  run: |
    echo "URL: ${{ vars.ENVIRONMENT_DI1_URL }}"
```

---

## Commands Quick Reference

```powershell
# Initialize repo
git init
git add .
git commit -m "Initial commit"

# Connect to GitHub
git remote add origin https://github.com/YOUR-USERNAME/k6-load-testing.git
git branch -M main
git push -u origin main

# Future updates
git add .
git commit -m "Your message"
git push
```

---

## What Gets Pushed

✅ All source files
- README.md
- ENVIRONMENT_CONFIGURATION.md
- smoke-test.js
- run-k6-docker.ps1
- docker-compose.yml
- .github/workflows/k6-ci.yml
- .env.di1
- .env.mo

❌ What's ignored (.gitignore)
- node_modules/
- artifacts/
- results/
- .env (local overrides)
- .DS_Store

---

## Next Steps

1. Install Git: https://git-scm.com/download/win
2. Create GitHub repository
3. Run setup commands above
4. Add GitHub Secrets & Variables
5. Push code
6. Check **Actions** tab for workflow runs
7. Monitor test results

---

## Troubleshooting

### Git not found
- Install from: https://git-scm.com/download/win
- Restart PowerShell after install

### Authentication failed
- Use GitHub token instead: https://github.com/settings/tokens
- Or set up SSH keys: https://docs.github.com/en/authentication/connecting-to-github-with-ssh

### Workflow not running
- Check `.github/workflows/k6-ci.yml` exists
- Ensure branch is `main`
- Check workflow status in Actions tab

---

## Additional Resources

- Git Guide: https://git-scm.com/doc
- GitHub Secrets: https://docs.github.com/en/actions/security-guides/encrypted-secrets
- GitHub Variables: https://docs.github.com/en/actions/learn-github-actions/variables
- GitHub Actions: https://docs.github.com/en/actions
