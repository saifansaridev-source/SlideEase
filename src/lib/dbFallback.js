import { PRODUCTS } from '@/data/products';

export const MOCK_CATEGORIES = [
  { name: "Men's Collection", slug: 'mens', desc: 'Premium lifestyle sneakers, sports shoes, slip-ons and velcro footwear for men.', parent: null, displayOrder: 1 },
  { name: "Women's Collection", slug: 'womens', desc: 'Elegant and supportive sneakers, slip-on shoes and comfort velcro footwear for women.', parent: null, displayOrder: 2 },
  { name: "Men's Sneakers", slug: 'mens-sneakers', desc: 'Retro court and lifestyle toggle-lace sneakers for men.', parent: 'mens', displayOrder: 1, typeMapping: 'sneakers' },
  { name: "Men's Sports Shoes", slug: 'mens-sports', desc: 'High-cushioning trail and athletic running shoes for men.', parent: 'mens', displayOrder: 2, typeMapping: 'sports' },
  { name: "Men's Slip-On Shoes", slug: 'mens-slip-on', desc: 'Effortless ergonomic slip-on walking shoes for men.', parent: 'mens', displayOrder: 3, typeMapping: 'casual' },
  { name: "Men's Velcro Shoes", slug: 'mens-velcro', desc: 'Easy-fasten adjustable velcro walking shoes for men.', parent: 'mens', displayOrder: 4, typeMapping: 'casual' },
  { name: "Women's Sneakers", slug: 'womens-sneakers', desc: 'Pastel multi and retro court casual sneakers for women.', parent: 'womens', displayOrder: 1, typeMapping: 'sneakers' },
  { name: "Women's Slip-On Shoes", slug: 'womens-slip-on', desc: 'Blush pink and cream comfort slip-on walking shoes for women.', parent: 'womens', displayOrder: 2, typeMapping: 'casual' },
  { name: "Women's Velcro Shoes", slug: 'womens-velcro', desc: 'Rose pink and cream easy-strap velcro walking shoes for women.', parent: 'womens', displayOrder: 3, typeMapping: 'casual' }
];

export const MOCK_COUPONS = [
  { code: 'SLIDE15', discount: 15, type: 'percentage', minOrder: 0, active: true },
  { code: 'SLIDEEASE10', discount: 10, type: 'percentage', minOrder: 0, active: true },
  { code: 'STARTUPINDIA', discount: 10, type: 'percentage', minOrder: 0, active: true }
];

export const MOCK_ORDERS = [
  {
    orderId: 'ORD-7294',
    customer: { firstname: 'Aditya', lastname: 'Verma', email: 'aditya@example.com', phone: '+91 98765 43210' },
    items: [
      { id: 'prod-01', name: "Men's GlideWave Olive Toggle-Lace Sneakers", price: 2999, qty: 1, size: '8' }
    ],
    total: 1349,
    status: 'pending',
    createdAt: new Date(Date.now() - 7200000).toISOString()
  },
  {
    orderId: 'ORD-6129',
    customer: { firstname: 'Neha', lastname: 'Mehta', email: 'neha@example.com', phone: '+91 91234 56789' },
    items: [
      { id: 'prod-02', name: "Women's GlideWave Pastel Multi Toggle-Lace Sneakers", price: 2999, qty: 1, size: '7' }
    ],
    total: 1169,
    status: 'delivered',
    createdAt: new Date(Date.now() - 86400000).toISOString()
  }
];

export const MOCK_USERS = [
  { _id: 'mock-user-1', name: 'Rahul Sharma', email: 'rahul@example.com', role: 'admin', points: 150, createdAt: new Date(Date.now() - 30 * 86400000).toISOString() },
  { _id: 'mock-user-2', name: 'Priya Patel', email: 'priya@example.com', role: 'customer', points: 80, createdAt: new Date(Date.now() - 15 * 86400000).toISOString() }
];

export const MOCK_STATS = {
  totalRevenue: 2518,
  totalOrders: 2,
  totalCustomers: 2,
  totalProducts: PRODUCTS.length,
  recentOrders: MOCK_ORDERS,
  lowStock: PRODUCTS.filter(p => p.stock === 'low-stock' || p.stock === 'out-of-stock').slice(0, 5),
  topProducts: PRODUCTS.slice(0, 5),
  pendingReturns: 1,
  pendingEnquiries: 2,
};

// Check if error is network/whitelist connection related (only allowed in development)
export function isConnectionError(error) {
  // In production, NEVER return fake business data silently
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEV_FALLBACK !== 'true') {
    return false;
  }

  const msg = error?.message || '';
  return (
    msg.includes('SSL') ||
    msg.includes('connection') ||
    msg.includes('whitelist') ||
    msg.includes('handshake') ||
    msg.includes('MongoServerSelectionError') ||
    msg.includes('ENOTFOUND') ||
    msg.includes('ETIMEDOUT') ||
    msg.includes('ECONNREFUSED')
  );
}
