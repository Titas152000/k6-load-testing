import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate } from 'k6/metrics';
import { SharedArray } from 'k6/data';

// Environment configuration
const ENVIRONMENT = __ENV.ENVIRONMENT || 'di1';
const ENVIRONMENTS = {
  di1: {
    name: 'DI1 (Lower Environment)',
    baseUrl: __ENV.BASE_URL || 'https://httpbin.org',
    vus: 3,
    duration: '20s',
    p95Limit: 1000,
    loginSuccessLimit: 95,
  },
  mo: {
    name: 'MO (Higher Environment)',
    baseUrl: __ENV.BASE_URL || 'https://test.k6.io',
    vus: 5,
    duration: '30s',
    p95Limit: 500,
    loginSuccessLimit: 99,
  },
};

// Get environment config (fallback to di1 if invalid)
const envConfig = ENVIRONMENTS[ENVIRONMENT] || ENVIRONMENTS.di1;
const BASE_URL = envConfig.baseUrl;
const EXAMPLE = __ENV.EXAMPLE || 'smoke';
const VUS = Number(__ENV.VUS || envConfig.vus);
const DURATION = __ENV.DURATION || envConfig.duration;
const THINK_TIME = Number(__ENV.THINK_TIME || 1);
const P95_LIMIT = Number(__ENV.P95_LIMIT || envConfig.p95Limit);
const LOGIN_SUCCESS_LIMIT = Number(__ENV.LOGIN_SUCCESS_LIMIT || envConfig.loginSuccessLimit);

// Load test stages: smoke -> load -> stress
const smokeStage = { duration: '10s', target: 1 };
const loadStage = { duration: DURATION, target: Math.max(1, VUS) };
const stressStage = { duration: '10s', target: Math.max(2, VUS + 2) };

// Custom metrics for deeper insight
const responseTimeMetric = new Trend('response_time_metric');
const loginSuccessRate = new Rate('login_success_rate');

// Read test data from a JSON file
const users = new SharedArray('users', function () {
  return JSON.parse(open('../data/users.json')).users;
});

export const options = {
  scenarios: {
    default: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [smokeStage, loadStage, stressStage],
      gracefulRampDown: '5s',
    },
  },
  thresholds: {
    http_req_duration: [`p(95)<${P95_LIMIT}`],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.95'],
    response_time_metric: ['p(95)<600'],
    login_success_rate: [`rate>${LOGIN_SUCCESS_LIMIT / 100}`],
  },
};

function runSmokeExample() {
  const response = http.get(`${BASE_URL}/`);
  responseTimeMetric.add(response.timings.duration);

  const success = check(response, {
    'status is 200': (r) => r.status === 200,
    'response body is not empty': (r) => r.body.length > 0,
  });

  if (!success) {
    console.warn(`Smoke request failed with status ${response.status}`);
  }

  sleep(THINK_TIME);
}

function runCheckExample() {
  const response = http.get(`${BASE_URL}/`);
  responseTimeMetric.add(response.timings.duration);

  const success = check(response, {
    'status is 200': (r) => r.status === 200,
    'body contains Welcome': (r) => r.body.includes('Welcome'),
  });

  if (!success) {
    console.warn(`Check example failed with status ${response.status}`);
  }

  sleep(THINK_TIME);
}

function runPostExample() {
  const user = users[Math.floor(Math.random() * users.length)];
  const payload = JSON.stringify({
    name: user.name,
    email: `${user.name.toLowerCase()}@example.com`,
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = http.post(`${BASE_URL}/post`, payload, params);
  responseTimeMetric.add(response.timings.duration);

  const success = check(response, {
    'status is 200': (r) => r.status === 200,
  });

  if (!success) {
    console.warn(`POST example failed with status ${response.status}`);
  }

  sleep(THINK_TIME);
}

function runLoginExample() {
  const user = users[Math.floor(Math.random() * users.length)];
  const payload = JSON.stringify({
    username: user.name,
    password: 'demo-pass',
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer demo-token',
    },
  };

  const response = http.post(`${BASE_URL}/post`, payload, params);
  responseTimeMetric.add(response.timings.duration);

  const success = check(response, {
    'status is 200': (r) => r.status === 200,
    'token is sent back': (r) => r.body.includes('demo-token'),
  });

  loginSuccessRate.add(success ? 1 : 0);

  if (!success) {
    console.warn(`Login request failed with status ${response.status}`);
  }

  sleep(THINK_TIME);
}

export default function () {
  // Log environment info at the start
  if (__VU === 1) {
    console.log(`\n========================================`);
    console.log(`Testing: ${envConfig.name}`);
    console.log(`Base URL: ${BASE_URL}`);
    console.log(`Scenario: ${EXAMPLE}`);
    console.log(`VUs: ${VUS}, Duration: ${DURATION}`);
    console.log(`P95 Limit: ${P95_LIMIT}ms, Login Success Limit: ${LOGIN_SUCCESS_LIMIT}%`);
    console.log(`========================================\n`);
  }

  if (EXAMPLE === 'check') {
    runCheckExample();
    return;
  }

  if (EXAMPLE === 'post') {
    runPostExample();
    return;
  }

  if (EXAMPLE === 'login') {
    runLoginExample();
    return;
  }

  runSmokeExample();
}
