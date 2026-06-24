import os

file_path = r"c:\Users\TD-PC23\Desktop\ระบบสั่งอาหารในร้านอาหาร\js\admin-app.js"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace("\r\n", "\n")

# 1. Replace Stat Cards Grid
start_stats = content.find("    statsGrid.innerHTML = `")
end_stats = content.find("    // Animate numbers")
if start_stats == -1 or end_stats == -1:
    print("ERROR: stats grid anchors not found!")
    exit(1)

stats_replacement = """    statsGrid.innerHTML = `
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
    `;"""

content = content[:start_stats] + stats_replacement + "\n\n" + content[end_stats:]
print("Success: replaced stat cards")


# 2. Replace Filter Tabs (renderOrders)
start_tabs = content.find("    tabsEl.innerHTML = `")
end_tabs = content.find("    // Filter orders")
if start_tabs == -1 or end_tabs == -1:
    print("ERROR: tabs anchors not found!")
    exit(1)

tabs_replacement = """    tabsEl.innerHTML = `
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
    `;"""

content = content[:start_tabs] + tabs_replacement + "\n\n" + content[end_tabs:]
print("Success: replaced order tabs")


# 3. Replace Empty State in renderOrders
orders_empty_target = """        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">📭</div>
          <div class="empty-state-title">ไม่มีออเดอร์</div>
          <div class="empty-state-text">${filterStatus ? 'ไม่พบออเดอร์ในสถานะนี้' : 'ยังไม่มีออเดอร์วันนี้'}</div>
        </div>"""

orders_empty_replacement = """        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">
            <svg class="svg-icon" style="width: 48px; height: 48px; stroke: var(--gray-500); fill: none; margin: 0 auto;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9l5 5z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M16 13H8M16 17H8M10 9H8"/></svg>
          </div>
          <div class="empty-state-title">ไม่มีออเดอร์</div>
          <div class="empty-state-text">${filterStatus ? 'ไม่พบออเดอร์ในสถานะนี้' : 'ยังไม่มีออเดอร์วันนี้'}</div>
        </div>"""

if orders_empty_target not in content:
    print("ERROR: orders empty target not found!")
    exit(1)
content = content.replace(orders_empty_target, orders_empty_replacement)
print("Success: replaced orders empty state")


# 4. Replace Empty State in renderMenu
menu_empty_target = """        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">🍽️</div>
          <div class="empty-state-title">ยังไม่มีเมนู</div>
          <div class="empty-state-text">คลิก "เพิ่มเมนู" เพื่อเริ่มเพิ่มเมนูอาหาร</div>
        </div>"""

menu_empty_replacement = """        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">
            <svg class="svg-icon" style="width: 48px; height: 48px; stroke: var(--gray-500); fill: none; margin: 0 auto;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <div class="empty-state-title">ยังไม่มีเมนู</div>
          <div class="empty-state-text">คลิก "เพิ่มเมนู" เพื่อเริ่มเพิ่มเมนูอาหาร</div>
        </div>"""

if menu_empty_target not in content:
    print("ERROR: menu empty target not found!")
    exit(1)
content = content.replace(menu_empty_target, menu_empty_replacement)
print("Success: replaced menu empty state")


# 5. Replace Recommended star badge inside renderMenu
rec_badge_target = """${item.isRecommended ? '<span class="recommended-badge">⭐ แนะนำ</span>' : ''}"""
rec_badge_replacement = """${item.isRecommended ? '<span class="recommended-badge" style="display:inline-flex;align-items:center;gap:4px;"><svg class="svg-icon" style="width:10px;height:10px;fill:currentColor;stroke:none;" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> แนะนำ</span>' : ''}"""
if rec_badge_target not in content:
    print("ERROR: menu card recommended badge target not found!")
    exit(1)
content = content.replace(rec_badge_target, rec_badge_replacement)
print("Success: replaced menu card recommended badge")


# 6. Replace Menu actions pencil and trash
menu_actions_target = """          <button class="btn btn-ghost btn-sm" onclick="AdminApp.openMenuModal('${item.id}')">✏️ แก้ไข</button>
          <button class="btn btn-danger btn-sm" onclick="AdminApp.deleteMenuItem('${item.id}')">🗑️ ลบ</button>"""

menu_actions_replacement = """          <button class="btn btn-ghost btn-sm" onclick="AdminApp.openMenuModal('${item.id}')" style="display:inline-flex; align-items:center; gap:4px;"><svg class="svg-icon" style="width: 12px; height: 12px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg> แก้ไข</button>
          <button class="btn btn-danger btn-sm" onclick="AdminApp.deleteMenuItem('${item.id}')" style="display:inline-flex; align-items:center; gap:4px;"><svg class="svg-icon" style="width: 12px; height: 12px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg> ลบ</button>"""

if menu_actions_target not in content:
    print("ERROR: menu card actions target not found!")
    exit(1)
content = content.replace(menu_actions_target, menu_actions_replacement)
print("Success: replaced menu card actions")


# 7. Replace Menu modal button and toggle labels
modal_rec_label = """<span class="toggle-field-label">⭐ เมนูแนะนำ</span>"""
modal_rec_repl = """<span class="toggle-field-label" style="display:inline-flex; align-items:center; gap:4px;"><svg class="svg-icon" style="width: 12px; height: 12px; fill: var(--warning); stroke: none;" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> เมนูแนะนำ</span>"""
if modal_rec_label not in content:
    print("ERROR: modal recommended label not found!")
    exit(1)
content = content.replace(modal_rec_label, modal_rec_repl)

modal_av_label = """<span class="toggle-field-label">🟢 เปิดขาย</span>"""
modal_av_repl = """<span class="toggle-field-label" style="display:inline-flex; align-items:center; gap:4px;"><span class="status-dot success" style="width: 8px; height: 8px; border-radius: 50%; background: var(--success); display: inline-block;"></span> เปิดขาย</span>"""
if modal_av_label not in content:
    print("ERROR: modal available label not found!")
    exit(1)
content = content.replace(modal_av_label, modal_av_repl)

modal_save_target = """            ${isEdit ? '💾 บันทึก' : '✚ เพิ่มเมนู'}"""
modal_save_repl = """            ${isEdit ? '<svg class="svg-icon" style="width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;vertical-align:middle;margin-top:-2px;margin-right:4px;" viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"></polyline></svg>บันทึก' : '<svg class="svg-icon" style="width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;vertical-align:middle;margin-top:-2px;margin-right:4px;" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"></line></svg>เพิ่มเมนู' }"""
if modal_save_target not in content:
    print("ERROR: modal save button target not found!")
    exit(1)
content = content.replace(modal_save_target, modal_save_repl)
print("Success: replaced menu modal controls")


# 8. Tables rendering Replacement
start_tables_fn = content.find("  renderTables() {")
end_tables_fn = content.find("  async handleOpenTableSession(tableId) {")
if start_tables_fn == -1 or end_tables_fn == -1:
    print("ERROR: renderTables function anchors not found!")
    exit(1)

tables_fn_repl = """  renderTables() {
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
  },"""

content = content[:start_tables_fn] + tables_fn_repl + "\n\n" + content[end_tables_fn:]
print("Success: replaced renderTables function")


# 9. Replace Notifications rendering function
start_notif_fn = content.find("  renderNotifications() {")
end_notif_fn = content.find("  markNotifRead(id) {")
if start_notif_fn == -1 or end_notif_fn == -1:
    print("ERROR: renderNotifications anchors not found!")
    exit(1)

notif_fn_repl = """  renderNotifications() {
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
  },"""

content = content[:start_notif_fn] + notif_fn_repl + "\n\n" + content[end_notif_fn:]
print("Success: replaced renderNotifications function")


# 10. Replace clear all notifications title and other minor titles
notif_clear_title = "'🗑️ ล้างการแจ้งเตือน'"
notif_clear_repl = "'ล้างการแจ้งเตือน'"
if notif_clear_title in content:
    content = content.replace(notif_clear_title, notif_clear_repl)

report_title_1 = '<div class="chart-title">🏆 เมนูขายดี</div>'
report_repl_1 = '<div class="chart-title"><svg class="svg-icon" style="width:16px;height:16px;fill:var(--warning);stroke:none;display:inline-block;vertical-align:middle;margin-top:-2px;margin-right:6px;" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>เมนูขายดี</div>'
if report_title_1 in content:
    content = content.replace(report_title_1, report_repl_1)

report_title_2 = '<div class="report-table-header">📋 ประวัติออเดอร์วันนี้</div>'
report_repl_2 = '<div class="report-table-header"><svg class="svg-icon" style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;display:inline-block;vertical-align:middle;margin-top:-2px;margin-right:6px;" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>ประวัติออเดอร์วันนี้</div>'
if report_title_2 in content:
    content = content.replace(report_title_2, report_repl_2)

report_empty_icon = '<div class="empty-state-icon">📊</div>'
report_empty_repl = '<div class="empty-state-icon"><svg class="svg-icon" style="width:48px;height:48px;stroke:var(--gray-500);fill:none;margin:0 auto;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg></div>'
if report_empty_icon in content:
    content = content.replace(report_empty_icon, report_empty_repl)

icons_def = "const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };"
icons_repl = "const icons = { success: '<span style=\"color:var(--success);\">•</span>', error: '<span style=\"color:var(--danger);\">•</span>', warning: '<span style=\"color:var(--warning);\">•</span>', info: '<span style=\"color:var(--info);\">•</span>' };"
if icons_def in content:
    content = content.replace(icons_def, icons_repl)

confirm_def = '<div class="confirm-icon">⚠️</div>'
confirm_repl = '<div class="confirm-icon"><svg class="svg-icon" style="width:36px;height:36px;stroke:var(--warning);fill:none;" viewBox="0 0 24 24" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg></div>'
if confirm_def in content:
    content = content.replace(confirm_def, confirm_repl)

reset_btn_target = "'🔄 รีเซ็ตข้อมูล'"
reset_btn_repl = "'รีเซ็ตข้อมูล'"
if reset_btn_target in content:
    content = content.replace(reset_btn_target, reset_btn_repl)

print("Success: replaced all minor titles and dialog icons")

# Write back
with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Patch admin-app.js completed successfully!")
