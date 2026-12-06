(function () {
  const appEl = document.getElementById('app');
  const toastEl = document.getElementById('toast-container');
  const modalRoot = document.getElementById('modal-root');

  const state = {
    user: null,
    publicStats: { totalRooms: 5, totalCapacity: 10, students: 4, upcomingEvents: 3 },
    studentAuthTab: 'login', // 'login' | 'register'
    portalFocus: null, // null | 'student' | 'manager'
    activeTab: 'overview',
    dashboardData: null,
    authError: { student: '', manager: '' }
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtDate(iso) {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    } catch {
      return iso;
    }
  }

  function fmtMoney(num) {
    return '₹' + Number(num || 0).toLocaleString('en-IN');
  }

  function toast(message, type = 'success') {
    const node = document.createElement('div');
    node.className = `toast ${type}`;
    node.textContent = message;
    toastEl.appendChild(node);
    setTimeout(() => node.remove(), 3600);
  }

  const isFileMode = window.location.protocol === 'file:';

  async function api(url, options = {}) {
    if (isFileMode && typeof window.LocalDemoApi === 'function') {
      return window.LocalDemoApi(url, options);
    }
    const res = await fetch(url, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  function syncRouteFromPath() {
    const p = window.location.pathname;
    const h = window.location.hash;
    if (p === '/student-login' || h === '#student-login') state.portalFocus = 'student';
    else if (p === '/manager-login' || h === '#manager-login') state.portalFocus = 'manager';
    else state.portalFocus = null;
  }

  function navigate(path) {
    if (isFileMode) {
      const targetHash = path === '/' ? '' : `#${path.replace(/^\//, '')}`;
      window.location.hash = targetHash;
    } else if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    syncRouteFromPath();
    render();
  }

  function openModal(html) {
    modalRoot.innerHTML = `<div class="modal-backdrop" id="modal-backdrop">${html}</div>`;
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop' || e.target.hasAttribute('data-close-modal')) {
        modalRoot.innerHTML = '';
      }
    });
  }

  async function refreshDashboard() {
    if (!state.user) return;
    const endpoint = state.user.role === 'student' ? '/api/student/dashboard' : '/api/manager/dashboard';
    state.dashboardData = await api(endpoint);
  }

  function renderLanding() {
    const { publicStats, studentAuthTab, portalFocus, authError } = state;
    const showStudent = !portalFocus || portalFocus === 'student';
    const showManager = !portalFocus || portalFocus === 'manager';

    appEl.innerHTML = `
      <header class="topbar">
        <div class="topbar-inner">
          <a href="/" class="brand" id="nav-home">
            <div class="brand-mark">CN</div>
            <div class="brand-text">
              <strong>CampusNest Hub</strong>
              <span>Hostel & Student Life Portal</span>
            </div>
          </a>
          <div class="nav-actions">
            <button class="btn btn-sm ${portalFocus === 'student' ? 'btn-student' : 'btn-outline'}" id="nav-student-portal">Student Login Portal</button>
            <button class="btn btn-sm ${portalFocus === 'manager' ? 'btn-manager' : 'btn-outline'}" id="nav-manager-portal">Manager Login Portal</button>
            ${portalFocus ? '<button class="btn btn-sm btn-outline" id="nav-both-portals">Show Both Portals</button>' : ''}
          </div>
        </div>
      </header>

      <section class="hero">
        <div class="hero-inner">
          <div class="hero-head">
            <div class="pill-badge">Dual-Portal Hostel & Campus Living Platform</div>
            <h1>One Hub for Student Hostel Life & Warden Operations</h1>
            <p>Dedicated sign-in portals for Students and Hostel Managers — covering room allocations, digital gate passes, mess menus, maintenance tickets, events, and fee records.</p>
          </div>

          <div class="hero-stats">
            <div class="mini-stat"><strong>${publicStats.students}</strong><span>Active Students</span></div>
            <div class="mini-stat"><strong>${publicStats.totalRooms}</strong><span>Hostel Rooms</span></div>
            <div class="mini-stat"><strong>${publicStats.totalCapacity}</strong><span>Total Beds</span></div>
            <div class="mini-stat"><strong>${publicStats.upcomingEvents}</strong><span>Campus Events</span></div>
          </div>

          <div class="portals-grid" style="${portalFocus ? 'grid-template-columns: minmax(0, 560px); justify-content:center;' : ''}">
            ${showStudent ? `
              <section class="portal-card" aria-label="Student Login Portal">
                <div class="portal-card-header student">
                  <div>
                    <span class="portal-tag">Portal 01 • Resident Access</span>
                    <h2>Student Login Portal</h2>
                    <p>Access room details, mess menu, outpasses, complaints, events & fees.</p>
                  </div>
                  <div class="portal-icon-box">
                    <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                  </div>
                </div>
                <div class="portal-card-body">
                  <div class="portal-tabs">
                    <button class="portal-tab ${studentAuthTab === 'login' ? 'active' : ''}" data-stu-tab="login">Student Sign In</button>
                    <button class="portal-tab ${studentAuthTab === 'register' ? 'active' : ''}" data-stu-tab="register">New Student Sign Up</button>
                  </div>

                  ${authError.student ? `<div class="error-banner">${esc(authError.student)}</div>` : ''}

                  ${studentAuthTab === 'login' ? `
                    <form id="form-student-login" class="form-grid">
                      <div class="field">
                        <label for="stu-id">Roll Number or Campus Email</label>
                        <input id="stu-id" name="identifier" type="text" placeholder="2024CS101 or aarav.sharma@campus.edu" required />
                      </div>
                      <div class="field">
                        <label for="stu-pw">Password</label>
                        <input id="stu-pw" name="password" type="password" placeholder="Enter student password" required />
                      </div>
                      <button type="submit" class="btn btn-student">Sign In to Student Portal →</button>
                    </form>
                    <div class="demo-box">
                      <div>
                        <strong>Demo Student:</strong> <code>2024CS101</code> / <code>student123</code>
                      </div>
                      <button type="button" class="btn btn-sm btn-outline" id="fill-demo-student">Auto-Fill & Login</button>
                    </div>
                  ` : `
                    <form id="form-student-register" class="form-grid">
                      <div class="form-row-2">
                        <div class="field">
                          <label>Full Name</label>
                          <input name="name" type="text" placeholder="Priya Verma" required />
                        </div>
                        <div class="field">
                          <label>Roll Number</label>
                          <input name="identifier" type="text" placeholder="2026CS055" required />
                        </div>
                      </div>
                      <div class="form-row-2">
                        <div class="field">
                          <label>Campus Email</label>
                          <input name="email" type="email" placeholder="priya@campus.edu" required />
                        </div>
                        <div class="field">
                          <label>Password (min 6 chars)</label>
                          <input name="password" type="password" minlength="6" required />
                        </div>
                      </div>
                      <div class="form-row-2">
                        <div class="field">
                          <label>Department</label>
                          <input name="department" type="text" value="B.Tech Computer Science" />
                        </div>
                        <div class="field">
                          <label>Year</label>
                          <select name="year">
                            <option>1st Year</option>
                            <option>2nd Year</option>
                            <option>3rd Year</option>
                            <option>4th Year</option>
                          </select>
                        </div>
                      </div>
                      <button type="submit" class="btn btn-student">Create Student Account →</button>
                    </form>
                  `}

                  <div class="feature-pills">
                    <span class="feature-pill">Digital Gate Pass</span>
                    <span class="feature-pill">Mess Skip & Rating</span>
                    <span class="feature-pill">Complaint Desk</span>
                    <span class="feature-pill">Events & Lost/Found</span>
                  </div>
                </div>
              </section>
            ` : ''}

            ${showManager ? `
              <section class="portal-card" aria-label="Manager Login Portal">
                <div class="portal-card-header manager">
                  <div>
                    <span class="portal-tag">Portal 02 • Warden & Admin</span>
                    <h2>Manager Login Portal</h2>
                    <p>Manage room allocations, approve gate passes, assign maintenance & publish notices.</p>
                  </div>
                  <div class="portal-icon-box">
                    <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  </div>
                </div>
                <div class="portal-card-body">
                  ${authError.manager ? `<div class="error-banner">${esc(authError.manager)}</div>` : ''}

                  <form id="form-manager-login" class="form-grid">
                    <div class="field">
                      <label for="mgr-id">Manager ID or Official Email</label>
                      <input id="mgr-id" name="identifier" type="text" placeholder="MGR-001 or warden.singh@campus.edu" required />
                    </div>
                    <div class="field">
                      <label for="mgr-pw">Admin Password</label>
                      <input id="mgr-pw" name="password" type="password" placeholder="Enter manager password" required />
                    </div>
                    <button type="submit" class="btn btn-manager">Sign In to Manager Portal →</button>
                  </form>

                  <div class="demo-box">
                    <div>
                      <strong>Demo Warden:</strong> <code>MGR-001</code> / <code>manager123</code>
                    </div>
                    <button type="button" class="btn btn-sm btn-outline" id="fill-demo-manager">Auto-Fill & Login</button>
                  </div>

                  <div class="item-box" style="font-size:0.84rem; color:var(--text-muted);">
                    <strong>Role Isolation Enforced:</strong> Student credentials cannot sign into the Manager Portal, ensuring strict separation of administrative controls.
                  </div>

                  <div class="feature-pills">
                    <span class="feature-pill">Room Inventory</span>
                    <span class="feature-pill">Outpass Queue</span>
                    <span class="feature-pill">Mess Planner</span>
                    <span class="feature-pill">Fee Ledger</span>
                  </div>
                </div>
              </section>
            ` : ''}
          </div>
        </div>
      </section>
    `;

    attachLandingEvents();
  }

  function renderDashboard() {
    const { user, activeTab, dashboardData } = state;
    if (!dashboardData) {
      appEl.innerHTML = `<div style="padding:3rem; text-align:center;">Loading ${esc(user.role)} portal...</div>`;
      return;
    }

    const isManager = user.role === 'manager';
    const navItems = isManager
      ? [
          { id: 'overview', label: 'Overview', count: '' },
          { id: 'rooms', label: 'Rooms & Students', count: dashboardData.analytics.pendingRoomRequests || '' },
          { id: 'gatepass', label: 'Gate Passes', count: dashboardData.analytics.pendingGatePasses || '' },
          { id: 'complaints', label: 'Complaints', count: dashboardData.analytics.openComplaints || '' },
          { id: 'mess', label: 'Mess & Dining', count: '' },
          { id: 'notices', label: 'Notices & Events', count: '' },
          { id: 'fees', label: 'Fees & Dues', count: '' }
        ]
      : [
          { id: 'overview', label: 'Dashboard', count: '' },
          { id: 'room', label: 'Room & Roommates', count: '' },
          { id: 'mess', label: 'Mess & Dining', count: '' },
          { id: 'gatepass', label: 'Gate Pass & Leave', count: dashboardData.gatePasses.length || '' },
          { id: 'complaints', label: 'Complaints Desk', count: dashboardData.complaints.filter((c) => c.status !== 'Resolved').length || '' },
          { id: 'life', label: 'Student Life Hub', count: dashboardData.events.length || '' },
          { id: 'fees', label: 'Fees & Receipts', count: dashboardData.fees.filter((f) => f.status === 'Pending').length || '' }
        ];

    const helpers = { esc, fmtDate, fmtMoney };
    const viewHtml = isManager
      ? window.ManagerViews.renderManagerView(dashboardData, activeTab, helpers)
      : window.StudentViews.renderStudentView(dashboardData, activeTab, helpers);

    appEl.innerHTML = `
      <div class="dashboard-shell">
        <aside class="sidebar ${isManager ? 'manager-theme' : ''}">
          <div class="brand">
            <div class="brand-mark ${isManager ? 'manager' : ''}">CN</div>
            <div class="brand-text">
              <strong style="${isManager ? 'color:#fff' : ''}">CampusNest</strong>
              <span style="${isManager ? 'color:#94a3b8' : ''}">${isManager ? 'Manager Portal' : 'Student Portal'}</span>
            </div>
          </div>

          <div class="user-chip">
            <strong>${esc(user.name)}</strong>
            <span>${esc(user.identifier)} • ${isManager ? esc(user.designation || 'Warden') : esc(user.department)}</span>
          </div>

          <nav class="side-nav">
            ${navItems.map((item) => `
              <button class="side-nav-btn ${activeTab === item.id ? 'active' : ''}" data-tab="${item.id}">
                <span>${item.label}</span>
                ${item.count ? `<span class="nav-count">${item.count}</span>` : ''}
              </button>
            `).join('')}
          </nav>

          <button class="btn btn-outline" id="btn-logout" style="width:100%;">Sign Out</button>
        </aside>

        <main class="main-area">
          ${viewHtml}
        </main>
      </div>
    `;

    attachDashboardEvents();
  }

  function attachLandingEvents() {
    document.getElementById('nav-home')?.addEventListener('click', (e) => {
      e.preventDefault();
      navigate('/');
    });
    document.getElementById('nav-student-portal')?.addEventListener('click', () => navigate('/student-login'));
    document.getElementById('nav-manager-portal')?.addEventListener('click', () => navigate('/manager-login'));
    document.getElementById('nav-both-portals')?.addEventListener('click', () => navigate('/'));

    document.querySelectorAll('[data-stu-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.studentAuthTab = btn.dataset.stuTab;
        state.authError.student = '';
        render();
      });
    });

    async function doLogin(portal, identifier, password) {
      state.authError[portal] = '';
      try {
        const res = await api('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ portal, identifier, password })
        });
        state.user = res.user;
        state.activeTab = 'overview';
        await refreshDashboard();
        toast(`Signed in to ${portal === 'manager' ? 'Manager' : 'Student'} Portal`);
        render();
      } catch (err) {
        state.authError[portal] = err.message;
        render();
      }
    }

    document.getElementById('form-student-login')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      await doLogin('student', fd.get('identifier'), fd.get('password'));
    });

    document.getElementById('form-manager-login')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      await doLogin('manager', fd.get('identifier'), fd.get('password'));
    });

    document.getElementById('fill-demo-student')?.addEventListener('click', () => {
      doLogin('student', '2024CS101', 'student123');
    });

    document.getElementById('fill-demo-manager')?.addEventListener('click', () => {
      doLogin('manager', 'MGR-001', 'manager123');
    });

    document.getElementById('form-student-register')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      state.authError.student = '';
      const fd = new FormData(e.target);
      try {
        const res = await api('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify(Object.fromEntries(fd.entries()))
        });
        state.user = res.user;
        state.activeTab = 'overview';
        await refreshDashboard();
        toast('Account created! Welcome to CampusNest.');
        render();
      } catch (err) {
        state.authError.student = err.message;
        render();
      }
    });
  }

  function attachDashboardEvents() {
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.tab;
        render();
      });
    });

    document.querySelectorAll('[data-go-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.goTab;
        render();
      });
    });

    document.getElementById('btn-logout')?.addEventListener('click', async () => {
      await api('/api/auth/logout', { method: 'POST' });
      state.user = null;
      state.dashboardData = null;
      state.activeTab = 'overview';
      toast('Signed out successfully');
      navigate('/');
    });

    // Student Handlers
    document.getElementById('form-room-request')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await api('/api/student/room-requests', { method: 'POST', body: JSON.stringify(Object.fromEntries(fd.entries())) });
        toast('Room request submitted to Warden');
        await refreshDashboard();
        render();
      } catch (err) { toast(err.message, 'error'); }
    });

    document.querySelectorAll('[data-toggle-skip]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          const res = await api('/api/student/meal-skips', {
            method: 'POST',
            body: JSON.stringify({ meal: btn.dataset.toggleSkip, date: state.dashboardData.todayStr })
          });
          toast(res.skipped ? `Marked ${res.meal} as skipped today` : `Resumed ${res.meal} for today`);
          await refreshDashboard();
          render();
        } catch (err) { toast(err.message, 'error'); }
      });
    });

    document.getElementById('form-meal-feedback')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await api('/api/student/meal-feedback', { method: 'POST', body: JSON.stringify(Object.fromEntries(fd.entries())) });
        toast('Thank you for your mess feedback!');
        await refreshDashboard();
        render();
      } catch (err) { toast(err.message, 'error'); }
    });

    document.getElementById('form-gate-pass')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await api('/api/student/gate-passes', { method: 'POST', body: JSON.stringify(Object.fromEntries(fd.entries())) });
        toast('Gate pass request sent to Manager');
        await refreshDashboard();
        render();
      } catch (err) { toast(err.message, 'error'); }
    });

    document.querySelectorAll('[data-view-pass]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gp = state.dashboardData.gatePasses.find((g) => g.id === btn.dataset.viewPass);
        if (!gp) return;
        openModal(`
          <div class="modal">
            <h3>Official Hostel Digital Gate Pass</h3>
            <p class="item-meta">Show this pass code at the Main Security Gate.</p>
            <div class="pass-ticket">
              <div class="pass-code">${esc(gp.passCode)}</div>
              <p style="margin-top:0.65rem;"><strong>Student:</strong> ${esc(state.user.name)} (${esc(state.user.identifier)})</p>
              <p><strong>Type:</strong> ${esc(gp.type)}</p>
              <p><strong>Destination:</strong> ${esc(gp.destination)}</p>
              <p><strong>Valid:</strong> ${esc(gp.fromDate.replace('T', ' '))} to ${esc(gp.toDate.replace('T', ' '))}</p>
              <p><strong>Approved By:</strong> ${esc(gp.reviewedBy)}</p>
            </div>
            <button class="btn btn-student" data-close-modal="true" style="width:100%;">Close Pass</button>
          </div>
        `);
      });
    });

    document.getElementById('form-complaint')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await api('/api/student/complaints', { method: 'POST', body: JSON.stringify(Object.fromEntries(fd.entries())) });
        toast('Maintenance ticket created');
        await refreshDashboard();
        render();
      } catch (err) { toast(err.message, 'error'); }
    });

    document.querySelectorAll('[data-rsvp-event]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          const res = await api(`/api/student/events/${btn.dataset.rsvpEvent}/rsvp`, { method: 'POST' });
          toast(res.joined ? 'RSVP confirmed!' : 'RSVP cancelled');
          await refreshDashboard();
          render();
        } catch (err) { toast(err.message, 'error'); }
      });
    });

    document.getElementById('form-lost-found')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await api('/api/student/lost-found', { method: 'POST', body: JSON.stringify(Object.fromEntries(fd.entries())) });
        toast('Posted to Lost & Found board');
        await refreshDashboard();
        render();
      } catch (err) { toast(err.message, 'error'); }
    });

    document.querySelectorAll('[data-claim-lf]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api(`/api/lost-found/${btn.dataset.claimLf}/claim`, { method: 'PATCH' });
          toast('Lost & Found status updated');
          await refreshDashboard();
          render();
        } catch (err) { toast(err.message, 'error'); }
      });
    });

    document.querySelectorAll('[data-pay-fee]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          const res = await api(`/api/student/fees/${btn.dataset.payFee}/pay`, { method: 'POST' });
          toast(`Payment successful! Receipt ${res.fee.receiptNo}`);
          await refreshDashboard();
          render();
        } catch (err) { toast(err.message, 'error'); }
      });
    });

    document.querySelectorAll('[data-view-receipt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fee = state.dashboardData.fees.find((f) => f.id === btn.dataset.viewReceipt);
        if (!fee) return;
        openModal(`
          <div class="modal">
            <h3>Hostel Fee Payment Receipt</h3>
            <div class="pass-ticket">
              <div class="pass-code">${esc(fee.receiptNo)}</div>
              <p style="margin-top:0.65rem;"><strong>Student:</strong> ${esc(state.user.name)} (${esc(state.user.identifier)})</p>
              <p><strong>Invoice:</strong> ${esc(fee.title)}</p>
              <p><strong>Amount Paid:</strong> ${fmtMoney(fee.amount)}</p>
              <p><strong>Paid On:</strong> ${esc(fee.paidOn)}</p>
              <p><strong>Status:</strong> Verified Paid</p>
            </div>
            <button class="btn btn-student" data-close-modal="true" style="width:100%;">Close Receipt</button>
          </div>
        `);
      });
    });

    // Manager Handlers
    document.getElementById('form-assign-room')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await api('/api/manager/rooms/assign', { method: 'POST', body: JSON.stringify(Object.fromEntries(fd.entries())) });
        toast('Room allocation updated');
        await refreshDashboard();
        render();
      } catch (err) { toast(err.message, 'error'); }
    });

    document.getElementById('form-add-room')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await api('/api/manager/rooms', { method: 'POST', body: JSON.stringify(Object.fromEntries(fd.entries())) });
        toast('New hostel room added');
        await refreshDashboard();
        render();
      } catch (err) { toast(err.message, 'error'); }
    });

    document.querySelectorAll('[data-rreq-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api(`/api/manager/room-requests/${btn.dataset.rreqId}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: btn.dataset.rreqAction })
          });
          toast(`Room request ${btn.dataset.rreqAction.toLowerCase()}`);
          await refreshDashboard();
          render();
        } catch (err) { toast(err.message, 'error'); }
      });
    });

    document.querySelectorAll('[data-gp-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.gpId;
        const remarkInput = document.getElementById(`gp-remark-${id}`);
        try {
          await api(`/api/manager/gate-passes/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({
              status: btn.dataset.gpAction,
              managerRemark: remarkInput ? remarkInput.value : ''
            })
          });
          toast(`Gate pass ${btn.dataset.gpAction.toLowerCase()}`);
          await refreshDashboard();
          render();
        } catch (err) { toast(err.message, 'error'); }
      });
    });

    document.querySelectorAll('[data-complaint-update]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await api(`/api/manager/complaints/${form.dataset.complaintUpdate}`, {
            method: 'PATCH',
            body: JSON.stringify(Object.fromEntries(fd.entries()))
          });
          toast('Complaint ticket updated');
          await refreshDashboard();
          render();
        } catch (err) { toast(err.message, 'error'); }
      });
    });

    document.getElementById('mgr-menu-day')?.addEventListener('change', (e) => {
      const m = state.dashboardData.messMenu[e.target.value];
      if (!m) return;
      document.getElementById('mgr-menu-breakfast').value = m.breakfast;
      document.getElementById('mgr-menu-lunch').value = m.lunch;
      document.getElementById('mgr-menu-snacks').value = m.snacks;
      document.getElementById('mgr-menu-dinner').value = m.dinner;
    });

    document.getElementById('form-edit-menu')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = Object.fromEntries(fd.entries());
      try {
        await api(`/api/manager/mess-menu/${encodeURIComponent(payload.day)}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        toast(`Updated mess menu for ${payload.day}`);
        await refreshDashboard();
        render();
      } catch (err) { toast(err.message, 'error'); }
    });

    document.getElementById('form-new-notice')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await api('/api/manager/announcements', {
          method: 'POST',
          body: JSON.stringify({
            title: fd.get('title'),
            priority: fd.get('priority'),
            pinned: fd.get('pinned') === 'on',
            body: fd.get('body')
          })
        });
        toast('Announcement published to all students');
        await refreshDashboard();
        render();
      } catch (err) { toast(err.message, 'error'); }
    });

    document.querySelectorAll('[data-del-notice]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api(`/api/manager/announcements/${btn.dataset.delNotice}`, { method: 'DELETE' });
          toast('Notice removed');
          await refreshDashboard();
          render();
        } catch (err) { toast(err.message, 'error'); }
      });
    });

    document.getElementById('form-new-event')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await api('/api/manager/events', { method: 'POST', body: JSON.stringify(Object.fromEntries(fd.entries())) });
        toast('Hostel event created');
        await refreshDashboard();
        render();
      } catch (err) { toast(err.message, 'error'); }
    });

    document.querySelectorAll('[data-del-event]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api(`/api/manager/events/${btn.dataset.delEvent}`, { method: 'DELETE' });
          toast('Event deleted');
          await refreshDashboard();
          render();
        } catch (err) { toast(err.message, 'error'); }
      });
    });

    document.getElementById('form-new-fee')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        const res = await api('/api/manager/fees', { method: 'POST', body: JSON.stringify(Object.fromEntries(fd.entries())) });
        toast(`Issued ${res.createdCount} fee invoice(s)`);
        await refreshDashboard();
        render();
      } catch (err) { toast(err.message, 'error'); }
    });

    document.querySelectorAll('[data-toggle-fee]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api(`/api/manager/fees/${btn.dataset.toggleFee}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: btn.dataset.nextStatus })
          });
          toast(`Fee marked ${btn.dataset.nextStatus}`);
          await refreshDashboard();
          render();
        } catch (err) { toast(err.message, 'error'); }
      });
    });
  }

  function render() {
    if (state.user) renderDashboard();
    else renderLanding();
  }

  async function init() {
    syncRouteFromPath();
    window.addEventListener('popstate', () => {
      syncRouteFromPath();
      render();
    });
    window.addEventListener('hashchange', () => {
      syncRouteFromPath();
      render();
    });

    try {
      const [meRes, statsRes] = await Promise.allSettled([
        api('/api/auth/me'),
        api('/api/public/stats')
      ]);
      if (statsRes.status === 'fulfilled') state.publicStats = statsRes.value;
      if (meRes.status === 'fulfilled' && meRes.value.user) {
        state.user = meRes.value.user;
        await refreshDashboard();
      }
    } catch {
      // ignore unauthenticated init
    }
    render();
  }

  init();
})();
