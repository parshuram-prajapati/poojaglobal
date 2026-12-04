import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesText = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

test('firestore.rules includes default-deny safety net and every collection in firebase-blueprint.json', () => {
  assert.ok(rulesText.includes("rules_version = '2';"));
  assert.ok(rulesText.includes('match /{document=**} {\n      allow read, write: if false;\n    }'));

  const collectionPaths = Object.keys(blueprint.firestore);
  for (const colPath of collectionPaths) {
    const colName = colPath.split('/')[1];
    assert.ok(
      rulesText.includes(`match /${colName}/`),
      `Missing match block for collection /${colName}/`
    );
  }
});

test('Dirty Dozen security assertions are enforced in firestore.rules', () => {
  // 1 & 2 & 3: Enquiries create enforces status == 'new', internalNotes == '', and strict keys
  assert.ok(rulesText.includes("incoming().status == 'new'"));
  assert.ok(rulesText.includes("incoming().internalNotes == ''"));
  assert.ok(rulesText.includes('data.keys().hasOnly(['));

  // 4: Enquiries PII isolation (no public get or list)
  assert.ok(rulesText.includes('allow get: if isValidId(enquiryId) && isAdmin();'));
  assert.ok(rulesText.includes('allow list: if isBootstrappedAdmin();'));

  // 5: Path variable ID hardening
  assert.ok(rulesText.includes('function isValidId(id)'));
  assert.ok(rulesText.includes('isValidId(enquiryId)'));
  assert.ok(rulesText.includes('isValidId(productId)'));

  // 6 & 11: Timestamp integrity & immutability
  assert.ok(rulesText.includes('incoming().createdAt == request.time'));
  assert.ok(rulesText.includes('incoming().updatedAt == request.time'));
  assert.ok(rulesText.includes('incoming().createdAt == existing().createdAt'));

  // 7: Email verification required for admin
  assert.ok(rulesText.includes('request.auth.token.email_verified == true'));

  // 8: Admins cannot self-register (requires existing isAdmin)
  assert.ok(rulesText.includes('allow create: if isValidId(adminId) &&\n        isAdmin()'));

  // 9: Products public read/list gated by published == true
  assert.ok(rulesText.includes('existing().published == true || isAdmin()'));
  assert.ok(rulesText.includes('resource.data.published == true || isBootstrappedAdmin()'));

  // 10: Update blocks wrap with validation helpers and affectedKeys().hasOnly()
  assert.ok(rulesText.includes('isValidProduct(incoming())'));
  assert.ok(rulesText.includes('affectedKeys().hasOnly('));

  // 12: SiteContent writes gated by isAdmin()
  assert.ok(rulesText.includes("docId == 'main' &&\n        isAdmin() &&\n        isValidSiteContent(incoming())"));
});
