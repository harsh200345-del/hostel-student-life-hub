(function () {
  function badgeFor(status) {
    if (['Approved', 'Resolved', 'Paid', 'Claimed'].includes(status)) return 'badge-success';
    if (['Pending', 'In Progress', 'Important'].includes(status)) return 'badge-warning';
    if (['Rejected', 'Urgent', 'High', 'Lost'].includes(status)) return 'badge-danger';
    if (['Found', 'Open'].includes(status)) return 'badge-info';
    return 'badge-neutral';
  }

  function renderManagerView(data, tab, helpers) {
    const { esc, fmtDate, fmtMoney } = helpers;
    const {
      user,
      analytics,
      students,
      rooms,
      roomRequests,
      gatePasses,
      complaints,
      todayDay,
      todayStr,
      messMenu,
      skipSummary,
      mealFeedback,
      announcements,
      events,
      fees
    } = data;

    if (tab === 'overview') {
      return `
        <div class="page-header">
          <div>
            <h1>Warden & Manager Control Center</h1>
            <p>${esc(user.name)} • ${esc(user.designation || 'Hostel Manager')} (${esc(user.blockAssigned || 'All Blocks')})</p>
          </div>
          <button class="btn btn-manager" data-go-tab="notices">+ Publish Notice</button>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Hostel Occupancy</div>
            <div class="kpi-value">${analytics.totalOccupied}/${analytics.totalCapacity} (${analytics.occupancyRate}%)</div>
            <div class="kpi-sub">${analytics.totalStudents} registered students</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Pending Outpasses</div>
            <div class="kpi-value">${analytics.pendingGatePasses}</div>
            <div class="kpi-sub">${analytics.pendingRoomRequests} room request(s) pending</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Active Complaints</div>
            <div class="kpi-value">${analytics.openComplaints}</div>
            <div class="kpi-sub">Requires technician follow-up</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Fee Collection</div>
            <div class="kpi-value">${fmtMoney(analytics.collectedFeesTotal)}</div>
            <div class="kpi-sub">${fmtMoney(analytics.pendingFeesTotal)} pending dues</div>
          </div>
        </div>

        <div class="section-grid-2">
          <div class="card">
            <div class="card-title">
              <span>Pending Gate Pass Approvals</span>
              <button class="btn btn-sm btn-outline" data-go-tab="gatepass">Manage All</button>
            </div>
            <div class="stack">
              ${gatePasses.filter((g) => g.status === 'Pending').slice(0, 4).map((gp) => `
                <div class="item-box">
                  <div class="item-top">
                    <div>
                      <strong>${esc(gp.studentName)} (${esc(gp.roomNumber)})</strong>
                      <div class="item-meta">${esc(gp.type)} • ${esc(gp.destination)}</div>
                    </div>
                    <span class="badge badge-warning">Pending</span>
                  </div>
                  <p style="font-size:0.84rem; margin-bottom:0.5rem;">${esc(gp.reason)}</p>
                  <div style="display:flex; gap:0.45rem;">
                    <button class="btn btn-sm btn-success" data-gp-action="Approved" data-gp-id="${esc(gp.id)}">Approve</button>
                    <button class="btn btn-sm btn-danger" data-gp-action="Rejected" data-gp-id="${esc(gp.id)}">Reject</button>
                  </div>
                </div>
              `).join('') || '<div class="muted-empty">All gate passes have been reviewed!</div>'}
            </div>
          </div>

          <div class="card">
            <div class="card-title">
              <span>Today's Mess Headcount (${esc(todayDay)})</span>
              <button class="btn btn-sm btn-outline" data-go-tab="mess">Edit Menu</button>
            </div>
            <p class="item-meta" style="margin-bottom:0.75rem;">Expected diners after subtracting student meal skips on ${esc(todayStr)}:</p>
            <div class="kpi-grid" style="grid-template-columns:repeat(2,minmax(0,1fr)); margin-bottom:0;">
              ${['breakfast', 'lunch', 'snacks', 'dinner'].map((slot) => `
                <div class="item-box">
                  <strong style="text-transform:capitalize;">${slot}</strong>
                  <div style="font-size:1.3rem; font-weight:800;">${Math.max(0, analytics.totalStudents - (skipSummary[slot] || 0))} plates</div>
                  <div class="item-meta">${skipSummary[slot] || 0} skipped today</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    if (tab === 'rooms') {
      return `
        <div class="page-header">
          <div>
            <h1>Rooms & Student Allocation</h1>
            <p>Assign students to hostel rooms, add rooms, and process transfer requests.</p>
          </div>
        </div>

        <div class="section-grid-2">
          <div class="card">
            <div class="card-title">Assign / Reassign Student Room</div>
            <form id="form-assign-room" class="form-grid">
              <div class="field">
                <label>Student</label>
                <select name="studentId" required>
                  <option value="">Choose student...</option>
                  ${students.map((s) => `
                    <option value="${esc(s.id)}">${esc(s.name)} (${esc(s.identifier)}) — Current: ${esc(s.roomNumber)}</option>
                  `).join('')}
                </select>
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label>Target Room</label>
                  <select name="roomId">
                    <option value="">Unassign Room</option>
                    ${rooms.map((r) => `
                      <option value="${esc(r.id)}">${esc(r.number)} (${esc(r.block)} • ${r.occupiedCount}/${r.capacity} filled)</option>
                    `).join('')}
                  </select>
                </div>
                <div class="field">
                  <label>Bed Label</label>
                  <select name="bed">
                    <option>Bed A</option>
                    <option>Bed B</option>
                    <option>Bed C</option>
                  </select>
                </div>
              </div>
              <button type="submit" class="btn btn-manager">Update Allocation</button>
            </form>
          </div>

          <div class="card">
            <div class="card-title">Add New Hostel Room</div>
            <form id="form-add-room" class="form-grid">
              <div class="form-row-2">
                <div class="field">
                  <label>Block</label>
                  <input type="text" name="block" placeholder="Block A" required />
                </div>
                <div class="field">
                  <label>Floor</label>
                  <input type="text" name="floor" placeholder="3rd Floor" required />
                </div>
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label>Room Number</label>
                  <input type="text" name="number" placeholder="A-302" required />
                </div>
                <div class="field">
                  <label>Room Type</label>
                  <input type="text" name="type" value="Double AC" required />
                </div>
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label>Capacity (Beds)</label>
                  <input type="number" name="capacity" min="1" max="6" value="2" required />
                </div>
                <div class="field">
                  <label>Monthly Fee (₹)</label>
                  <input type="number" name="monthlyFee" min="1000" value="6500" required />
                </div>
              </div>
              <button type="submit" class="btn btn-manager">Create Room</button>
            </form>
          </div>
        </div>

        <div class="card">
          <div class="card-title">Room Change Requests (${roomRequests.length})</div>
          <div class="stack">
            ${roomRequests.map((rr) => `
              <div class="item-box">
                <div class="item-top">
                  <div>
                    <strong>${esc(rr.studentName)} (${esc(rr.studentIdentifier)})</strong>
                    <div class="item-meta">From ${esc(rr.currentRoomNumber)} → Requested ${esc(rr.preferredRoomNumber)}</div>
                  </div>
                  <span class="badge ${badgeFor(rr.status)}">${esc(rr.status)}</span>
                </div>
                <p style="font-size:0.86rem; margin:0.35rem 0;">${esc(rr.reason)}</p>
                ${rr.status === 'Pending' ? `
                  <div style="display:flex; gap:0.5rem; margin-top:0.5rem;">
                    <button class="btn btn-sm btn-success" data-rreq-action="Approved" data-rreq-id="${esc(rr.id)}">Approve & Transfer</button>
                    <button class="btn btn-sm btn-danger" data-rreq-action="Rejected" data-rreq-id="${esc(rr.id)}">Decline</button>
                  </div>
                ` : `<div class="item-meta">Note: ${esc(rr.managerNote)}</div>`}
              </div>
            `).join('') || '<div class="muted-empty">No room transfer requests.</div>'}
          </div>
        </div>

        <div class="card">
          <div class="card-title">Room Inventory & Occupants</div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Room</th><th>Block & Floor</th><th>Type</th><th>Occupancy</th><th>Occupants</th></tr></thead>
              <tbody>
                ${rooms.map((r) => `
                  <tr>
                    <td><strong>${esc(r.number)}</strong></td>
                    <td>${esc(r.block)} • ${esc(r.floor)}</td>
                    <td>${esc(r.type)} (${fmtMoney(r.monthlyFee)}/mo)</td>
                    <td><span class="badge ${r.occupiedCount >= r.capacity ? 'badge-warning' : 'badge-success'}">${r.occupiedCount}/${r.capacity}</span></td>
                    <td>${r.occupants.map((o) => `${esc(o.name)} (${esc(o.bed)})`).join(', ') || '<span style="color:var(--text-muted)">Vacant</span>'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (tab === 'gatepass') {
      return `
        <div class="page-header">
          <div>
            <h1>Gate Pass & Leave Approvals</h1>
            <p>Review student outpass applications, attach warden remarks, and issue digital codes.</p>
          </div>
        </div>

        <div class="card">
          <div class="stack">
            ${gatePasses.map((gp) => `
              <div class="item-box">
                <div class="item-top">
                  <div>
                    <strong>${esc(gp.studentName)} (${esc(gp.studentIdentifier)} • Room ${esc(gp.roomNumber)})</strong>
                    <div class="item-meta">${esc(gp.type)} • Destination: ${esc(gp.destination)}</div>
                    <div class="item-meta">${esc(gp.fromDate.replace('T', ' '))} → ${esc(gp.toDate.replace('T', ' '))}</div>
                  </div>
                  <span class="badge ${badgeFor(gp.status)}">${esc(gp.status)}</span>
                </div>
                <p style="font-size:0.87rem; margin:0.45rem 0;">${esc(gp.reason)}</p>
                ${gp.status === 'Pending' ? `
                  <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center; margin-top:0.55rem;">
                    <input type="text" placeholder="Optional warden remark..." id="gp-remark-${esc(gp.id)}" style="padding:0.4rem 0.65rem; border:1px solid #cbd5e1; border-radius:6px; min-width:240px;" />
                    <button class="btn btn-sm btn-success" data-gp-action="Approved" data-gp-id="${esc(gp.id)}">Approve & Issue Code</button>
                    <button class="btn btn-sm btn-danger" data-gp-action="Rejected" data-gp-id="${esc(gp.id)}">Reject</button>
                  </div>
                ` : `<div class="item-meta">Reviewed by ${esc(gp.reviewedBy)} ${gp.passCode ? `• Pass Code: <strong>${esc(gp.passCode)}</strong>` : ''} • ${esc(gp.managerRemark)}</div>`}
              </div>
            `).join('') || '<div class="muted-empty">No gate pass requests yet.</div>'}
          </div>
        </div>
      `;
    }

    if (tab === 'complaints') {
      return `
        <div class="page-header">
          <div>
            <h1>Maintenance & Complaints Queue</h1>
            <p>Assign technicians, update ticket statuses, and record resolution notes.</p>
          </div>
        </div>

        <div class="card">
          <div class="stack">
            ${complaints.map((c) => `
              <div class="item-box">
                <div class="item-top">
                  <div>
                    <strong>${esc(c.title)}</strong>
                    <div class="item-meta">${esc(c.studentName)} (${esc(c.studentIdentifier)}) • Room ${esc(c.roomNumber)} • ${esc(c.category)} • ${fmtDate(c.createdAt)}</div>
                  </div>
                  <div style="display:flex; gap:0.35rem;">
                    <span class="badge ${badgeFor(c.priority)}">${esc(c.priority)}</span>
                    <span class="badge ${badgeFor(c.status)}">${esc(c.status)}</span>
                  </div>
                </div>
                <p style="font-size:0.87rem; margin:0.4rem 0 0.7rem;">${esc(c.description)}</p>
                <form class="form-row-2" data-complaint-update="${esc(c.id)}" style="gap:0.6rem; align-items:end;">
                  <div class="field">
                    <label>Status</label>
                    <select name="status">
                      <option ${c.status === 'Open' ? 'selected' : ''}>Open</option>
                      <option ${c.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                      <option ${c.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                    </select>
                  </div>
                  <div class="field">
                    <label>Assigned Staff</label>
                    <input type="text" name="assignedTo" value="${esc(c.assignedTo)}" placeholder="Technician name" />
                  </div>
                  <div class="field" style="grid-column: 1 / -1;">
                    <label>Resolution / Manager Note</label>
                    <div style="display:flex; gap:0.5rem;">
                      <input type="text" name="managerNote" value="${esc(c.managerNote)}" placeholder="Update student on fix progress..." />
                      <button type="submit" class="btn btn-sm btn-manager" style="white-space:nowrap;">Save Update</button>
                    </div>
                  </div>
                </form>
              </div>
            `).join('') || '<div class="muted-empty">No maintenance complaints found.</div>'}
          </div>
        </div>
      `;
    }

    if (tab === 'mess') {
      const days = Object.keys(messMenu);
      return `
        <div class="page-header">
          <div>
            <h1>Mess Menu & Feedback Management</h1>
            <p>Update weekly meal menus and monitor student meal skip counts & ratings.</p>
          </div>
        </div>

        <div class="section-grid-2">
          <div class="card">
            <div class="card-title">Edit Daily Mess Menu</div>
            <form id="form-edit-menu" class="form-grid">
              <div class="field">
                <label>Day of Week</label>
                <select name="day" id="mgr-menu-day">
                  ${days.map((d) => `<option value="${esc(d)}" ${d === todayDay ? 'selected' : ''}>${esc(d)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label>Breakfast</label>
                <input type="text" name="breakfast" id="mgr-menu-breakfast" value="${esc(messMenu[todayDay].breakfast)}" required />
              </div>
              <div class="field">
                <label>Lunch</label>
                <input type="text" name="lunch" id="mgr-menu-lunch" value="${esc(messMenu[todayDay].lunch)}" required />
              </div>
              <div class="field">
                <label>Evening Snacks</label>
                <input type="text" name="snacks" id="mgr-menu-snacks" value="${esc(messMenu[todayDay].snacks)}" required />
              </div>
              <div class="field">
                <label>Dinner</label>
                <input type="text" name="dinner" id="mgr-menu-dinner" value="${esc(messMenu[todayDay].dinner)}" required />
              </div>
              <button type="submit" class="btn btn-manager">Save Day Menu</button>
            </form>
          </div>

          <div class="card">
            <div class="card-title">Recent Student Meal Feedback</div>
            <div class="stack">
              ${mealFeedback.map((fb) => `
                <div class="item-box">
                  <div class="item-top">
                    <strong>${esc(fb.studentName)} • ${esc(fb.meal)}</strong>
                    <span class="badge badge-success">${'★'.repeat(fb.rating)} (${fb.rating}/5)</span>
                  </div>
                  <p style="font-size:0.86rem;">${esc(fb.comment)}</p>
                  <div class="item-meta">${fmtDate(fb.createdAt)}</div>
                </div>
              `).join('') || '<div class="muted-empty">No meal feedback yet.</div>'}
            </div>
          </div>
        </div>
      `;
    }

    if (tab === 'notices') {
      return `
        <div class="page-header">
          <div>
            <h1>Announcements & Student Events</h1>
            <p>Broadcast hostel circulars to all students and organize community events.</p>
          </div>
        </div>

        <div class="section-grid-2">
          <div class="card">
            <div class="card-title">Publish Hostel Notice</div>
            <form id="form-new-notice" class="form-grid">
              <div class="field">
                <label>Notice Title</label>
                <input type="text" name="title" placeholder="e.g., Water Tank Cleaning Schedule" required />
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label>Priority</label>
                  <select name="priority">
                    <option>Normal</option>
                    <option>Important</option>
                    <option>Urgent</option>
                  </select>
                </div>
                <div class="field" style="display:flex; align-items:end; padding-bottom:0.45rem;">
                  <label style="display:flex; align-items:center; gap:0.45rem; margin:0; cursor:pointer;">
                    <input type="checkbox" name="pinned" style="width:auto;" /> Pin to top of Notice Board
                  </label>
                </div>
              </div>
              <div class="field">
                <label>Message</label>
                <textarea name="body" rows="3" placeholder="Write clear instructions for students..." required></textarea>
              </div>
              <button type="submit" class="btn btn-manager">Publish Notice</button>
            </form>

            <h4 style="margin:1.25rem 0 0.6rem; font-size:0.92rem;">Active Notices (${announcements.length})</h4>
            <div class="stack">
              ${announcements.map((a) => `
                <div class="item-box ${a.pinned ? 'pinned' : ''}">
                  <div class="item-top">
                    <strong>${esc(a.title)}</strong>
                    <button class="btn btn-sm btn-outline" data-del-notice="${esc(a.id)}">Delete</button>
                  </div>
                  <p style="font-size:0.84rem; margin-bottom:0.3rem;">${esc(a.body)}</p>
                  <div class="item-meta">${esc(a.priority)} • ${fmtDate(a.createdAt)}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-title">Create Student Life Event</div>
            <form id="form-new-event" class="form-grid">
              <div class="field">
                <label>Event Title</label>
                <input type="text" name="title" placeholder="e.g., Hostel Chess & Carrom Open" required />
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label>Category</label>
                  <select name="category">
                    <option>Tech & Study</option>
                    <option>Sports</option>
                    <option>Cultural</option>
                    <option>Wellness</option>
                  </select>
                </div>
                <div class="field">
                  <label>Max Spots</label>
                  <input type="number" name="maxSpots" value="40" min="5" required />
                </div>
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label>Date</label>
                  <input type="date" name="date" required />
                </div>
                <div class="field">
                  <label>Time</label>
                  <input type="text" name="time" placeholder="06:30 PM - 08:30 PM" required />
                </div>
              </div>
              <div class="field">
                <label>Venue</label>
                <input type="text" name="venue" placeholder="Central Courtyard / Reading Hall" required />
              </div>
              <div class="field">
                <label>Description</label>
                <textarea name="description" rows="2" placeholder="Details for students..."></textarea>
              </div>
              <button type="submit" class="btn btn-manager">Create Event</button>
            </form>

            <h4 style="margin:1.25rem 0 0.6rem; font-size:0.92rem;">Scheduled Events (${events.length})</h4>
            <div class="stack">
              ${events.map((ev) => `
                <div class="item-box">
                  <div class="item-top">
                    <div>
                      <strong>${esc(ev.title)}</strong>
                      <div class="item-meta">${esc(ev.date)} • ${esc(ev.venue)} • ${ev.attendeeCount}/${ev.maxSpots} RSVPs</div>
                    </div>
                    <button class="btn btn-sm btn-outline" data-del-event="${esc(ev.id)}">Remove</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    if (tab === 'fees') {
      return `
        <div class="page-header">
          <div>
            <h1>Fee Ledger & Invoice Manager</h1>
            <p>Issue hostel fee invoices and track student payment status.</p>
          </div>
        </div>

        <div class="card">
          <div class="card-title">Issue New Fee Invoice</div>
          <form id="form-new-fee" class="form-row-2" style="align-items:end;">
            <div class="field">
              <label>Recipient Student</label>
              <select name="studentId" required>
                <option value="ALL">All Registered Students</option>
                ${students.map((s) => `<option value="${esc(s.id)}">${esc(s.name)} (${esc(s.identifier)})</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label>Invoice Title</label>
              <input type="text" name="title" placeholder="e.g., Even Semester Mess Advance" required />
            </div>
            <div class="field">
              <label>Amount (₹)</label>
              <input type="number" name="amount" min="100" value="3500" required />
            </div>
            <div class="field">
              <label>Due Date</label>
              <div style="display:flex; gap:0.5rem;">
                <input type="date" name="dueDate" required />
                <button type="submit" class="btn btn-manager" style="white-space:nowrap;">Issue Invoice</button>
              </div>
            </div>
          </form>
        </div>

        <div class="card">
          <div class="card-title">All Student Fee Records (${fees.length})</div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Student</th><th>Invoice</th><th>Amount</th><th>Due Date</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${fees.map((f) => `
                  <tr>
                    <td><strong>${esc(f.studentName)}</strong><br/><span class="item-meta">${esc(f.studentIdentifier)}</span></td>
                    <td>${esc(f.title)}${f.receiptNo ? `<br/><span class="item-meta">Receipt: ${esc(f.receiptNo)}</span>` : ''}</td>
                    <td>${fmtMoney(f.amount)}</td>
                    <td>${esc(f.dueDate)}</td>
                    <td><span class="badge ${badgeFor(f.status)}">${esc(f.status)}</span></td>
                    <td>
                      <button class="btn btn-sm ${f.status === 'Paid' ? 'btn-outline' : 'btn-success'}" data-toggle-fee="${esc(f.id)}" data-next-status="${f.status === 'Paid' ? 'Pending' : 'Paid'}">
                        ${f.status === 'Paid' ? 'Mark Unpaid' : 'Mark Paid'}
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    return '';
  }

  window.ManagerViews = { renderManagerView };
})();
