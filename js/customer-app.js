/**
 * Customer App Logic — ครัวคุณหมู
 * Restaurant Food Ordering System — Customer Interface
 */
const CustomerApp = {
  currentView: 'tableSelect',
  selectedTable: null,
  activeCategoryId: 'all',
  searchQuery: '',
  cart: [], // [{ id, name, price, quantity, note, emoji, categoryId }]

  init() {
    Store.init();

    // Check if table is already stored in sessionStorage
    const storedTable = sessionStorage.getItem('resto_selected_table');
    if (storedTable) {
      this.selectedTable = Number(storedTable);
      document.getElementById('tableBadgeText').textContent = `โต๊ะ ${this.selectedTable}`;
      document.getElementById('orderTableBadgeText').textContent = `โต๊ะ ${this.selectedTable}`;
      this.currentView = 'menu';
    }

    this.showView(this.currentView);
    this.setupEventListeners();

    // Listen for store updates (e.g. status changes from admin, menu availability changes)
    Store.on('sync', (data) => {
      this.handleStoreSync(data);
    });
    Store.on('data-change', (data) => {
      this.handleStoreSync(data);
    });

    // Check if there are active orders for the selected table to show FAB
    this.updateOrderStatusFABVisibility();
  },

  setupEventListeners() {
    // Search input handler
    const searchInput = document.getElementById('searchInput');
    const searchClear = document.getElementById('searchClear');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.trim();
        if (this.searchQuery) {
          searchClear.classList.remove('hidden');
        } else {
          searchClear.classList.add('hidden');
        }
        this.renderMenu(this.activeCategoryId, this.searchQuery);
      });
    }

    if (searchClear) {
      searchClear.addEventListener('click', () => {
        searchInput.value = '';
        this.searchQuery = '';
        searchClear.classList.add('hidden');
        this.renderMenu(this.activeCategoryId, '');
        searchInput.focus();
      });
    }

    // Swipe down to close cart (simple touch gesture)
    const cartSheetContent = document.querySelector('.cart-sheet-content');
    if (cartSheetContent) {
      let startY = 0;
      cartSheetContent.addEventListener('touchstart', (e) => {
        startY = e.touches[0].clientY;
      });

      cartSheetContent.addEventListener('touchend', (e) => {
        const endY = e.changedTouches[0].clientY;
        // If swipe down is more than 80px, close cart
        if (endY - startY > 80) {
          this.closeCart();
        }
      });
    }
  },

  /* ══════════════════════════════════
     View Management
     ══════════════════════════════════ */
  showView(viewName) {
    this.currentView = viewName;
    document.querySelectorAll('.view').forEach(view => {
      view.classList.remove('active');
    });

    if (viewName === 'tableSelect') {
      document.getElementById('tableSelectView').classList.add('active');
      this.renderTables();
    } else if (viewName === 'menu') {
      document.getElementById('menuView').classList.add('active');
      this.renderCategories();
      this.renderRecommended();
      this.renderMenu(this.activeCategoryId, this.searchQuery);
      this.updateCartBadges();
      this.updateOrderStatusFABVisibility();
    } else if (viewName === 'orderStatus') {
      document.getElementById('orderStatusView').classList.add('active');
      this.renderOrderStatus();
    }

    // Scroll to top when changing view
    window.scrollTo(0, 0);
  },

  /* ══════════════════════════════════
     Table Selection
     ══════════════════════════════════ */
  renderTables() {
    const tableGrid = document.getElementById('tableGrid');
    if (!tableGrid) return;

    tableGrid.innerHTML = '';
    const tables = Store.getTables();

    tables.forEach((table, index) => {
      const isOccupied = table.status === APP_DATA.TABLE_STATUS.OCCUPIED;
      // We allow customers to select occupied tables too, in case they are re-joining or ordering more
      // but let's visually show if it's occupied or available.
      const tableCard = document.createElement('div');
      tableCard.className = `table-card ${isOccupied ? 'occupied-style' : ''}`;
      tableCard.style.animationDelay = `${index * 0.05}s`;
      
      tableCard.innerHTML = `
        <div class="table-card-number">${table.number}</div>
        <div class="table-card-label">โต๊ะ</div>
        <div class="table-card-seats">
          <span>👥</span> ${table.seats} ที่นั่ง
        </div>
      `;

      tableCard.addEventListener('click', () => {
        this.selectTable(table.number);
      });

      tableGrid.appendChild(tableCard);
    });
  },

  selectTable(tableNumber) {
    this.selectedTable = tableNumber;
    sessionStorage.setItem('resto_selected_table', tableNumber);
    
    // Update badge text elements
    document.getElementById('tableBadgeText').textContent = `โต๊ะ ${tableNumber}`;
    document.getElementById('orderTableBadgeText').textContent = `โต๊ะ ${tableNumber}`;
    
    this.showToast(`ยินดีต้อนรับสู่โต๊ะ ${tableNumber} ครับ`, 'success');
    this.showView('menu');
  },

  /* ══════════════════════════════════
     Menu / Categories
     ══════════════════════════════════ */
  renderCategories() {
    const categoryFilter = document.getElementById('categoryFilter');
    if (!categoryFilter) return;

    categoryFilter.innerHTML = '';
    const categories = Store.getCategories();

    const CATEGORY_SVGS = {
      all: `<svg class="svg-icon" style="width:16px;height:16px;stroke:currentColor;fill:none;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></svg>`,
      'cat-1': `<svg class="svg-icon" style="width:16px;height:16px;stroke:currentColor;fill:none;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,
      'cat-2': `<svg class="svg-icon" style="width:16px;height:16px;stroke:currentColor;fill:none;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"></path></svg>`,
      'cat-3': `<svg class="svg-icon" style="width:16px;height:16px;stroke:currentColor;fill:none;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15.92V18h-2v-.08a6.002 6.002 0 0 1-5-5.92c0-3.31 2.69-6 6-6s6 2.69 6 6a6.002 6.002 0 0 1-5 5.92z"></path></svg>`,
      'cat-4': `<svg class="svg-icon" style="width:16px;height:16px;stroke:currentColor;fill:none;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9zM12 2v4M8 3v3M16 3v3"></path></svg>`,
      'cat-5': `<svg class="svg-icon" style="width:16px;height:16px;stroke:currentColor;fill:none;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 22H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2zM6 9h12M10 3v14"></path></svg>`,
      'cat-6': `<svg class="svg-icon" style="width:16px;height:16px;stroke:currentColor;fill:none;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v2h6V5a3 3 0 0 0-3-3zM5 11h14v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V11zm7-4a5 5 0 0 0-5 5v1h10v-1a5 5 0 0 0-5-5z"></path></svg>`
    };

    // Add 'ทั้งหมด' chip
    const allChip = document.createElement('button');
    allChip.className = `category-chip ${this.activeCategoryId === 'all' ? 'active' : ''}`;
    allChip.innerHTML = `<span class="category-chip-icon">${CATEGORY_SVGS.all}</span> ทั้งหมด`;
    allChip.addEventListener('click', () => this.selectCategory('all'));
    categoryFilter.appendChild(allChip);

    // Render other categories
    categories.forEach(category => {
      const chip = document.createElement('button');
      chip.className = `category-chip ${this.activeCategoryId === category.id ? 'active' : ''}`;
      chip.innerHTML = `<span class="category-chip-icon">${CATEGORY_SVGS[category.id] || category.icon}</span> ${category.name}`;
      chip.addEventListener('click', () => this.selectCategory(category.id));
      categoryFilter.appendChild(chip);
    });
  },

  selectCategory(categoryId) {
    this.activeCategoryId = categoryId;
    this.renderCategories();

    // Show/hide recommended section based on category selection
    const recommendedSection = document.getElementById('recommendedSection');
    if (recommendedSection) {
      if (categoryId === 'all') {
        recommendedSection.classList.remove('hidden');
      } else {
        recommendedSection.classList.add('hidden');
      }
    }

    this.renderMenu(categoryId, this.searchQuery);
  },

  renderRecommended() {
    const recommendedScroll = document.getElementById('recommendedScroll');
    if (!recommendedScroll) return;

    recommendedScroll.innerHTML = '';
    const items = Store.getRecommendedMenuItems();

    if (items.length === 0) {
      document.getElementById('recommendedSection').classList.add('hidden');
      return;
    }

    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'recommended-card';
      
      const gradient = APP_DATA.CATEGORY_GRADIENTS[item.categoryId] || 'var(--primary-glow)';
      
      card.innerHTML = `
        <div class="recommended-badge">
          <svg class="svg-icon" style="width: 10px; height: 10px; fill: currentColor; stroke: none;" viewBox="0 0 24 24">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          แนะนำ
        </div>
        <div class="recommended-card-emoji" style="background: ${gradient}">
          ${item.emoji}
        </div>
        <div class="recommended-card-body">
          <h4 class="recommended-card-name">${item.name}</h4>
          <span class="recommended-card-price">${this.formatPrice(item.price)}</span>
        </div>
      `;

      card.addEventListener('click', () => {
        this.addToCart(item.id);
      });

      recommendedScroll.appendChild(card);
    });
  },

  renderMenu(categoryId = 'all', searchQuery = '') {
    const menuGrid = document.getElementById('menuGrid');
    const menuEmpty = document.getElementById('menuEmpty');
    if (!menuGrid) return;

    menuGrid.innerHTML = '';

    let items = [];
    if (searchQuery) {
      items = Store.searchMenuItems(searchQuery);
      if (categoryId !== 'all') {
        items = items.filter(item => item.categoryId === categoryId);
      }
    } else if (categoryId === 'all') {
      items = Store.getAvailableMenuItems();
    } else {
      items = Store.getMenuItemsByCategory(categoryId).filter(item => item.isAvailable);
    }

    if (items.length === 0) {
      menuGrid.classList.add('hidden');
      menuEmpty.classList.remove('hidden');
      return;
    }

    menuGrid.classList.remove('hidden');
    menuEmpty.classList.add('hidden');

    items.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'menu-card';
      card.style.animationDelay = `${index * 0.05}s`;

      const isInCart = this.cart.find(c => c.id === item.id);
      const gradient = APP_DATA.CATEGORY_GRADIENTS[item.categoryId] || 'var(--primary-glow)';

      card.innerHTML = `
        <div class="menu-card-emoji" style="background: ${gradient}">
          ${item.emoji}
        </div>
        <div class="menu-card-body">
          <h4 class="menu-card-name">${item.name}</h4>
          <p class="menu-card-desc">${item.description || 'ไม่มีคำอธิบาย'}</p>
          <div class="menu-card-footer">
            <span class="menu-card-price">${this.formatPrice(item.price)}</span>
            <button class="menu-card-add ${isInCart ? 'in-cart' : ''}" id="add-btn-${item.id}">
              ${isInCart ? '✓' : '+'}
            </button>
          </div>
        </div>
      `;

      // Set up click for add button
      const addBtn = card.querySelector(`#add-btn-${item.id}`);
      addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.addToCart(item.id);
        
        // Add animation class
        addBtn.classList.add('bounce');
        setTimeout(() => addBtn.classList.remove('bounce'), 400);
      });

      menuGrid.appendChild(card);
    });
  },

  /* ══════════════════════════════════
     Cart Functionality
     ══════════════════════════════════ */
  openCart() {
    const cartSheet = document.getElementById('cartSheet');
    if (cartSheet) {
      cartSheet.classList.add('open');
      this.renderCart();
    }
  },

  closeCart() {
    const cartSheet = document.getElementById('cartSheet');
    if (cartSheet) {
      cartSheet.classList.remove('open');
    }
  },

  addToCart(menuItemId) {
    const menuItem = Store.getMenuItemById(menuItemId);
    if (!menuItem) return;

    const existing = this.cart.find(item => item.id === menuItemId);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.cart.push({
        id: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: 1,
        note: '',
        emoji: menuItem.emoji,
        categoryId: menuItem.categoryId
      });
    }

    this.showToast(`เพิ่ม ${menuItem.name} ลงในตะกร้าแล้ว`, 'success');
    this.updateCartBadges();
    
    // Animate cart badge
    const badge = document.getElementById('cartBadge');
    if (badge) {
      badge.classList.add('pop');
      setTimeout(() => badge.classList.remove('pop'), 300);
    }

    // Refresh menu to show checkmark
    this.renderMenu(this.activeCategoryId, this.searchQuery);
  },

  removeFromCart(menuItemId) {
    this.cart = this.cart.filter(item => item.id !== menuItemId);
    this.updateCartBadges();
    this.renderCart();
    this.renderMenu(this.activeCategoryId, this.searchQuery);
  },

  updateCartQuantity(menuItemId, delta) {
    const existing = this.cart.find(item => item.id === menuItemId);
    if (!existing) return;

    existing.quantity += delta;
    if (existing.quantity <= 0) {
      this.removeFromCart(menuItemId);
    } else {
      this.updateCartBadges();
      this.renderCart();
    }
  },

  updateCartNote(menuItemId, note) {
    const existing = this.cart.find(item => item.id === menuItemId);
    if (existing) {
      existing.note = note;
    }
  },

  updateCartBadges() {
    const totalCount = this.getCartCount();
    const totalPrice = this.getCartTotal();

    const badge = document.getElementById('cartBadge');
    const floatingBar = document.getElementById('floatingCartBar');
    const floatingCount = document.getElementById('floatingCartCount');
    const floatingTotal = document.getElementById('floatingCartTotal');

    if (totalCount > 0) {
      if (badge) {
        badge.textContent = totalCount;
        badge.classList.remove('hidden');
      }
      if (floatingBar) {
        floatingBar.classList.remove('hidden');
        floatingCount.textContent = `${totalCount} รายการ`;
        floatingTotal.textContent = this.formatPrice(totalPrice);
      }
    } else {
      if (badge) badge.classList.add('hidden');
      if (floatingBar) floatingBar.classList.add('hidden');
    }
  },

  renderCart() {
    const cartSheetBody = document.getElementById('cartSheetBody');
    const cartTotalPrice = document.getElementById('cartTotalPrice');
    const cartConfirmBtn = document.getElementById('cartConfirmBtn');

    if (!cartSheetBody) return;

    if (this.cart.length === 0) {
      cartSheetBody.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">
            <svg class="svg-icon" style="width: 48px; height: 48px; stroke: var(--gray-300); fill: none; margin: 0 auto;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
          </div>
          <div class="cart-empty-text">ตะกร้าของคุณยังว่างอยู่</div>
        </div>
      `;
      if (cartTotalPrice) cartTotalPrice.textContent = '฿0';
      if (cartConfirmBtn) cartConfirmBtn.disabled = true;
      return;
    }

    if (cartConfirmBtn) cartConfirmBtn.disabled = false;
    cartSheetBody.innerHTML = '';

    this.cart.forEach(item => {
      const itemRow = document.createElement('div');
      itemRow.className = 'cart-item';
      const gradient = APP_DATA.CATEGORY_GRADIENTS[item.categoryId] || 'var(--primary-glow)';

      itemRow.innerHTML = `
        <div class="cart-item-emoji" style="background: ${gradient}">
          ${item.emoji}
        </div>
        <div class="cart-item-details">
          <h4 class="cart-item-name">${item.name}</h4>
          <div class="cart-item-price">${this.formatPrice(item.price)}</div>
          <input type="text" class="cart-item-note" placeholder="โน้ตพิเศษ (เช่น เผ็ดน้อย, ไม่ใส่ผัก...)" 
            value="${item.note}" onchange="CustomerApp.updateCartNote('${item.id}', this.value)">
        </div>
        <div class="cart-item-actions">
          <span class="cart-item-subtotal">${this.formatPrice(item.price * item.quantity)}</span>
          <div class="cart-quantity-control">
            <button class="cart-qty-btn ${item.quantity === 1 ? 'delete' : ''}" 
              onclick="CustomerApp.updateCartQuantity('${item.id}', -1)">
              ${item.quantity === 1 ? '<svg class="svg-icon" style="width: 12px; height: 12px; stroke: currentColor; fill: none;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>' : '-'}
            </button>
            <span class="cart-qty-value">${item.quantity}</span>
            <button class="cart-qty-btn" onclick="CustomerApp.updateCartQuantity('${item.id}', 1)">+</button>
          </div>
        </div>
      `;

      cartSheetBody.appendChild(itemRow);
    });

    if (cartTotalPrice) {
      cartTotalPrice.textContent = this.formatPrice(this.getCartTotal());
    }
  },

  getCartTotal() {
    return this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },

  getCartCount() {
    return this.cart.reduce((sum, item) => sum + item.quantity, 0);
  },

  /* ══════════════════════════════════
     Order Processing
     ══════════════════════════════════ */
  placeOrder() {
    if (this.cart.length === 0 || !this.selectedTable) return;

    // Send order to store
    Store.createOrder(this.selectedTable, this.cart);

    // Reset local cart state
    this.cart = [];
    this.updateCartBadges();
    this.closeCart();

    this.showToast('ส่งออเดอร์เข้าห้องครัวเรียบร้อยแล้วครับ', 'success');
    this.showView('orderStatus');
  },

  renderOrderStatus() {
    const orderList = document.getElementById('orderList');
    const orderEmpty = document.getElementById('orderEmpty');
    const orderActions = document.getElementById('orderActions');

    if (!orderList) return;

    orderList.innerHTML = '';
    const orders = Store.getAllOrdersForTable(this.selectedTable);

    if (orders.length === 0) {
      orderList.classList.add('hidden');
      orderEmpty.classList.remove('hidden');
      if (orderActions) orderActions.style.display = 'none';
      return;
    }

    orderList.classList.remove('hidden');
    orderEmpty.classList.add('hidden');
    if (orderActions) orderActions.style.display = 'flex';

    orders.forEach((order, index) => {
      const orderCard = document.createElement('div');
      orderCard.className = 'order-card';
      orderCard.style.animationDelay = `${index * 0.1}s`;

      const orderTime = new Date(order.createdAt).toLocaleTimeString('th-TH', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });

      // Timeline logic
      const statuses = ['pending', 'preparing', 'ready', 'served'];
      const currentStatusIndex = statuses.indexOf(order.status);
      
      let timelineHTML = '';
      if (order.status === 'cancelled') {
        timelineHTML = `
          <div class="flex items-center justify-center p-4 text-danger font-semibold" style="gap: 8px;">
            <svg class="svg-icon" style="width: 16px; height: 16px; stroke: var(--danger); fill: none;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
            ออเดอร์นี้ถูกยกเลิก
          </div>
        `;
      } else if (order.status === 'completed') {
        timelineHTML = `
          <div class="flex items-center justify-center p-4 text-success font-semibold" style="gap: 8px;">
            <svg class="svg-icon" style="width: 16px; height: 16px; stroke: var(--success); fill: none;" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            ชำระเงินเรียบร้อยแล้ว ขอบคุณที่ใช้บริการครับ
          </div>
        `;
      } else {
        timelineHTML = `
          <div class="status-timeline">
            <div class="status-step ${currentStatusIndex >= 0 ? (currentStatusIndex === 0 ? 'active' : 'completed') : ''}">
              <div class="status-step-dot" style="${currentStatusIndex >= 0 ? 'background:' + APP_DATA.STATUS_COLORS.pending : ''}">1</div>
              <div class="status-step-label">รอรับ</div>
            </div>
            <div class="status-step-line ${currentStatusIndex > 0 ? 'filled' : ''}"></div>
            
            <div class="status-step ${currentStatusIndex >= 1 ? (currentStatusIndex === 1 ? 'active' : 'completed') : ''}">
              <div class="status-step-dot" style="${currentStatusIndex >= 1 ? 'background:' + APP_DATA.STATUS_COLORS.preparing : ''}">2</div>
              <div class="status-step-label">กำลังปรุง</div>
            </div>
            <div class="status-step-line ${currentStatusIndex > 1 ? 'filled' : ''}"></div>
 
            <div class="status-step ${currentStatusIndex >= 2 ? (currentStatusIndex === 2 ? 'active' : 'completed') : ''}">
              <div class="status-step-dot" style="${currentStatusIndex >= 2 ? 'background:' + APP_DATA.STATUS_COLORS.ready : ''}">3</div>
              <div class="status-step-label">พร้อมเสิร์ฟ</div>
            </div>
            <div class="status-step-line ${currentStatusIndex > 2 ? 'filled' : ''}"></div>
 
            <div class="status-step ${currentStatusIndex >= 3 ? 'active' : ''}">
              <div class="status-step-dot" style="${currentStatusIndex >= 3 ? 'background:' + APP_DATA.STATUS_COLORS.served : ''}">4</div>
              <div class="status-step-label">เสิร์ฟแล้ว</div>
            </div>
          </div>
        `;
      }

      // Order items list HTML
      let itemsHTML = '';
      order.items.forEach(item => {
        itemsHTML += `
          <div class="order-item-row">
            <span class="order-item-emoji">${item.emoji || '🍛'}</span>
            <div class="order-item-info">
              <div class="order-item-name">${item.name}</div>
              <div class="order-item-qty">จำนวน: ${item.quantity} ${item.note ? `• <span style="color:var(--primary)">(${item.note})</span>` : ''}</div>
            </div>
            <span class="order-item-price">${this.formatPrice(item.price * item.quantity)}</span>
          </div>
        `;
      });

      orderCard.innerHTML = `
        <div class="order-card-header">
          <span class="order-card-id">ID: ${order.id.split('-')[2] || order.id.substring(0, 8)}</span>
          <span class="badge ${'badge-' + order.status}">${APP_DATA.STATUS_LABELS[order.status]}</span>
          <span class="order-card-time">${orderTime} น.</span>
        </div>
        ${timelineHTML}
        <div class="order-items">
          ${itemsHTML}
        </div>
      `;

      orderList.appendChild(orderCard);
    });
  },

  updateOrderStatusFABVisibility() {
    const fab = document.getElementById('orderStatusFab');
    if (!fab || !this.selectedTable) return;

    const activeOrders = Store.getOrdersByTable(this.selectedTable);
    if (activeOrders.length > 0 && this.currentView === 'menu') {
      fab.classList.remove('hidden');
    } else {
      fab.classList.add('hidden');
    }
  },

  /* ══════════════════════════════════
     Actions
     ══════════════════════════════════ */
  callStaff() {
    if (!this.selectedTable) return;

    Store.addNotification({
      type: APP_DATA.NOTIFICATION_TYPES.CALL_STAFF,
      tableNumber: this.selectedTable,
      message: `โต๊ะ ${this.selectedTable} เรียกพนักงาน`,
    });

    this.showToast('ส่งสัญญาณเรียกพนักงานแล้วครับ สักครู่จะเดินทางไปหาครับ', 'info');
  },

  requestBill() {
    if (!this.selectedTable) return;

    Store.addNotification({
      type: APP_DATA.NOTIFICATION_TYPES.REQUEST_BILL,
      tableNumber: this.selectedTable,
      message: `โต๊ะ ${this.selectedTable} ขอบิลค่าอาหาร`,
    });

    this.showToast('แจ้งเตือนขอบิลส่งถึงแคชเชียร์เรียบร้อยครับ', 'info');
    this.openBillModal();
  },

  /* ══════════════════════════════════
     Bill Modal
     ══════════════════════════════════ */
  openBillModal() {
    const modal = document.getElementById('billModal');
    const modalBody = document.getElementById('billModalBody');
    const billTotalPrice = document.getElementById('billTotalPrice');

    if (!modal || !modalBody) return;

    const bill = Store.getBillForTable(this.selectedTable);
    modalBody.innerHTML = '';

    if (bill.items.length === 0) {
      modalBody.innerHTML = `
        <div class="text-center p-6 color-gray-400">
          ยังไม่มีรายการอาหารที่เสิร์ฟในวันนี้
        </div>
      `;
      if (billTotalPrice) billTotalPrice.textContent = '฿0';
    } else {
      modalBody.innerHTML = `
        <div class="bill-header">
          <div class="bill-restaurant-name">ครัวคุณหมู</div>
          <div class="bill-table-info">โต๊ะที่ ${this.selectedTable} • บิลสรุปค่าอาหาร</div>
        </div>
        <div class="bill-items">
          ${bill.items.map(item => `
            <div class="bill-item-row">
              <span class="bill-item-name">${item.name}</span>
              <span class="bill-item-qty">x ${item.quantity}</span>
              <span class="bill-item-price">${this.formatPrice(item.price * item.quantity)}</span>
            </div>
          `).join('')}
        </div>
        <div class="bill-divider"></div>
      `;
      if (billTotalPrice) {
        billTotalPrice.textContent = this.formatPrice(bill.totalPrice);
      }
    }

    modal.classList.remove('hidden');
  },

  closeBillModal() {
    const modal = document.getElementById('billModal');
    if (modal) {
      modal.classList.add('hidden');
    }
  },

  /* ══════════════════════════════════
     Event Handlers (Sync)
     ══════════════════════════════════ */
  handleStoreSync(data) {
    if (this.currentView === 'menu') {
      this.renderMenu(this.activeCategoryId, this.searchQuery);
      this.renderRecommended();
      this.updateOrderStatusFABVisibility();
    } else if (this.currentView === 'orderStatus') {
      this.renderOrderStatus();
    }
  },

  /* ══════════════════════════════════
     Helpers
     ══════════════════════════════════ */
  showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icons = {
      success: '<span style="color:var(--success);">•</span>',
      error: '<span style="color:var(--danger);">•</span>',
      warning: '<span style="color:var(--warning);">•</span>',
      info: '<span style="color:var(--info);">•</span>'
    };

    toast.innerHTML = `<span>${icons[type] || '•'}</span> <span>${message}</span>`;
    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
      toast.classList.add('removing');
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    }, 3000);
  },

  formatPrice(price) {
    return '฿' + price.toLocaleString('th-TH');
  }
};

// Initialize the app when DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  CustomerApp.init();
});
