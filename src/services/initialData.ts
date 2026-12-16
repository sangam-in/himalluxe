import type { Product, Order, Customer, Discount, FAQ, NotificationLog, NotificationSettings, StockAdjustmentLog } from '../types/index.ts';

export const PREVIOUS_DEFAULT_PRODUCT_PRICES: Record<string, { basePrice: number; salePrice?: number }> = {
  'prod-shilajit-01': { basePrice: 3800, salePrice: 3450 },
  'prod-pollen-03': { basePrice: 2200 },
  'prod-soap-04': { basePrice: 650 },
  'prod-tea-05': { basePrice: 950 }
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-shilajit-01',
    name: 'Himalluxe Premium Shilajit Resin',
    subtitle: 'Premium Shilajit resin · 25 g jar shown',
    description: 'Himalluxe Premium Shilajit resin. The product image shows a 25 g jar; other size options are listed separately. Check the product packaging for composition and directions.',
    category: 'Shilajit',
    basePrice: 1700,
    stock: 24,
    lowStockThreshold: 10,
    sku: 'HL-SHJ-001',
    status: 'active',
    image: '/src/assets/products/premium-shilajit.png',
    images: ['/src/assets/products/premium-shilajit.png'],
    origin: '',
    benefits: [],
    ritual: 'Follow the directions printed on the product packaging.',
    ingredients: ['Shilajit resin'],
    labTested: false,
    variants: [
      { id: 'var-shj-25g', name: '25g Apothecary Jar', priceDiff: 0, stock: 14, sku: 'HL-SHJ-25G' },
      { id: 'var-shj-50g', name: '50g Reserve Jar', priceDiff: 2800, stock: 7, sku: 'HL-SHJ-50G' },
      { id: 'var-shj-100g', name: '100g Master Jar', priceDiff: 7500, stock: 3, sku: 'HL-SHJ-100G' }
    ],
    featured: true
  },
  {
    id: 'prod-pollen-03',
    name: 'Himalluxe Bee Pollen',
    subtitle: 'Bee pollen · 100 g jar shown',
    description: 'Himalluxe Bee Pollen in a sealed jar. The product label shown lists a net weight of 100 g. Check the package for serving guidance, ingredients, and allergy information.',
    category: 'Bee Products',
    basePrice: 550,
    stock: 18,
    lowStockThreshold: 12,
    sku: 'HL-POL-003',
    status: 'active',
    image: '/src/assets/products/bee-pollen.png',
    images: ['/src/assets/products/bee-pollen.png', '/src/assets/products/𝗕𝗲𝗲 𝗽𝗼𝗹𝗹𝗲𝗻.png'],
    origin: '',
    benefits: [],
    ritual: 'Follow the serving guidance printed on the product packaging.',
    ingredients: ['Bee pollen'],
    labTested: false,
    variants: [
      { id: 'var-pol-150g', name: '100g Product Jar', priceDiff: 0, stock: 12, sku: 'HL-POL-150G' },
      { id: 'var-pol-300g', name: '300g Refill Kraft Pouch', priceDiff: 1600, stock: 6, sku: 'HL-POL-300G' }
    ],
    featured: true
  },
  {
    id: 'prod-soap-04',
    name: 'Himalluxe Honey Bee Soap',
    subtitle: 'Himalluxe soap bars · three-bar pack shown',
    description: 'Himalluxe Honey Bee Soap, shown as a pack of three bars. The image does not provide a complete ingredient list; check the product packaging before use.',
    category: 'Natural Soaps',
    basePrice: 100,
    stock: 52,
    lowStockThreshold: 20,
    sku: 'HL-SOP-004',
    status: 'active',
    image: '/src/assets/products/honey-bee-soap.png',
    images: ['/src/assets/products/honey-bee-soap.png'],
    origin: '',
    benefits: [],
    ritual: 'Wet the bar, lather, and rinse. Check the package for the full ingredient list before use.',
    ingredients: [],
    labTested: false,
    variants: [
      { id: 'var-sop-single', name: 'Single 120g Bar', priceDiff: 0, stock: 38, sku: 'HL-SOP-120G' },
      { id: 'var-sop-trio', name: 'Three-Bar Collector Box', priceDiff: 1100, stock: 14, sku: 'HL-SOP-3X' }
    ],
    featured: false
  },
  {
    id: 'prod-tea-05',
    name: 'Himalluxe Hibiscus Flower Tea',
    subtitle: 'Hibiscus flower tea · prepared serving shown',
    description: 'Himalluxe Hibiscus Flower Tea. The product image shows dried hibiscus flowers and a prepared red infusion. Check the packaging for ingredients, net weight, and brewing instructions.',
    category: 'Herbal Teas',
    basePrice: 530,
    stock: 32,
    lowStockThreshold: 15,
    sku: 'HL-TEA-005',
    status: 'active',
    image: '/src/assets/products/hibiscus-flower-tea.png',
    images: ['/src/assets/products/hibiscus-flower-tea.png', '/src/assets/products/hibiscus-tea.png'],
    origin: '',
    benefits: [],
    ritual: 'Prepare according to the brewing instructions printed on the product packaging.',
    ingredients: ['Hibiscus flower tea'],
    labTested: false,
    variants: [
      { id: 'var-tea-100g', name: '100g Artisan Canister', priceDiff: 0, stock: 22, sku: 'HL-TEA-100G' },
      { id: 'var-tea-250g', name: '250g Apothecary Reserve', priceDiff: 1150, stock: 10, sku: 'HL-TEA-250G' }
    ],
    featured: false
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'HL-2026-9812',
    date: '2026-09-24T14:30:00Z',
    customer: {
      name: 'Aarav Shrestha',
      email: 'aarav.shrestha@gmail.com',
      phone: '+977 9841234567',
      address: 'House #42, Sanepa Chowk',
      city: 'Lalitpur',
      district: 'Kathmandu Valley',
      notes: 'Please call before arriving, ring second gate bell'
    },
    items: [
      {
        productId: 'prod-shilajit-01',
        productName: 'Pure Himalayan Gold Grade Shilajit Resin',
        variantName: '50g Reserve Jar',
        quantity: 1,
        unitPrice: 6250,
        totalPrice: 6250,
        image: '/src/assets/images/product_shilajit_resin.jpg'
      },
      {
        productId: 'prod-honey-02',
        productName: 'Wild Himalayan Cliff Raw Mountain Honey',
        variantName: '350g Glass Flagon',
        quantity: 1,
        unitPrice: 1850,
        totalPrice: 1850,
        image: '/src/assets/images/product_mountain_honey.jpg'
      }
    ],
    subtotal: 8100,
    discountAmount: 810,
    discountCode: 'HIMAL10',
    shippingFee: 0,
    totalAmount: 7290,
    paymentMethod: 'cash_on_delivery',
    paymentStatus: 'pending',
    status: 'Processing',
    timeline: [
      { status: 'Pending', timestamp: '2026-09-24T14:30:00Z', note: 'Order placed by customer via web store' },
      { status: 'Confirmed', timestamp: '2026-09-24T15:10:00Z', note: 'Order confirmed by Himalluxe Dispatch' },
      { status: 'Processing', timestamp: '2026-09-25T02:00:00Z', note: 'Packed in padded wooden crate with wooden spoon' }
    ]
  },
  {
    id: 'HL-2026-9790',
    date: '2026-09-23T10:15:00Z',
    customer: {
      name: 'Dr. Sunita Karki',
      email: 'dr.sunita@ayurved.np',
      phone: '+977 9851098765',
      address: 'Clinic 3B, New Baneshwor',
      city: 'Kathmandu',
      district: 'Kathmandu Valley',
      notes: 'Leave with reception if not in chamber'
    },
    items: [
      {
        productId: 'prod-shilajit-01',
        productName: 'Pure Himalayan Gold Grade Shilajit Resin',
        variantName: '100g Master Jar',
        quantity: 1,
        unitPrice: 10950,
        totalPrice: 10950,
        image: '/src/assets/images/product_shilajit_resin.jpg'
      }
    ],
    subtotal: 10950,
    discountAmount: 0,
    shippingFee: 0,
    totalAmount: 10950,
    paymentMethod: 'esewa_fonepay',
    paymentStatus: 'paid',
    status: 'Delivered',
    timeline: [
      { status: 'Pending', timestamp: '2026-09-23T10:15:00Z', note: 'Order placed via Fonepay Instant Transfer' },
      { status: 'Confirmed', timestamp: '2026-09-23T10:30:00Z', note: 'Payment verified: Rs. 10,950 received' },
      { status: 'Processing', timestamp: '2026-09-23T12:00:00Z', note: 'Inspected and packaged in gift apothecary wrap' },
      { status: 'Out for Delivery', timestamp: '2026-09-23T14:30:00Z', note: 'Assigned to Valley Express Rider #08' },
      { status: 'Delivered', timestamp: '2026-09-23T16:45:00Z', note: 'Delivered and signed by Dr. Sunita' }
    ]
  },
  {
    id: 'HL-2026-9755',
    date: '2026-09-22T08:45:00Z',
    customer: {
      name: 'Bikash Gurung',
      email: 'bikash.g@gmail.com',
      phone: '+977 9801239876',
      address: 'Lakeside Ward 6, Near Barahi Chowk',
      city: 'Pokhara',
      district: 'Kaski',
      notes: 'Delivery to Pokhara via courier'
    },
    items: [
      {
        productId: 'prod-pollen-03',
        productName: 'Sun-Dried Himalayan Mountain Bee Pollen',
        variantName: '150g Frosted Apothecary',
        quantity: 2,
        unitPrice: 2200,
        totalPrice: 4400,
        image: '/src/assets/images/product_bee_pollen.jpg'
      },
      {
        productId: 'prod-tea-05',
        productName: 'Wild Crimson Hibiscus & Mountain Herb Infusion',
        variantName: '100g Artisan Canister',
        quantity: 1,
        unitPrice: 950,
        totalPrice: 950,
        image: '/src/assets/images/product_hibiscus_tea.jpg'
      }
    ],
    subtotal: 5350,
    discountAmount: 300,
    discountCode: 'NAMASTE',
    shippingFee: 150,
    totalAmount: 5200,
    paymentMethod: 'bank_transfer',
    paymentStatus: 'paid',
    status: 'Out for Delivery',
    timeline: [
      { status: 'Pending', timestamp: '2026-09-22T08:45:00Z', note: 'Order placed' },
      { status: 'Confirmed', timestamp: '2026-09-22T09:30:00Z', note: 'Bank transfer slip verified' },
      { status: 'Processing', timestamp: '2026-09-22T13:00:00Z', note: 'Handed over to Pokhara Air Cargo Logistics' },
      { status: 'Out for Delivery', timestamp: '2026-09-24T09:00:00Z', note: 'Courier out for local delivery in Pokhara Lakeside' }
    ]
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-01',
    name: 'Aarav Shrestha',
    email: 'aarav.shrestha@gmail.com',
    phone: '+977 9841234567',
    address: 'House #42, Sanepa Chowk',
    city: 'Lalitpur',
    ordersCount: 2,
    totalSpent: 12450,
    firstOrderDate: '2026-08-15',
    lastOrderDate: '2026-09-24'
  },
  {
    id: 'cust-02',
    name: 'Dr. Sunita Karki',
    email: 'dr.sunita@ayurved.np',
    phone: '+977 9851098765',
    address: 'Clinic 3B, New Baneshwor',
    city: 'Kathmandu',
    ordersCount: 3,
    totalSpent: 28900,
    firstOrderDate: '2026-06-10',
    lastOrderDate: '2026-09-23'
  },
  {
    id: 'cust-03',
    name: 'Bikash Gurung',
    email: 'bikash.g@gmail.com',
    phone: '+977 9801239876',
    address: 'Lakeside Ward 6, Near Barahi Chowk',
    city: 'Pokhara',
    ordersCount: 1,
    totalSpent: 5200,
    firstOrderDate: '2026-09-22',
    lastOrderDate: '2026-09-22'
  }
];

export const INITIAL_DISCOUNTS: Discount[] = [
  {
    id: 'disc-01',
    code: 'HIMAL10',
    type: 'percentage',
    value: 10,
    minOrderAmount: 2000,
    active: true,
    usageCount: 42,
    description: '10% discount on all Himalayan botanical orders over Rs. 2,000'
  },
  {
    id: 'disc-02',
    code: 'NAMASTE',
    type: 'fixed',
    value: 300,
    minOrderAmount: 2500,
    active: true,
    usageCount: 19,
    description: 'Rs. 300 off your Himalayan wellness basket over Rs. 2,500'
  },
  {
    id: 'disc-03',
    code: 'SHILAJIT500',
    type: 'fixed',
    value: 500,
    minOrderAmount: 5000,
    active: false,
    usageCount: 8,
    description: 'Rs. 500 off orders over Rs. 5,000'
  }
];

export const INITIAL_FAQS: FAQ[] = [
  {
    id: 'faq-01',
    question: 'What size is shown for Himalluxe Premium Shilajit?',
    answer: 'The product image shows a 25 g jar. Check the product listing for other available sizes and the packaging for complete product information.',
    category: 'Authenticity'
  },
  {
    id: 'faq-02',
    question: 'How should I use the products?',
    answer: 'Follow the directions printed on each product package. Contact Himalluxe if you need additional product information before use.',
    category: 'Usage'
  },
  {
    id: 'faq-03',
    question: 'What information is available for Himalluxe Bee Pollen?',
    answer: 'The product image shows a jar labeled with a net weight of 100 g. Check the packaging for its complete ingredient, serving, and allergy information.',
    category: 'Products'
  },
  {
    id: 'faq-04',
    question: 'What are the delivery timelines across Nepal and internationally?',
    answer: 'For Kathmandu Valley (Kathmandu, Lalitpur, Bhaktapur), we deliver within 24 to 48 hours. For Pokhara, Chitwan, Dharan, Butwal and other major hubs across Nepal, courier transit takes 2–4 business days. Standard delivery is free for orders over Rs. 2,500.',
    category: 'Orders & Delivery'
  },
  {
    id: 'faq-05',
    question: 'Which payment methods are accepted?',
    answer: 'We accept Cash on Delivery (COD) across Nepal, instant digital QR payments via eSewa, Khalti, and Fonepay, as well as direct Himalayan Bank wire transfer.',
    category: 'Orders & Delivery'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationLog[] = [
  {
    id: 'notif-01',
    title: 'New Order Received #HL-2026-9812',
    message: 'Aarav Shrestha placed an order for Rs. 7,290 (Cash on Delivery).',
    type: 'order',
    read: false,
    timestamp: '2026-09-24T14:30:00Z',
    orderId: 'HL-2026-9812'
  },
  {
    id: 'notif-02',
    title: 'Low Stock Alert: Shilajit 100g Jar',
    message: 'Master 100g Jar has only 3 units remaining in inventory.',
    type: 'stock',
    read: false,
    timestamp: '2026-09-24T12:00:00Z'
  },
  {
    id: 'notif-03',
    title: 'Order Delivered #HL-2026-9790',
    message: 'Dr. Sunita Karki confirmed delivery of Gold Grade Shilajit 100g Master Jar.',
    type: 'order',
    read: true,
    timestamp: '2026-09-23T16:45:00Z',
    orderId: 'HL-2026-9790'
  }
];

export const INITIAL_NOTIFICATION_SETTINGS: NotificationSettings = {
  autoOrderConfirm: true,
  autoStockAlert: true,
  autoStatusUpdates: true,
  lowStockThresholdDefault: 10,
  adminEmail: 'owner@himalluxe.com',
  adminPhone: '+977 9851122334',
  notifyOnNewOrder: true
};

export const INITIAL_STOCK_ADJUSTMENTS: StockAdjustmentLog[] = [
  {
    id: 'adj-01',
    productId: 'prod-shilajit-01',
    productName: 'Pure Himalayan Gold Grade Shilajit Resin',
    changeAmount: +30,
    newStock: 25,
    reason: 'Restock',
    timestamp: '2026-09-20T10:00:00Z',
    note: 'Fresh autumn batch arrived from Dolpo solar drying facility'
  },
  {
    id: 'adj-02',
    productId: 'prod-honey-02',
    productName: 'Wild Himalayan Cliff Raw Mountain Honey',
    changeAmount: +40,
    newStock: 40,
    reason: 'Restock',
    timestamp: '2026-09-18T11:30:00Z',
    note: 'Wild cliff honeycomb harvest packed in Patan facility'
  }
];
