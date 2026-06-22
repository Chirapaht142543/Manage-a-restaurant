/**
 * Store — State Management + localStorage Persistence
 * ใช้ localStorage เป็น database จำลอง พร้อม cross-tab sync
 */
const Store = {
  _listeners: {},
  _pollInterval: null,
  _lastSnapshot: '',

  /* ══════════════════════════════════
     Initialization
     ══════════════════════════════════ */
  init() {
    const initialized = localStorage.getItem(APP_DATA.KEYS.INITIALIZED);
    if (!initialized) {
      this._seed();
    }
    // Cross-tab sync via storage event
    window.addEventListener('storage', (e) => {
      if (Object.values(APP_DATA.KEYS).includes(e.key)) {
        this._emit('sync', { key: e.key });
      }
    });
    // Also poll for same-tab changes (storage event doesn't fire for same tab)
    this._startPolling();
  },

  _seed() {
    localStorage.setItem(APP_DATA.KEYS.CATEGORIES,    JSON.stringify(APP_DATA.DEFAULT_CATEGORIES));
    localStorage.setItem(APP_DATA.KEYS.MENU_ITEMS,    JSON.stringify(APP_DATA.DEFAULT_MENU_ITEMS));
    localStorage.setItem(APP_DATA.KEYS.TABLES,         JSON.stringify(APP_DATA.DEFAULT_TABLES));
    localStorage.setItem(APP_DATA.KEYS.ORDERS,         JSON.stringify([]));
    localStorage.setItem(APP_DATA.KEYS.NOTIFICATIONS,  JSON.stringify([]));
    localStorage.setItem(APP_DATA.KEYS.INITIALIZED,    'true');
  },

  _startPolling() {
    this._lastSnapshot = this._getSnapshot();
    this._pollInterval = setInterval(() => {
      const current = this._getSnapshot();
      if (current !== this._lastSnapshot) {
        this._lastSnapshot = current;
        this._emit('sync', { key: 'poll' });
      }
    }, 1000);
  },

  _getSnapshot() {
    return [
      localStorage.getItem(APP_DATA.KEYS.ORDERS),
      localStorage.getItem(APP_DATA.KEYS.NOTIFICATIONS),
      localStorage.getItem(APP_DATA.KEYS.TABLES),
      localStorage.getItem(APP_DATA.KEYS.MENU_ITEMS),
      localStorage.getItem(APP_DATA.KEYS.CATEGORIES),
    ].join('|');
  },

  /* ══════════════════════════════════
     Event Emitter
     ══════════════════════════════════ */
  on(event, callback) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(callback);
  },

  off(event, callback) {
    if (!this._listeners[event]) return;
    this._listeners[event] = this._listeners[event].filter(cb => cb !== callback);
  },

  _emit(event, data) {
    if (!this._listeners[event]) return;
    this._listeners[event].forEach(cb => cb(data));
  },

  /* ══════════════════════════════════
     Generic CRUD Helpers
     ══════════════════════════════════ */
  _getAll(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  _setAll(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
    this._emit('data-change', { key });
  },

  _getById(key, id) {
    return this._getAll(key).find(item => item.id === id) || null;
  },

  _add(key, item) {
    const items = this._getAll(key);
    items.push(item);
    this._setAll(key, items);
    return item;
  },

  _update(key, id, updates) {
    const items = this._getAll(key);
    const index = items.findIndex(item => item.id === id);
    if (index === -1) return null;
    items[index] = { ...items[index], ...updates };
    this._setAll(key, items);
    return items[index];
  },

  _remove(key, id) {
    const items = this._getAll(key);
    this._setAll(key, items.filter(item => item.id !== id));
  },

  /* ══════════════════════════════════
     Categories
     ══════════════════════════════════ */
  getCategories() {
    return this._getAll(APP_DATA.KEYS.CATEGORIES).sort((a, b) => a.order - b.order);
  },

  getCategoryById(id) {
    return this._getById(APP_DATA.KEYS.CATEGORIES, id);
  },

  addCategory(category) {
    const categories = this.getCategories();
    const maxOrder = categories.length > 0 ? Math.max(...categories.map(c => c.order)) : 0;
    return this._add(APP_DATA.KEYS.CATEGORIES, {
      ...category,
      id: 'cat-' + Date.now(),
      order: maxOrder + 1,
    });
  },

  updateCategory(id, updates) {
    return this._update(APP_DATA.KEYS.CATEGORIES, id, updates);
  },

  deleteCategory(id) {
    // Also delete all menu items in this category
    const items = this.getMenuItems().filter(i => i.categoryId === id);
    items.forEach(item => this.deleteMenuItem(item.id));
    this._remove(APP_DATA.KEYS.CATEGORIES, id);
  },

  /* ══════════════════════════════════
     Menu Items
     ══════════════════════════════════ */
  getMenuItems() {
    return this._getAll(APP_DATA.KEYS.MENU_ITEMS);
  },

  getMenuItemById(id) {
    return this._getById(APP_DATA.KEYS.MENU_ITEMS, id);
  },

  getMenuItemsByCategory(categoryId) {
    return this.getMenuItems().filter(item => item.categoryId === categoryId);
  },

  getAvailableMenuItems() {
    return this.getMenuItems().filter(item => item.isAvailable);
  },

  getRecommendedMenuItems() {
    return this.getMenuItems().filter(item => item.isRecommended && item.isAvailable);
  },

  getPopularMenuItems(limit = 6) {
    return this.getAvailableMenuItems()
      .sort((a, b) => (b.orderCount || 0) - (a.orderCount || 0))
      .slice(0, limit);
  },

  searchMenuItems(query) {
    const q = query.toLowerCase().trim();
    if (!q) return this.getAvailableMenuItems();
    return this.getAvailableMenuItems().filter(item =>
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    );
  },

  addMenuItem(item) {
    return this._add(APP_DATA.KEYS.MENU_ITEMS, {
      ...item,
      id: 'menu-' + Date.now(),
      orderCount: 0,
      isAvailable: item.isAvailable !== false,
      isRecommended: item.isRecommended || false,
    });
  },

  updateMenuItem(id, updates) {
    return this._update(APP_DATA.KEYS.MENU_ITEMS, id, updates);
  },

  deleteMenuItem(id) {
    this._remove(APP_DATA.KEYS.MENU_ITEMS, id);
  },

  toggleMenuAvailability(id) {
    const item = this.getMenuItemById(id);
    if (item) return this.updateMenuItem(id, { isAvailable: !item.isAvailable });
    return null;
  },

  toggleMenuRecommended(id) {
    const item = this.getMenuItemById(id);
    if (item) return this.updateMenuItem(id, { isRecommended: !item.isRecommended });
    return null;
  },

  /* ══════════════════════════════════
     Tables
     ══════════════════════════════════ */
  getTables() {
    return this._getAll(APP_DATA.KEYS.TABLES).sort((a, b) => a.number - b.number);
  },

  getTableById(id) {
    return this._getById(APP_DATA.KEYS.TABLES, id);
  },

  getTableByNumber(number) {
    return this.getTables().find(t => t.number === number) || null;
  },

  updateTable(id, updates) {
    return this._update(APP_DATA.KEYS.TABLES, id, updates);
  },

  addTable(table) {
    return this._add(APP_DATA.KEYS.TABLES, {
      ...table,
      id: 'table-' + Date.now(),
      status: APP_DATA.TABLE_STATUS.AVAILABLE,
    });
  },

  deleteTable(id) {
    this._remove(APP_DATA.KEYS.TABLES, id);
  },

  /* ══════════════════════════════════
     Orders
     ══════════════════════════════════ */
  getOrders() {
    return this._getAll(APP_DATA.KEYS.ORDERS);
  },

  getOrderById(id) {
    return this._getById(APP_DATA.KEYS.ORDERS, id);
  },

  getOrdersByTable(tableNumber) {
    return this.getOrders().filter(
      o => o.tableNumber === tableNumber &&
           !['completed', 'cancelled'].includes(o.status)
    );
  },

  getActiveOrders() {
    return this.getOrders()
      .filter(o => !['completed', 'cancelled'].includes(o.status))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getPendingOrders() {
    return this.getOrders()
      .filter(o => o.status === APP_DATA.ORDER_STATUS.PENDING)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  },

  getTodayOrders() {
    const today = new Date().toDateString();
    return this.getOrders().filter(o => new Date(o.createdAt).toDateString() === today);
  },

  getAllOrdersForTable(tableNumber) {
    return this.getOrders()
      .filter(o => o.tableNumber === tableNumber && o.status !== 'cancelled')
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  },

  createOrder(tableNumber, items) {
    const order = {
      id: 'order-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      tableNumber: Number(tableNumber),
      items: items.map(item => ({
        menuItemId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        note: item.note || '',
        emoji: item.emoji || '🍽️',
      })),
      status: APP_DATA.ORDER_STATUS.PENDING,
      totalPrice: items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this._add(APP_DATA.KEYS.ORDERS, order);

    // Mark table as occupied
    const table = this.getTableByNumber(Number(tableNumber));
    if (table) {
      this.updateTable(table.id, { status: APP_DATA.TABLE_STATUS.OCCUPIED });
    }

    // Increment order count for each menu item
    items.forEach(item => {
      const menuItem = this.getMenuItemById(item.id);
      if (menuItem) {
        this.updateMenuItem(item.id, {
          orderCount: (menuItem.orderCount || 0) + item.quantity,
        });
      }
    });

    // Create notification for the restaurant
    this.addNotification({
      type: APP_DATA.NOTIFICATION_TYPES.NEW_ORDER,
      tableNumber: Number(tableNumber),
      message: `โต๊ะ ${tableNumber} สั่งอาหาร ${items.length} รายการ`,
      orderId: order.id,
    });

    return order;
  },

  updateOrderStatus(orderId, status) {
    const order = this._update(APP_DATA.KEYS.ORDERS, orderId, {
      status,
      updatedAt: new Date().toISOString(),
    });

    if (status === APP_DATA.ORDER_STATUS.COMPLETED && order) {
      const remaining = this.getOrdersByTable(order.tableNumber);
      if (remaining.length === 0) {
        const table = this.getTableByNumber(order.tableNumber);
        if (table) {
          this.updateTable(table.id, { status: APP_DATA.TABLE_STATUS.AVAILABLE });
        }
      }
    }

    return order;
  },

  /* ══════════════════════════════════
     Notifications
     ══════════════════════════════════ */
  getNotifications() {
    return this._getAll(APP_DATA.KEYS.NOTIFICATIONS)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getUnreadNotifications() {
    return this.getNotifications().filter(n => !n.isRead);
  },

  addNotification(notification) {
    return this._add(APP_DATA.KEYS.NOTIFICATIONS, {
      ...notification,
      id: 'notif-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  },

  markNotificationRead(id) {
    return this._update(APP_DATA.KEYS.NOTIFICATIONS, id, { isRead: true });
  },

  markAllNotificationsRead() {
    const notifications = this.getNotifications().map(n => ({ ...n, isRead: true }));
    this._setAll(APP_DATA.KEYS.NOTIFICATIONS, notifications);
  },

  clearNotifications() {
    this._setAll(APP_DATA.KEYS.NOTIFICATIONS, []);
  },

  /* ══════════════════════════════════
     Bill / Receipt
     ══════════════════════════════════ */
  getBillForTable(tableNumber) {
    const orders = this.getOrders().filter(
      o => o.tableNumber === Number(tableNumber) && o.status !== 'cancelled'
    );

    // Merge items from all orders
    const mergedItems = [];
    orders.forEach(order => {
      order.items.forEach(item => {
        const existing = mergedItems.find(
          i => i.menuItemId === item.menuItemId && i.note === item.note
        );
        if (existing) {
          existing.quantity += item.quantity;
        } else {
          mergedItems.push({ ...item });
        }
      });
    });

    const totalPrice = mergedItems.reduce(
      (sum, item) => sum + item.price * item.quantity, 0
    );

    return { tableNumber, items: mergedItems, totalPrice, orderCount: orders.length };
  },

  /* ══════════════════════════════════
     Statistics / Dashboard
     ══════════════════════════════════ */
  getTodayStats() {
    const todayOrders = this.getTodayOrders();
    const doneStatuses = ['completed', 'served'];
    const completedOrders = todayOrders.filter(o => doneStatuses.includes(o.status));
    const totalRevenue = completedOrders.reduce((sum, o) => sum + o.totalPrice, 0);
    const pendingRevenue = todayOrders
      .filter(o => !['completed', 'cancelled'].includes(o.status))
      .reduce((sum, o) => sum + o.totalPrice, 0);
    const tables = this.getTables();

    return {
      totalOrders:    todayOrders.length,
      completedOrders: completedOrders.length,
      activeOrders:   todayOrders.filter(o => !['completed', 'cancelled'].includes(o.status)).length,
      pendingOrders:  todayOrders.filter(o => o.status === 'pending').length,
      totalRevenue,
      pendingRevenue,
      occupiedTables: tables.filter(t => t.status === 'occupied').length,
      totalTables:    tables.length,
    };
  },

  getTopSellingItems(limit = 5) {
    return this.getMenuItems()
      .filter(item => (item.orderCount || 0) > 0)
      .sort((a, b) => (b.orderCount || 0) - (a.orderCount || 0))
      .slice(0, limit);
  },

  /* ══════════════════════════════════
     Reset
     ══════════════════════════════════ */
  resetData() {
    Object.values(APP_DATA.KEYS).forEach(key => localStorage.removeItem(key));
    this._seed();
    this._emit('data-change', { key: 'all' });
    this._emit('sync', { key: 'all' });
  },
};
