/**
 * Admin Dashboard App — ครัวคุณหมู
 * Full CRUD, Real-time Updates, Sound Notifications
 */
const AdminApp = {
  currentSection: 'dashboard',
  previousOrderCount: 0,
  currentOrderFilter: null,
  audioCtx: null,
  clockInterval: null,
  editingMenuId: null,
  editingCategoryId: null,
  editingTableId: null,

  /* ══════════════════════════════════
     Initialization
     ══════════════════════════════════ */
  init() {
    Store.init();
    this.previousOrderCount = Store.getPendingOrders().length;

    // Check Authentication
    const user = Store.getCurrentUser();
    if (!user) {
      // If not authenticated, redirect to dedicated login page (index.html)
      window.location.replace('index.html');
      return;
    }

    this.applyRolePermissions(user);

    // Render initial section
    this.showSection('dashboard');
    this.updateNotificationBadge();

    // Start clock
    this.updateClock();
    this.clockInterval = setInterval(() => this.updateClock(), 1000);

    // Listen for data changes (cross-tab + same-tab)
    Store.on('sync', () => this.onDataChange());
    Store.on('data-change', () => this.onDataChange());
  },

  applyRolePermissions(user) {
    if (!user) return;
    
    const statusEl = document.querySelector('.header-status');
    if (statusEl) {
      statusEl.innerHTML = `👤 <b>${user.name}</b> (${user.role === 'OWNER' ? 'เจ้าของร้าน' : 'พนักงาน'})`;
    }

    const isStaff = user.role === 'STAFF';

    // Toggle navigation links based on role
    document.querySelectorAll('.sidebar-nav .nav-link').forEach(link => {
      const section = link.getAttribute('data-section');
      if (['menu', 'category', 'report'].includes(section)) {
        link.classList.toggle('hidden', isStaff);
      }
    });

    // Hide reset data option for staff
    const resetLink = document.querySelector('a[onclick="AdminApp.confirmResetData()"]');
    if (resetLink) {
      resetLink.classList.toggle('hidden', isStaff);
    }
  },

  handleLogout() {
    this.showConfirmModal(
      '🚪 ออกจากระบบ',
      'คุณต้องการออกจากระบบการบริหารหลังบ้านใช่หรือไม่?',
      'โทเคนยืนยันสิทธิ์จะถูกเคลียร์ และหน้าจอจะแสดงหน้าล็อกอิน',
      () => {
        Store.logout();
        this.showToast('ออกจากระบบเรียบร้อยแล้ว', 'success');
        window.location.replace('index.html');
      }
    );
  },

  onDataChange() {
    this.checkNewOrders();
    this.updateNotificationBadge();
    // Re-render current section
    this.renderCurrentSection();
  },

  renderCurrentSection() {
    switch (this.currentSection) {
      case 'dashboard':     this.renderDashboard(); break;
      case 'orders':        this.renderOrders(this.currentOrderFilter); break;
      case 'menu':          this.renderMenuManagement(); break;
      case 'category':      this.renderCategories(); break;
      case 'table':         this.renderTables(); break;
      case 'notifications': this.renderNotifications(); break;
      case 'report':        this.renderReports(); break;
    }
  },

  /* ══════════════════════════════════
     Clock
     ══════════════════════════════════ */
  updateClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateStr = now.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const el = document.getElementById('headerTime');
    if (el) el.textContent = `${dateStr} ${timeStr}`;
  },

  /* ══════════════════════════════════
     Navigation
     ══════════════════════════════════ */
  showSection(sectionName) {
    const user = Store.getCurrentUser();
    const isStaff = user && user.role === 'STAFF';
    if (isStaff && ['menu', 'category', 'report'].includes(sectionName)) {
      this.showToast('สิทธิ์การใช้งานของคุณไม่เพียงพอในการเข้าถึงหน้านี้', 'error');
      return;
    }

    this.currentSection = sectionName;

    // Update nav links
    document.querySelectorAll('.nav-link[data-section]').forEach(link => {
      link.classList.toggle('active', link.dataset.section === sectionName);
    });

    // Update sections
    document.querySelectorAll('.content-section').forEach(sec => {
      sec.classList.remove('active');
    });
    const target = document.getElementById(sectionName + 'Section');
    if (target) target.classList.add('active');

    // Update header
    const titles = {
      dashboard:     ['แดชบอร์ด', 'ภาพรวมร้านอาหาร'],
      orders:        ['จัดการออเดอร์', 'รับและติดตามออเดอร์'],
      menu:          ['จัดการเมนูอาหาร', 'เพิ่ม แก้ไข ลบเมนู'],
      category:      ['หมวดหมู่', 'จัดการหมวดหมู่เมนู'],
      table:         ['จัดการโต๊ะ', 'เพิ่ม แก้ไข ดูสถานะโต๊ะ'],
      notifications: ['การแจ้งเตือน', 'ออเดอร์ใหม่และการเรียกพนักงาน'],
      report:        ['รายงานยอดขาย', 'สรุปสถิติประจำวัน'],
    };
    const [title, subtitle] = titles[sectionName] || ['', ''];
    document.getElementById('headerTitle').textContent = title;
    document.getElementById('headerSubtitle').textContent = subtitle;

    // Close sidebar on mobile
    this.closeSidebar();

    // Render section
    this.renderCurrentSection();
  },

  toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
  },

  closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
  },

  /* ══════════════════════════════════
     Dashboard
     ══════════════════════════════════ */
  renderDashboard() {
    const stats = Store.getTodayStats();
    const user = Store.getCurrentUser();
    const isStaff = user && user.role === 'STAFF';

    // Stat cards
    const statsGrid = document.getElementById('statsGrid');
    statsGrid.innerHTML = `
      <div class="stat-card stat-orders">
        <div class="stat-icon"><svg class="svg-icon" style="width:24px;height:24px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/></svg></div>
        <div class="stat-value" data-target="${stats.totalOrders}">0</div>
        <div class="stat-label">ออเดอร์วันนี้</div>
      </div>
      ${isStaff ? '' : `
      <div class="stat-card stat-revenue">
        <div class="stat-icon"><svg class="svg-icon" style="width:24px;height:24px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div>
        <div class="stat-value" data-target="${stats.totalRevenue}" data-prefix="฿">฿0</div>
        <div class="stat-label">รายได้วันนี้</div>
      </div>
      `}
      <div class="stat-card stat-active">
        <div class="stat-icon"><svg class="svg-icon" style="width:24px;height:24px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg></div>
        <div class="stat-value" data-target="${stats.activeOrders}">0</div>
        <div class="stat-label">ออเดอร์ที่กำลังทำ</div>
      </div>
      <div class="stat-card stat-tables">
        <div class="stat-icon"><svg class="svg-icon" style="width:24px;height:24px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg></div>
        <div class="stat-value" data-target="${stats.occupiedTables}" data-suffix="/${stats.totalTables}">0/${stats.totalTables}</div>
        <div class="stat-label">โต๊ะที่ใช้งาน</div>
      </div>
    `;

    // Animate numbers
    statsGrid.querySelectorAll('.stat-value').forEach(el => {
      this.animateNumber(el, parseInt(el.dataset.target) || 0, el.dataset.prefix || '', el.dataset.suffix || '');
    });

    // Dashboard cards
    const activeOrders = Store.getActiveOrders().slice(0, 5);
    const topItems = Store.getTopSellingItems(5);

    const dashboardGrid = document.getElementById('dashboardGrid');
    dashboardGrid.innerHTML = `
      <div class="dashboard-card">
        <div class="dashboard-card-header">
          <h3>📋 ออเดอร์ล่าสุด</h3>
          <a class="btn btn-ghost btn-sm" onclick="AdminApp.showSection('orders')">ดูทั้งหมด</a>
        </div>
        <div class="dashboard-card-body">
          ${activeOrders.length === 0 ? `
            <div class="empty-state" style="padding: var(--space-8);">
              <div class="empty-state-icon">📭</div>
              <div class="empty-state-title">ยังไม่มีออเดอร์</div>
              <div class="empty-state-text">ออเดอร์จะปรากฏที่นี่เมื่อลูกค้าสั่ง</div>
            </div>
          ` : activeOrders.map(order => `
            <div class="recent-order-item">
              <div class="recent-order-info">
                <span class="badge badge-${order.status} badge-sm">${APP_DATA.STATUS_ICONS[order.status]} ${APP_DATA.STATUS_LABELS[order.status]}</span>
                <span class="recent-order-id">#${order.id.slice(-6).toUpperCase()}</span>
                <span class="recent-order-table">โต๊ะ ${order.tableNumber}</span>
              </div>
              <div class="recent-order-meta">
                <span class="recent-order-price">${this.formatPrice(order.totalPrice)}</span>
                <span class="recent-order-time">${this.timeAgo(order.createdAt)}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="dashboard-card">
        <div class="dashboard-card-header">
          <h3>🏆 เมนูขายดี</h3>
          <a class="btn btn-ghost btn-sm" onclick="AdminApp.showSection('report')">ดูรายงาน</a>
        </div>
        <div class="dashboard-card-body">
          ${topItems.length === 0 ? `
            <div class="empty-state" style="padding: var(--space-8);">
              <div class="empty-state-icon"><svg class="svg-icon" style="width:48px;height:48px;stroke:var(--gray-500);fill:none;margin:0 auto;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg></div>
              <div class="empty-state-title">ยังไม่มีข้อมูล</div>
              <div class="empty-state-text">สถิติจะแสดงเมื่อมีออเดอร์</div>
            </div>
          ` : topItems.map((item, i) => `
            <div class="top-item">
              <div class="top-item-rank">${i + 1}</div>
              <span class="top-item-emoji">${item.emoji}</span>
              <div class="top-item-info">
                <div class="top-item-name">${item.name}</div>
                <div class="top-item-count">${item.orderCount} รายการที่สั่ง</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  animateNumber(element, target, prefix = '', suffix = '') {
    const duration = 800;
    const startTime = performance.now();
    const startValue = 0;

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (target - startValue) * eased);

      if (prefix === '฿') {
        element.textContent = prefix + current.toLocaleString() + suffix;
      } else {
        element.textContent = prefix + current + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  },

  /* ══════════════════════════════════
     Orders Management
     ══════════════════════════════════ */
  renderOrders(filterStatus = null) {
    this.currentOrderFilter = filterStatus;
    const allOrders = Store.getTodayOrders().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Count by status
    const counts = {
      all: allOrders.length,
      pending: allOrders.filter(o => o.status === 'pending').length,
      preparing: allOrders.filter(o => o.status === 'preparing').length,
      ready: allOrders.filter(o => o.status === 'ready').length,
      served: allOrders.filter(o => o.status === 'served').length,
    };

    // Filter tabs
    const tabsEl = document.getElementById('orderFilterTabs');
    tabsEl.innerHTML = `
      <button class="filter-tab ${filterStatus === null ? 'active' : ''}" onclick="AdminApp.renderOrders(null)">
        ทั้งหมด <span class="tab-count">(${counts.all})</span>
      </button>
      <button class="filter-tab ${filterStatus === 'pending' ? 'active' : ''}" onclick="AdminApp.renderOrders('pending')">
        รอรับ <span class="tab-count">(${counts.pending})</span>
      </button>
      <button class="filter-tab ${filterStatus === 'preparing' ? 'active' : ''}" onclick="AdminApp.renderOrders('preparing')">
        กำลังปรุง <span class="tab-count">(${counts.preparing})</span>
      </button>
      <button class="filter-tab ${filterStatus === 'ready' ? 'active' : ''}" onclick="AdminApp.renderOrders('ready')">
        พร้อมเสิร์ฟ <span class="tab-count">(${counts.ready})</span>
      </button>
      <button class="filter-tab ${filterStatus === 'served' ? 'active' : ''}" onclick="AdminApp.renderOrders('served')">
        เสิร์ฟแล้ว <span class="tab-count">(${counts.served})</span>
      </button>
    `;

    // Filter orders
    let filtered = allOrders;
    if (filterStatus) {
      filtered = allOrders.filter(o => o.status === filterStatus);
    }

    // Render order cards
    const gridEl = document.getElementById('ordersGrid');
    if (filtered.length === 0) {
      gridEl.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">
            <svg class="svg-icon" style="width: 48px; height: 48px; stroke: var(--gray-500); fill: none; margin: 0 auto;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9l5 5z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M16 13H8M16 17H8M10 9H8"/></svg>
          </div>
          <div class="empty-state-title">ไม่มีออเดอร์</div>
          <div class="empty-state-text">${filterStatus ? 'ไม่พบออเดอร์ในสถานะนี้' : 'ยังไม่มีออเดอร์วันนี้'}</div>
        </div>
      `;
      return;
    }

    gridEl.innerHTML = filtered.map((order, i) => {
      const nextStatus = this.getNextStatus(order.status);
      const nextLabel = nextStatus ? APP_DATA.STATUS_LABELS[nextStatus] : null;
      const isFinished = ['completed', 'cancelled'].includes(order.status);

      return `
        <div class="order-card stagger-${(i % 10) + 1}">
          <div class="order-status-bar status-${order.status}"></div>
          <div class="order-card-header">
            <div>
              <div class="order-card-id">#${order.id.slice(-6).toUpperCase()}</div>
              <div class="order-time">${this.timeAgo(order.createdAt)}</div>
            </div>
            <div style="display: flex; align-items: center; gap: var(--space-3);">
              <div class="order-card-table">
                <span class="table-num">โต๊ะ ${order.tableNumber}</span>
              </div>
              <span class="badge badge-${order.status}">${APP_DATA.STATUS_ICONS[order.status]} ${APP_DATA.STATUS_LABELS[order.status]}</span>
            </div>
          </div>
          <div class="order-card-body">
            ${order.items.map(item => `
              <div class="order-item-row">
                <div class="order-item-name">
                  <span>${item.emoji} ${item.name}</span>
                  <span class="order-item-qty">×${item.quantity}</span>
                </div>
                <span class="order-item-price">${this.formatPrice(item.price * item.quantity)}</span>
              </div>
            `).join('')}
          </div>
          <div class="order-card-footer">
            <div class="order-total">${this.formatPrice(order.totalPrice)}</div>
            <div class="order-actions">
              ${!isFinished ? `
                ${nextLabel ? `<button class="btn btn-success btn-sm" onclick="AdminApp.advanceOrderStatus('${order.id}')">${nextLabel} →</button>` : ''}
                <button class="btn btn-danger btn-sm" onclick="AdminApp.cancelOrder('${order.id}')">ยกเลิก</button>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  advanceOrderStatus(orderId) {
    const order = Store.getOrderById(orderId);
    if (!order) return;
    const nextStatus = this.getNextStatus(order.status);
    if (!nextStatus) return;
    Store.updateOrderStatus(orderId, nextStatus);
    this.showToast(`อัพเดทสถานะเป็น "${APP_DATA.STATUS_LABELS[nextStatus]}" แล้ว`, 'success');
  },

  cancelOrder(orderId) {
    Store.updateOrderStatus(orderId, APP_DATA.ORDER_STATUS.CANCELLED);
    this.showToast('ยกเลิกออเดอร์แล้ว', 'warning');
  },

  getNextStatus(current) {
    const flow = {
      pending: 'preparing',
      preparing: 'ready',
      ready: 'served',
      served: 'completed',
    };
    return flow[current] || null;
  },

  checkNewOrders() {
    const currentCount = Store.getPendingOrders().length;
    if (currentCount > this.previousOrderCount) {
      this.playNotificationSound();
      this.showToast(`🛎️ มีออเดอร์ใหม่ ${currentCount - this.previousOrderCount} รายการ!`, 'info');
    }
    this.previousOrderCount = currentCount;
  },

  playNotificationSound() {
    try {
      if (!this.audioCtx) {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = this.audioCtx;
      // Two-tone beep
      [660, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.15 + 0.3);
        osc.start(ctx.currentTime + i * 0.15);
        osc.stop(ctx.currentTime + i * 0.15 + 0.3);
      });
    } catch (e) {
      // Audio not available
    }
  },

  /* ══════════════════════════════════
     Menu CRUD
     ══════════════════════════════════ */
  renderMenuManagement() {
    const items = Store.getMenuItems();
    const categories = Store.getCategories();
    const catMap = {};
    categories.forEach(c => catMap[c.id] = c.name);

    const gridEl = document.getElementById('menuGrid');

    if (items.length === 0) {
      gridEl.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">
            <svg class="svg-icon" style="width: 48px; height: 48px; stroke: var(--gray-500); fill: none; margin: 0 auto;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <div class="empty-state-title">ยังไม่มีเมนู</div>
          <div class="empty-state-text">คลิก "เพิ่มเมนู" เพื่อเริ่มเพิ่มเมนูอาหาร</div>
        </div>
      `;
      return;
    }

    gridEl.innerHTML = items.map((item, i) => `
      <div class="menu-card ${!item.isAvailable ? 'unavailable' : ''} stagger-${(i % 10) + 1}">
        <div class="menu-card-top">
          <div class="menu-card-emoji">${item.emoji}</div>
          <div class="menu-card-info">
            <div class="menu-card-name">
              ${item.name}
              ${item.isRecommended ? '<span class="recommended-badge" style="display:inline-flex;align-items:center;gap:4px;"><svg class="svg-icon" style="width:10px;height:10px;fill:currentColor;stroke:none;" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> แนะนำ</span>' : ''}
            </div>
            <div class="menu-card-category">${catMap[item.categoryId] || 'ไม่มีหมวดหมู่'}</div>
          </div>
          <div class="menu-card-price">${this.formatPrice(item.price)}</div>
        </div>
        <div class="menu-card-toggles">
          <label class="toggle-group">
            <label class="toggle">
              <input type="checkbox" ${item.isAvailable ? 'checked' : ''} onchange="AdminApp.toggleAvailability('${item.id}')">
              <span class="toggle-slider"></span>
            </label>
            เปิดขาย
          </label>
          <label class="toggle-group">
            <label class="toggle">
              <input type="checkbox" ${item.isRecommended ? 'checked' : ''} onchange="AdminApp.toggleRecommended('${item.id}')">
              <span class="toggle-slider"></span>
            </label>
            แนะนำ
          </label>
        </div>
        <div class="menu-card-actions">
          <button class="btn btn-ghost btn-sm" onclick="AdminApp.openMenuModal('${item.id}')" style="display:inline-flex; align-items:center; gap:4px;"><svg class="svg-icon" style="width: 12px; height: 12px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg> แก้ไข</button>
          <button class="btn btn-danger btn-sm" onclick="AdminApp.deleteMenuItem('${item.id}')" style="display:inline-flex; align-items:center; gap:4px;"><svg class="svg-icon" style="width: 12px; height: 12px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg> ลบ</button>
        </div>
      </div>
    `).join('');
  },

  toggleAvailability(id) {
    Store.toggleMenuAvailability(id);
  },

  toggleRecommended(id) {
    Store.toggleMenuRecommended(id);
  },

  openMenuModal(menuItemId = null) {
    this.editingMenuId = menuItemId;
    const item = menuItemId ? Store.getMenuItemById(menuItemId) : null;
    const categories = Store.getCategories();
    const isEdit = !!item;

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'menuModal';
    modal.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3>${isEdit ? '✏️ แก้ไขเมนู' : '✚ เพิ่มเมนูใหม่'}</h3>
          <button class="btn btn-icon btn-ghost btn-sm" onclick="AdminApp.closeModal('menuModal')">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">ชื่อเมนู</label>
            <input type="text" class="form-input" id="menuName" value="${isEdit ? item.name : ''}" placeholder="เช่น ผัดไทยกุ้งสด">
          </div>
          <div class="form-group">
            <label class="form-label">คำอธิบาย</label>
            <textarea class="form-textarea" id="menuDesc" placeholder="รายละเอียดเมนู">${isEdit ? item.description : ''}</textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ราคา (บาท)</label>
              <input type="number" class="form-input" id="menuPrice" value="${isEdit ? item.price : ''}" placeholder="0" min="0">
            </div>
            <div class="form-group">
              <label class="form-label">อิโมจิ</label>
              <input type="text" class="form-input" id="menuEmoji" value="${isEdit ? item.emoji : ''}" placeholder="🍽️">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">หมวดหมู่</label>
            <select class="form-select" id="menuCategory">
              <option value="">-- เลือกหมวดหมู่ --</option>
              ${categories.map(c => `<option value="${c.id}" ${isEdit && item.categoryId === c.id ? 'selected' : ''}>${c.icon} ${c.name}</option>`).join('')}
            </select>
          </div>
          <div class="toggle-field">
            <span class="toggle-field-label" style="display:inline-flex; align-items:center; gap:4px;"><svg class="svg-icon" style="width: 12px; height: 12px; fill: var(--warning); stroke: none;" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> เมนูแนะนำ</span>
            <label class="toggle">
              <input type="checkbox" id="menuRecommended" ${isEdit && item.isRecommended ? 'checked' : ''}>
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="toggle-field">
            <span class="toggle-field-label" style="display:inline-flex; align-items:center; gap:4px;"><span class="status-dot success" style="width: 8px; height: 8px; border-radius: 50%; background: var(--success); display: inline-block;"></span> เปิดขาย</span>
            <label class="toggle">
              <input type="checkbox" id="menuAvailable" ${!isEdit || item.isAvailable ? 'checked' : ''}>
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" onclick="AdminApp.closeModal('menuModal')">ยกเลิก</button>
          <button class="btn btn-primary" onclick="AdminApp.saveMenuItem()">
            ${isEdit ? '<svg class="svg-icon" style="width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;vertical-align:middle;margin-top:-2px;margin-right:4px;" viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"></polyline></svg>บันทึก' : '<svg class="svg-icon" style="width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;vertical-align:middle;margin-top:-2px;margin-right:4px;" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"></line></svg>เพิ่มเมนู' }
          </button>
        </div>
      </div>
    `;

    document.getElementById('modalContainer').appendChild(modal);
  },

  saveMenuItem() {
    const name = document.getElementById('menuName').value.trim();
    const description = document.getElementById('menuDesc').value.trim();
    const price = parseInt(document.getElementById('menuPrice').value);
    const emoji = document.getElementById('menuEmoji').value.trim() || '🍽️';
    const categoryId = document.getElementById('menuCategory').value;
    const isRecommended = document.getElementById('menuRecommended').checked;
    const isAvailable = document.getElementById('menuAvailable').checked;

    if (!name) { this.showToast('กรุณาระบุชื่อเมนู', 'error'); return; }
    if (!price || price <= 0) { this.showToast('กรุณาระบุราคา', 'error'); return; }
    if (!categoryId) { this.showToast('กรุณาเลือกหมวดหมู่', 'error'); return; }

    if (this.editingMenuId) {
      Store.updateMenuItem(this.editingMenuId, { name, description, price, emoji, categoryId, isRecommended, isAvailable });
      this.showToast('บันทึกเมนูเรียบร้อยแล้ว', 'success');
    } else {
      Store.addMenuItem({ name, description, price, emoji, categoryId, isRecommended, isAvailable });
      this.showToast('เพิ่มเมนูเรียบร้อยแล้ว', 'success');
    }

    this.closeModal('menuModal');
    this.editingMenuId = null;
  },

  deleteMenuItem(id) {
    const item = Store.getMenuItemById(id);
    if (!item) return;
    this.showConfirmModal(
      '🗑️ ลบเมนู',
      `ต้องการลบ "${item.name}" หรือไม่?`,
      'การลบจะไม่สามารถกู้คืนได้',
      () => {
        Store.deleteMenuItem(id);
        this.showToast('ลบเมนูเรียบร้อยแล้ว', 'success');
      }
    );
  },

  /* ══════════════════════════════════
     Category CRUD
     ══════════════════════════════════ */
  renderCategories() {
    const categories = Store.getCategories();
    const gridEl = document.getElementById('categoryGrid');

    if (categories.length === 0) {
      gridEl.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">📂</div>
          <div class="empty-state-title">ยังไม่มีหมวดหมู่</div>
          <div class="empty-state-text">คลิก "เพิ่มหมวดหมู่" เพื่อเริ่มจัดกลุ่มเมนู</div>
        </div>
      `;
      return;
    }

    gridEl.innerHTML = categories.map((cat, i) => {
      const itemCount = Store.getMenuItemsByCategory(cat.id).length;
      return `
        <div class="category-card stagger-${(i % 10) + 1}">
          <div class="category-icon">${cat.icon}</div>
          <div class="category-name">${cat.name}</div>
          <div class="category-count">${itemCount} เมนู</div>
          <div class="category-actions">
            <button class="btn btn-ghost btn-sm" onclick="AdminApp.openCategoryModal('${cat.id}')">✏️ แก้ไข</button>
            <button class="btn btn-danger btn-sm" onclick="AdminApp.deleteCategory('${cat.id}')">🗑️ ลบ</button>
          </div>
        </div>
      `;
    }).join('');
  },

  openCategoryModal(categoryId = null) {
    this.editingCategoryId = categoryId;
    const cat = categoryId ? Store.getCategoryById(categoryId) : null;
    const isEdit = !!cat;

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'categoryModal';
    modal.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3>${isEdit ? '✏️ แก้ไขหมวดหมู่' : '✚ เพิ่มหมวดหมู่ใหม่'}</h3>
          <button class="btn btn-icon btn-ghost btn-sm" onclick="AdminApp.closeModal('categoryModal')">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">ชื่อหมวดหมู่</label>
            <input type="text" class="form-input" id="categoryName" value="${isEdit ? cat.name : ''}" placeholder="เช่น อาหารจานเดียว">
          </div>
          <div class="form-group">
            <label class="form-label">ไอคอน (อิโมจิ)</label>
            <input type="text" class="form-input" id="categoryIcon" value="${isEdit ? cat.icon : ''}" placeholder="🍛">
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" onclick="AdminApp.closeModal('categoryModal')">ยกเลิก</button>
          <button class="btn btn-primary" onclick="AdminApp.saveCategory()">
            ${isEdit ? '💾 บันทึก' : '✚ เพิ่มหมวดหมู่'}
          </button>
        </div>
      </div>
    `;

    document.getElementById('modalContainer').appendChild(modal);
  },

  saveCategory() {
    const name = document.getElementById('categoryName').value.trim();
    const icon = document.getElementById('categoryIcon').value.trim() || '📂';

    if (!name) { this.showToast('กรุณาระบุชื่อหมวดหมู่', 'error'); return; }

    if (this.editingCategoryId) {
      Store.updateCategory(this.editingCategoryId, { name, icon });
      this.showToast('บันทึกหมวดหมู่เรียบร้อยแล้ว', 'success');
    } else {
      Store.addCategory({ name, icon });
      this.showToast('เพิ่มหมวดหมู่เรียบร้อยแล้ว', 'success');
    }

    this.closeModal('categoryModal');
    this.editingCategoryId = null;
  },

  deleteCategory(id) {
    const cat = Store.getCategoryById(id);
    if (!cat) return;
    const itemCount = Store.getMenuItemsByCategory(id).length;
    const warning = itemCount > 0 ? `⚠️ มี ${itemCount} เมนูในหมวดหมู่นี้ จะถูกลบด้วย` : 'ไม่มีเมนูในหมวดหมู่นี้';

    this.showConfirmModal(
      '🗑️ ลบหมวดหมู่',
      `ต้องการลบ "${cat.name}" หรือไม่?`,
      warning,
      () => {
        Store.deleteCategory(id);
        this.showToast('ลบหมวดหมู่เรียบร้อยแล้ว', 'success');
      }
    );
  },

  /* ══════════════════════════════════
     Table Management
     ══════════════════════════════════ */
  renderTables() {
    const tables = Store.getTables();
    const gridEl = document.getElementById('tableGrid');
    const user = Store.getCurrentUser();
    const isStaff = user && user.role === 'STAFF';

    // Hide add table button for staff
    const addTableBtn = document.querySelector('button[onclick="AdminApp.openTableModal()"]');
    if (addTableBtn) {
      addTableBtn.classList.toggle('hidden', isStaff);
    }

    if (tables.length === 0) {
      gridEl.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">
            <svg class="svg-icon" style="width: 48px; height: 48px; stroke: var(--gray-500); fill: none; margin: 0 auto;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></svg>
          </div>
          <div class="empty-state-title">ยังไม่มีโต๊ะ</div>
          <div class="empty-state-text">คลิก "เพิ่มโต๊ะ" เพื่อเริ่มเพิ่มโต๊ะ</div>
        </div>
      `;
      return;
    }

    gridEl.innerHTML = tables.map((table, i) => {
      const isAvailable = table.status === APP_DATA.TABLE_STATUS.AVAILABLE;
      return `
        <div class="table-card status-${table.status} stagger-${(i % 10) + 1}">
          <div class="table-number">${table.number}</div>
          <div class="table-seats" style="display:inline-flex; align-items:center; gap:4px; justify-content:center; width:100%;">
            <svg class="svg-icon" style="width:12px;height:12px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            ${table.seats} ที่นั่ง
          </div>
          <div class="table-status-label">
            ${isAvailable ? '<span style="display:inline-flex; align-items:center; gap:4px;"><span class="status-dot success" style="width: 8px; height: 8px; border-radius: 50%; background: var(--success); display: inline-block;"></span> ว่าง</span>' : '<span style="display:inline-flex; align-items:center; gap:4px;"><span class="status-dot danger" style="width: 8px; height: 8px; border-radius: 50%; background: var(--danger); display: inline-block;"></span> ใช้งาน</span>'}
          </div>
          
          <div class="table-actions" style="margin-bottom: -5px; margin-top: 10px;">
            ${isAvailable ? `
              <button class="btn btn-primary btn-sm" onclick="AdminApp.handleOpenTableSession('${table.id}')" style="width: 100%; display: flex; justify-content: center; align-items: center; gap: 4px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border: none; font-weight: 600;">
                เปิดโต๊ะ & QR Code
              </button>
            ` : `
              <button class="btn btn-primary btn-sm" onclick="AdminApp.handleShowTableQR('${table.id}')" style="width: 100%; display: flex; justify-content: center; align-items: center; gap: 4px; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); border: none; font-weight: 600;">
                ดู QR Code สั่งอาหาร
              </button>
            `}
          </div>

          <div class="table-actions" style="margin-bottom: -5px;">
            ${isAvailable ? '' : `
              <button class="btn btn-ghost btn-sm" onclick="AdminApp.handleCloseTableSession('${table.id}')" style="width: 100%; justify-content: center; color: var(--danger-color); border: 1px solid var(--danger-color);">
                ปิดโต๊ะ / เช็คบิล
              </button>
            `}
          </div>

          ${isStaff ? '' : `
            <div class="table-actions">
              <button class="btn btn-ghost btn-sm" onclick="AdminApp.openTableModal('${table.id}')" style="flex: 1; justify-content: center; display:inline-flex; align-items:center; gap:4px;"><svg class="svg-icon" style="width: 12px; height: 12px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg> แก้ไข</button>
              <button class="btn btn-danger btn-sm" onclick="AdminApp.deleteTable('${table.id}')" style="flex: 1; justify-content: center; display:inline-flex; align-items:center; gap:4px;"><svg class="svg-icon" style="width: 12px; height: 12px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg> ลบ</button>
            </div>
          `}
        </div>
      `;
    }).join('');
  },

  async handleOpenTableSession(tableId) {
    try {
      this.showToast('กำลังเปิดโต๊ะและสร้าง QR Code...', 'info');
      const result = await Store.openTableSession(tableId);
      this.showToast(`เปิดโต๊ะ ${result.session.tableNumber} เรียบร้อยแล้ว`, 'success');
      this.renderTables();
      
      // แสดง modal QR Code
      this.showTableQRModal(result.session.tableNumber, result.qrCode, result.dynamicUrl);
    } catch (err) {
      console.error(err);
      this.showToast(err.message || 'ไม่สามารถเปิดโต๊ะได้', 'error');
    }
  },

  handleShowTableQR(tableId) {
    const table = Store.getTableById(tableId);
    if (!table) return;

    const sessions = Store.getSessions();
    const session = sessions.find(s => s.tableId === tableId && s.status === 'ACTIVE');
    
    if (session) {
      this.showTableQRModal(table.number, session.qrCode, session.dynamicUrl);
    } else {
      // Fallback กรณีไม่มี session แต่โต๊ะเป็น occupied
      const currentUrl = window.location.href;
      const dynamicUrl = currentUrl.replace('admin.html', `customer.html?table=${table.number}`);
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(dynamicUrl)}`;
      this.showTableQRModal(table.number, qrCodeUrl, dynamicUrl);
    }
  },

  handleCloseTableSession(tableId) {
    const table = Store.getTableById(tableId);
    if (!table) return;

    this.showConfirmModal(
      '🔒 ปิดเซสชันโต๊ะ',
      `ต้องการเคลียร์โต๊ะ ${table.number} กลับเป็นว่างใช่หรือไม่?`,
      'ลิงก์ QR Code เดิมของโต๊ะนี้จะหมดอายุทันที และไม่สามารถใช้สั่งอาหารเพิ่มได้อีก',
      () => {
        Store.updateTable(tableId, { status: APP_DATA.TABLE_STATUS.AVAILABLE });
        Store.expireSessionForTable(table.number);
        this.showToast(`โต๊ะ ${table.number} ปิดเซสชันเรียบร้อยแล้ว`, 'success');
        this.renderTables();
      }
    );
  },

  /* ══════════════════════════════════
     QR Code Management
     ══════════════════════════════════ */
  showTableQRModal(tableNumber, qrCodeUrl, customerUrl) {
    // Create the modal element
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'qrModal';

    modal.innerHTML = `
      <div class="modal qr-modal" style="max-width: 460px;">
        <div class="modal-header">
          <h3>📱 QR Code สำหรับ โต๊ะ ${tableNumber}</h3>
          <button class="btn btn-icon btn-ghost btn-sm" onclick="AdminApp.closeModal('qrModal')">✕</button>
        </div>
        <div class="modal-body" style="text-align: center; padding: var(--space-5);">
          <div class="qr-code-wrapper" style="background: white; padding: var(--space-4); border-radius: var(--radius-lg); display: inline-block; box-shadow: 0 4px 20px rgba(0,0,0,0.06); margin-bottom: var(--space-4); border: 1px solid var(--border-color);">
            <img id="qrImage" src="${qrCodeUrl}" alt="QR Code โต๊ะ ${tableNumber}" style="width: 220px; height: 220px; display: block;" />
          </div>
          
          <div class="form-group" style="text-align: left; margin-bottom: 0;">
            <label class="form-label">ลิงก์สั่งอาหารของโต๊ะนี้</label>
            <div style="display: flex; gap: var(--space-2);">
              <input type="text" class="form-input" id="qrTargetUrl" value="${customerUrl}" style="font-family: monospace; font-size: var(--text-xs); flex: 1;" readonly />
              <button class="btn btn-ghost btn-sm" onclick="AdminApp.regenerateQR('${tableNumber}')" style="white-space: nowrap;">อัปเดต</button>
            </div>
            <p style="font-size: 11px; color: var(--dark-text-dim); margin-top: var(--space-2); line-height: 1.4;">
              💡 ลิงก์นี้ผูกกับรหัส Session ปลอดภัยเฉพาะกลุ่มลูกค้าโต๊ะนี้เท่านั้น หากปิดโต๊ะลิงก์จะหมดอายุทันที
            </p>
          </div>
        </div>
        <div class="modal-footer" style="justify-content: space-between; display: flex; gap: var(--space-2);">
          <button class="btn btn-ghost" onclick="AdminApp.closeModal('qrModal')">ปิด</button>
          <div style="display: flex; gap: var(--space-2);">
            <button class="btn btn-ghost" onclick="AdminApp.downloadQR('${tableNumber}')" style="border: 1px solid var(--border-color); display: flex; align-items: center; gap: 4px;">
              💾 ดาวน์โหลดรูป
            </button>
            <button class="btn btn-primary" onclick="AdminApp.printQR('${tableNumber}')" style="display: flex; align-items: center; gap: 4px;">
              🖨️ พิมพ์ QR Code
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('modalContainer').appendChild(modal);
  },

  regenerateQR(tableNumber) {
    const customUrl = document.getElementById('qrTargetUrl').value;
    if (!customUrl.trim()) {
      this.showToast('กรุณากรอก URL ที่ถูกต้อง', 'error');
      return;
    }
    const qrImage = document.getElementById('qrImage');
    // อัปเดตลิงก์ใหม่ใน QR
    qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(customUrl)}`;
    this.showToast('อัปเดตลิงก์ QR Code แล้ว', 'success');
  },

  printQR(tableNumber) {
    const qrImageSrc = document.getElementById('qrImage').src;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      this.showToast('ไม่สามารถเปิดหน้าต่างพิมพ์ได้ กรุณาปิดการบล็อกป๊อปอัป', 'error');
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>พิมพ์ QR Code โต๊ะ ${tableNumber}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;800&family=Sarabun:wght@400;600;800&display=swap');
            body {
              font-family: 'Outfit', 'Sarabun', sans-serif;
              text-align: center;
              padding: 40px;
              color: #0f172a;
              background-color: #ffffff;
            }
            .qr-card {
              border: 3px dashed #3b82f6;
              padding: 40px 30px;
              border-radius: 24px;
              display: inline-block;
              max-width: 380px;
              box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.1);
            }
            .logo {
              font-size: 54px;
              margin-bottom: 10px;
            }
            .shop-name {
              font-size: 28px;
              font-weight: 800;
              margin: 0;
              color: #1e293b;
              letter-spacing: -0.5px;
            }
            .tagline {
              font-size: 14px;
              color: #64748b;
              margin: 5px 0 25px 0;
            }
            .qr-wrapper {
              background: #f8fafc;
              padding: 20px;
              border-radius: 16px;
              display: inline-block;
              margin-bottom: 25px;
              border: 1px solid #e2e8f0;
            }
            .qr-img {
              width: 220px;
              height: 220px;
              display: block;
            }
            .table-badge {
              background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
              color: #ffffff;
              font-size: 32px;
              font-weight: 800;
              padding: 10px 30px;
              border-radius: 9999px;
              display: inline-block;
              margin-bottom: 15px;
              box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
            }
            .instruction {
              font-size: 15px;
              font-weight: 600;
              color: #475569;
              margin: 10px 0;
            }
            .sub-instruction {
              font-size: 12px;
              color: #94a3b8;
            }
          </style>
        </head>
        <body>
          <div class="qr-card">
            <div class="logo">🐷</div>
            <h1 class="shop-name">ครัวคุณหมู</h1>
            <p class="tagline">อร่อยทุกจาน คุ้มค่าทุกคำ</p>
            <div class="qr-wrapper">
              <img class="qr-img" src="${qrImageSrc}" alt="QR Code">
            </div>
            <div>
              <div class="table-badge">โต๊ะ ${tableNumber}</div>
            </div>
            <p class="instruction">📱 สแกนเพื่อสั่งอาหาร & เรียกพนักงาน</p>
            <p class="sub-instruction">Scan to order food & call staff</p>
          </div>
          <script>
            const img = document.querySelector('.qr-img');
            if (img.complete) {
              window.print();
              window.close();
            } else {
              img.onload = function() {
                window.print();
                window.close();
              };
              img.onerror = function() {
                window.print();
                window.close();
              };
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  },

  async downloadQR(tableNumber) {
    const finalUrl = document.getElementById('qrTargetUrl').value;
    const qrImageSrc = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(finalUrl)}`;
    
    try {
      this.showToast('กำลังดาวน์โหลดรูปภาพ...', 'info');
      const response = await fetch(qrImageSrc);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `table_${tableNumber}_qr.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      this.showToast('ดาวน์โหลดเรียบร้อยแล้ว!', 'success');
    } catch (error) {
      console.error('Download QR failed, using fallback:', error);
      // Fallback: open in new tab
      window.open(qrImageSrc, '_blank');
      this.showToast('เปิดรูปภาพในแท็บใหม่เพื่อบันทึก', 'success');
    }
  },

  openTableModal(tableId = null) {
    this.editingTableId = tableId;
    const table = tableId ? Store.getTableById(tableId) : null;
    const isEdit = !!table;

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'tableModal';
    modal.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3>${isEdit ? '✏️ แก้ไขโต๊ะ' : '✚ เพิ่มโต๊ะใหม่'}</h3>
          <button class="btn btn-icon btn-ghost btn-sm" onclick="AdminApp.closeModal('tableModal')">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">หมายเลขโต๊ะ</label>
            <input type="number" class="form-input" id="tableNumber" value="${isEdit ? table.number : ''}" placeholder="1" min="1">
          </div>
          <div class="form-group">
            <label class="form-label">จำนวนที่นั่ง</label>
            <input type="number" class="form-input" id="tableSeats" value="${isEdit ? table.seats : ''}" placeholder="4" min="1">
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" onclick="AdminApp.closeModal('tableModal')">ยกเลิก</button>
          <button class="btn btn-primary" onclick="AdminApp.saveTable()">
            ${isEdit ? '💾 บันทึก' : '✚ เพิ่มโต๊ะ'}
          </button>
        </div>
      </div>
    `;

    document.getElementById('modalContainer').appendChild(modal);
  },

  saveTable() {
    const number = parseInt(document.getElementById('tableNumber').value);
    const seats = parseInt(document.getElementById('tableSeats').value);

    if (!number || number <= 0) { this.showToast('กรุณาระบุหมายเลขโต๊ะ', 'error'); return; }
    if (!seats || seats <= 0) { this.showToast('กรุณาระบุจำนวนที่นั่ง', 'error'); return; }

    // Check duplicate
    const existing = Store.getTables().find(t => t.number === number && (!this.editingTableId || t.id !== this.editingTableId));
    if (existing) { this.showToast('หมายเลขโต๊ะซ้ำ', 'error'); return; }

    if (this.editingTableId) {
      Store.updateTable(this.editingTableId, { number, seats });
      this.showToast('บันทึกโต๊ะเรียบร้อยแล้ว', 'success');
    } else {
      Store.addTable({ number, seats });
      this.showToast('เพิ่มโต๊ะเรียบร้อยแล้ว', 'success');
    }

    this.closeModal('tableModal');
    this.editingTableId = null;
  },

  deleteTable(id) {
    const table = Store.getTableById(id);
    if (!table) return;
    this.showConfirmModal(
      '🗑️ ลบโต๊ะ',
      `ต้องการลบโต๊ะ ${table.number} หรือไม่?`,
      'การลบจะไม่สามารถกู้คืนได้',
      () => {
        Store.deleteTable(id);
        this.showToast('ลบโต๊ะเรียบร้อยแล้ว', 'success');
      }
    );
  },

  /* ══════════════════════════════════
     Notifications
     ══════════════════════════════════ */
  renderNotifications() {
    const notifications = Store.getNotifications();
    const listEl = document.getElementById('notificationList');

    if (notifications.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">
            <svg class="svg-icon" style="width: 48px; height: 48px; stroke: var(--gray-500); fill: none; margin: 0 auto;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
          </div>
          <div class="empty-state-title">ไม่มีการแจ้งเตือน</div>
          <div class="empty-state-text">การแจ้งเตือนจะปรากฏเมื่อมีออเดอร์ใหม่หรือลูกค้าเรียก</div>
        </div>
      `;
      return;
    }

    const typeIcons = {
      new_order: `<svg class="svg-icon" style="width: 16px; height: 16px; stroke: var(--primary); fill:none;" viewBox="0 0 24 24" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
      call_staff: `<svg class="svg-icon" style="width: 16px; height: 16px; stroke: var(--info); fill:none;" viewBox="0 0 24 24" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
      request_bill: `<svg class="svg-icon" style="width: 16px; height: 16px; stroke: var(--success); fill:none;" viewBox="0 0 24 24" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="16" y1="2" x2="16" y2="4"/><line x1="8" y1="2" x2="8" y2="4"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    };

    listEl.innerHTML = notifications.map((notif, i) => `
      <div class="notification-card ${notif.isRead ? '' : 'unread'} stagger-${(i % 10) + 1}" onclick="AdminApp.markNotifRead('${notif.id}')">
        <div class="notification-icon">${typeIcons[notif.type] || '<svg class="svg-icon" style="width:16px;height:16px;stroke:currentColor;fill:none;" viewBox="0 0 24 24" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>'}</div>
        <div class="notification-body">
          <div class="notification-message">${notif.message}</div>
          <div class="notification-time">${this.timeAgo(notif.createdAt)}</div>
        </div>
        ${!notif.isRead ? '<div class="notification-dot"></div>' : ''}
      </div>
    `).join('');
  },

  markNotifRead(id) {
    Store.markNotificationRead(id);
  },

  markAllRead() {
    Store.markAllNotificationsRead();
    this.showToast('อ่านการแจ้งเตือนทั้งหมดแล้ว', 'success');
  },

  clearAllNotifications() {
    this.showConfirmModal(
      'ล้างการแจ้งเตือน',
      'ต้องการล้างการแจ้งเตือนทั้งหมดหรือไม่?',
      'การแจ้งเตือนจะถูกลบทั้งหมด',
      () => {
        Store.clearNotifications();
        this.showToast('ล้างการแจ้งเตือนทั้งหมดแล้ว', 'success');
      }
    );
  },

  updateNotificationBadge() {
    const count = Store.getUnreadNotifications().length;
    const badge = document.getElementById('notifBadge');
    if (badge) {
      badge.textContent = count;
      badge.classList.toggle('hidden', count === 0);
    }
  },

  /* ══════════════════════════════════
     Sales Report
     ══════════════════════════════════ */
  renderReports() {
    const stats = Store.getTodayStats();
    const topItems = Store.getTopSellingItems(8);
    const todayOrders = Store.getTodayOrders().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const avgOrder = stats.totalOrders > 0 ? Math.round(stats.totalRevenue / stats.completedOrders) || 0 : 0;

    // Summary stats
    document.getElementById('reportStats').innerHTML = `
      <div class="report-stat-card">
        <div class="report-stat-value">${this.formatPrice(stats.totalRevenue)}</div>
        <div class="report-stat-label">ยอดขายรวมวันนี้</div>
      </div>
      <div class="report-stat-card">
        <div class="report-stat-value">${stats.totalOrders}</div>
        <div class="report-stat-label">จำนวนออเดอร์</div>
      </div>
      <div class="report-stat-card">
        <div class="report-stat-value">${this.formatPrice(avgOrder)}</div>
        <div class="report-stat-label">ค่าเฉลี่ยต่อออเดอร์</div>
      </div>
    `;

    // Bar chart
    const maxCount = topItems.length > 0 ? topItems[0].orderCount : 1;
    document.getElementById('reportChart').innerHTML = topItems.length > 0 ? `
      <div class="chart-section">
        <div class="chart-title"><svg class="svg-icon" style="width:16px;height:16px;fill:var(--warning);stroke:none;display:inline-block;vertical-align:middle;margin-top:-2px;margin-right:6px;" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>เมนูขายดี</div>
        <div class="bar-chart">
          ${topItems.map(item => `
            <div class="bar-row">
              <div class="bar-label">${item.emoji} ${item.name}</div>
              <div class="bar-track">
                <div class="bar-fill" style="width: ${Math.max((item.orderCount / maxCount) * 100, 8)}%;">
                  <span class="bar-value">${item.orderCount}</span>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    // Order history table
    document.getElementById('reportTable').innerHTML = `
      <div class="report-table-wrapper">
        <div class="report-table-header"><svg class="svg-icon" style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;display:inline-block;vertical-align:middle;margin-top:-2px;margin-right:6px;" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>ประวัติออเดอร์วันนี้</div>
        ${todayOrders.length === 0 ? `
          <div class="empty-state" style="padding: var(--space-8);">
            <div class="empty-state-icon"><svg class="svg-icon" style="width:48px;height:48px;stroke:var(--gray-500);fill:none;margin:0 auto;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg></div>
            <div class="empty-state-title">ยังไม่มีออเดอร์วันนี้</div>
          </div>
        ` : `
          <table class="report-table">
            <thead>
              <tr>
                <th>เวลา</th>
                <th>ออเดอร์</th>
                <th>โต๊ะ</th>
                <th>รายการ</th>
                <th>ยอดรวม</th>
                <th>สถานะ</th>
              </tr>
            </thead>
            <tbody>
              ${todayOrders.map(order => `
                <tr>
                  <td>${new Date(order.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td><strong>#${order.id.slice(-6).toUpperCase()}</strong></td>
                  <td>โต๊ะ ${order.tableNumber}</td>
                  <td>${order.items.map(i => `${i.emoji} ${i.name} ×${i.quantity}`).join(', ')}</td>
                  <td><strong>${this.formatPrice(order.totalPrice)}</strong></td>
                  <td><span class="badge badge-${order.status} badge-sm">${APP_DATA.STATUS_LABELS[order.status]}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `}
      </div>
    `;
  },

  /* ══════════════════════════════════
     Helpers
     ══════════════════════════════════ */
  formatPrice(price) {
    return '฿' + price.toLocaleString();
  },

  timeAgo(dateString) {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 30) return 'เมื่อสักครู่';
    if (diffSec < 60) return `เมื่อ ${diffSec} วินาทีที่แล้ว`;
    if (diffMin < 60) return `เมื่อ ${diffMin} นาทีที่แล้ว`;
    if (diffHour < 24) return `เมื่อ ${diffHour} ชั่วโมงที่แล้ว`;
    return `เมื่อ ${diffDay} วันที่แล้ว`;
  },

  /* ══════════════════════════════════
     Toast
     ══════════════════════════════════ */
  showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const icons = { success: '<span style="color:var(--success);">•</span>', error: '<span style="color:var(--danger);">•</span>', warning: '<span style="color:var(--warning);">•</span>', info: '<span style="color:var(--info);">•</span>' };
    toast.innerHTML = `<span>${icons[type] || ''}</span><span>${message}</span>`;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  /* ══════════════════════════════════
     Modal Helpers
     ══════════════════════════════════ */
  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('closing');
    setTimeout(() => modal.remove(), 250);
  },

  showConfirmModal(title, text, subtext, onConfirm, confirmText = 'ยืนยันลบ') {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'confirmModal';
    modal.innerHTML = `
      <div class="modal" style="max-width: 400px;">
        <div class="confirm-modal-body">
          <div class="confirm-icon"><svg class="svg-icon" style="width:36px;height:36px;stroke:var(--warning);fill:none;" viewBox="0 0 24 24" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg></div>
          <div class="confirm-text">${text}</div>
          <div class="confirm-subtext">${subtext}</div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" onclick="AdminApp.closeModal('confirmModal')">ยกเลิก</button>
          <button class="btn btn-danger" id="confirmBtn">${confirmText}</button>
        </div>
      </div>
    `;

    document.getElementById('modalContainer').appendChild(modal);

    document.getElementById('confirmBtn').addEventListener('click', () => {
      onConfirm();
      this.closeModal('confirmModal');
    });
  },

  /* ══════════════════════════════════
     Reset Data
     ══════════════════════════════════ */
  confirmResetData() {
    this.showConfirmModal(
      'รีเซ็ตข้อมูล',
      'ต้องการรีเซ็ตข้อมูลทั้งหมดหรือไม่?',
      'ข้อมูลทั้งหมดจะถูกรีเซ็ตกลับเป็นค่าเริ่มต้น',
      () => {
        Store.resetData();
        this.showToast('รีเซ็ตข้อมูลเรียบร้อยแล้ว', 'success');
        this.showSection('dashboard');
      },
      'ยืนยันรีเซ็ต'
    );
  },
};

/* ══════════════════════════════════
   Boot
   ══════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  AdminApp.init();
});
