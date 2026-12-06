(function () {
  function badgeFor(status) {
    if (['Approved', 'Resolved', 'Paid', 'Claimed'].includes(status)) return 'badge-success';
    if (['Pending', 'In Progress', 'Important'].includes(status)) return 'badge-warning';
    if (['Rejected', 'Urgent', 'High', 'Lost'].includes(status)) return 'badge-danger';
    if (['Found', 'Open'].includes(status)) return 'badge-info';
    return 'badge-neutral';
  }

  function renderStudentView(data, tab, helpers) {
    const { esc, fmtDate, fmtMoney } = helpers;
    const { user, room, roommates, availableRooms, roomRequests, gatePasses, complaints, todayDay, todayStr, messMenu, myMealSkips, mealFeedback, announcements, events, lostFound, fees } = data;
    const pendingFees = fees.filter((f) => f.status === 'Pending');
    const pendingFeeSum = pendingFees.reduce((s, f) => s + f.amount, 0);
    const activePasses = gatePasses.filter((g) => g.status === 'Approved').length;
    const openComplaints = complaints.filter((c) => c.status !== 'Resolved').length;
    const todayMenu = messMenu[todayDay] || messMenu.Monday;

    if (tab === 'overview') {
      return `
        <div class="page-header">
          <div>
            <h1>Welcome back, ${esc(user.name)}</h1>
            <p>${esc(user.identifier)} • ${esc(user.department)} (${esc(user.year)})</p>
          </div>
          <button class="btn btn-student" data-go-tab="gatepass">+ Apply Gate Pass</button>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Assigned Room</div>
            <div class="kpi-value">${room ? esc(room.number) : 'Unassigned'}</div>
            <div class="kpi-sub">${room ? `${esc(room.block)} • ${esc(user.bed || 'Bed A')}` : 'Request allocation in Room tab'}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Active Gate Passes</div>
            <div class="kpi-value">${activePasses}</div>
            <div class="kpi-sub">${gatePasses.filter((g) => g.status === 'Pending').length} awaiting warden approval</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Open Maintenance</div>
            <div class="kpi-value">${openComplaints}</div>
            <div class="kpi-sub">${complaints.filter((c) => c.status === 'Resolved').length} resolved tickets</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Pending Dues</div>
            <div class="kpi-value">${fmtMoney(pendingFeeSum)}</div>
            <div class="kpi-sub">${pendingFees.length} pending invoice(s)</div>
          </div>
        </div>

        <div class="section-grid-2">
          <div class="card">
            <div class="card-title">
              <span>Today's Mess Menu (${esc(todayDay)})</span>
              <button class="btn btn-sm btn-outline" data-go-tab="mess">Full Week</button>
            </div>
            <div class="stack">
              <div class="item-box"><strong>Breakfast:</strong> ${esc(todayMenu.breakfast)}</div>
              <div class="item-box"><strong>Lunch:</strong> ${esc(todayMenu.lunch)}</div>
              <div class="item-box"><strong>Evening Snacks:</strong> ${esc(todayMenu.snacks)}</div>
              <div class="item-box"><strong>Dinner:</strong> ${esc(todayMenu.dinner)}</div>
            </div>
          </div>

          <div class="card">
            <div class="card-title">
              <span>Notice Board & Alerts</span>
              <button class="btn btn-sm btn-outline" data-go-tab="life">Student Life</button>
            </div>
            <div class="stack">
              ${announcements.slice(0, 3).map((a) => `
                <div class="item-box ${a.pinned ? 'pinned' : ''}">
                  <div class="item-top">
                    <strong>${esc(a.title)}</strong>
                    <span class="badge ${badgeFor(a.priority)}">${esc(a.priority)}</span>
                  </div>
                  <p style="font-size:0.87rem; color:var(--text-muted); margin-bottom:0.3rem;">${esc(a.body)}</p>
                  <div class="item-meta">${esc(a.author)} • ${fmtDate(a.createdAt)}</div>
                </div>
              `).join('') || '<div class="muted-empty">No notices right now.</div>'}
            </div>
          </div>
        </div>
      `;
    }

    if (tab === 'room') {
      return `
        <div class="page-header">
          <div>
            <h1>Room & Roommates</h1>
            <p>View your hostel room allocation, amenities, roommates, or request a transfer.</p>
          </div>
        </div>

        <div class="section-grid-2">
          <div class="card">
            <div class="card-title">Current Room Allocation</div>
            ${room ? `
              <div class="item-box" style="margin-bottom:1rem;">
                <div class="item-top">
                  <div>
                    <h3 style="font-size:1.25rem;">Room ${esc(room.number)}</h3>
                    <div class="item-meta">${esc(room.block)} • ${esc(room.floor)} • ${esc(room.type)}</div>
                  </div>
                  <span class="badge badge-success">${esc(user.bed || 'Assigned')}</span>
                </div>
                <div class="feature-pills" style="margin-top:0.75rem;">
                  ${room.amenities.map((am) => `<span class="feature-pill">${esc(am)}</span>`).join('')}
                </div>
              </div>
              <h4 style="margin-bottom:0.6rem; font-size:0.92rem;">Roommates (${roommates.length})</h4>
              <div class="stack">
                ${roommates.map((rm) => `
                  <div class="item-box">
                    <div class="item-top">
                      <strong>${esc(rm.name)} (${esc(rm.identifier)})</strong>
                      <span class="badge badge-info">${esc(rm.bed || 'Occupant')}</span>
                    </div>
                    <div class="item-meta">${esc(rm.department)} • ${esc(rm.year)} • ${esc(rm.phone)}</div>
                  </div>
                `).join('') || '<div class="muted-empty">You currently have no roommates in this room.</div>'}
              </div>
            ` : '<div class="muted-empty">No room assigned yet. Submit a room allocation request on the right!</div>'}
          </div>

          <div class="card">
            <div class="card-title">Request Room Allocation / Change</div>
            <form id="form-room-request" class="form-grid">
              <div class="field">
                <label>Preferred Room</label>
                <select name="preferredRoomId" required>
                  <option value="">Select a room...</option>
                  ${availableRooms.map((r) => `
                    <option value="${esc(r.id)}">${esc(r.number)} (${esc(r.block)} - ${esc(r.type)}) • ${r.availableBeds} bed(s) free • ${fmtMoney(r.monthlyFee)}/mo</option>
                  `).join('')}
                </select>
              </div>
              <div class="field">
                <label>Reason for Request</label>
                <textarea name="reason" rows="3" placeholder="e.g., Need quiet study space or closer to lab block..." required></textarea>
              </div>
              <button type="submit" class="btn btn-student">Submit Room Request</button>
            </form>

            <h4 style="margin:1.25rem 0 0.6rem; font-size:0.92rem;">My Room Requests</h4>
            <div class="stack">
              ${roomRequests.map((rr) => {
                const target = availableRooms.find((r) => r.id === rr.preferredRoomId);
                return `
                  <div class="item-box">
                    <div class="item-top">
                      <strong>Requested: ${esc(target ? target.number : rr.preferredRoomId)}</strong>
                      <span class="badge ${badgeFor(rr.status)}">${esc(rr.status)}</span>
                    </div>
                    <p style="font-size:0.86rem;">${esc(rr.reason)}</p>
                    ${rr.managerNote ? `<div class="item-meta" style="margin-top:0.35rem;"><strong>Warden Note:</strong> ${esc(rr.managerNote)}</div>` : ''}
                  </div>
                `;
              }).join('') || '<div class="muted-empty">No room requests submitted.</div>'}
            </div>
          </div>
        </div>
      `;
    }

    if (tab === 'mess') {
      const skippedSet = new Set(myMealSkips.map((m) => m.meal));
      const days = Object.keys(messMenu);
      return `
        <div class="page-header">
          <div>
            <h1>Mess & Dining Hub</h1>
            <p>Check today's meals, skip meals to save food waste, and rate mess quality.</p>
          </div>
        </div>

        <div class="card">
          <div class="card-title">
            <span>Today's Meals — ${esc(todayDay)} (${esc(todayStr)})</span>
            <span class="badge badge-info">Tap Skip if dining out today</span>
          </div>
          <div class="meal-grid">
            ${['breakfast', 'lunch', 'snacks', 'dinner'].map((slot) => {
              const isSkipped = skippedSet.has(slot);
              return `
                <div class="meal-card">
                  <div>
                    <div class="item-top">
                      <strong style="text-transform:capitalize;">${slot}</strong>
                      <span class="badge ${isSkipped ? 'badge-warning' : 'badge-success'}">${isSkipped ? 'Skipped' : 'Opted In'}</span>
                    </div>
                    <p style="font-size:0.87rem; color:var(--text-muted); margin-top:0.35rem;">${esc(todayMenu[slot])}</p>
                  </div>
                  <button class="btn btn-sm ${isSkipped ? 'btn-student' : 'btn-outline'}" data-toggle-skip="${slot}">
                    ${isSkipped ? 'Resume Meal' : 'Skip This Meal'}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="section-grid-2">
          <div class="card">
            <div class="card-title">Weekly Mess Timetable</div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Day</th><th>Breakfast</th><th>Lunch</th><th>Dinner</th></tr></thead>
                <tbody>
                  ${days.map((d) => `
                    <tr style="${d === todayDay ? 'background:var(--student-soft);' : ''}">
                      <td><strong>${esc(d)}</strong></td>
                      <td>${esc(messMenu[d].breakfast)}</td>
                      <td>${esc(messMenu[d].lunch)}</td>
                      <td>${esc(messMenu[d].dinner)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-title">Meal Feedback & Rating</div>
            <form id="form-meal-feedback" class="form-grid" style="margin-bottom:1.1rem;">
              <div class="form-row-2">
                <div class="field">
                  <label>Meal Slot</label>
                  <select name="meal">
                    <option>Breakfast</option>
                    <option selected>Lunch</option>
                    <option>Snacks</option>
                    <option>Dinner</option>
                  </select>
                </div>
                <div class="field">
                  <label>Rating (1-5)</label>
                  <select name="rating">
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Good</option>
                    <option value="3">3 - Average</option>
                    <option value="2">2 - Below Par</option>
                    <option value="1">1 - Poor</option>
                  </select>
                </div>
              </div>
              <div class="field">
                <label>Comments</label>
                <input type="text" name="comment" placeholder="Share taste, hygiene, or portion feedback..." required />
              </div>
              <button type="submit" class="btn btn-student">Submit Feedback</button>
            </form>
            <div class="stack">
              ${mealFeedback.slice(0, 5).map((fb) => `
                <div class="item-box">
                  <div class="item-top">
                    <strong>${esc(fb.studentName)} • ${esc(fb.meal)}</strong>
                    <span class="badge badge-success">${'★'.repeat(fb.rating)} (${fb.rating}/5)</span>
                  </div>
                  <p style="font-size:0.86rem;">${esc(fb.comment)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    if (tab === 'gatepass') {
      return `
        <div class="page-header">
          <div>
            <h1>Gate Pass & Leave Requests</h1>
            <p>Apply for day outpasses or weekend home leave and download approved digital passes.</p>
          </div>
        </div>

        <div class="section-grid-2">
          <div class="card">
            <div class="card-title">New Gate Pass Application</div>
            <form id="form-gate-pass" class="form-grid">
              <div class="field">
                <label>Pass Type</label>
                <select name="type">
                  <option>Day Outpass</option>
                  <option>Weekend Home Leave</option>
                  <option>Medical / Emergency Leave</option>
                  <option>Academic / Internship Visit</option>
                </select>
              </div>
              <div class="field">
                <label>Destination Address</label>
                <input type="text" name="destination" placeholder="e.g., Sector 18 Market / Home City" required />
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label>Departure Date & Time</label>
                  <input type="datetime-local" name="fromDate" required />
                </div>
                <div class="field">
                  <label>Expected Return</label>
                  <input type="datetime-local" name="toDate" required />
                </div>
              </div>
              <div class="field">
                <label>Reason</label>
                <textarea name="reason" rows="3" placeholder="Brief purpose of leave..." required></textarea>
              </div>
              <button type="submit" class="btn btn-student">Submit Gate Pass Request</button>
            </form>
          </div>

          <div class="card">
            <div class="card-title">My Gate Passes (${gatePasses.length})</div>
            <div class="stack">
              ${gatePasses.map((gp) => `
                <div class="item-box">
                  <div class="item-top">
                    <div>
                      <strong>${esc(gp.type)} — ${esc(gp.destination)}</strong>
                      <div class="item-meta">${esc(gp.fromDate.replace('T', ' '))} to ${esc(gp.toDate.replace('T', ' '))}</div>
                    </div>
                    <span class="badge ${badgeFor(gp.status)}">${esc(gp.status)}</span>
                  </div>
                  <p style="font-size:0.86rem; margin:0.35rem 0;">${esc(gp.reason)}</p>
                  ${gp.managerRemark ? `<div class="item-meta"><strong>Warden Remark:</strong> ${esc(gp.managerRemark)}</div>` : ''}
                  ${gp.status === 'Approved' ? `
                    <div style="margin-top:0.6rem;">
                      <button class="btn btn-sm btn-student" data-view-pass="${esc(gp.id)}">View Digital Pass (${esc(gp.passCode)})</button>
                    </div>
                  ` : ''}
                </div>
              `).join('') || '<div class="muted-empty">No gate passes requested yet.</div>'}
            </div>
          </div>
        </div>
      `;
    }

    if (tab === 'complaints') {
      return `
        <div class="page-header">
          <div>
            <h1>Maintenance & Complaint Desk</h1>
            <p>Report room, Wi-Fi, electrical, or plumbing issues and track live technician progress.</p>
          </div>
        </div>

        <div class="section-grid-2">
          <div class="card">
            <div class="card-title">Raise New Complaint</div>
            <form id="form-complaint" class="form-grid">
              <div class="form-row-2">
                <div class="field">
                  <label>Category</label>
                  <select name="category">
                    <option>Electrical</option>
                    <option>Plumbing</option>
                    <option>Wi-Fi & Network</option>
                    <option>Housekeeping</option>
                    <option>Furniture & Carpentry</option>
                    <option>Other</option>
                  </select>
                </div>
                <div class="field">
                  <label>Priority</label>
                  <select name="priority">
                    <option>Low</option>
                    <option selected>Medium</option>
                    <option>High</option>
                    <option>Urgent</option>
                  </select>
                </div>
              </div>
              <div class="field">
                <label>Issue Summary</label>
                <input type="text" name="title" placeholder="e.g., Ceiling fan regulator not working" required />
              </div>
              <div class="field">
                <label>Detailed Description</label>
                <textarea name="description" rows="3" placeholder="Mention exact location and availability time..." required></textarea>
              </div>
              <button type="submit" class="btn btn-student">Submit Ticket</button>
            </form>
          </div>

          <div class="card">
            <div class="card-title">My Tickets (${complaints.length})</div>
            <div class="stack">
              ${complaints.map((c) => `
                <div class="item-box">
                  <div class="item-top">
                    <div>
                      <strong>${esc(c.title)}</strong>
                      <div class="item-meta">${esc(c.category)} • Room ${esc(c.roomNumber)} • ${fmtDate(c.createdAt)}</div>
                    </div>
                    <div style="display:flex; gap:0.35rem;">
                      <span class="badge ${badgeFor(c.priority)}">${esc(c.priority)}</span>
                      <span class="badge ${badgeFor(c.status)}">${esc(c.status)}</span>
                    </div>
                  </div>
                  <p style="font-size:0.86rem; margin-bottom:0.35rem;">${esc(c.description)}</p>
                  <div class="item-meta">Assigned: <strong>${esc(c.assignedTo)}</strong></div>
                  ${c.managerNote ? `<div class="item-meta" style="margin-top:0.25rem;"><strong>Update:</strong> ${esc(c.managerNote)}</div>` : ''}
                </div>
              `).join('') || '<div class="muted-empty">No maintenance complaints raised.</div>'}
            </div>
          </div>
        </div>
      `;
    }

    if (tab === 'life') {
      return `
        <div class="page-header">
          <div>
            <h1>Student Life & Community Hub</h1>
            <p>RSVP for hostel events, check official notices, and post on the Lost & Found board.</p>
          </div>
        </div>

        <div class="card">
          <div class="card-title">Upcoming Hostel Events & Clubs</div>
          <div class="meal-grid">
            ${events.map((ev) => `
              <div class="meal-card">
                <div>
                  <div class="item-top">
                    <span class="badge badge-info">${esc(ev.category)}</span>
                    <span class="item-meta">${ev.attendeeCount}/${ev.maxSpots} going</span>
                  </div>
                  <h4 style="margin:0.45rem 0 0.25rem;">${esc(ev.title)}</h4>
                  <div class="item-meta">${esc(ev.date)} • ${esc(ev.time)}</div>
                  <div class="item-meta" style="margin-bottom:0.45rem;">Venue: ${esc(ev.venue)}</div>
                  <p style="font-size:0.84rem; color:var(--text-muted);">${esc(ev.description)}</p>
                </div>
                <button class="btn btn-sm ${ev.joined ? 'btn-outline' : 'btn-student'}" data-rsvp-event="${esc(ev.id)}">
                  ${ev.joined ? 'Cancel RSVP ✓' : 'RSVP Now'}
                </button>
              </div>
            `).join('') || '<div class="muted-empty">No upcoming events scheduled.</div>'}
          </div>
        </div>

        <div class="section-grid-2">
          <div class="card">
            <div class="card-title">Post Lost or Found Item</div>
            <form id="form-lost-found" class="form-grid" style="margin-bottom:1rem;">
              <div class="form-row-2">
                <div class="field">
                  <label>Type</label>
                  <select name="type">
                    <option value="Lost">Lost Item</option>
                    <option value="Found">Found Item</option>
                  </select>
                </div>
                <div class="field">
                  <label>Location</label>
                  <input type="text" name="location" placeholder="e.g., Mess Hall / Block A" required />
                </div>
              </div>
              <div class="field">
                <label>Item Title</label>
                <input type="text" name="title" placeholder="e.g., Blue Water Bottle / ID Card" required />
              </div>
              <div class="field">
                <label>Description</label>
                <input type="text" name="description" placeholder="Identifying marks or contact note..." />
              </div>
              <button type="submit" class="btn btn-student">Post to Board</button>
            </form>
          </div>

          <div class="card">
            <div class="card-title">Lost & Found Board</div>
            <div class="stack">
              ${lostFound.map((item) => `
                <div class="item-box">
                  <div class="item-top">
                    <div>
                      <strong>${esc(item.title)}</strong>
                      <div class="item-meta">${esc(item.location)} • Posted by ${esc(item.postedByName)}</div>
                    </div>
                    <div style="display:flex; gap:0.35rem;">
                      <span class="badge ${badgeFor(item.type)}">${esc(item.type)}</span>
                      <span class="badge ${badgeFor(item.status)}">${esc(item.status)}</span>
                    </div>
                  </div>
                  <p style="font-size:0.85rem; margin:0.35rem 0;">${esc(item.description)}</p>
                  <button class="btn btn-sm btn-outline" data-claim-lf="${esc(item.id)}">
                    ${item.status === 'Claimed' ? 'Reopen Item' : 'Mark as Claimed'}
                  </button>
                </div>
              `).join('') || '<div class="muted-empty">Nothing posted on Lost & Found.</div>'}
            </div>
          </div>
        </div>
      `;
    }

    if (tab === 'fees') {
      return `
        <div class="page-header">
          <div>
            <h1>Hostel Fees & Receipts</h1>
            <p>Review semester dues, pay pending invoices online, and view official receipts.</p>
          </div>
        </div>

        <div class="card">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Invoice Description</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Receipt / Action</th>
                </tr>
              </thead>
              <tbody>
                ${fees.map((f) => `
                  <tr>
                    <td><strong>${esc(f.title)}</strong></td>
                    <td>${fmtMoney(f.amount)}</td>
                    <td>${esc(f.dueDate)}</td>
                    <td><span class="badge ${badgeFor(f.status)}">${esc(f.status)}</span></td>
                    <td>
                      ${f.status === 'Paid'
                        ? `<button class="btn btn-sm btn-outline" data-view-receipt="${esc(f.id)}">Receipt (${esc(f.receiptNo)})</button>`
                        : `<button class="btn btn-sm btn-student" data-pay-fee="${esc(f.id)}">Pay Now</button>`}
                    </td>
                  </tr>
                `).join('') || '<tr><td colspan="5">No fee records found.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    return '';
  }

  window.StudentViews = { renderStudentView };
})();
