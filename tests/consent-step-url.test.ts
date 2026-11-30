import assert from 'node:assert/strict';
import test from 'node:test';

import {
  isStaleConsentEntry,
  resolveConsentStep,
  withConsentStep,
  withoutConsentStep,
} from '../src/pages/auth/signup/consentStepUrl.ts';

test('adds and removes the consent marker without touching other queries', () => {
  assert.equal(withConsentStep(''), '?step=consent');
  assert.equal(withConsentStep('?ref=home'), '?ref=home&step=consent');
  assert.equal(withConsentStep('?step=consent'), '?step=consent');
  assert.equal(withoutConsentStep('?step=consent'), '');
  assert.equal(withoutConsentStep('?ref=home&step=consent'), '?ref=home');
  assert.equal(withoutConsentStep(''), '');
});

test('the consent step shows only for entries pushed after the screen mounted', () => {
  // 폼에서 "다음"으로 쌓인 항목(키가 다르다) → 약관.
  assert.equal(
    resolveConsentStep({
      search: '?step=consent',
      locationKey: 'pushed',
      mountKey: 'mounted',
    }),
    'consent'
  );
  // 뒤로 가기로 폼 항목에 돌아오면 → 폼.
  assert.equal(
    resolveConsentStep({
      search: '',
      locationKey: 'mounted',
      mountKey: 'mounted',
    }),
    'form'
  );
});

test('opening or reloading a consent URL falls back to the form', () => {
  const entry = {
    search: '?step=consent',
    locationKey: 'mounted',
    mountKey: 'mounted',
  };

  assert.equal(resolveConsentStep(entry), 'form');
  assert.equal(isStaleConsentEntry(entry), true);
  // 폼 항목이나 마운트 뒤에 쌓인 약관 항목은 바꿔 치우지 않는다.
  assert.equal(
    isStaleConsentEntry({ ...entry, search: '', locationKey: 'mounted' }),
    false
  );
  assert.equal(isStaleConsentEntry({ ...entry, locationKey: 'pushed' }), false);
});
