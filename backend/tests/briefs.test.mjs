import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../dist/config/database.js';
import { app } from '../dist/app.js';
import { UserModel } from '../dist/models/User.js';
import { ProjectAnalysisModel } from '../dist/models/ProjectAnalysis.js';
import { AUTH_COOKIE_NAME, signAuthToken } from '../dist/utils/auth.js';

const results = [];

async function runTest(name, fn) {
  try {
    await fn();
    results.push({ name, passed: true });
    console.log(`PASS: ${name}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    results.push({ name, passed: false, message });
    console.error(`FAIL: ${name} -> ${message}`);
  }
}

function buildSampleAnalysis({ projectName, originalRequest }) {
  return {
    projectName,
    analysisDate: '2027-01-02',
    originalRequest,
    isSampleMatch: false,
    confirmed: [
      {
        id: 'c-1',
        requirement: 'Build a client onboarding portal.',
        category: 'Feature',
        sourcePhrase: 'build a client onboarding portal',
      },
    ],
    unclear: [
      {
        id: 'u-1',
        item: 'Timeline target',
        originalPhrase: 'quickly',
        reason: 'No specific delivery date or milestone schedule is stated.',
      },
    ],
    missing: [
      {
        id: 'm-1',
        item: 'Authentication method',
        whyItMatters: 'Determines login security and integration scope.',
      },
    ],
    risks: [
      {
        id: 'r-1',
        title: 'Undefined launch deadline',
        reason: 'Unbounded urgency can create scheduling disputes.',
        severity: 'Medium',
      },
    ],
    questions: [
      {
        id: 'q-1',
        topic: 'Launch Date',
        priority: 'High',
        question: 'What exact target date do you need the portal ready by?',
        sourceRef: 'quickly',
      },
    ],
    brief: {
      projectName: 'Mismatched Inner Name',
      description: 'Web portal for client onboarding.',
      objective: 'Streamline onboarding steps.',
      targetAudience: '',
      constraints: '',
      confirmedDeliverables: ['Client onboarding portal'],
      deliverableSources: {
        'Client onboarding portal': 'build a client onboarding portal',
      },
      unresolvedFields: [
        {
          id: 'uf-1',
          field: 'Target Audience',
          status: 'To be confirmed',
        },
      ],
      checklist: [
        {
          id: 'cl-1',
          label: 'Confirm target launch date',
          type: 'follow-up',
          checked: false,
        },
      ],
    },
  };
}

async function apiRequest(baseUrl, path, { method = 'GET', cookie, body, rawBody } = {}) {
  const headers = {};
  if (cookie) {
    headers.Cookie = cookie;
  }
  let payload;
  if (rawBody !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = rawBody;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: payload,
  });

  const data = await response.json();
  return { status: response.status, data };
}

async function main() {
  let server;
  let userA;
  let userB;
  const runTag = crypto.randomBytes(6).toString('hex');

  try {
    await connectDatabase();

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;

    // Create two isolated temporary users (no real passwords or PII)
    userA = await UserModel.create({
      name: 'Test User A',
      email: `briefs-test-a-${runTag}@example.invalid`,
      passwordHash: 'test-hash-not-used-for-login',
    });
    userB = await UserModel.create({
      name: 'Test User B',
      email: `briefs-test-b-${runTag}@example.invalid`,
      passwordHash: 'test-hash-not-used-for-login',
    });

    const cookieA = `${AUTH_COOKIE_NAME}=${signAuthToken(String(userA._id))}`;
    const cookieB = `${AUTH_COOKIE_NAME}=${signAuthToken(String(userB._id))}`;

    const sampleId = String(new mongoose.Types.ObjectId());
    let briefA1Id;
    let briefA2Id;
    let briefB1Id;
    const originalRequestA1 =
      'Please build a client onboarding portal quickly so new customers can upload documents.';

    await runTest('GET /api/health reports connected database', async () => {
      const res = await apiRequest(baseUrl, '/api/health');
      assert.equal(res.status, 200);
      assert.equal(res.data.database, 'connected');
    });

    await runTest('Unauthenticated requests to all /api/briefs endpoints return 401', async () => {
      const checks = [
        { method: 'POST', path: '/api/briefs', body: {} },
        { method: 'GET', path: '/api/briefs' },
        { method: 'GET', path: `/api/briefs/${sampleId}` },
        { method: 'PATCH', path: `/api/briefs/${sampleId}`, body: { projectName: 'Nope' } },
        { method: 'DELETE', path: `/api/briefs/${sampleId}` },
      ];
      for (const check of checks) {
        const res = await apiRequest(baseUrl, check.path, {
          method: check.method,
          body: check.body,
        });
        assert.equal(res.status, 401, `${check.method} ${check.path} expected 401, got ${res.status}`);
      }
    });

    await runTest('Invalid ObjectIds return 400 on GET/PATCH/DELETE', async () => {
      for (const method of ['GET', 'PATCH', 'DELETE']) {
        const res = await apiRequest(baseUrl, '/api/briefs/not-a-valid-id', {
          method,
          cookie: cookieA,
          body: method === 'PATCH' ? { projectName: 'Valid Name' } : undefined,
        });
        assert.equal(res.status, 400, `${method} invalid ObjectId expected 400, got ${res.status}`);
      }
    });

    await runTest('Invalid request bodies return 400', async () => {
      // Missing analysis on POST
      const missingAnalysis = await apiRequest(baseUrl, '/api/briefs', {
        method: 'POST',
        cookie: cookieA,
        body: {},
      });
      assert.equal(missingAnalysis.status, 400);

      // Too-short originalRequest on POST
      const shortReq = await apiRequest(baseUrl, '/api/briefs', {
        method: 'POST',
        cookie: cookieA,
        body: {
          analysis: buildSampleAnalysis({
            projectName: 'Short',
            originalRequest: 'Too short',
          }),
        },
      });
      assert.equal(shortReq.status, 400);

      // Empty PATCH payload
      const emptyPatch = await apiRequest(baseUrl, `/api/briefs/${sampleId}`, {
        method: 'PATCH',
        cookie: cookieA,
        body: {},
      });
      assert.equal(emptyPatch.status, 400);

      // Prototype-pollution key in deliverableSources
      const protoPost = await apiRequest(baseUrl, '/api/briefs', {
        method: 'POST',
        cookie: cookieA,
        rawBody: JSON.stringify({
          analysis: {
            ...buildSampleAnalysis({
              projectName: 'Proto Test',
              originalRequest: originalRequestA1,
            }),
            brief: {
              ...buildSampleAnalysis({
                projectName: 'Proto Test',
                originalRequest: originalRequestA1,
              }).brief,
            },
          },
        }).replace(
          '"Client onboarding portal":"build a client onboarding portal"',
          '"__proto__":"bad"'
        ),
      });
      assert.equal(protoPost.status, 400, `Expected 400 for __proto__ key, got ${protoPost.status}`);
    });

    await runTest('POST /api/briefs saves analysis, ignores spoofed userId, syncs projectName, returns safe DTO', async () => {
      const spoofedUserId = String(userB._id);
      const res = await apiRequest(baseUrl, '/api/briefs', {
        method: 'POST',
        cookie: cookieA,
        body: {
          userId: spoofedUserId,
          analysis: buildSampleAnalysis({
            projectName: 'Client Onboarding Portal',
            originalRequest: originalRequestA1,
          }),
        },
      });

      assert.equal(res.status, 201);
      const item = res.data.item;
      assert.ok(item && typeof item.id === 'string');
      briefA1Id = item.id;

      // Safe DTO assertions: no internal Mongo fields or exposed owner ID
      assert.equal(Object.hasOwn(item, '_id'), false);
      assert.equal(Object.hasOwn(item, '__v'), false);
      assert.equal(Object.hasOwn(item, 'userId'), false);

      // projectName synchronized across all 3 fields
      assert.equal(item.projectName, 'Client Onboarding Portal');
      assert.equal(item.analysis.projectName, 'Client Onboarding Portal');
      assert.equal(item.analysis.brief.projectName, 'Client Onboarding Portal');
      assert.equal(item.originalRequest, originalRequestA1);
      assert.equal(item.analysis.originalRequest, originalRequestA1);

      // Verify actual DB owner is User A (NOT spoofed User B)
      const dbDoc = await ProjectAnalysisModel.findById(briefA1Id);
      assert.ok(dbDoc);
      assert.equal(String(dbDoc.userId), String(userA._id));
      assert.notEqual(String(dbDoc.userId), spoofedUserId);
    });

    await runTest('POST /api/briefs creates a second brief for User A and one for User B', async () => {
      const resA2 = await apiRequest(baseUrl, '/api/briefs', {
        method: 'POST',
        cookie: cookieA,
        body: {
          analysis: buildSampleAnalysis({
            projectName: 'Marketing Site Refresh',
            originalRequest:
              'We need a marketing site refresh with product pages and a contact form.',
          }),
        },
      });
      assert.equal(resA2.status, 201);
      briefA2Id = resA2.data.item.id;

      const resB1 = await apiRequest(baseUrl, '/api/briefs', {
        method: 'POST',
        cookie: cookieB,
        body: {
          analysis: buildSampleAnalysis({
            projectName: 'User B Private Brief',
            originalRequest:
              'Please build an internal inventory dashboard for our warehouse operations team.',
          }),
        },
      });
      assert.equal(resB1.status, 201);
      briefB1Id = resB1.data.item.id;
    });

    await runTest('GET /api/briefs returns only authenticated user items sorted newest first', async () => {
      const resA = await apiRequest(baseUrl, '/api/briefs', { cookie: cookieA });
      assert.equal(resA.status, 200);
      assert.equal(resA.data.items.length, 2);
      assert.equal(resA.data.items[0].id, briefA2Id);
      assert.equal(resA.data.items[1].id, briefA1Id);
      assert.equal(resA.data.items.some((i) => i.id === briefB1Id), false);
      assert.deepEqual(resA.data.items[0].counts, {
        confirmed: 1,
        unclear: 1,
        missing: 1,
        risks: 1,
        questions: 1,
      });

      const resB = await apiRequest(baseUrl, '/api/briefs', { cookie: cookieB });
      assert.equal(resB.status, 200);
      assert.equal(resB.data.items.length, 1);
      assert.equal(resB.data.items[0].id, briefB1Id);
    });

    await runTest('GET /api/briefs/:id retrieves full saved analysis for owner', async () => {
      const res = await apiRequest(baseUrl, `/api/briefs/${briefA1Id}`, { cookie: cookieA });
      assert.equal(res.status, 200);
      assert.equal(res.data.item.id, briefA1Id);
      assert.equal(res.data.item.originalRequest, originalRequestA1);
      assert.equal(res.data.item.analysis.confirmed.length, 1);
    });

    await runTest('PATCH /api/briefs/:id updates editable brief, supports dot keys, syncs projectName, preserves omitted fields', async () => {
      const res = await apiRequest(baseUrl, `/api/briefs/${briefA1Id}`, {
        method: 'PATCH',
        cookie: cookieA,
        body: {
          projectName: 'Client Onboarding Portal v2',
          brief: {
            description: 'Updated description with stakeholder approval.',
            confirmedDeliverables: ['Client onboarding portal', 'API v2.0'],
            deliverableSources: {
              'Client onboarding portal': 'build a client onboarding portal',
              'API v2.0': 'new customers can upload documents',
            },
          },
          questions: [
            {
              id: 'q-1',
              topic: 'Confirmed Launch Date',
              priority: 'Low',
              question: 'Confirm whether Q2 launch still holds.',
            },
          ],
        },
      });

      assert.equal(res.status, 200);
      const item = res.data.item;
      assert.equal(item.projectName, 'Client Onboarding Portal v2');
      assert.equal(item.analysis.projectName, 'Client Onboarding Portal v2');
      assert.equal(item.analysis.brief.projectName, 'Client Onboarding Portal v2');
      assert.equal(item.analysis.brief.description, 'Updated description with stakeholder approval.');
      // Omitted brief field remains preserved
      assert.equal(item.analysis.brief.objective, 'Streamline onboarding steps.');
      // Dot key in deliverableSources round-tripped cleanly
      assert.equal(
        item.analysis.brief.deliverableSources['API v2.0'],
        'new customers can upload documents'
      );
      assert.equal(item.analysis.questions[0].topic, 'Confirmed Launch Date');
      assert.equal(item.originalRequest, originalRequestA1);
      assert.equal(item.analysis.originalRequest, originalRequestA1);
    });

    await runTest('PATCH /api/briefs/:id syncs projectName when only brief.projectName is provided', async () => {
      const res = await apiRequest(baseUrl, `/api/briefs/${briefA1Id}`, {
        method: 'PATCH',
        cookie: cookieA,
        body: {
          brief: {
            projectName: 'Portal Final Name',
          },
        },
      });

      assert.equal(res.status, 200);
      const item = res.data.item;
      assert.equal(item.projectName, 'Portal Final Name');
      assert.equal(item.analysis.projectName, 'Portal Final Name');
      assert.equal(item.analysis.brief.projectName, 'Portal Final Name');
    });

    await runTest('PATCH /api/briefs/:id rejects attempts to modify originalRequest or userId', async () => {
      const attemptOriginal = await apiRequest(baseUrl, `/api/briefs/${briefA1Id}`, {
        method: 'PATCH',
        cookie: cookieA,
        body: {
          originalRequest: 'Tampered client request text that must be rejected.',
        },
      });
      assert.equal(attemptOriginal.status, 400);

      const attemptUserId = await apiRequest(baseUrl, `/api/briefs/${briefA1Id}`, {
        method: 'PATCH',
        cookie: cookieA,
        body: {
          userId: String(userB._id),
          projectName: 'Hijacked',
        },
      });
      assert.equal(attemptUserId.status, 400);

      // Verify DB document remained unchanged
      const after = await apiRequest(baseUrl, `/api/briefs/${briefA1Id}`, { cookie: cookieA });
      assert.equal(after.status, 200);
      assert.equal(after.data.item.originalRequest, originalRequestA1);
      assert.equal(after.data.item.analysis.originalRequest, originalRequestA1);
      assert.equal(after.data.item.projectName, 'Portal Final Name');
    });

    await runTest('Mongoose schema enforces originalRequest immutability directly', async () => {
      const doc = await ProjectAnalysisModel.findById(briefA1Id);
      assert.ok(doc);
      doc.originalRequest = 'Attempted direct model overwrite of original request.';
      await doc.save();
      const reloaded = await ProjectAnalysisModel.findById(briefA1Id);
      assert.equal(reloaded.originalRequest, originalRequestA1);
    });

    await runTest('Cross-user isolation: User B cannot read, update, or delete User A records', async () => {
      const readRes = await apiRequest(baseUrl, `/api/briefs/${briefA1Id}`, { cookie: cookieB });
      assert.equal(readRes.status, 404);

      const patchRes = await apiRequest(baseUrl, `/api/briefs/${briefA1Id}`, {
        method: 'PATCH',
        cookie: cookieB,
        body: { projectName: 'Unauthorized Rename' },
      });
      assert.equal(patchRes.status, 404);

      const deleteRes = await apiRequest(baseUrl, `/api/briefs/${briefA1Id}`, {
        method: 'DELETE',
        cookie: cookieB,
      });
      assert.equal(deleteRes.status, 404);

      // User A's record is completely untouched
      const ownerRead = await apiRequest(baseUrl, `/api/briefs/${briefA1Id}`, { cookie: cookieA });
      assert.equal(ownerRead.status, 200);
      assert.equal(ownerRead.data.item.projectName, 'Portal Final Name');
    });

    await runTest('DELETE /api/briefs/:id deletes owner record and subsequent GET returns 404', async () => {
      const delRes = await apiRequest(baseUrl, `/api/briefs/${briefA1Id}`, {
        method: 'DELETE',
        cookie: cookieA,
      });
      assert.equal(delRes.status, 200);
      assert.equal(delRes.data.id, briefA1Id);

      const getAfter = await apiRequest(baseUrl, `/api/briefs/${briefA1Id}`, { cookie: cookieA });
      assert.equal(getAfter.status, 404);
    });
  } finally {
    // Always remove temporary test data and close connections
    const userIds = [userA?._id, userB?._id].filter(Boolean);
    if (userIds.length > 0) {
      await ProjectAnalysisModel.deleteMany({ userId: { $in: userIds } }).catch(() => {});
      await UserModel.deleteMany({ _id: { $in: userIds } }).catch(() => {});
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDatabase().catch(() => {});
  }

  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;
  console.log(`\nSummary: ${passed} passed, ${failed} failed (total ${results.length})`);
  if (failed > 0 || results.length === 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Test runner fatal error:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
