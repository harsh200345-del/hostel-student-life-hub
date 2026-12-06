const fs = require('fs');
const path = require('path');
const { hashPassword, SESSION_TTL_MS } = require('./auth');

function buildSeedData() {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const tomorrow = new Date(now.getTime() + 86400000).toISOString().slice(0, 10);
  const nextWeek = new Date(now.getTime() + 5 * 86400000).toISOString().slice(0, 10);

  return {
    users: [
      {
        id: 'stu_1',
        role: 'student',
        identifier: '2024CS101',
        email: 'aarav.sharma@campus.edu',
        name: 'Aarav Sharma',
        passwordHash: hashPassword('student123'),
        department: 'B.Tech Computer Science',
        year: '3rd Year',
        phone: '+91 98765 43210',
        guardianPhone: '+91 98111 22334',
        roomId: 'room_a204',
        bed: 'Bed A',
        createdAt: '2026-08-01T09:00:00.000Z'
      },
      {
        id: 'stu_2',
        role: 'student',
        identifier: '2024EC108',
        email: 'diya.patel@campus.edu',
        name: 'Diya Patel',
        passwordHash: hashPassword('student123'),
        department: 'B.Tech Electronics',
        year: '2nd Year',
        phone: '+91 98765 11223',
        guardianPhone: '+91 98222 33445',
        roomId: 'room_b102',
        bed: 'Bed A',
        createdAt: '2026-08-01T09:15:00.000Z'
      },
      {
        id: 'stu_3',
        role: 'student',
        identifier: '2024ME042',
        email: 'rohan.verma@campus.edu',
        name: 'Rohan Verma',
        passwordHash: hashPassword('student123'),
        department: 'B.Tech Mechanical',
        year: '3rd Year',
        phone: '+91 98765 77889',
        guardianPhone: '+91 98333 44556',
        roomId: 'room_a204',
        bed: 'Bed B',
        createdAt: '2026-08-02T10:00:00.000Z'
      },
      {
        id: 'stu_4',
        role: 'student',
        identifier: '2025IT019',
        email: 'meera.nair@campus.edu',
        name: 'Meera Nair',
        passwordHash: hashPassword('student123'),
        department: 'B.Tech Information Tech',
        year: '1st Year',
        phone: '+91 98765 99001',
        guardianPhone: '+91 98444 55667',
        roomId: 'room_b102',
        bed: 'Bed B',
        createdAt: '2026-08-03T11:30:00.000Z'
      },
      {
        id: 'mgr_1',
        role: 'manager',
        identifier: 'MGR-001',
        email: 'warden.singh@campus.edu',
        name: 'Vikram Singh',
        designation: 'Chief Hostel Warden',
        blockAssigned: 'All Blocks (A & B)',
        phone: '+91 98100 00101',
        passwordHash: hashPassword('manager123'),
        createdAt: '2026-07-15T08:00:00.000Z'
      },
      {
        id: 'mgr_2',
        role: 'manager',
        identifier: 'MGR-002',
        email: 'ananya.rao@campus.edu',
        name: 'Ananya Rao',
        designation: 'Assistant Hostel Manager',
        blockAssigned: 'Block B - Girls Wing',
        phone: '+91 98100 00102',
        passwordHash: hashPassword('manager123'),
        createdAt: '2026-07-16T08:00:00.000Z'
      }
    ],
    rooms: [
      { id: 'room_a204', block: 'Block A', floor: '2nd Floor', number: 'A-204', type: 'Double AC', capacity: 2, monthlyFee: 6500, amenities: ['AC', 'Wi-Fi 6', 'Attached Bath', 'Study Desk'] },
      { id: 'room_a205', block: 'Block A', floor: '2nd Floor', number: 'A-205', type: 'Double Non-AC', capacity: 2, monthlyFee: 4500, amenities: ['Ceiling Fan', 'Wi-Fi 6', 'Balcony', 'Study Desk'] },
      { id: 'room_a301', block: 'Block A', floor: '3rd Floor', number: 'A-301', type: 'Single Studio', capacity: 1, monthlyFee: 8500, amenities: ['AC', 'Wi-Fi 6', 'Attached Bath', 'Mini Fridge'] },
      { id: 'room_b102', block: 'Block B', floor: '1st Floor', number: 'B-102', type: 'Double AC', capacity: 2, monthlyFee: 6500, amenities: ['AC', 'Wi-Fi 6', 'Attached Bath', 'Wardrobe'] },
      { id: 'room_b103', block: 'Block B', floor: '1st Floor', number: 'B-103', type: 'Triple Standard', capacity: 3, monthlyFee: 3800, amenities: ['Cooler', 'Wi-Fi 6', 'Common Bath', 'Study Desk'] }
    ],
    roomRequests: [
      {
        id: 'rreq_1',
        studentId: 'stu_3',
        currentRoomId: 'room_a204',
        preferredRoomId: 'room_a301',
        reason: 'Preparing for GATE exams and need a single quiet room.',
        status: 'Pending',
        managerNote: '',
        createdAt: new Date(now.getTime() - 2 * 86400000).toISOString()
      }
    ],
    gatePasses: [
      {
        id: 'gp_1',
        studentId: 'stu_1',
        type: 'Weekend Home Leave',
        destination: 'Sector 18, Noida',
        reason: 'Family function at home',
        fromDate: `${tomorrow}T09:00`,
        toDate: `${nextWeek}T19:00`,
        status: 'Approved',
        managerRemark: 'Approved. Return before 7:30 PM gate closing.',
        reviewedBy: 'Vikram Singh',
        passCode: 'GP-2026-8841',
        createdAt: new Date(now.getTime() - 86400000).toISOString()
      },
      {
        id: 'gp_2',
        studentId: 'stu_2',
        type: 'Day Outpass',
        destination: 'City Tech Library & Market',
        reason: 'Project hardware purchase & reference books',
        fromDate: `${todayStr}T14:00`,
        toDate: `${todayStr}T20:00`,
        status: 'Pending',
        managerRemark: '',
        reviewedBy: '',
        passCode: '',
        createdAt: new Date(now.getTime() - 3600000 * 3).toISOString()
      }
    ],
    complaints: [
      {
        id: 'cmp_1',
        studentId: 'stu_1',
        roomNumber: 'A-204',
        category: 'Wi-Fi & Network',
        priority: 'High',
        title: 'Router drops connection every 20 minutes',
        description: 'Wi-Fi signal on Block A 2nd floor east wing disconnects frequently after 9 PM.',
        status: 'In Progress',
        assignedTo: 'IT Support - Ramesh',
        managerNote: 'Technician scheduled to replace access point firmware today at 5 PM.',
        createdAt: new Date(now.getTime() - 2 * 86400000).toISOString(),
        updatedAt: new Date(now.getTime() - 6 * 3600000).toISOString()
      },
      {
        id: 'cmp_2',
        studentId: 'stu_2',
        roomNumber: 'B-102',
        category: 'Plumbing',
        priority: 'Urgent',
        title: 'Washbasin tap leaking continuously',
        description: 'Cold water tap washer appears worn out; continuous drip.',
        status: 'Open',
        assignedTo: 'Unassigned',
        managerNote: '',
        createdAt: new Date(now.getTime() - 5 * 3600000).toISOString(),
        updatedAt: new Date(now.getTime() - 5 * 3600000).toISOString()
      },
      {
        id: 'cmp_3',
        studentId: 'stu_4',
        roomNumber: 'B-102',
        category: 'Electrical',
        priority: 'Medium',
        title: 'Study desk LED lamp flickering',
        description: 'Bed B study desk lamp tube flickers when switched on.',
        status: 'Resolved',
        assignedTo: 'Electrician - Mohan',
        managerNote: 'Replaced LED batten and checked switchboard.',
        createdAt: new Date(now.getTime() - 5 * 86400000).toISOString(),
        updatedAt: new Date(now.getTime() - 3 * 86400000).toISOString()
      }
    ],
    messMenu: {
      Monday: {
        breakfast: 'Aloo Paratha, Curd, Pickle, Tea/Coffee',
        lunch: 'Rajma Masala, Jeera Rice, Roti, Boondi Raita, Salad',
        snacks: 'Samosa, Mint Chutney, Masala Chai',
        dinner: 'Paneer Butter Masala, Dal Tadka, Tandoori Roti, Gulab Jamun'
      },
      Tuesday: {
        breakfast: 'Masala Dosa, Sambar, Coconut Chutney, Coffee',
        lunch: 'Chole Bhature, Green Salad, Lassi',
        snacks: 'Veg Sandwich, Ketchup, Lemon Tea',
        dinner: 'Mix Veg, Yellow Dal, Chapati, Steamed Rice, Ice Cream'
      },
      Wednesday: {
        breakfast: 'Poha, Jalebi, Boiled Eggs / Sprouts, Tea',
        lunch: 'Kadhi Pakora, Steamed Rice, Aloo Jeera, Roti',
        snacks: 'Bread Pakora, Tamarind Chutney, Tea',
        dinner: 'Malai Kofta / Chicken Curry, Dal Makhani, Naan, Rice'
      },
      Thursday: {
        breakfast: 'Idli Vada, Sambar, Chutney, Milk/Coffee',
        lunch: 'Dal Fry, Bhindi Masala, Roti, Rice, Curd',
        snacks: 'Bhel Puri, Cold Coffee',
        dinner: 'Veg Biryani, Mirchi Ka Salan, Raita, Kheer'
      },
      Friday: {
        breakfast: 'Chole Kulche, Fresh Fruit Bowl, Tea/Coffee',
        lunch: 'Paneer Bhurji, Dal Tadka, Roti, Rice, Papad',
        snacks: 'Veg Cutlet, Tomato Sauce, Masala Chai',
        dinner: 'Matar Paneer, Moong Dal, Roti, Jeera Rice, Custard'
      },
      Saturday: {
        breakfast: 'Upma, Banana Shake, Omelette / Paneer Toast',
        lunch: 'Aloo Gobhi, Arhar Dal, Roti, Rice, Green Salad',
        snacks: 'Pasta in Red Sauce, Iced Tea',
        dinner: 'Special Thali: Shahi Paneer, Dal Makhani, Pulao, Rasmalai'
      },
      Sunday: {
        breakfast: 'Puri Bhaji, Halwa, Cornflakes & Milk, Coffee',
        lunch: 'Hyderabadi Veg/Egg Dum Biryani, Raita, Salan',
        snacks: 'Spring Rolls, Sweet Chili Sauce, Tea',
        dinner: 'Light Khichdi, Kadhai Paneer, Roti, Brownie'
      }
    },
    mealSkips: [
      { id: 'ms_1', studentId: 'stu_3', date: todayStr, meal: 'dinner' }
    ],
    mealFeedback: [
      {
        id: 'mf_1',
        studentId: 'stu_1',
        studentName: 'Aarav Sharma',
        meal: 'Lunch',
        rating: 5,
        comment: 'Rajma chawal and raita were super fresh today!',
        createdAt: new Date(now.getTime() - 4 * 3600000).toISOString()
      }
    ],
    announcements: [
      {
        id: 'ann_1',
        title: 'Winter Curfew & Biometric Attendance Timing Update',
        body: 'From Monday onwards, main hostel gates will close at 10:30 PM. Late entry requires an approved Day/Late Outpass from the Manager Portal.',
        priority: 'Urgent',
        pinned: true,
        author: 'Vikram Singh (Chief Warden)',
        createdAt: new Date(now.getTime() - 86400000).toISOString()
      },
      {
        id: 'ann_2',
        title: 'Annual Hostel Premier League (Badminton & Table Tennis)',
        body: 'Registrations are open for inter-block doubles and singles! Register via the Student Life Events tab before Friday 6 PM.',
        priority: 'Normal',
        pinned: false,
        author: 'Ananya Rao (Assistant Manager)',
        createdAt: new Date(now.getTime() - 2 * 86400000).toISOString()
      },
      {
        id: 'ann_3',
        title: 'Solar Water Heater Maintenance - Block A',
        body: 'Hot water supply in Block A will undergo routine inspection tomorrow between 11:00 AM and 1:00 PM.',
        priority: 'Important',
        pinned: false,
        author: 'Vikram Singh (Chief Warden)',
        createdAt: new Date(now.getTime() - 3 * 86400000).toISOString()
      }
    ],
    events: [
      {
        id: 'evt_1',
        title: 'Midnight Code & Coffee Hackathon',
        category: 'Tech & Study',
        date: tomorrow,
        time: '08:30 PM - 11:30 PM',
        venue: 'Block A Common Reading Hall',
        description: 'Bring your laptops for a 3-hour collaborative sprint. Free filter coffee and sandwiches at 10 PM.',
        maxSpots: 40,
        rsvps: ['stu_1', 'stu_2'],
        organizer: 'Hostel Tech Club'
      },
      {
        id: 'evt_2',
        title: 'Inter-Block Table Tennis Knockout',
        category: 'Sports',
        date: nextWeek,
        time: '05:30 PM - 08:00 PM',
        venue: 'Recreation Center, Ground Floor',
        description: 'Block A vs Block B friendly championship with trophies and mess special dinner vouchers.',
        maxSpots: 24,
        rsvps: ['stu_3', 'stu_4'],
        organizer: 'Sports Committee'
      },
      {
        id: 'evt_3',
        title: 'Acoustic Jam & Open Mic Night',
        category: 'Cultural',
        date: nextWeek,
        time: '07:00 PM - 09:30 PM',
        venue: 'Central Courtyard Amphitheatre',
        description: 'Unwind after classes with live acoustic music, poetry, and bonfire snacks.',
        maxSpots: 80,
        rsvps: ['stu_1', 'stu_4'],
        organizer: 'Cultural Society'
      }
    ],
    lostFound: [
      {
        id: 'lf_1',
        type: 'Found',
        title: 'Silver Casio Scientific Calculator (fx-991EX)',
        location: 'Block A 2nd Floor Water Cooler',
        description: 'Found near the water cooler around 8:15 AM. Has a blue sticker on the back cover.',
        postedBy: 'stu_3',
        postedByName: 'Rohan Verma',
        status: 'Open',
        createdAt: new Date(now.getTime() - 12 * 3600000).toISOString()
      },
      {
        id: 'lf_2',
        type: 'Lost',
        title: 'Black Boat Rockerz Earbuds Case',
        location: 'Dining Hall / Mess Counter 2',
        description: 'Left on the table during breakfast. Please message or drop at warden desk.',
        postedBy: 'stu_2',
        postedByName: 'Diya Patel',
        status: 'Open',
        createdAt: new Date(now.getTime() - 28 * 3600000).toISOString()
      }
    ],
    fees: [
      {
        id: 'fee_1',
        studentId: 'stu_1',
        title: 'Odd Semester Hostel & Mess Fee (2026-27)',
        amount: 42500,
        dueDate: '2026-09-15',
        status: 'Paid',
        paidOn: '2026-09-10',
        receiptNo: 'RCPT-2026-1042'
      },
      {
        id: 'fee_2',
        studentId: 'stu_1',
        title: 'Winter AC Maintenance & Laundry Pass',
        amount: 3200,
        dueDate: nextWeek,
        status: 'Pending',
        paidOn: '',
        receiptNo: ''
      },
      {
        id: 'fee_3',
        studentId: 'stu_2',
        title: 'Odd Semester Hostel & Mess Fee (2026-27)',
        amount: 42500,
        dueDate: '2026-09-15',
        status: 'Paid',
        paidOn: '2026-09-12',
        receiptNo: 'RCPT-2026-1089'
      },
      {
        id: 'fee_4',
        studentId: 'stu_3',
        title: 'Odd Semester Hostel & Mess Fee (2026-27)',
        amount: 42500,
        dueDate: '2026-09-15',
        status: 'Pending',
        paidOn: '',
        receiptNo: ''
      },
      {
        id: 'fee_5',
        studentId: 'stu_4',
        title: 'Odd Semester Hostel & Mess Fee (2026-27)',
        amount: 42500,
        dueDate: '2026-09-15',
        status: 'Paid',
        paidOn: '2026-09-08',
        receiptNo: 'RCPT-2026-1015'
      }
    ],
    sessions: {}
  };
}

class Store {
  constructor(filePath) {
    this.filePath = filePath;
    this.data = this.load();
  }

  load() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      const seed = buildSeedData();
      this.writeAtomic(seed);
      return seed;
    }
    try {
      const raw = fs.readFileSync(this.filePath, 'utf8');
      const parsed = JSON.parse(raw);
      return parsed;
    } catch {
      const seed = buildSeedData();
      this.writeAtomic(seed);
      return seed;
    }
  }

  writeAtomic(data = this.data) {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmp = `${this.filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmp, this.filePath);
  }

  save() {
    this.cleanupExpiredSessions();
    this.writeAtomic(this.data);
  }

  cleanupExpiredSessions() {
    const now = Date.now();
    for (const [token, session] of Object.entries(this.data.sessions || {})) {
      if (!session || now - session.createdAt > SESSION_TTL_MS) {
        delete this.data.sessions[token];
      }
    }
  }

  sanitizeUser(user) {
    if (!user) return null;
    const { passwordHash, ...safe } = user;
    return safe;
  }
}

module.exports = { Store, buildSeedData };
