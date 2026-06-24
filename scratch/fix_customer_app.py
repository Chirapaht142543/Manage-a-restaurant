import os

file_path = r"c:\Users\TD-PC23\Desktop\ระบบสั่งอาหารในร้านอาหาร\js\customer-app.js"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# Normalize file content line endings
content = content.replace("\r\n", "\n")

# 1. Categories Replacement
cat_lines = [
    "  renderCategories() {",
    "    const categoryFilter = document.getElementById('categoryFilter');",
    "    if (!categoryFilter) return;",
    "",
    "    categoryFilter.innerHTML = '';",
    "    const categories = Store.getCategories();",
    "",
    "    const CATEGORY_SVGS = {",
    "      all: `<svg class=\"svg-icon\" style=\"width:16px;height:16px;stroke:currentColor;fill:none;\" viewBox=\"0 0 24 24\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"></rect><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"></rect><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"></rect><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"></rect></svg>`,",
    "      'cat-1': `<svg class=\"svg-icon\" style=\"width:16px;height:16px;stroke:currentColor;fill:none;\" viewBox=\"0 0 24 24\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6\"></path></svg>`,",
    "      'cat-2': `<svg class=\"svg-icon\" style=\"width:16px;height:16px;stroke:currentColor;fill:none;\" viewBox=\"0 0 24 24\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01\"></path></svg>`,",
    "      'cat-3': `<svg class=\"svg-icon\" style=\"width:16px;height:16px;stroke:currentColor;fill:none;\" viewBox=\"0 0 24 24\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15.92V18h-2v-.08a6.002 6.002 0 0 1-5-5.92c0-3.31 2.69-6 6-6s6 2.69 6 6a6.002 6.002 0 0 1-5 5.92z\"></path></svg>`,",
    "      'cat-4': `<svg class=\"svg-icon\" style=\"width:16px;height:16px;stroke:currentColor;fill:none;\" viewBox=\"0 0 24 24\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 22a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9zM12 2v4M8 3v3M16 3v3\"></path></svg>`,",
    "      'cat-5': `<svg class=\"svg-icon\" style=\"width:16px;height:16px;stroke:currentColor;fill:none;\" viewBox=\"0 0 24 24\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M18 22H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2zM6 9h12M10 3v14\"></path></svg>`,",
    "      'cat-6': `<svg class=\"svg-icon\" style=\"width:16px;height:16px;stroke:currentColor;fill:none;\" viewBox=\"0 0 24 24\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 2a3 3 0 0 0-3 3v2h6V5a3 3 0 0 0-3-3zM5 11h14v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V11zm7-4a5 5 0 0 0-5 5v1h10v-1a5 5 0 0 0-5-5z\"></path></svg>`",
    "    };",
    "",
    "    // Add 'ทั้งหมด' chip",
    "    const allChip = document.createElement('button');",
    "    allChip.className = `category-chip ${this.activeCategoryId === 'all' ? 'active' : ''}`;",
    "    allChip.innerHTML = `<span class=\"category-chip-icon\">${CATEGORY_SVGS.all}</span> ทั้งหมด`;",
    "    allChip.addEventListener('click', () => this.selectCategory('all'));",
    "    categoryFilter.appendChild(allChip);",
    "",
    "    // Render other categories",
    "    categories.forEach(category => {",
    "      const chip = document.createElement('button');",
    "      chip.className = `category-chip ${this.activeCategoryId === category.id ? 'active' : ''}`;",
    "      chip.innerHTML = `<span class=\"category-chip-icon\">${CATEGORY_SVGS[category.id] || category.icon}</span> ${category.name}`;",
    "      chip.addEventListener('click', () => this.selectCategory(category.id));",
    "      categoryFilter.appendChild(chip);",
    "    });",
    "  },"
]
replacement_categories = "\n".join(cat_lines)

start_cat = content.find("  renderCategories() {")
end_cat = content.find("  selectCategory(categoryId) {")
if start_cat == -1 or end_cat == -1:
    print("ERROR: Categories anchors not found!")
    exit(1)

content = content[:start_cat] + replacement_categories + "\n\n" + content[end_cat:]
print("Success: replaced categories")

# 2. Recommended Badge Star Replacement
target_rec = '        <div class="recommended-badge">แนะนำ ⭐</div>'
rec_lines = [
    "        <div class=\"recommended-badge\">",
    "          <svg class=\"svg-icon\" style=\"width: 10px; height: 10px; fill: currentColor; stroke: none;\" viewBox=\"0 0 24 24\">",
    "            <polygon points=\"12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2\"/>",
    "          </svg>",
    "          แนะนำ",
    "        </div>"
]
replacement_rec = "\n".join(rec_lines)

if target_rec not in content:
    print("ERROR: Target recommended badge not found!")
    exit(1)
content = content.replace(target_rec, replacement_rec)
print("Success: replaced recommended badge")

# 3. Empty Cart Replacement
start_empty = content.find("    if (this.cart.length === 0) {")
end_empty = content.find("    if (cartConfirmBtn) cartConfirmBtn.disabled = false;")
if start_empty == -1 or end_empty == -1:
    print("ERROR: Cart empty anchors not found!")
    exit(1)

cart_empty_lines = [
    "    if (this.cart.length === 0) {",
    "      cartSheetBody.innerHTML = `",
    "        <div class=\"cart-empty\">",
    "          <div class=\"cart-empty-icon\">",
    "            <svg class=\"svg-icon\" style=\"width: 48px; height: 48px; stroke: var(--gray-300); fill: none; margin: 0 auto;\" viewBox=\"0 0 24 24\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\">",
    "              <circle cx=\"9\" cy=\"21\" r=\"1\"></circle>",
    "              <circle cx=\"20\" cy=\"21\" r=\"1\"></circle>",
    "              <path d=\"M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6\"></path>",
    "            </svg>",
    "          </div>",
    "          <div class=\"cart-empty-text\">ตะกร้าของคุณยังว่างอยู่</div>",
    "        </div>",
    "      `;",
    "      if (cartTotalPrice) cartTotalPrice.textContent = '฿0';",
    "      if (cartConfirmBtn) cartConfirmBtn.disabled = true;",
    "      return;",
    "    }"
]
replacement_cart_empty = "\n".join(cart_empty_lines)
content = content[:start_empty] + replacement_cart_empty + "\n\n" + content[end_empty:]
print("Success: replaced cart empty icon")

# 4. Trash icon in qty control
start_trash = content.find('            <button class="cart-qty-btn ${item.quantity === 1 ? \'delete\' : \'\'}"')
end_trash = content.find('            <span class="cart-qty-value">${item.quantity}</span>')
if start_trash == -1 or end_trash == -1:
    print("ERROR: Trash icon anchors not found!")
    exit(1)

trash_lines = [
    "            <button class=\"cart-qty-btn ${item.quantity === 1 ? 'delete' : ''}\" ",
    "              onclick=\"CustomerApp.updateCartQuantity('${item.id}', -1)\">",
    "              ${item.quantity === 1 ? '<svg class=\"svg-icon\" style=\"width: 12px; height: 12px; stroke: currentColor; fill: none;\" viewBox=\"0 0 24 24\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"3 6 5 6 21 6\"></polyline><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"></path></svg>' : '-'}",
    "            </button>"
]
replacement_trash = "\n".join(trash_lines)
content = content[:start_trash] + replacement_trash + "\n" + content[end_trash:]
print("Success: replaced trash button")

# 5. Timeline Status inside renderOrderStatus
start_order = content.find("  renderOrderStatus() {")
end_order = content.find("  updateOrderStatusFABVisibility() {")
if start_order == -1 or end_order == -1:
    print("ERROR: renderOrderStatus anchors not found!")
    exit(1)

order_lines = [
    "  renderOrderStatus() {",
    "    const orderList = document.getElementById('orderList');",
    "    const orderEmpty = document.getElementById('orderEmpty');",
    "    const orderActions = document.getElementById('orderActions');",
    "",
    "    if (!orderList) return;",
    "",
    "    orderList.innerHTML = '';",
    "    const orders = Store.getAllOrdersForTable(this.selectedTable);",
    "",
    "    if (orders.length === 0) {",
    "      orderList.classList.add('hidden');",
    "      orderEmpty.classList.remove('hidden');",
    "      if (orderActions) orderActions.style.display = 'none';",
    "      return;",
    "    }",
    "",
    "    orderList.classList.remove('hidden');",
    "    orderEmpty.classList.add('hidden');",
    "    if (orderActions) orderActions.style.display = 'flex';",
    "",
    "    orders.forEach((order, index) => {",
    "      const orderCard = document.createElement('div');",
    "      orderCard.className = 'order-card';",
    "      orderCard.style.animationDelay = `${index * 0.1}s`;",
    "",
    "      const orderTime = new Date(order.createdAt).toLocaleTimeString('th-TH', { ",
    "        hour: '2-digit', ",
    "        minute: '2-digit' ",
    "      });",
    "",
    "      // Timeline logic",
    "      const statuses = ['pending', 'preparing', 'ready', 'served'];",
    "      const currentStatusIndex = statuses.indexOf(order.status);",
    "      ",
    "      let timelineHTML = '';",
    "      if (order.status === 'cancelled') {",
    "        timelineHTML = `",
    "          <div class=\"flex items-center justify-center p-4 text-danger font-semibold\" style=\"gap: 8px;\">",
    "            <svg class=\"svg-icon\" style=\"width: 16px; height: 16px; stroke: var(--danger); fill: none;\" viewBox=\"0 0 24 24\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><line x1=\"15\" y1=\"9\" x2=\"9\" y2=\"15\"></line><line x1=\"9\" y1=\"9\" x2=\"15\" y2=\"15\"></line></svg>",
    "            ออเดอร์นี้ถูกยกเลิก",
    "          </div>",
    "        `;",
    "      } else if (order.status === 'completed') {",
    "        timelineHTML = `",
    "          <div class=\"flex items-center justify-center p-4 text-success font-semibold\" style=\"gap: 8px;\">",
    "            <svg class=\"svg-icon\" style=\"width: 16px; height: 16px; stroke: var(--success); fill: none;\" viewBox=\"0 0 24 24\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 11.08V12a10 10 0 1 1-5.93-9.14\"></path><polyline points=\"22 4 12 14.01 9 11.01\"></polyline></svg>",
    "            ชำระเงินเรียบร้อยแล้ว ขอบคุณที่ใช้บริการครับ",
    "          </div>",
    "        `;",
    "      } else {",
    "        timelineHTML = `",
    "          <div class=\"status-timeline\">",
    "            <div class=\"status-step ${currentStatusIndex >= 0 ? (currentStatusIndex === 0 ? 'active' : 'completed') : ''}\">",
    "              <div class=\"status-step-dot\" style=\"${currentStatusIndex >= 0 ? 'background:' + APP_DATA.STATUS_COLORS.pending : ''}\">1</div>",
    "              <div class=\"status-step-label\">รอรับ</div>",
    "            </div>",
    "            <div class=\"status-step-line ${currentStatusIndex > 0 ? 'filled' : ''}\"></div>",
    "            ",
    "            <div class=\"status-step ${currentStatusIndex >= 1 ? (currentStatusIndex === 1 ? 'active' : 'completed') : ''}\">",
    "              <div class=\"status-step-dot\" style=\"${currentStatusIndex >= 1 ? 'background:' + APP_DATA.STATUS_COLORS.preparing : ''}\">2</div>",
    "              <div class=\"status-step-label\">กำลังปรุง</div>",
    "            </div>",
    "            <div class=\"status-step-line ${currentStatusIndex > 1 ? 'filled' : ''}\"></div>",
    " ",
    "            <div class=\"status-step ${currentStatusIndex >= 2 ? (currentStatusIndex === 2 ? 'active' : 'completed') : ''}\">",
    "              <div class=\"status-step-dot\" style=\"${currentStatusIndex >= 2 ? 'background:' + APP_DATA.STATUS_COLORS.ready : ''}\">3</div>",
    "              <div class=\"status-step-label\">พร้อมเสิร์ฟ</div>",
    "            </div>",
    "            <div class=\"status-step-line ${currentStatusIndex > 2 ? 'filled' : ''}\"></div>",
    " ",
    "            <div class=\"status-step ${currentStatusIndex >= 3 ? 'active' : ''}\">",
    "              <div class=\"status-step-dot\" style=\"${currentStatusIndex >= 3 ? 'background:' + APP_DATA.STATUS_COLORS.served : ''}\">4</div>",
    "              <div class=\"status-step-label\">เสิร์ฟแล้ว</div>",
    "            </div>",
    "          </div>",
    "        `;",
    "      }",
    "",
    "      // Order items list HTML",
    "      let itemsHTML = '';",
    "      order.items.forEach(item => {",
    "        itemsHTML += `",
    "          <div class=\"order-item-row\">",
    "            <span class=\"order-item-emoji\">${item.emoji || '🍛'}</span>",
    "            <div class=\"order-item-info\">",
    "              <div class=\"order-item-name\">${item.name}</div>",
    "              <div class=\"order-item-qty\">จำนวน: ${item.quantity} ${item.note ? `• <span style=\"color:var(--primary)\">(${item.note})</span>` : ''}</div>",
    "            </div>",
    "            <span class=\"order-item-price\">${this.formatPrice(item.price * item.quantity)}</span>",
    "          </div>",
    "        `;",
    "      });",
    "",
    "      orderCard.innerHTML = `",
    "        <div class=\"order-card-header\">",
    "          <span class=\"order-card-id\">ID: ${order.id.split('-')[2] || order.id.substring(0, 8)}</span>",
    "          <span class=\"badge ${'badge-' + order.status}\">${APP_DATA.STATUS_LABELS[order.status]}</span>",
    "          <span class=\"order-card-time\">${orderTime} น.</span>",
    "        </div>",
    "        ${timelineHTML}",
    "        <div class=\"order-items\">",
    "          ${itemsHTML}",
    "        </div>",
    "      `;",
    "",
    "      orderList.appendChild(orderCard);",
    "    });",
    "  },"
]
replacement_order = "\n".join(order_lines)

content = content[:start_order] + replacement_order + "\n\n" + content[end_order:]
print("Success: replaced timeline status")

# Write back
with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Patch completed successfully!")
