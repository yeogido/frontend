import assert from 'node:assert/strict';
import test from 'node:test';
import { AxiosError, AxiosHeaders } from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';

const storage = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  },
});

const { useAuthStore } = await import('../src/store/auth.store.ts');
const { default: apiClient } = await import('../src/apis/common/apiClient.ts');

const auth = {
  userId: 1,
  role: 'USER',
  accessToken: 'stale-access-token',
  refreshToken: 'stale-refresh-token',
};

function unauthorized(config: InternalAxiosRequestConfig) {
  return new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, {
    data: { isSuccess: false, code: 'AUTH4011', message: 'x', result: null },
    status: 401,
    statusText: 'Unauthorized',
    headers: new AxiosHeaders(),
    config,
  });
}

test('GET /terms is public: no token is sent and a 401 does not reissue', async () => {
  useAuthStore.getState().setAuth(auth);
  const calls: Array<{ url: string; authorization: unknown }> = [];
  const previousAdapter = apiClient.defaults.adapter;
  apiClient.defaults.adapter = async (config) => {
    calls.push({
      url: config.url ?? '',
      authorization: config.headers.get('Authorization'),
    });
    throw unauthorized(config);
  };
  try {
    await assert.rejects(apiClient.get('/terms'), { code: 'AUTH4011' });
    // 재발급·로그인 이동 없이 한 번만 나가고, 세션도 그대로다.
    assert.deepEqual(calls, [{ url: '/terms', authorization: undefined }]);
    assert.equal(useAuthStore.getState().isAuthenticated, true);
  } finally {
    apiClient.defaults.adapter = previousAdapter;
    useAuthStore.getState().clearAuth();
  }
});

test('GET /users/me/terms still sends the token', async () => {
  useAuthStore.getState().setAuth(auth);
  let authorization: unknown;
  const previousAdapter = apiClient.defaults.adapter;
  apiClient.defaults.adapter = async (config) => {
    authorization = config.headers.get('Authorization');
    return {
      data: { result: { termsAgreementRequired: false, agreements: [] } },
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders(),
      config,
    };
  };
  try {
    await apiClient.get('/users/me/terms');
    assert.equal(authorization, 'Bearer stale-access-token');
  } finally {
    apiClient.defaults.adapter = previousAdapter;
    useAuthStore.getState().clearAuth();
  }
});
