# CampusNest — Hostel & Student Life Hub

A full-stack **Hostel & Student Life Hub** featuring **two dedicated login portals** with strict role-based isolation:

1. **Student Login Portal** (`/student-login`) — Resident sign-in & new student registration
2. **Manager / Warden Login Portal** (`/manager-login`) — Hostel administration & warden sign-in

Built with zero external dependencies using **Node.js**, vanilla HTML/CSS/JS, password hashing (`crypto.scryptSync`), HTTP-only cookie sessions, and persistent JSON storage (`data/store.json`).

---

## Quick Start

```bash
cd hostel-student-life-hub
npm start
```

Open **http://localhost:3000** in your browser.

To run the automated test suite:

```bash
npm test
```

---

## Demo Credentials

### 1. Student Login Portal
- **Roll Number:** `2024CS101` (or `aarav.sharma@campus.edu`)
- **Password:** `student123`
- *(Or register a brand-new student account directly via the "New Student Sign Up" tab.)*

### 2. Manager Login Portal
- **Manager ID:** `MGR-001` (or `warden.singh@campus.edu`)
- **Password:** `manager123`

---

## Portal Capabilities

### Student Portal
- **Dashboard Overview:** Assigned room & bed, active gate passes, open maintenance tickets, pending dues, today's mess menu, and pinned notices.
- **Room & Roommates:** View room amenities and roommate contacts, or submit a room allocation/transfer request.
- **Mess & Dining Hub:** View weekly timetable, toggle **Skip Meal** for today, and submit meal ratings/feedback.
- **Gate Pass & Leave:** Apply for day outpasses or weekend leaves and open approved digital gate passes with generated pass codes.
- **Maintenance & Complaints Desk:** Raise categorized tickets (`Electrical`, `Plumbing`, `Wi-Fi & Network`, etc.) with priority and live staff updates.
- **Student Life Hub:** RSVP to hostel events and post/claim items on the Lost & Found board.
- **Fees & Receipts:** Pay pending hostel invoices and view official payment receipts.

### Manager Portal
- **Control Center Analytics:** Live occupancy rate, pending gate passes, active complaints, expected mess plate headcounts, and fee collection totals.
- **Rooms & Student Allocation:** Assign/reassign students to rooms with capacity checks, create new rooms, and approve/decline room transfer requests.
- **Gate Pass Approvals:** Approve (auto-generates pass codes) or reject student outpasses with warden remarks.
- **Complaints Queue:** Assign technicians, update ticket status (`Open`, `In Progress`, `Resolved`), and post resolution notes.
- **Mess & Dining Manager:** Update daily meal menus and review student ratings.
- **Notices & Events:** Publish/pin hostel circulars and create/manage student life events.
- **Fee Ledger:** Issue new invoices (to one student or all students) and update payment status.
