/**
 * ข้อมูลเริ่มต้นระบบสั่งอาหาร — ครัวคุณหมู
 * Restaurant Ordering System — Default Data & Constants
 */
const APP_DATA = {
  /* ──────────── LocalStorage Keys ──────────── */
  KEYS: {
    CATEGORIES:   'resto_categories',
    MENU_ITEMS:   'resto_menu_items',
    TABLES:       'resto_tables',
    ORDERS:       'resto_orders',
    NOTIFICATIONS:'resto_notifications',
    INITIALIZED:  'resto_initialized',
  },

  /* ──────────── Order Status ──────────── */
  ORDER_STATUS: {
    PENDING:   'pending',
    PREPARING: 'preparing',
    READY:     'ready',
    SERVED:    'served',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
  },

  STATUS_LABELS: {
    pending:   'รอรับออเดอร์',
    preparing: 'กำลังปรุง',
    ready:     'พร้อมเสิร์ฟ',
    served:    'เสิร์ฟแล้ว',
    completed: 'เสร็จสิ้น',
    cancelled: 'ยกเลิก',
  },

  STATUS_ICONS: {
    pending:   '⏳',
    preparing: '👨‍🍳',
    ready:     '✅',
    served:    '🍽️',
    completed: '💰',
    cancelled: '❌',
  },

  STATUS_COLORS: {
    pending:   '#f59e0b',
    preparing: '#3b82f6',
    ready:     '#10b981',
    served:    '#8b5cf6',
    completed: '#6b7280',
    cancelled: '#ef4444',
  },

  /* ──────────── Table Status ──────────── */
  TABLE_STATUS: {
    AVAILABLE: 'available',
    OCCUPIED:  'occupied',
  },

  /* ──────────── Notification Types ──────────── */
  NOTIFICATION_TYPES: {
    NEW_ORDER:    'new_order',
    CALL_STAFF:   'call_staff',
    REQUEST_BILL: 'request_bill',
  },

  /* ──────────── Category Gradient Colors ──────────── */
  CATEGORY_GRADIENTS: {
    'cat-1': 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)',
    'cat-2': 'linear-gradient(135deg, #f0c27f 0%, #fc5c7d 100%)',
    'cat-3': 'linear-gradient(135deg, #56ab2f 0%, #a8e063 100%)',
    'cat-4': 'linear-gradient(135deg, #eb3349 0%, #f45c43 100%)',
    'cat-5': 'linear-gradient(135deg, #2193b0 0%, #6dd5ed 100%)',
    'cat-6': 'linear-gradient(135deg, #cc2b5e 0%, #753a88 100%)',
  },

  CATEGORY_COLORS: {
    'cat-1': '#ff6b35',
    'cat-2': '#fc5c7d',
    'cat-3': '#56ab2f',
    'cat-4': '#eb3349',
    'cat-5': '#2193b0',
    'cat-6': '#cc2b5e',
  },

  /* ──────────── Restaurant Info ──────────── */
  RESTAURANT: {
    name: 'ครัวคุณหมู',
    tagline: 'อร่อยทุกจาน คุ้มค่าทุกคำ',
    logo: '🐷',
  },

  /* ══════════════════════════════════════════
     DEFAULT SEED DATA
     ══════════════════════════════════════════ */

  DEFAULT_CATEGORIES: [
    { id: 'cat-1', name: 'อาหารจานเดียว', icon: '🍛', order: 1 },
    { id: 'cat-2', name: 'อาหารทานเล่น',  icon: '🥟', order: 2 },
    { id: 'cat-3', name: 'สลัด / ยำ',      icon: '🥗', order: 3 },
    { id: 'cat-4', name: 'ซุป / แกง',      icon: '🍲', order: 4 },
    { id: 'cat-5', name: 'เครื่องดื่ม',     icon: '🥤', order: 5 },
    { id: 'cat-6', name: 'ของหวาน',        icon: '🍰', order: 6 },
  ],

  DEFAULT_MENU_ITEMS: [
    /* ── อาหารจานเดียว ── */
    {
      id: 'menu-1', name: 'ข้าวผัดกุ้ง',
      description: 'ข้าวผัดหอมกุ้งสดตัวใหญ่ เสิร์ฟพร้อมไข่ดาวและผักสด',
      price: 89, categoryId: 'cat-1', emoji: '🍤',
      isRecommended: true, isAvailable: true, orderCount: 156,
    },
    {
      id: 'menu-2', name: 'กะเพราหมูสับไข่ดาว',
      description: 'ผัดกะเพราหมูสับรสจัดจ้าน เสิร์ฟพร้อมไข่ดาวกรอบ',
      price: 69, categoryId: 'cat-1', emoji: '🌶️',
      isRecommended: true, isAvailable: true, orderCount: 243,
    },
    {
      id: 'menu-3', name: 'ข้าวมันไก่',
      description: 'ข้าวมันไก่ต้มนุ่ม น้ำจิ้มสูตรเด็ด เสิร์ฟพร้อมน้ำซุป',
      price: 59, categoryId: 'cat-1', emoji: '🍗',
      isRecommended: false, isAvailable: true, orderCount: 189,
    },
    {
      id: 'menu-4', name: 'ผัดไทยกุ้งสด',
      description: 'ผัดไทยเส้นจันท์เหนียวนุ่ม กุ้งสดตัวโต โรยถั่วลิสง',
      price: 89, categoryId: 'cat-1', emoji: '🍜',
      isRecommended: true, isAvailable: true, orderCount: 178,
    },
    {
      id: 'menu-5', name: 'ข้าวหมูแดง',
      description: 'ข้าวหมูแดงหมักนุ่ม ราดน้ำเกรวี่สูตรพิเศษ',
      price: 65, categoryId: 'cat-1', emoji: '🥩',
      isRecommended: false, isAvailable: true, orderCount: 134,
    },

    /* ── อาหารทานเล่น ── */
    {
      id: 'menu-6', name: 'ปอเปี๊ยะทอด',
      description: 'ปอเปี๊ยะไส้หมูผักกรอบนอกนุ่มใน เสิร์ฟพร้อมน้ำจิ้มบ๊วย',
      price: 59, categoryId: 'cat-2', emoji: '🥟',
      isRecommended: false, isAvailable: true, orderCount: 98,
    },
    {
      id: 'menu-7', name: 'ไก่สะเต๊ะ',
      description: 'ไก่หมักเครื่องเทศย่างหอม เสิร์ฟพร้อมน้ำจิ้มถั่วและอาจาด',
      price: 69, categoryId: 'cat-2', emoji: '🍢',
      isRecommended: true, isAvailable: true, orderCount: 121,
    },
    {
      id: 'menu-8', name: 'เกี๊ยวทอด',
      description: 'เกี๊ยวไส้หมูสับทอดกรอบ เสิร์ฟพร้อมซอสพริกหวาน',
      price: 49, categoryId: 'cat-2', emoji: '🥠',
      isRecommended: false, isAvailable: true, orderCount: 87,
    },
    {
      id: 'menu-9', name: 'ทอดมันปลากราย',
      description: 'ทอดมันปลากรายแท้ เนื้อเด้งกรุบ เสิร์ฟพร้อมน้ำจิ้ม',
      price: 79, categoryId: 'cat-2', emoji: '🐟',
      isRecommended: false, isAvailable: true, orderCount: 95,
    },

    /* ── สลัด / ยำ ── */
    {
      id: 'menu-10', name: 'ยำวุ้นเส้น',
      description: 'ยำวุ้นเส้นทะเลรวม รสจัดจ้าน เปรี้ยว เผ็ด หวาน',
      price: 79, categoryId: 'cat-3', emoji: '🥗',
      isRecommended: false, isAvailable: true, orderCount: 112,
    },
    {
      id: 'menu-11', name: 'ส้มตำไทย',
      description: 'ส้มตำไทยรสดั้งเดิม มะละกอเส้นกรอบ ถั่วลิสงมะเขือเทศ',
      price: 59, categoryId: 'cat-3', emoji: '🥕',
      isRecommended: true, isAvailable: true, orderCount: 167,
    },
    {
      id: 'menu-12', name: 'ลาบหมู',
      description: 'ลาบหมูสับรสจัด ข้าวคั่ว พริกป่น ใบสะระแหน่สด',
      price: 69, categoryId: 'cat-3', emoji: '🌿',
      isRecommended: false, isAvailable: true, orderCount: 98,
    },
    {
      id: 'menu-13', name: 'น้ำตกหมู',
      description: 'น้ำตกหมูย่างหอม เนื้อนุ่มรสแซ่บ โรยข้าวคั่วพริกป่น',
      price: 79, categoryId: 'cat-3', emoji: '🥩',
      isRecommended: false, isAvailable: true, orderCount: 88,
    },

    /* ── ซุป / แกง ── */
    {
      id: 'menu-14', name: 'ต้มยำกุ้ง',
      description: 'ต้มยำกุ้งน้ำข้น รสเข้มข้น กุ้งสดตัวใหญ่ เห็ดฟาง',
      price: 129, categoryId: 'cat-4', emoji: '🦐',
      isRecommended: true, isAvailable: true, orderCount: 201,
    },
    {
      id: 'menu-15', name: 'แกงเขียวหวานไก่',
      description: 'แกงเขียวหวานน้ำข้นกะทิ ไก่นุ่ม มะเขือ ใบโหระพา',
      price: 89, categoryId: 'cat-4', emoji: '🥘',
      isRecommended: false, isAvailable: true, orderCount: 145,
    },
    {
      id: 'menu-16', name: 'ต้มข่าไก่',
      description: 'ต้มข่าไก่น้ำกะทิ รสเปรี้ยวนัว ข่าหอม ใบมะกรูด',
      price: 89, categoryId: 'cat-4', emoji: '🍲',
      isRecommended: false, isAvailable: true, orderCount: 109,
    },
    {
      id: 'menu-17', name: 'แกงส้มผักรวม',
      description: 'แกงส้มรสเปรี้ยวหวาน ผักรวมสดใหม่ กุ้งสด',
      price: 79, categoryId: 'cat-4', emoji: '🫕',
      isRecommended: false, isAvailable: true, orderCount: 76,
    },

    /* ── เครื่องดื่ม ── */
    {
      id: 'menu-18', name: 'ชาไทยเย็น',
      description: 'ชาไทยเข้มข้น หอมหวาน เสิร์ฟเย็นจัดพร้อมนมข้น',
      price: 35, categoryId: 'cat-5', emoji: '🧋',
      isRecommended: true, isAvailable: true, orderCount: 234,
    },
    {
      id: 'menu-19', name: 'ชาเขียวมัทฉะ',
      description: 'ชาเขียวมัทฉะเข้มข้น หอมชาญี่ปุ่น ครีมมี่',
      price: 45, categoryId: 'cat-5', emoji: '🍵',
      isRecommended: false, isAvailable: true, orderCount: 156,
    },
    {
      id: 'menu-20', name: 'น้ำมะนาวโซดา',
      description: 'มะนาวสดคั้น ผสมโซดาซ่า สดชื่นดับกระหาย',
      price: 39, categoryId: 'cat-5', emoji: '🍋',
      isRecommended: false, isAvailable: true, orderCount: 178,
    },
    {
      id: 'menu-21', name: 'สมูทตี้มะม่วง',
      description: 'สมูทตี้มะม่วงสุกปั่นละเอียด หวานธรรมชาติ',
      price: 59, categoryId: 'cat-5', emoji: '🥭',
      isRecommended: false, isAvailable: true, orderCount: 123,
    },

    /* ── ของหวาน ── */
    {
      id: 'menu-22', name: 'ข้าวเหนียวมะม่วง',
      description: 'ข้าวเหนียวมูนกะทิ มะม่วงสุกหวาน ราดกะทิสด',
      price: 89, categoryId: 'cat-6', emoji: '🥭',
      isRecommended: true, isAvailable: true, orderCount: 189,
    },
    {
      id: 'menu-23', name: 'ไอศกรีมกะทิ',
      description: 'ไอศกรีมกะทิสูตรโบราณ ราดถั่วลิสงคั่ว ข้าวเหนียว',
      price: 49, categoryId: 'cat-6', emoji: '🍨',
      isRecommended: false, isAvailable: true, orderCount: 134,
    },
    {
      id: 'menu-24', name: 'บัวลอยไข่หวาน',
      description: 'บัวลอยนุ่มหนึบ น้ำกะทิหอมหวาน ไข่หวานมันเนย',
      price: 45, categoryId: 'cat-6', emoji: '🍡',
      isRecommended: false, isAvailable: true, orderCount: 98,
    },
  ],

  DEFAULT_TABLES: [
    { id: 'table-1',  number: 1,  seats: 2,  status: 'available' },
    { id: 'table-2',  number: 2,  seats: 2,  status: 'available' },
    { id: 'table-3',  number: 3,  seats: 4,  status: 'available' },
    { id: 'table-4',  number: 4,  seats: 4,  status: 'available' },
    { id: 'table-5',  number: 5,  seats: 4,  status: 'available' },
    { id: 'table-6',  number: 6,  seats: 6,  status: 'available' },
    { id: 'table-7',  number: 7,  seats: 6,  status: 'available' },
    { id: 'table-8',  number: 8,  seats: 8,  status: 'available' },
    { id: 'table-9',  number: 9,  seats: 8,  status: 'available' },
    { id: 'table-10', number: 10, seats: 10, status: 'available' },
  ],
};
