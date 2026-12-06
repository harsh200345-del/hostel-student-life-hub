const {
  hashPassword,
  verifyPassword,
  generateId,
  generateToken,
  parseCookies,
  createSessionCookie,
  clearSessionCookie,
  SESSION_TTL_MS
} = require('./auth');

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

async function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function getAuthSession(req, store) {
  const cookies = parseCookies(req);
  const token = cookies.hub_session;
  if (!token) return null;
  const session = store.data.sessions[token];
  if (!session) return null;
  if (Date.now() - session.createdAt > SESSION_TTL_MS) {
    delete store.data.sessions[token];
    store.save();
    return null;
  }
  const user = store.data.users.find((u) => u.id === session.userId);
  if (!user) return null;
  return { token, user };
}

function requireRole(req, res, store, allowedRoles) {
  const auth = getAuthSession(req, store);
  if (!auth) {
    sendJson(res, 401, { error: 'Authentication required. Please sign in.' });
    return null;
  }
  if (!allowedRoles.includes(auth.user.role)) {
    sendJson(res, 403, { error: 'Forbidden: Your portal account does not have access to this resource.' });
    return null;
  }
  return auth;
}

function getTodayName() {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[new Date().getDay()];
}

function getStudentRoomOccupancy(store, roomId) {
  return store.data.users.filter((u) => u.role === 'student' && u.roomId === roomId);
}

async function handleApi(req, res, store, pathname) {
  const method = req.method.toUpperCase();

  try {
    // 1. Authentication endpoints
    if (pathname === '/api/auth/login' && method === 'POST') {
      const body = await readJsonBody(req);
      const portal = String(body.portal || '').trim().toLowerCase();
      const identifier = String(body.identifier || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (!['student', 'manager'].includes(portal)) {
        return sendJson(res, 400, { error: 'Please select either Student Portal or Manager Portal.' });
      }
      if (!identifier || !password) {
        return sendJson(res, 400, { error: 'ID/Email and password are required.' });
      }

      const user = store.data.users.find(
        (u) => u.email.toLowerCase() === identifier || u.identifier.toLowerCase() === identifier
      );

      if (!user || !verifyPassword(password, user.passwordHash)) {
        return sendJson(res, 401, { error: 'Invalid credentials. Please check your ID/Email and password.' });
      }

      if (user.role !== portal) {
        const expectedPortal = user.role === 'student' ? 'Student Login Portal' : 'Manager Login Portal';
        return sendJson(res, 403, {
          error: `Account role mismatch. This account must sign in through the ${expectedPortal}.`
        });
      }

      const token = generateToken();
      store.data.sessions[token] = { userId: user.id, role: user.role, createdAt: Date.now() };
      store.save();

      return sendJson(
        res,
        200,
        { user: store.sanitizeUser(user) },
        { 'Set-Cookie': createSessionCookie(token) }
      );
    }

    if (pathname === '/api/auth/register' && method === 'POST') {
      const body = await readJsonBody(req);
      const name = String(body.name || '').trim();
      const identifier = String(body.identifier || '').trim().toUpperCase();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const department = String(body.department || 'B.Tech General').trim();
      const year = String(body.year || '1st Year').trim();
      const phone = String(body.phone || '').trim();
      const guardianPhone = String(body.guardianPhone || '').trim();

      if (!name || !identifier || !email || password.length < 6) {
        return sendJson(res, 400, {
          error: 'Name, Roll Number, Email, and a password (min 6 characters) are required.'
        });
      }

      const duplicate = store.data.users.find(
        (u) => u.email.toLowerCase() === email || u.identifier.toLowerCase() === identifier.toLowerCase()
      );
      if (duplicate) {
        return sendJson(res, 409, { error: 'A user with that Roll Number or Email already exists.' });
      }

      const newStudent = {
        id: generateId('stu'),
        role: 'student',
        identifier,
        email,
        name,
        passwordHash: hashPassword(password),
        department,
        year,
        phone: phone || 'Not provided',
        guardianPhone: guardianPhone || 'Not provided',
        roomId: null,
        bed: '',
        createdAt: new Date().toISOString()
      };

      store.data.users.push(newStudent);
      store.data.fees.push({
        id: generateId('fee'),
        studentId: newStudent.id,
        title: 'Hostel Admission & Security Deposit (2026-27)',
        amount: 42500,
        dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        status: 'Pending',
        paidOn: '',
        receiptNo: ''
      });

      const token = generateToken();
      store.data.sessions[token] = { userId: newStudent.id, role: 'student', createdAt: Date.now() };
      store.save();

      return sendJson(
        res,
        201,
        { user: store.sanitizeUser(newStudent) },
        { 'Set-Cookie': createSessionCookie(token) }
      );
    }

    if (pathname === '/api/auth/logout' && method === 'POST') {
      const auth = getAuthSession(req, store);
      if (auth) {
        delete store.data.sessions[auth.token];
        store.save();
      }
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearSessionCookie() });
    }

    if (pathname === '/api/auth/me' && method === 'GET') {
      const auth = getAuthSession(req, store);
      if (!auth) return sendJson(res, 401, { error: 'Not authenticated' });
      return sendJson(res, 200, { user: store.sanitizeUser(auth.user) });
    }

    // 2. Public overview stats for landing page (non-sensitive counts)
    if (pathname === '/api/public/stats' && method === 'GET') {
      const totalRooms = store.data.rooms.length;
      const totalCapacity = store.data.rooms.reduce((acc, r) => acc + r.capacity, 0);
      const students = store.data.users.filter((u) => u.role === 'student').length;
      const upcomingEvents = store.data.events.length;
      return sendJson(res, 200, { totalRooms, totalCapacity, students, upcomingEvents });
    }

    // 3. Student Portal Endpoints
    if (pathname === '/api/student/dashboard' && method === 'GET') {
      const auth = requireRole(req, res, store, ['student']);
      if (!auth) return;
      const student = auth.user;
      const room = store.data.rooms.find((r) => r.id === student.roomId) || null;
      const roommates = room
        ? getStudentRoomOccupancy(store, room.id)
            .filter((u) => u.id !== student.id)
            .map((u) => ({ id: u.id, name: u.name, identifier: u.identifier, department: u.department, year: u.year, bed: u.bed, phone: u.phone }))
        : [];
      const availableRooms = store.data.rooms.map((r) => {
        const occupants = getStudentRoomOccupancy(store, r.id).length;
        return { ...r, occupants, availableBeds: Math.max(0, r.capacity - occupants) };
      });
      const todayStr = new Date().toISOString().slice(0, 10);

      return sendJson(res, 200, {
        user: store.sanitizeUser(student),
        room,
        roommates,
        availableRooms,
        roomRequests: store.data.roomRequests.filter((rr) => rr.studentId === student.id).reverse(),
        gatePasses: store.data.gatePasses.filter((gp) => gp.studentId === student.id).reverse(),
        complaints: store.data.complaints.filter((c) => c.studentId === student.id).reverse(),
        todayDay: getTodayName(),
        todayStr,
        messMenu: store.data.messMenu,
        myMealSkips: store.data.mealSkips.filter((ms) => ms.studentId === student.id && ms.date === todayStr),
        mealFeedback: store.data.mealFeedback.slice().reverse().slice(0, 12),
        announcements: store.data.announcements.slice().sort((a, b) => Number(b.pinned) - Number(a.pinned)),
        events: store.data.events.map((ev) => ({
          ...ev,
          joined: ev.rsvps.includes(student.id),
          attendeeCount: ev.rsvps.length
        })),
        lostFound: store.data.lostFound.slice().reverse(),
        fees: store.data.fees.filter((f) => f.studentId === student.id).reverse()
      });
    }

    if (pathname === '/api/student/gate-passes' && method === 'POST') {
      const auth = requireRole(req, res, store, ['student']);
      if (!auth) return;
      const body = await readJsonBody(req);
      const type = String(body.type || 'Day Outpass').trim();
      const destination = String(body.destination || '').trim();
      const reason = String(body.reason || '').trim();
      const fromDate = String(body.fromDate || '').trim();
      const toDate = String(body.toDate || '').trim();

      if (!destination || !reason || !fromDate || !toDate) {
        return sendJson(res, 400, { error: 'Destination, reason, departure and return times are required.' });
      }

      const gp = {
        id: generateId('gp'),
        studentId: auth.user.id,
        type,
        destination,
        reason,
        fromDate,
        toDate,
        status: 'Pending',
        managerRemark: '',
        reviewedBy: '',
        passCode: '',
        createdAt: new Date().toISOString()
      };
      store.data.gatePasses.push(gp);
      store.save();
      return sendJson(res, 201, { gatePass: gp });
    }

    if (pathname === '/api/student/complaints' && method === 'POST') {
      const auth = requireRole(req, res, store, ['student']);
      if (!auth) return;
      const body = await readJsonBody(req);
      const category = String(body.category || 'Other').trim();
      const priority = String(body.priority || 'Medium').trim();
      const title = String(body.title || '').trim();
      const description = String(body.description || '').trim();

      if (!title || !description) {
        return sendJson(res, 400, { error: 'Title and description are required.' });
      }

      const room = store.data.rooms.find((r) => r.id === auth.user.roomId);
      const complaint = {
        id: generateId('cmp'),
        studentId: auth.user.id,
        roomNumber: room ? room.number : 'Unassigned',
        category,
        priority,
        title,
        description,
        status: 'Open',
        assignedTo: 'Unassigned',
        managerNote: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      store.data.complaints.push(complaint);
      store.save();
      return sendJson(res, 201, { complaint });
    }

    if (pathname === '/api/student/room-requests' && method === 'POST') {
      const auth = requireRole(req, res, store, ['student']);
      if (!auth) return;
      const body = await readJsonBody(req);
      const preferredRoomId = String(body.preferredRoomId || '').trim();
      const reason = String(body.reason || '').trim();

      const targetRoom = store.data.rooms.find((r) => r.id === preferredRoomId);
      if (!targetRoom) {
        return sendJson(res, 400, { error: 'Selected room does not exist.' });
      }
      if (!reason) {
        return sendJson(res, 400, { error: 'Please explain the reason for your room request.' });
      }

      const reqItem = {
        id: generateId('rreq'),
        studentId: auth.user.id,
        currentRoomId: auth.user.roomId || null,
        preferredRoomId,
        reason,
        status: 'Pending',
        managerNote: '',
        createdAt: new Date().toISOString()
      };
      store.data.roomRequests.push(reqItem);
      store.save();
      return sendJson(res, 201, { roomRequest: reqItem });
    }

    if (pathname === '/api/student/meal-skips' && method === 'POST') {
      const auth = requireRole(req, res, store, ['student']);
      if (!auth) return;
      const body = await readJsonBody(req);
      const meal = String(body.meal || '').toLowerCase();
      const date = String(body.date || new Date().toISOString().slice(0, 10));
      if (!['breakfast', 'lunch', 'snacks', 'dinner'].includes(meal)) {
        return sendJson(res, 400, { error: 'Invalid meal slot.' });
      }

      const existingIdx = store.data.mealSkips.findIndex(
        (m) => m.studentId === auth.user.id && m.date === date && m.meal === meal
      );
      let skipped = false;
      if (existingIdx >= 0) {
        store.data.mealSkips.splice(existingIdx, 1);
        skipped = false;
      } else {
        store.data.mealSkips.push({ id: generateId('ms'), studentId: auth.user.id, date, meal });
        skipped = true;
      }
      store.save();
      return sendJson(res, 200, { skipped, date, meal });
    }

    if (pathname === '/api/student/meal-feedback' && method === 'POST') {
      const auth = requireRole(req, res, store, ['student']);
      if (!auth) return;
      const body = await readJsonBody(req);
      const meal = String(body.meal || 'Lunch').trim();
      const rating = Math.min(5, Math.max(1, Number(body.rating || 5)));
      const comment = String(body.comment || '').trim();
      if (!comment) {
        return sendJson(res, 400, { error: 'Feedback comment is required.' });
      }
      const feedback = {
        id: generateId('mf'),
        studentId: auth.user.id,
        studentName: auth.user.name,
        meal,
        rating,
        comment,
        createdAt: new Date().toISOString()
      };
      store.data.mealFeedback.push(feedback);
      store.save();
      return sendJson(res, 201, { feedback });
    }

    const rsvpMatch = pathname.match(/^\/api\/student\/events\/([^/]+)\/rsvp$/);
    if (rsvpMatch && method === 'POST') {
      const auth = requireRole(req, res, store, ['student']);
      if (!auth) return;
      const event = store.data.events.find((e) => e.id === rsvpMatch[1]);
      if (!event) return sendJson(res, 404, { error: 'Event not found.' });

      const idx = event.rsvps.indexOf(auth.user.id);
      let joined = false;
      if (idx >= 0) {
        event.rsvps.splice(idx, 1);
        joined = false;
      } else {
        if (event.rsvps.length >= event.maxSpots) {
          return sendJson(res, 400, { error: 'Event is already at maximum capacity.' });
        }
        event.rsvps.push(auth.user.id);
        joined = true;
      }
      store.save();
      return sendJson(res, 200, { joined, attendeeCount: event.rsvps.length });
    }

    if (pathname === '/api/student/lost-found' && method === 'POST') {
      const auth = requireRole(req, res, store, ['student', 'manager']);
      if (!auth) return;
      const body = await readJsonBody(req);
      const type = body.type === 'Found' ? 'Found' : 'Lost';
      const title = String(body.title || '').trim();
      const location = String(body.location || '').trim();
      const description = String(body.description || '').trim();
      if (!title || !location) {
        return sendJson(res, 400, { error: 'Item title and location are required.' });
      }
      const item = {
        id: generateId('lf'),
        type,
        title,
        location,
        description,
        postedBy: auth.user.id,
        postedByName: auth.user.name,
        status: 'Open',
        createdAt: new Date().toISOString()
      };
      store.data.lostFound.push(item);
      store.save();
      return sendJson(res, 201, { item });
    }

    const claimMatch = pathname.match(/^\/api\/lost-found\/([^/]+)\/claim$/);
    if (claimMatch && method === 'PATCH') {
      const auth = requireRole(req, res, store, ['student', 'manager']);
      if (!auth) return;
      const item = store.data.lostFound.find((i) => i.id === claimMatch[1]);
      if (!item) return sendJson(res, 404, { error: 'Item not found.' });
      item.status = item.status === 'Claimed' ? 'Open' : 'Claimed';
      store.save();
      return sendJson(res, 200, { item });
    }

    const payFeeMatch = pathname.match(/^\/api\/student\/fees\/([^/]+)\/pay$/);
    if (payFeeMatch && method === 'POST') {
      const auth = requireRole(req, res, store, ['student']);
      if (!auth) return;
      const fee = store.data.fees.find((f) => f.id === payFeeMatch[1] && f.studentId === auth.user.id);
      if (!fee) return sendJson(res, 404, { error: 'Fee invoice not found.' });
      if (fee.status === 'Paid') return sendJson(res, 400, { error: 'Invoice is already paid.' });
      fee.status = 'Paid';
      fee.paidOn = new Date().toISOString().slice(0, 10);
      fee.receiptNo = `RCPT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      store.save();
      return sendJson(res, 200, { fee });
    }

    // 4. Manager Portal Endpoints
    if (pathname === '/api/manager/dashboard' && method === 'GET') {
      const auth = requireRole(req, res, store, ['manager']);
      if (!auth) return;

      const students = store.data.users.filter((u) => u.role === 'student').map((u) => store.sanitizeUser(u));
      const userMap = Object.fromEntries(store.data.users.map((u) => [u.id, u]));
      const roomMap = Object.fromEntries(store.data.rooms.map((r) => [r.id, r]));

      const rooms = store.data.rooms.map((r) => {
        const occupants = students.filter((s) => s.roomId === r.id);
        return {
          ...r,
          occupants: occupants.map((o) => ({ id: o.id, name: o.name, identifier: o.identifier, bed: o.bed })),
          occupiedCount: occupants.length
        };
      });

      const totalCapacity = rooms.reduce((sum, r) => sum + r.capacity, 0);
      const totalOccupied = rooms.reduce((sum, r) => sum + r.occupiedCount, 0);
      const todayStr = new Date().toISOString().slice(0, 10);
      const todaySkips = store.data.mealSkips.filter((m) => m.date === todayStr);
      const skipSummary = {
        breakfast: todaySkips.filter((m) => m.meal === 'breakfast').length,
        lunch: todaySkips.filter((m) => m.meal === 'lunch').length,
        snacks: todaySkips.filter((m) => m.meal === 'snacks').length,
        dinner: todaySkips.filter((m) => m.meal === 'dinner').length
      };

      const gatePasses = store.data.gatePasses
        .map((gp) => ({
          ...gp,
          studentName: userMap[gp.studentId]?.name || 'Unknown',
          studentIdentifier: userMap[gp.studentId]?.identifier || '',
          roomNumber: roomMap[userMap[gp.studentId]?.roomId]?.number || 'Unassigned'
        }))
        .reverse();

      const complaints = store.data.complaints
        .map((c) => ({
          ...c,
          studentName: userMap[c.studentId]?.name || 'Unknown',
          studentIdentifier: userMap[c.studentId]?.identifier || ''
        }))
        .reverse();

      const roomRequests = store.data.roomRequests
        .map((rr) => ({
          ...rr,
          studentName: userMap[rr.studentId]?.name || 'Unknown',
          studentIdentifier: userMap[rr.studentId]?.identifier || '',
          currentRoomNumber: roomMap[rr.currentRoomId]?.number || 'Unassigned',
          preferredRoomNumber: roomMap[rr.preferredRoomId]?.number || 'Unknown'
        }))
        .reverse();

      const fees = store.data.fees
        .map((f) => ({
          ...f,
          studentName: userMap[f.studentId]?.name || 'Unknown',
          studentIdentifier: userMap[f.studentId]?.identifier || ''
        }))
        .reverse();

      const pendingFeesTotal = fees.filter((f) => f.status === 'Pending').reduce((s, f) => s + f.amount, 0);
      const collectedFeesTotal = fees.filter((f) => f.status === 'Paid').reduce((s, f) => s + f.amount, 0);

      return sendJson(res, 200, {
        user: store.sanitizeUser(auth.user),
        analytics: {
          totalStudents: students.length,
          totalCapacity,
          totalOccupied,
          occupancyRate: totalCapacity ? Math.round((totalOccupied / totalCapacity) * 100) : 0,
          pendingGatePasses: gatePasses.filter((g) => g.status === 'Pending').length,
          openComplaints: complaints.filter((c) => c.status !== 'Resolved').length,
          pendingRoomRequests: roomRequests.filter((r) => r.status === 'Pending').length,
          pendingFeesTotal,
          collectedFeesTotal
        },
        students: students.map((s) => ({ ...s, roomNumber: roomMap[s.roomId]?.number || 'Unassigned' })),
        rooms,
        roomRequests,
        gatePasses,
        complaints,
        todayDay: getTodayName(),
        todayStr,
        messMenu: store.data.messMenu,
        skipSummary,
        mealFeedback: store.data.mealFeedback.slice().reverse(),
        announcements: store.data.announcements.slice().sort((a, b) => Number(b.pinned) - Number(a.pinned)),
        events: store.data.events.map((e) => ({ ...e, attendeeCount: e.rsvps.length })),
        lostFound: store.data.lostFound.slice().reverse(),
        fees
      });
    }

    if (pathname === '/api/manager/rooms/assign' && method === 'POST') {
      const auth = requireRole(req, res, store, ['manager']);
      if (!auth) return;
      const body = await readJsonBody(req);
      const studentId = String(body.studentId || '').trim();
      const roomId = String(body.roomId || '').trim();
      const bed = String(body.bed || 'Bed A').trim();

      const student = store.data.users.find((u) => u.id === studentId && u.role === 'student');
      if (!student) return sendJson(res, 404, { error: 'Student not found.' });

      if (!roomId) {
        student.roomId = null;
        student.bed = '';
        store.save();
        return sendJson(res, 200, { student: store.sanitizeUser(student) });
      }

      const room = store.data.rooms.find((r) => r.id === roomId);
      if (!room) return sendJson(res, 404, { error: 'Room not found.' });

      const currentOccupants = getStudentRoomOccupancy(store, room.id).filter((u) => u.id !== student.id);
      if (currentOccupants.length >= room.capacity) {
        return sendJson(res, 400, { error: `Room ${room.number} is already at full capacity (${room.capacity}).` });
      }

      student.roomId = room.id;
      student.bed = bed;
      store.save();
      return sendJson(res, 200, { student: store.sanitizeUser(student) });
    }

    if (pathname === '/api/manager/rooms' && method === 'POST') {
      const auth = requireRole(req, res, store, ['manager']);
      if (!auth) return;
      const body = await readJsonBody(req);
      const block = String(body.block || '').trim();
      const floor = String(body.floor || '').trim();
      const number = String(body.number || '').trim().toUpperCase();
      const type = String(body.type || 'Double AC').trim();
      const capacity = Math.max(1, Math.min(6, Number(body.capacity || 2)));
      const monthlyFee = Math.max(1000, Number(body.monthlyFee || 5000));
      const amenities = Array.isArray(body.amenities)
        ? body.amenities
        : String(body.amenities || 'Wi-Fi 6, Study Desk')
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean);

      if (!block || !floor || !number) {
        return sendJson(res, 400, { error: 'Block, floor, and room number are required.' });
      }
      if (store.data.rooms.some((r) => r.number.toLowerCase() === number.toLowerCase())) {
        return sendJson(res, 409, { error: `Room ${number} already exists.` });
      }
      const room = { id: generateId('room'), block, floor, number, type, capacity, monthlyFee, amenities };
      store.data.rooms.push(room);
      store.save();
      return sendJson(res, 201, { room });
    }

    const rreqMatch = pathname.match(/^\/api\/manager\/room-requests\/([^/]+)$/);
    if (rreqMatch && method === 'PATCH') {
      const auth = requireRole(req, res, store, ['manager']);
      if (!auth) return;
      const rr = store.data.roomRequests.find((r) => r.id === rreqMatch[1]);
      if (!rr) return sendJson(res, 404, { error: 'Room request not found.' });
      const body = await readJsonBody(req);
      const status = body.status === 'Approved' ? 'Approved' : 'Rejected';
      const managerNote = String(body.managerNote || '').trim();

      if (status === 'Approved') {
        const room = store.data.rooms.find((r) => r.id === rr.preferredRoomId);
        const student = store.data.users.find((u) => u.id === rr.studentId);
        if (!room || !student) return sendJson(res, 404, { error: 'Room or student missing.' });
        const others = getStudentRoomOccupancy(store, room.id).filter((u) => u.id !== student.id);
        if (others.length >= room.capacity) {
          return sendJson(res, 400, { error: `Cannot approve: Room ${room.number} is full.` });
        }
        student.roomId = room.id;
        student.bed = `Bed ${String.fromCharCode(65 + others.length)}`;
      }
      rr.status = status;
      rr.managerNote = managerNote || (status === 'Approved' ? 'Room transfer completed.' : 'Request declined.');
      store.save();
      return sendJson(res, 200, { roomRequest: rr });
    }

    const gpMatch = pathname.match(/^\/api\/manager\/gate-passes\/([^/]+)$/);
    if (gpMatch && method === 'PATCH') {
      const auth = requireRole(req, res, store, ['manager']);
      if (!auth) return;
      const gp = store.data.gatePasses.find((g) => g.id === gpMatch[1]);
      if (!gp) return sendJson(res, 404, { error: 'Gate pass not found.' });
      const body = await readJsonBody(req);
      const status = body.status === 'Approved' ? 'Approved' : 'Rejected';
      gp.status = status;
      gp.managerRemark = String(body.managerRemark || '').trim() || (status === 'Approved' ? 'Approved by Hostel Warden.' : 'Rejected by Hostel Warden.');
      gp.reviewedBy = auth.user.name;
      gp.passCode = status === 'Approved' ? `GP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}` : '';
      store.save();
      return sendJson(res, 200, { gatePass: gp });
    }

    const cmpMatch = pathname.match(/^\/api\/manager\/complaints\/([^/]+)$/);
    if (cmpMatch && method === 'PATCH') {
      const auth = requireRole(req, res, store, ['manager']);
      if (!auth) return;
      const cmp = store.data.complaints.find((c) => c.id === cmpMatch[1]);
      if (!cmp) return sendJson(res, 404, { error: 'Complaint not found.' });
      const body = await readJsonBody(req);
      if (body.status && ['Open', 'In Progress', 'Resolved'].includes(body.status)) {
        cmp.status = body.status;
      }
      if (body.assignedTo !== undefined) cmp.assignedTo = String(body.assignedTo).trim() || 'Unassigned';
      if (body.managerNote !== undefined) cmp.managerNote = String(body.managerNote).trim();
      cmp.updatedAt = new Date().toISOString();
      store.save();
      return sendJson(res, 200, { complaint: cmp });
    }

    const messMatch = pathname.match(/^\/api\/manager\/mess-menu\/([^/]+)$/);
    if (messMatch && method === 'PUT') {
      const auth = requireRole(req, res, store, ['manager']);
      if (!auth) return;
      const day = decodeURIComponent(messMatch[1]);
      if (!store.data.messMenu[day]) {
        return sendJson(res, 404, { error: 'Invalid day of week.' });
      }
      const body = await readJsonBody(req);
      store.data.messMenu[day] = {
        breakfast: String(body.breakfast || store.data.messMenu[day].breakfast).trim(),
        lunch: String(body.lunch || store.data.messMenu[day].lunch).trim(),
        snacks: String(body.snacks || store.data.messMenu[day].snacks).trim(),
        dinner: String(body.dinner || store.data.messMenu[day].dinner).trim()
      };
      store.save();
      return sendJson(res, 200, { day, menu: store.data.messMenu[day] });
    }

    if (pathname === '/api/manager/announcements' && method === 'POST') {
      const auth = requireRole(req, res, store, ['manager']);
      if (!auth) return;
      const body = await readJsonBody(req);
      const title = String(body.title || '').trim();
      const bodyText = String(body.body || '').trim();
      const priority = ['Normal', 'Important', 'Urgent'].includes(body.priority) ? body.priority : 'Normal';
      const pinned = Boolean(body.pinned);
      if (!title || !bodyText) {
        return sendJson(res, 400, { error: 'Notice title and message are required.' });
      }
      const ann = {
        id: generateId('ann'),
        title,
        body: bodyText,
        priority,
        pinned,
        author: `${auth.user.name} (${auth.user.designation || 'Hostel Manager'})`,
        createdAt: new Date().toISOString()
      };
      store.data.announcements.unshift(ann);
      store.save();
      return sendJson(res, 201, { announcement: ann });
    }

    const delAnnMatch = pathname.match(/^\/api\/manager\/announcements\/([^/]+)$/);
    if (delAnnMatch && method === 'DELETE') {
      const auth = requireRole(req, res, store, ['manager']);
      if (!auth) return;
      store.data.announcements = store.data.announcements.filter((a) => a.id !== delAnnMatch[1]);
      store.save();
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/manager/events' && method === 'POST') {
      const auth = requireRole(req, res, store, ['manager']);
      if (!auth) return;
      const body = await readJsonBody(req);
      const title = String(body.title || '').trim();
      const category = String(body.category || 'Community').trim();
      const date = String(body.date || '').trim();
      const time = String(body.time || '').trim();
      const venue = String(body.venue || '').trim();
      const description = String(body.description || '').trim();
      const maxSpots = Math.max(5, Number(body.maxSpots || 50));

      if (!title || !date || !venue) {
        return sendJson(res, 400, { error: 'Event title, date, and venue are required.' });
      }
      const event = {
        id: generateId('evt'),
        title,
        category,
        date,
        time: time || '06:00 PM',
        venue,
        description,
        maxSpots,
        rsvps: [],
        organizer: `${auth.user.name} (Hostel Office)`
      };
      store.data.events.push(event);
      store.save();
      return sendJson(res, 201, { event });
    }

    const delEvtMatch = pathname.match(/^\/api\/manager\/events\/([^/]+)$/);
    if (delEvtMatch && method === 'DELETE') {
      const auth = requireRole(req, res, store, ['manager']);
      if (!auth) return;
      store.data.events = store.data.events.filter((e) => e.id !== delEvtMatch[1]);
      store.save();
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/manager/fees' && method === 'POST') {
      const auth = requireRole(req, res, store, ['manager']);
      if (!auth) return;
      const body = await readJsonBody(req);
      const studentId = String(body.studentId || '').trim();
      const title = String(body.title || '').trim();
      const amount = Number(body.amount || 0);
      const dueDate = String(body.dueDate || '').trim();

      if (!title || amount <= 0 || !dueDate) {
        return sendJson(res, 400, { error: 'Fee title, positive amount, and due date are required.' });
      }

      const targets =
        studentId === 'ALL'
          ? store.data.users.filter((u) => u.role === 'student')
          : store.data.users.filter((u) => u.id === studentId && u.role === 'student');

      if (!targets.length) return sendJson(res, 404, { error: 'Target student(s) not found.' });

      const created = targets.map((stu) => {
        const fee = {
          id: generateId('fee'),
          studentId: stu.id,
          title,
          amount,
          dueDate,
          status: 'Pending',
          paidOn: '',
          receiptNo: ''
        };
        store.data.fees.push(fee);
        return fee;
      });
      store.save();
      return sendJson(res, 201, { createdCount: created.length, fees: created });
    }

    const mgrFeeMatch = pathname.match(/^\/api\/manager\/fees\/([^/]+)$/);
    if (mgrFeeMatch && method === 'PATCH') {
      const auth = requireRole(req, res, store, ['manager']);
      if (!auth) return;
      const fee = store.data.fees.find((f) => f.id === mgrFeeMatch[1]);
      if (!fee) return sendJson(res, 404, { error: 'Fee record not found.' });
      const body = await readJsonBody(req);
      const status = body.status === 'Paid' ? 'Paid' : 'Pending';
      fee.status = status;
      if (status === 'Paid') {
        fee.paidOn = fee.paidOn || new Date().toISOString().slice(0, 10);
        fee.receiptNo = fee.receiptNo || `RCPT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      } else {
        fee.paidOn = '';
        fee.receiptNo = '';
      }
      store.save();
      return sendJson(res, 200, { fee });
    }

    return sendJson(res, 404, { error: `Unknown API route: ${method} ${pathname}` });
  } catch (err) {
    return sendJson(res, 400, { error: err.message || 'Bad request' });
  }
}

module.exports = { handleApi };
