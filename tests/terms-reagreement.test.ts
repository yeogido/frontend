import assert from 'node:assert/strict';
import test from 'node:test';

import type { TermsResponse } from '../src/types/terms.type.ts';
import { getTermsConsentView } from '../src/utils/termsConsentView.ts';
import {
  isReagreementExcludedPath,
  isReagreementRequired,
  shouldClearTermsHint,
  shouldFetchReagreementTerms,
  shouldShowTermsReagreement,
} from '../src/utils/termsReagreement.ts';
import {
  TERMS_UNAVAILABLE_MESSAGE,
  TERMS_VERSION_CHANGED_MESSAGE,
} from '../src/utils/termsErrorMessage.ts';

const terms = (...types: Array<'SERVICE' | 'PRIVACY'>): TermsResponse[] =>
  types.map((type, index) => ({
    id: index + 1,
    type,
    version: `${type}-1`,
    title: type,
    content: '본문',
    required: true,
    effectiveAt: '2026-11-14T00:00:00',
  }));

test('login and terms screens never show the modal', () => {
  for (const path of [
    '/login',
    '/signup',
    '/signup/kakao',
    '/signup/naver',
    '/forgot-password',
    '/forgot-password/reset',
    '/auth/kakao/callback',
    '/auth/naver/callback',
    '/terms',
  ]) {
    assert.equal(isReagreementExcludedPath(path), true, path);
  }
});

test('other screens and look-alike paths can show it', () => {
  for (const path of [
    '/',
    '/profile',
    '/local-course/search',
    '/loginx',
    '/signups',
    '/terms-of-use',
    '/festival/terms',
  ]) {
    assert.equal(isReagreementExcludedPath(path), false, path);
  }
});

test('re-agreement is needed when either the login hint or my-terms says so', () => {
  assert.equal(
    isReagreementRequired({ hint: true, myTermsRequired: undefined }),
    true
  );
  assert.equal(
    isReagreementRequired({ hint: false, myTermsRequired: true }),
    true
  );
  // 힌트가 있으면 낡은 조회 캐시(false)가 이를 덮지 못한다.
  assert.equal(
    isReagreementRequired({ hint: true, myTermsRequired: false }),
    true
  );
  assert.equal(
    isReagreementRequired({ hint: false, myTermsRequired: false }),
    false
  );
  // GET /users/me/terms가 실패해 값이 없고 힌트도 없으면 막지 않는다.
  assert.equal(
    isReagreementRequired({ hint: false, myTermsRequired: undefined }),
    false
  );
});

test('GET /terms is only requested for logged-in members who need to re-agree', () => {
  const base = { isAuthenticated: true, pathname: '/', required: true };

  assert.equal(shouldFetchReagreementTerms(base), true);
  assert.equal(
    shouldFetchReagreementTerms({ ...base, required: false }),
    false
  );
  assert.equal(
    shouldFetchReagreementTerms({ ...base, isAuthenticated: false }),
    false
  );
  assert.equal(
    shouldFetchReagreementTerms({ ...base, pathname: '/login' }),
    false
  );
});

test('the modal opens only with both terms loaded (fail-open otherwise)', () => {
  const base = {
    isAuthenticated: true,
    pathname: '/',
    required: true,
    hasAgreements: true,
  };

  assert.equal(shouldShowTermsReagreement(base), true);
  // 약관 조회 실패·미등록(503)·한 종류만 있는 응답 → 띄우지 않는다.
  assert.equal(
    shouldShowTermsReagreement({ ...base, hasAgreements: false }),
    false
  );
  assert.equal(shouldShowTermsReagreement({ ...base, required: false }), false);
  assert.equal(
    shouldShowTermsReagreement({ ...base, isAuthenticated: false }),
    false
  );
  assert.equal(
    shouldShowTermsReagreement({ ...base, pathname: '/signup' }),
    false
  );
});

test('the login hint is only cleared by a result newer than the hint', () => {
  const base = {
    hint: true,
    hintUpdatedAt: 1000,
    myTermsRequired: false as boolean | undefined,
    myTermsUpdatedAt: 2000,
    isFetching: false,
  };

  assert.equal(shouldClearTermsHint(base), true);
  // 이전 로그인 때 캐시된 값(힌트보다 오래됨)으로는 지우지 않는다.
  assert.equal(shouldClearTermsHint({ ...base, myTermsUpdatedAt: 500 }), false);
  assert.equal(shouldClearTermsHint({ ...base, isFetching: true }), false);
  assert.equal(
    shouldClearTermsHint({ ...base, myTermsRequired: undefined }),
    false
  );
  assert.equal(shouldClearTermsHint({ ...base, myTermsRequired: true }), false);
  assert.equal(shouldClearTermsHint({ ...base, hint: false }), false);
});

test('terms status for the consent checklist', () => {
  const loaded = getTermsConsentView({
    terms: terms('SERVICE', 'PRIVACY'),
    isFetching: false,
    isError: false,
    error: null,
  });
  assert.equal(loaded.termsStatus, 'ready');
  assert.equal(loaded.privacyTerms?.type, 'PRIVACY');

  // 다시 받는 중에는 낡은 버전으로 동의하지 않게 로딩이다.
  assert.equal(
    getTermsConsentView({
      terms: terms('SERVICE', 'PRIVACY'),
      isFetching: true,
      isError: false,
      error: null,
    }).termsStatus,
    'loading'
  );

  const missing = getTermsConsentView({
    terms: terms('SERVICE'),
    isFetching: false,
    isError: false,
    error: null,
  });
  assert.equal(missing.termsStatus, 'error');
  assert.equal(missing.termsErrorMessage, TERMS_UNAVAILABLE_MESSAGE);
  assert.equal(missing.privacyTerms, undefined);

  const failed = getTermsConsentView({
    terms: undefined,
    isFetching: false,
    isError: true,
    error: { code: 'TERMS5031', message: 'x', status: 503 },
  });
  assert.equal(failed.termsStatus, 'error');
  assert.equal(failed.termsErrorMessage, TERMS_UNAVAILABLE_MESSAGE);

  assert.equal(
    getTermsConsentView({
      terms: undefined,
      isFetching: false,
      isError: true,
      error: { code: 'TERMS4091', message: 'x', status: 409 },
    }).termsErrorMessage,
    TERMS_VERSION_CHANGED_MESSAGE
  );
});
