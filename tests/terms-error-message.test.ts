import assert from 'node:assert/strict';
import test from 'node:test';

import {
  TERMS_DEFAULT_ERROR_MESSAGE,
  TERMS_REQUIRED_MESSAGE,
  TERMS_UNAVAILABLE_CODE,
  TERMS_UNAVAILABLE_MESSAGE,
  TERMS_VERSION_CHANGED_CODE,
  TERMS_VERSION_CHANGED_MESSAGE,
  getTermsErrorMessage,
  isTermsErrorCode,
} from '../src/utils/termsErrorMessage.ts';

test('maps the terms error codes to fixed messages', () => {
  assert.equal(
    getTermsErrorMessage({ code: 'TERMS4001', message: 'x', status: 400 }),
    TERMS_REQUIRED_MESSAGE
  );
  assert.equal(
    getTermsErrorMessage({ code: 'TERMS4091', message: 'x', status: 409 }),
    TERMS_VERSION_CHANGED_MESSAGE
  );
  assert.equal(
    getTermsErrorMessage({ code: 'TERMS5031', message: 'x', status: 503 }),
    TERMS_UNAVAILABLE_MESSAGE
  );
});

test('uses the server message for other server errors', () => {
  assert.equal(
    getTermsErrorMessage({
      code: 'USER4101',
      message: '이미 탈퇴한 회원입니다.',
      status: 403,
    }),
    '이미 탈퇴한 회원입니다.'
  );
});

test('falls back for network errors and bodies without a code', () => {
  assert.equal(
    getTermsErrorMessage({ code: 'NETWORK_ERROR', message: 'Network Error' }),
    TERMS_DEFAULT_ERROR_MESSAGE
  );
  assert.equal(
    getTermsErrorMessage({ code: 'HTTP_502', message: 'Bad Gateway' }, '다시'),
    '다시'
  );
});

test('reads the code from an error whose result is null', () => {
  // 에러 응답의 result는 null이다. code만 보고 판단해야 한다.
  const error = { code: TERMS_VERSION_CHANGED_CODE, message: 'm', status: 409 };

  assert.equal(isTermsErrorCode(error, TERMS_VERSION_CHANGED_CODE), true);
  assert.equal(isTermsErrorCode(error, TERMS_UNAVAILABLE_CODE), false);
  assert.equal(
    isTermsErrorCode(new Error('boom'), TERMS_UNAVAILABLE_CODE),
    false
  );
});
