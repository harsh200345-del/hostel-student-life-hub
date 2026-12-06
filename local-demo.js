(function () {
  if (window.location.protocol !== 'file:') return;

  const STORAGE_KEY = 'campusnest_local_hub_v1';

  function getTodayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function getTodayName() {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[new Date().getDay()];
  }

  function genId(prefix) {
    return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
  }

  function initialData() {
    const todayStr = getTodayStr();
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const nextWeek = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
    return {
      currentUserId: null,
      users: [
        { id: 'stu_1', role: 'student', identifier: '2024CS101', email: 'aarav.sharma@campus.edu', name: 'Aarav Sharma', password: 'student123', department: 'B.Tech Computer Science', year: '3rd Year', phone: '+91 98765 43210', roomId: 'room_a204', bed: 'Bed A' },
        { id: 'stu_2', role: 'student', identifier: '2024EC108', email: 'diya.patel@campus.edu', name: 'Diya Patel', password: 'student123', department: 'B.Tech Electronics', year: '2nd Year', phone: '+91 98765 11223', roomId: 'room_b102', bed: 'Bed A' },
        { id: 'stu_3', role: 'student', identifier: '2024ME042', email: 'rohan.verma@campus.edu', name: 'Rohan Verma', password: 'student123', department: 'B.Tech Mechanical', year: '3rd Year', phone: '+91 98765 77889', roomId: 'room_a204', bed: 'Bed B' },
        { id: 'mgr_1', role: 'manager', identifier: 'MGR-001', email: 'warden.singh@campus.edu', name: 'Vikram Singh', designation: 'Chief Hostel Warden', blockAssigned: 'All Blocks (A & B)', password: 'manager123' }
      ],
      rooms: [
        { id: 'room_a204', block: 'Block A', floor: '2nd Floor', number: 'A-204', type: 'Double AC', capacity: 2, monthlyFee: 6500, amenities: ['AC', 'Wi-Fi 6', 'Attached Bath', 'Study Desk'] },
        { id: 'room_a301', block: 'Block A', floor: '3rd Floor', number: 'A-301', type: 'Single Studio', capacity: 1, monthlyFee: 8500, amenities: ['AC', 'Wi-Fi 6', 'Attached Bath', 'Mini Fridge'] },
        { id: 'room_b102', block: 'Block B', floor: '1st Floor', number: 'B-102', type: 'Double AC', capacity: 2, monthlyFee: 6500, amenities: ['AC', 'Wi-Fi 6', 'Attached Bath', 'Wardrobe'] }
      ],
      roomRequests: [],
      gatePasses: [
        { id: 'gp_1', studentId: 'stu_1', type: 'Weekend Home Leave', destination: 'Sector 18, Noida', reason: 'Family function at home', fromDate: `${tomorrow}T09:00`, toDate: `${nextWeek}T19:00`, status: 'Approved', managerRemark: 'Approved. Return before 7:30 PM.', reviewedBy: 'Vikram Singh', passCode: 'GP-2026-8841', createdAt: new Date().toISOString() },
        { id: 'gp_2', studentId: 'stu_2', type: 'Day Outpass', destination: 'City Tech Library', reason: 'Project books & hardware', fromDate: `${todayStr}T14:00`, toDate: `${todayStr}T20:00`, status: 'Pending', managerRemark: '', reviewedBy: '', passCode: '', createdAt: new Date().toISOString() }
      ],
      complaints: [
        { id: 'cmp_1', studentId: 'stu_1', roomNumber: 'A-204', category: 'Wi-Fi & Network', priority: 'High', title: 'Router drops connection after 9 PM', description: 'Block A 2nd floor east wing disconnects frequently.', status: 'In Progress', assignedTo: 'IT Support - Ramesh', managerNote: 'Technician scheduled at 5 PM.', createdAt: new Date().toISOString() }
      ],
      messMenu: {
        Monday: { breakfast: 'Aloo Paratha, Curd, Tea', lunch: 'Rajma, Jeera Rice, Roti, Raita', snacks: 'Samosa, Masala Chai', dinner: 'Paneer Butter Masala, Dal, Roti, Gulab Jamun' },
        Tuesday: { breakfast: 'Masala Dosa, Sambar, Coffee', lunch: 'Chole Bhature, Lassi', snacks: 'Veg Sandwich, Tea', dinner: 'Mix Veg, Yellow Dal, Chapati, Rice' },
        Wednesday: { breakfast: 'Poha, Jalebi, Sprouts, Tea', lunch: 'Kadhi Pakora, Rice, Roti', snacks: 'Bread Pakora, Tea', dinner: 'Malai Kofta, Dal Makhani, Naan' },
        Thursday: { breakfast: 'Idli Vada, Sambar, Coffee', lunch: 'Dal Fry, Bhindi, Roti, Curd', snacks: 'Bhel Puri, Cold Coffee', dinner: 'Veg Biryani, Raita, Kheer' },
        Friday: { breakfast: 'Chole Kulche, Fruit Bowl', lunch: 'Paneer Bhurji, Dal Tadka, Roti', snacks: 'Veg Cutlet, Chai', dinner: 'Matar Paneer, Moong Dal, Custard' },
        Saturday: { breakfast: 'Upma, Banana Shake, Toast', lunch: 'Aloo Gobhi, Arhar Dal, Roti', snacks: 'Red Sauce Pasta, Iced Tea', dinner: 'Special Thali: Shahi Paneer, Rasmalai' },
        Sunday: { breakfast: 'Puri Bhaji, Halwa, Coffee', lunch: 'Hyderabadi Dum Biryani, Raita', snacks: 'Spring Rolls, Tea', dinner: 'Light Khichdi, Kadhai Paneer, Brownie' }
      },
      mealSkips: [],
      mealFeedback: [
        { id: 'mf_1', studentId: 'stu_1', studentName: 'Aarav Sharma', meal: 'Lunch', rating: 5, comment: 'Rajma chawal and raita were super fresh today!', createdAt: new Date().toISOString() }
      ],
      announcements: [
        { id: 'ann_1', title: 'Winter Curfew & Biometric Attendance Timing', body: 'Main hostel gates close at 10:30 PM. Late entry requires an approved Outpass.', priority: 'Urgent', pinned: true, author: 'Vikram Singh (Chief Warden)', createdAt: new Date().toISOString() },
        { id: 'ann_2', title: 'Annual Hostel Badminton & TT League', body: 'Register via the Student Life Hub tab before Friday 6 PM.', priority: 'Normal', pinned: false, author: 'Vikram Singh (Chief Warden)', createdAt: new Date().toISOString() }
      ],
      events: [
        { id: 'evt_1', title: 'Midnight Code & Coffee Hackathon', category: 'Tech & Study', date: tomorrow, time: '08:30 PM - 11:30 PM', venue: 'Block A Reading Hall', description: '3-hour collaborative sprint with free coffee.', maxSpots: 40, rsvps: ['stu_1', 'stu_2'] },
        { id: 'evt_2', title: 'Inter-Block Table Tennis Knockout', category: 'Sports', date: nextWeek, time: '05:30 PM - 08:00 PM', venue: 'Recreation Center', description: 'Friendly inter-block championship.', maxSpots: 24, rsvps: ['stu_3'] }
      ],
      lostFound: [
        { id: 'lf_1', type: 'Found', title: 'Casio Scientific Calculator', location: 'Block A Water Cooler', description: 'Found near cooler around 8:15 AM.', postedBy: 'stu_3', postedByName: 'Rohan Verma', status: 'Open', createdAt: new Date().toISOString() }
      ],
      fees: [
        { id: 'fee_1', studentId: 'stu_1', title: 'Odd Semester Hostel & Mess Fee (2026-27)', amount: 42500, dueDate: '2026-09-15', status: 'Paid', paidOn: '2026-09-10', receiptNo: 'RCPT-2026-1042' },
        { id: 'fee_2', studentId: 'stu_1', title: 'Winter AC Maintenance & Laundry Pass', amount: 3200, dueDate: nextWeek, status: 'Pending', paidOn: '', receiptNo: '' }
      ]
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const seed = initialData();
    save(seed);
    return seed;
  }

  function save(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {}
  }

  window.LocalDemoApi = async function (url, options = {}) {
    const db = load();
    const method = (options.method || 'GET').toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const me = db.users.find((u) => u.id === db.currentUserId) || null;
    const todayStr = getTodayStr();
    const todayDay = getTodayName();

    if (url === '/api/public/stats') {
      return {
        totalRooms: db.rooms.length,
        totalCapacity: db.rooms.reduce((s, r) => s + r.capacity, 0),
        students: db.users.filter((u) => u.role === 'student').length,
        upcomingEvents: db.events.length
      };
    }

    if (url === '/api/auth/me') {
      if (!me) throw new Error('Not authenticated');
      return { user: me };
    }

    if (url === '/api/auth/logout') {
      db.currentUserId = null;
      save(db);
      return { ok: true };
    }

    if (url === '/api/auth/login' && method === 'POST') {
      const portal = String(body.portal || '').toLowerCase();
      const id = String(body.identifier || '').trim().toLowerCase();
      const pw = String(body.password || '');
      const user = db.users.find((u) => u.identifier.toLowerCase() === id || u.email.toLowerCase() === id);
      if (!user || user.password !== pw) throw new Error('Invalid credentials. Please check your ID/Email and password.');
      if (user.role !== portal) {
        throw new Error(`Account role mismatch. Please sign in through the ${user.role === 'student' ? 'Student' : 'Manager'} Login Portal.`);
      }
      db.currentUserId = user.id;
      save(db);
      return { user };
    }

    if (url === '/api/auth/register' && method === 'POST') {
      const newStu = {
        id: genId('stu'),
        role: 'student',
        identifier: String(body.identifier || '').toUpperCase(),
        email: String(body.email || '').toLowerCase(),
        name: String(body.name || ''),
        password: String(body.password || ''),
        department: body.department || 'B.Tech General',
        year: body.year || '1st Year',
        phone: 'Not provided',
        roomId: null,
        bed: ''
      };
      if (db.users.some((u) => u.email === newStu.email || u.identifier === newStu.identifier)) {
        throw new Error('Roll Number or Email already exists.');
      }
      db.users.push(newStu);
      db.fees.push({ id: genId('fee'), studentId: newStu.id, title: 'Hostel Admission Fee (2026-27)', amount: 42500, dueDate: getTodayStr(), status: 'Pending', paidOn: '', receiptNo: '' });
      db.currentUserId = newStu.id;
      save(db);
      return { user: newStu };
    }

    if (!me) throw new Error('Please sign in first.');

    if (url === '/api/student/dashboard') {
      const room = db.rooms.find((r) => r.id === me.roomId) || null;
      const roommates = room ? db.users.filter((u) => u.role === 'student' && u.roomId === room.id && u.id !== me.id) : [];
      const availableRooms = db.rooms.map((r) => {
        const occ = db.users.filter((u) => u.role === 'student' && u.roomId === r.id).length;
        return { ...r, occupants: occ, availableBeds: Math.max(0, r.capacity - occ) };
      });
      return {
        user: me,
        room,
        roommates,
        availableRooms,
        roomRequests: db.roomRequests.filter((rr) => rr.studentId === me.id).slice().reverse(),
        gatePasses: db.gatePasses.filter((gp) => gp.studentId === me.id).slice().reverse(),
        complaints: db.complaints.filter((c) => c.studentId === me.id).slice().reverse(),
        todayDay,
        todayStr,
        messMenu: db.messMenu,
        myMealSkips: db.mealSkips.filter((m) => m.studentId === me.id && m.date === todayStr),
        mealFeedback: db.mealFeedback.slice().reverse(),
        announcements: db.announcements.slice().sort((a, b) => Number(b.pinned) - Number(a.pinned)),
        events: db.events.map((ev) => ({ ...ev, joined: ev.rsvps.includes(me.id), attendeeCount: ev.rsvps.length })),
        lostFound: db.lostFound.slice().reverse(),
        fees: db.fees.filter((f) => f.studentId === me.id).slice().reverse()
      };
    }

    if (url === '/api/manager/dashboard') {
      const students = db.users.filter((u) => u.role === 'student');
      const uMap = Object.fromEntries(db.users.map((u) => [u.id, u]));
      const rMap = Object.fromEntries(db.rooms.map((r) => [r.id, r]));
      const rooms = db.rooms.map((r) => {
        const occ = students.filter((s) => s.roomId === r.id);
        return { ...r, occupants: occ, occupiedCount: occ.length };
      });
      const totalCapacity = rooms.reduce((s, r) => s + r.capacity, 0);
      const totalOccupied = rooms.reduce((s, r) => s + r.occupiedCount, 0);
      const todaySkips = db.mealSkips.filter((m) => m.date === todayStr);
      return {
        user: me,
        analytics: {
          totalStudents: students.length,
          totalCapacity,
          totalOccupied,
          occupancyRate: totalCapacity ? Math.round((totalOccupied / totalCapacity) * 100) : 0,
          pendingGatePasses: db.gatePasses.filter((g) => g.status === 'Pending').length,
          openComplaints: db.complaints.filter((c) => c.status !== 'Resolved').length,
          pendingRoomRequests: db.roomRequests.filter((r) => r.status === 'Pending').length,
          pendingFeesTotal: db.fees.filter((f) => f.status === 'Pending').reduce((s, f) => s + f.amount, 0),
          collectedFeesTotal: db.fees.filter((f) => f.status === 'Paid').reduce((s, f) => s + f.amount, 0)
        },
        students: students.map((s) => ({ ...s, roomNumber: rMap[s.roomId]?.number || 'Unassigned' })),
        rooms,
        roomRequests: db.roomRequests.map((rr) => ({ ...rr, studentName: uMap[rr.studentId]?.name || '', studentIdentifier: uMap[rr.studentId]?.identifier || '', currentRoomNumber: rMap[rr.currentRoomId]?.number || 'Unassigned', preferredRoomNumber: rMap[rr.preferredRoomId]?.number || '' })).reverse(),
        gatePasses: db.gatePasses.map((gp) => ({ ...gp, studentName: uMap[gp.studentId]?.name || '', studentIdentifier: uMap[gp.studentId]?.identifier || '', roomNumber: rMap[uMap[gp.studentId]?.roomId]?.number || 'Unassigned' })).reverse(),
        complaints: db.complaints.map((c) => ({ ...c, studentName: uMap[c.studentId]?.name || '', studentIdentifier: uMap[c.studentId]?.identifier || '' })).reverse(),
        todayDay,
        todayStr,
        messMenu: db.messMenu,
        skipSummary: {
          breakfast: todaySkips.filter((m) => m.meal === 'breakfast').length,
          lunch: todaySkips.filter((m) => m.meal === 'lunch').length,
          snacks: todaySkips.filter((m) => m.meal === 'snacks').length,
          dinner: todaySkips.filter((m) => m.meal === 'dinner').length
        },
        mealFeedback: db.mealFeedback.slice().reverse(),
        announcements: db.announcements.slice().sort((a, b) => Number(b.pinned) - Number(a.pinned)),
        events: db.events.map((e) => ({ ...e, attendeeCount: e.rsvps.length })),
        lostFound: db.lostFound.slice().reverse(),
        fees: db.fees.map((f) => ({ ...f, studentName: uMap[f.studentId]?.name || '', studentIdentifier: uMap[f.studentId]?.identifier || '' })).reverse()
      };
    }

    // Mutations in local mode
    if (url === '/api/student/gate-passes' && method === 'POST') {
      const gp = { id: genId('gp'), studentId: me.id, ...body, status: 'Pending', managerRemark: '', reviewedBy: '', passCode: '', createdAt: new Date().toISOString() };
      db.gatePasses.push(gp);
      save(db);
      return { gatePass: gp };
    }
    if (url === '/api/student/complaints' && method === 'POST') {
      const room = db.rooms.find((r) => r.id === me.roomId);
      const complaint = { id: genId('cmp'), studentId: me.id, roomNumber: room ? room.number : 'Unassigned', ...body, status: 'Open', assignedTo: 'Unassigned', managerNote: '', createdAt: new Date().toISOString() };
      db.complaints.push(complaint);
      save(db);
      return { complaint };
    }
    if (url === '/api/student/room-requests' && method === 'POST') {
      const rr = { id: genId('rreq'), studentId: me.id, currentRoomId: me.roomId, ...body, status: 'Pending', managerNote: '', createdAt: new Date().toISOString() };
      db.roomRequests.push(rr);
      save(db);
      return { roomRequest: rr };
    }
    if (url === '/api/student/meal-skips' && method === 'POST') {
      const idx = db.mealSkips.findIndex((m) => m.studentId === me.id && m.date === body.date && m.meal === body.meal);
      let skipped = false;
      if (idx >= 0) db.mealSkips.splice(idx, 1);
      else { db.mealSkips.push({ id: genId('ms'), studentId: me.id, date: body.date, meal: body.meal }); skipped = true; }
      save(db);
      return { skipped, date: body.date, meal: body.meal };
    }
    if (url === '/api/student/meal-feedback' && method === 'POST') {
      const fb = { id: genId('mf'), studentId: me.id, studentName: me.name, meal: body.meal, rating: Number(body.rating), comment: body.comment, createdAt: new Date().toISOString() };
      db.mealFeedback.push(fb);
      save(db);
      return { feedback: fb };
    }
    if (url.startsWith('/api/student/events/') && url.endsWith('/rsvp')) {
      const id = url.split('/')[4];
      const ev = db.events.find((e) => e.id === id);
      const idx = ev.rsvps.indexOf(me.id);
      let joined = false;
      if (idx >= 0) ev.rsvps.splice(idx, 1);
      else { ev.rsvps.push(me.id); joined = true; }
      save(db);
      return { joined, attendeeCount: ev.rsvps.length };
    }
    if (url === '/api/student/lost-found' && method === 'POST') {
      const item = { id: genId('lf'), ...body, postedBy: me.id, postedByName: me.name, status: 'Open', createdAt: new Date().toISOString() };
      db.lostFound.push(item);
      save(db);
      return { item };
    }
    if (url.startsWith('/api/lost-found/') && method === 'PATCH') {
      const id = url.split('/')[3];
      const item = db.lostFound.find((i) => i.id === id);
      item.status = item.status === 'Claimed' ? 'Open' : 'Claimed';
      save(db);
      return { item };
    }
    if (url.startsWith('/api/student/fees/') && url.endsWith('/pay')) {
      const id = url.split('/')[4];
      const fee = db.fees.find((f) => f.id === id);
      fee.status = 'Paid';
      fee.paidOn = todayStr;
      fee.receiptNo = `RCPT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      save(db);
      return { fee };
    }
    if (url === '/api/manager/rooms/assign' && method === 'POST') {
      const stu = db.users.find((u) => u.id === body.studentId);
      stu.roomId = body.roomId || null;
      stu.bed = body.roomId ? body.bed : '';
      save(db);
      return { student: stu };
    }
    if (url === '/api/manager/rooms' && method === 'POST') {
      const room = { id: genId('room'), ...body, capacity: Number(body.capacity), monthlyFee: Number(body.monthlyFee), amenities: ['Wi-Fi 6', 'Study Desk'] };
      db.rooms.push(room);
      save(db);
      return { room };
    }
    if (url.startsWith('/api/manager/room-requests/') && method === 'PATCH') {
      const id = url.split('/')[4];
      const rr = db.roomRequests.find((r) => r.id === id);
      rr.status = body.status;
      if (body.status === 'Approved') {
        const stu = db.users.find((u) => u.id === rr.studentId);
        if (stu) stu.roomId = rr.preferredRoomId;
      }
      save(db);
      return { roomRequest: rr };
    }
    if (url.startsWith('/api/manager/gate-passes/') && method === 'PATCH') {
      const id = url.split('/')[4];
      const gp = db.gatePasses.find((g) => g.id === id);
      gp.status = body.status;
      gp.managerRemark = body.managerRemark || (body.status === 'Approved' ? 'Approved by Warden' : 'Rejected');
      gp.reviewedBy = me.name;
      gp.passCode = body.status === 'Approved' ? `GP-2026-${Math.floor(1000 + Math.random() * 9000)}` : '';
      save(db);
      return { gatePass: gp };
    }
    if (url.startsWith('/api/manager/complaints/') && method === 'PATCH') {
      const id = url.split('/')[4];
      const c = db.complaints.find((x) => x.id === id);
      Object.assign(c, body);
      save(db);
      return { complaint: c };
    }
    if (url.startsWith('/api/manager/mess-menu/') && method === 'PUT') {
      const day = decodeURIComponent(url.split('/')[4]);
      db.messMenu[day] = { breakfast: body.breakfast, lunch: body.lunch, snacks: body.snacks, dinner: body.dinner };
      save(db);
      return { day, menu: db.messMenu[day] };
    }
    if (url === '/api/manager/announcements' && method === 'POST') {
      const ann = { id: genId('ann'), ...body, author: `${me.name} (Warden)`, createdAt: new Date().toISOString() };
      db.announcements.unshift(ann);
      save(db);
      return { announcement: ann };
    }
    if (url.startsWith('/api/manager/announcements/') && method === 'DELETE') {
      const id = url.split('/')[4];
      db.announcements = db.announcements.filter((a) => a.id !== id);
      save(db);
      return { ok: true };
    }
    if (url === '/api/manager/events' && method === 'POST') {
      const ev = { id: genId('evt'), ...body, maxSpots: Number(body.maxSpots), rsvps: [] };
      db.events.push(ev);
      save(db);
      return { event: ev };
    }
    if (url.startsWith('/api/manager/events/') && method === 'DELETE') {
      const id = url.split('/')[4];
      db.events = db.events.filter((e) => e.id !== id);
      save(db);
      return { ok: true };
    }
    if (url === '/api/manager/fees' && method === 'POST') {
      const targets = body.studentId === 'ALL' ? db.users.filter((u) => u.role === 'student') : db.users.filter((u) => u.id === body.studentId);
      targets.forEach((s) => db.fees.push({ id: genId('fee'), studentId: s.id, title: body.title, amount: Number(body.amount), dueDate: body.dueDate, status: 'Pending', paidOn: '', receiptNo: '' }));
      save(db);
      return { createdCount: targets.length };
    }
    if (url.startsWith('/api/manager/fees/') && method === 'PATCH') {
      const id = url.split('/')[4];
      const f = db.fees.find((x) => x.id === id);
      f.status = body.status;
      f.paidOn = body.status === 'Paid' ? todayStr : '';
      f.receiptNo = body.status === 'Paid' ? `RCPT-2026-${Math.floor(1000 + Math.random() * 9000)}` : '';
      save(db);
      return { fee: f };
    }

    throw new Error(`Unsupported route in local mode: ${url}`);
  };
})();
