import assert from 'node:assert/strict';
import test from 'node:test';

import { buildTermsAgreements } from '../src/utils/termsAgreements.ts';

test('builds one agreed entry per required type from the server terms', () => {
  assert.deepEqual(
    buildTermsAgreements([
      { type: 'PRIVACY', version: 'p-2' },
      { type: 'SERVICE', version: 's-7' },
    ]),
    [
      { type: 'SERVICE', version: 's-7', agreed: true },
      { type: 'PRIVACY', version: 'p-2', agreed: true },
    ]
  );
});

test('uses the versions the server returned, not fixed ones', () => {
  const agreements = buildTermsAgreements([
    { type: 'SERVICE', version: 'any-version' },
    { type: 'PRIVACY', version: 'another' },
  ]);

  assert.deepEqual(
    agreements?.map(({ version }) => version),
    ['any-version', 'another']
  );
});

test('refuses to build when a required type is missing', () => {
  assert.equal(buildTermsAgreements(undefined), null);
  assert.equal(buildTermsAgreements([]), null);
  assert.equal(buildTermsAgreements([{ type: 'SERVICE', version: '1' }]), null);
});

test('refuses to build when a type is duplicated or has no version', () => {
  assert.equal(
    buildTermsAgreements([
      { type: 'SERVICE', version: '1' },
      { type: 'SERVICE', version: '2' },
      { type: 'PRIVACY', version: '1' },
    ]),
    null
  );
  assert.equal(
    buildTermsAgreements([
      { type: 'SERVICE', version: '' },
      { type: 'PRIVACY', version: '1' },
    ]),
    null
  );
});
