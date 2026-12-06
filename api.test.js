const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createAppServer } = require('../server');

function extractCookie(res) {
  const raw = res.headers.get('set-cookie');
  if (!raw) return '';
  return raw.split(';')[0];
}

test('Hostel & Student Life Hub dual-portal API and workflows', async (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hostel-hub-test-'));
  const dataFile = path.join(tmpDir, 'store.json');
  const { server } = createAppServer({ dataFile });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  await t.test('blocks student credentials on manager portal and vice versa', async () => {
    const res1 = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'manager', identifier: '2024CS101', password: 'student123' })
    });
    assert.equal(res1.status, 403);

    const res2 = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'student', identifier: 'MGR-001', password: 'manager123' })
    });
    assert.equal(res2.status, 403);
  });

  let studentCookie = '';
  let managerCookie = '';

  await t.test('student login, dashboard access, and RBAC isolation', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'student', identifier: '2024CS101', password: 'student123' })
    });
    assert.equal(loginRes.status, 200);
    studentCookie = extractCookie(loginRes);
    assert.ok(studentCookie.includes('hub_session='));

    const dashRes = await fetch(`${baseUrl}/api/student/dashboard`, {
      headers: { Cookie: studentCookie }
    });
    assert.equal(dashRes.status, 200);
    const dash = await dashRes.json();
    assert.equal(dash.user.identifier, '2024CS101');
    assert.equal(dash.room.number, 'A-204');

    // Student cannot access manager endpoint
    const forbiddenRes = await fetch(`${baseUrl}/api/manager/dashboard`, {
      headers: { Cookie: studentCookie }
    });
    assert.equal(forbiddenRes.status, 403);
  });

  let createdGatePassId = '';
  await t.test('student submits gate pass and skips meal', async () => {
    const gpRes = await fetch(`${baseUrl}/api/student/gate-passes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: studentCookie },
      body: JSON.stringify({
        type: 'Day Outpass',
        destination: 'Central Mall',
        reason: 'Buying lab supplies',
        fromDate: '2026-12-07T10:00',
        toDate: '2026-12-07T18:00'
      })
    });
    assert.equal(gpRes.status, 201);
    const gpBody = await gpRes.json();
    createdGatePassId = gpBody.gatePass.id;
    assert.equal(gpBody.gatePass.status, 'Pending');

    const skipRes = await fetch(`${baseUrl}/api/student/meal-skips`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: studentCookie },
      body: JSON.stringify({ meal: 'lunch', date: '2026-12-06' })
    });
    assert.equal(skipRes.status, 200);
    const skipBody = await skipRes.json();
    assert.equal(skipBody.skipped, true);
  });

  await t.test('manager login, approves gate pass, and updates mess menu', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'manager', identifier: 'MGR-001', password: 'manager123' })
    });
    assert.equal(loginRes.status, 200);
    managerCookie = extractCookie(loginRes);

    const approveRes = await fetch(`${baseUrl}/api/manager/gate-passes/${createdGatePassId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: managerCookie },
      body: JSON.stringify({ status: 'Approved', managerRemark: 'Have a safe trip' })
    });
    assert.equal(approveRes.status, 200);
    const approved = await approveRes.json();
    assert.equal(approved.gatePass.status, 'Approved');
    assert.ok(approved.gatePass.passCode.startsWith('GP-'));

    const menuRes = await fetch(`${baseUrl}/api/manager/mess-menu/Monday`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: managerCookie },
      body: JSON.stringify({
        breakfast: 'Poha & Jalebi',
        lunch: 'Dal Makhani & Naan',
        snacks: 'Veg Roll',
        dinner: 'Kadhai Paneer & Rice'
      })
    });
    assert.equal(menuRes.status, 200);
    const menuData = await menuRes.json();
    assert.equal(menuData.menu.breakfast, 'Poha & Jalebi');
  });

  await t.test('student registration creates account and assigns session', async () => {
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Kabir Mehta',
        identifier: '2026CS099',
        email: 'kabir.mehta@campus.edu',
        password: 'password123',
        department: 'B.Tech AI & ML',
        year: '1st Year'
      })
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    assert.equal(regBody.user.role, 'student');
    assert.equal(regBody.user.identifier, '2026CS099');
  });
});
