import assert from 'node:assert/strict';
import test from 'node:test';

const storage = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  },
});

const { useAuthStore } = await import('../src/store/auth.store.ts');
const { useTermsConsentStore } =
  await import('../src/store/termsConsent.store.ts');

const auth = {
  userId: 1,
  role: 'USER',
  accessToken: 'access',
  refreshToken: 'refresh',
};
const hint = () => useTermsConsentStore.getState().termsAgreementRequired;

test('login stores the server hint that re-agreement is needed', () => {
  useAuthStore.getState().setAuth({ ...auth, termsAgreementRequired: true });
  assert.equal(hint(), true);
  assert.ok(useTermsConsentStore.getState().updatedAt > 0);

  useAuthStore.getState().setAuth({ ...auth, termsAgreementRequired: false });
  assert.equal(hint(), false);

  // 응답에 값이 없으면(옛 응답, 재발급 아님) 필요 없음으로 둔다.
  useAuthStore.getState().setAuth({ ...auth, termsAgreementRequired: true });
  useAuthStore.getState().setAuth(auth);
  assert.equal(hint(), false);
});

test('token refresh keeps the hint and logout clears it', () => {
  useAuthStore.getState().setAuth({ ...auth, termsAgreementRequired: true });
  useAuthStore.getState().refreshTokens({ ...auth, accessToken: 'new' });
  assert.equal(hint(), true);

  useAuthStore.getState().clearAuth();
  assert.equal(hint(), false);
});
