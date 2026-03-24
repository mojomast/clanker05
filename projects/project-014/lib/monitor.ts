import { getActiveEndpoints, addCheck, addAlert, getChecksForLastHours } from './db';

export interface CheckResult {
  endpointId: number;
  status: 'up' | 'down';
  responseTime: number | null;
  statusCode: number | null;
  errorMessage: string | null;
}

export async function checkEndpoint(url: string): Promise<Omit<CheckResult, 'endpointId'>> {
  const startTime = Date.now();
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'API-Health-Monitor/1.0',
      },
    });
    
    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;
    
    return {
      status: response.ok ? 'up' : 'down',
      responseTime,
      statusCode: response.status,
      errorMessage: response.ok ? null : `HTTP ${response.status}: ${response.statusText}`,
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    return {
      status: 'down',
      responseTime,
      statusCode: null,
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function runChecks(): Promise<CheckResult[]> {
  const endpoints = getActiveEndpoints();
  const results: CheckResult[] = [];
  
  for (const endpoint of endpoints) {
    const result = await checkEndpoint(endpoint.url);
    const checkResult: CheckResult = {
      endpointId: endpoint.id,
      ...result,
    };
    
    addCheck(
      endpoint.id,
      result.status,
      result.responseTime,
      result.statusCode,
      result.errorMessage
    );
    
    const recentChecks = getChecksForLastHours(endpoint.id, 1);
    const recentDown = recentChecks.filter(c => c.status === 'down').length;
    
    if (result.status === 'down') {
      if (recentDown === 1) {
        addAlert(endpoint.id, 'down', `${endpoint.name} is down: ${result.errorMessage}`);
      } else if (recentDown >= 3) {
        addAlert(endpoint.id, 'critical', `${endpoint.name} has been down for multiple checks`);
      }
    } else {
      if (recentDown > 0) {
        const previousChecks = recentChecks.slice(0, -1);
        if (previousChecks.length > 0 && previousChecks.every(c => c.status === 'down')) {
          addAlert(endpoint.id, 'recovered', `${endpoint.name} has recovered`);
        }
      }
    }
    
    results.push(checkResult);
  }
  
  return results;
}

export function getUptimeData(endpointId: number, hours: number = 24): { time: string; value: number }[] {
  const checks = getChecksForLastHours(endpointId, hours);
  
  const buckets: Map<string, { up: number; total: number }> = new Map();
  
  for (const check of checks) {
    const date = new Date(check.checked_at);
    const bucketKey = date.toISOString().slice(0, 16);
    
    const bucket = buckets.get(bucketKey) || { up: 0, total: 0 };
    bucket.total++;
    if (check.status === 'up') bucket.up++;
    buckets.set(bucketKey, bucket);
  }
  
  return Array.from(buckets.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([time, { up, total }]) => ({
      time,
      value: total > 0 ? (up / total) * 100 : 100,
    }));
}

export function getResponseTimeData(endpointId: number, hours: number = 24): { time: string; value: number }[] {
  const checks = getChecksForLastHours(endpointId, hours);
  
  return checks
    .filter(c => c.response_time !== null)
    .map(c => ({
      time: c.checked_at,
      value: c.response_time!,
    }));
}
