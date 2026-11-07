import type { Product, Order, Customer, Discount, FAQ, NotificationLog, NotificationSettings, StockAdjustmentLog } from '../types/index.ts';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-shilajit-01',
    name: 'Pure Himalayan Gold Grade Shilajit Resin',
    subtitle: 'Wild harvested at 16,500 ft in Upper Dolpo, purified with solar slow filtration',
    description: 'Our flagship Himalayan Shilajit is naturally exudated from pristine high-altitude rock faces in the Himalayas. Purified using classical Ayurvedic Triphala and spring water solar-infusion methods over 45 days, retaining active fulvic acid (>84%), humic compounds, and 85+ bio-available ionic minerals.',
    category: 'Resins & Elixirs',
    basePrice: 3800,
    salePrice: 3450,
    stock: 24,
    lowStockThreshold: 10,
    sku: 'HL-SHJ-001',
    status: 'active',
    image: '/src/assets/images/product_shilajit_resin.jpg',
    origin: 'Upper Dolpo & Mustang (16,500 ft), Nepal',
    altitude: '16,500+ ft',
    purityGrade: 'Gold Grade (Surya Tapi)',
    harvestSeason: 'Late Summer Post-Monsoon',
    benefits: [
      'Promotes sustained cellular vitality and ATP energy',
      'Supports healthy testosterone, libido & stamina',
      'Natural cognitive clarifier & memory support',
      '84%+ Fulvic acid for superior nutrient absorption'
    ],
    ritual: 'Dissolve a rice grain to pea-sized portion (300mg–500mg) in warm spring water, raw mountain honey water, or warm milk first thing in the morning.',
    ingredients: ['100% Pure Wild-Harvested Himalayan Shilajit Resin (Asphaltum punjabianum)'],
    labTested: true,
    variants: [
      { id: 'var-shj-25g', name: '25g Apothecary Jar', priceDiff: 0, stock: 14, sku: 'HL-SHJ-25G' },
      { id: 'var-shj-50g', name: '50g Reserve Jar', priceDiff: 2800, stock: 7, sku: 'HL-SHJ-50G' },
      { id: 'var-shj-100g', name: '100g Master Jar', priceDiff: 7500, stock: 3, sku: 'HL-SHJ-100G' }
    ],
    featured: true
  },
  {
    id: 'prod-honey-02',
    name: 'Wild Himalayan Cliff Raw Mountain Honey',
    subtitle: 'Unheated, unfiltered wild honey from high-altitude Apis Laboriosa bees',
    description: 'Harvested sustainably by traditional Gurung and Tamang honey hunters from cliffs at 9,000 to 12,000 feet in the Annapurna range. Never heated past hive temperature (35°C), preserving wild flower nectar enzymes, active royal jelly traces, pollen, and distinctive herbal floral notes.',
    category: 'Mountain Honey & Bee',
    basePrice: 1850,
    stock: 38,
    lowStockThreshold: 15,
    sku: 'HL-HNY-002',
    status: 'active',
    image: '/src/assets/images/product_mountain_honey.jpg',
    origin: 'Annapurna & Lamjung Cliffs, Nepal',
    altitude: '9,500–12,000 ft',
    purityGrade: '100% Raw Unpasteurized',
    harvestSeason: 'Spring Wildflower Bloom',
    benefits: [
      'Natural enzymatic digestive balance',
      'High antimicrobial and immune-nourishing qualities',
      'Complex raw mountain floral bouquet',
      'Zero added sugars, syrups, or pasteurization'
    ],
    ritual: 'Enjoy a teaspoon straight from the jar, drizzle over warm goat curd, or whisk into lukewarm mountain tea or herbal elixirs.',
    ingredients: ['100% Raw High-Altitude Himalayan Wildflower Honey'],
    labTested: true,
    variants: [
      { id: 'var-hny-350g', name: '350g Glass Flagon', priceDiff: 0, stock: 22, sku: 'HL-HNY-350G' },
      { id: 'var-hny-750g', name: '750g Heritage Stoneware', priceDiff: 1550, stock: 16, sku: 'HL-HNY-750G' }
    ],
    featured: true
  },
  {
    id: 'prod-pollen-03',
    name: 'Sun-Dried Himalayan Mountain Bee Pollen',
    subtitle: 'Golden granules collected from wild alpine rhododendron & buckwheat flora',
    description: 'Gathered by honeybees foraging in isolated sub-alpine valleys free from synthetic pesticides or environmental pollutants. Gently dehydrated in Himalayan high-altitude shade to retain live bio-active enzymes, 22 essential amino acids, B-complex vitamins, and carotenoids.',
    category: 'Mountain Honey & Bee',
    basePrice: 2200,
    stock: 18,
    lowStockThreshold: 12,
    sku: 'HL-POL-003',
    status: 'active',
    image: '/src/assets/images/product_bee_pollen.jpg',
    origin: 'Langtang Valley, Nepal',
    altitude: '10,800 ft',
    purityGrade: 'Grade A Sun-Dried Raw',
    harvestSeason: 'Mid-Spring Bloom',
    benefits: [
      'Nature’s complete multivitamin with 22 amino acids',
      'Natural athletic endurance and sustained stamina',
      'Supports healthy histamine response and immunity',
      'Pleasant nutty, mildly sweet floral crunch'
    ],
    ritual: 'Sprinkle 1 to 2 teaspoons over morning smoothie bowls, oatmeal, yogurt, or incorporate into raw nut butter spreads.',
    ingredients: ['100% Pure Raw Himalayan Bee Pollen Granules'],
    labTested: true,
    variants: [
      { id: 'var-pol-150g', name: '150g Frosted Apothecary', priceDiff: 0, stock: 12, sku: 'HL-POL-150G' },
      { id: 'var-pol-300g', name: '300g Refill Kraft Pouch', priceDiff: 1600, stock: 6, sku: 'HL-POL-300G' }
    ],
    featured: true
  },
  {
    id: 'prod-soap-04',
    name: 'Raw Propolis & Honey Bee Artisan Bar',
    subtitle: 'Cold-processed botanical soap with raw honeycomb wax and wild cedarwood',
    description: 'Slow-cured for six weeks in Kathmandu Valley using organic cold-pressed mustard oil, coconut butter, raw mountain honey, and crushed Himalayan propolis. Provides a rich, velvety lather that deeply nourishes dry skin while locking in natural hydration without synthetic sulfates or artificial perfumes.',
    category: 'Artisan Apothecary',
    basePrice: 650,
    stock: 52,
    lowStockThreshold: 20,
    sku: 'HL-SOP-004',
    status: 'active',
    image: '/src/assets/images/product_honey_soap.jpg',
    origin: 'Handcrafted in Patan, Nepal',
    altitude: '4,600 ft',
    purityGrade: 'Cold Processed 100% Botanical',
    benefits: [
      'Gentle soothing clean without stripping the skin mantle',
      'Natural antibacterial propolis protects delicate skin',
      'Subtle warm scent of beeswax and Himalayan cedar',
      'Completely biodegradable and zero plastic'
    ],
    ritual: 'Lather between wet palms or on a natural loofah, inhale the gentle honey-cedar aroma, and rinse with cool or warm water.',
    ingredients: ['Saponified Himalayan Mustard Oil', 'Wild Raw Honey', 'Pure Beeswax', 'Propolis Tincture', 'Cedarwood Essential Oil'],
    labTested: true,
    variants: [
      { id: 'var-sop-single', name: 'Single 120g Bar', priceDiff: 0, stock: 38, sku: 'HL-SOP-120G' },
      { id: 'var-sop-trio', name: 'Three-Bar Collector Box', priceDiff: 1100, stock: 14, sku: 'HL-SOP-3X' }
    ],
    featured: false
  },
  {
    id: 'prod-tea-05',
    name: 'Wild Crimson Hibiscus & Mountain Herb Infusion',
    subtitle: 'Hand-picked whole hibiscus calyces with lemongrass and mountain mint',
    description: 'Sourced from organic family-tended terraced foothills in Eastern Nepal. Whole sun-cured hibiscus flowers yield an invigorating deep ruby infusion packed with natural anthocyanins, vitamin C, and crisp tart brightness. Naturally decaffeinated and delightfully refreshing hot or chilled.',
    category: 'Herbal Infusions',
    basePrice: 950,
    stock: 32,
    lowStockThreshold: 15,
    sku: 'HL-TEA-005',
    status: 'active',
    image: '/src/assets/images/product_hibiscus_tea.jpg',
    origin: 'Ilam Foothills, Eastern Nepal',
    altitude: '6,200 ft',
    purityGrade: 'Whole Flower Grade 1',
    harvestSeason: 'Autumn Harvest',
    benefits: [
      'High in polyphenol antioxidants and natural Vitamin C',
      'Supports cardiovascular wellness and healthy circulation',
      'Invigorating tart-sweet taste with zero caffeine',
      'Vibrant ruby red aesthetic in a clear glass vessel'
    ],
    ritual: 'Steep 1 tablespoon of whole petals in 300ml of boiling water for 5–7 minutes. Stir in raw mountain honey or serve over mountain river ice with mint.',
    ingredients: ['100% Organic Whole Dried Hibiscus Sabdariffa Flowers', 'Wild Lemongrass', 'Himalayan Spearmint'],
    labTested: true,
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
    question: 'How do I verify the authenticity and grade of Himalluxe Shilajit?',
    answer: 'Himalluxe Shilajit is 100% authentic Gold Grade (Surya Tapi) resin harvested above 16,500 ft in Upper Dolpo, Nepal. It dissolves completely in warm water without leaving sand or grit, turns brittle like glass when cooled, softens with body temperature, and carries certified heavy-metal & fulvic acid (>84%) lab reports with every batch.',
    category: 'Authenticity'
  },
  {
    id: 'faq-02',
    question: 'What is the recommended daily ritual for taking Shilajit?',
    answer: 'Take a portion about the size of a grain of rice to a small pea (approx. 300mg to 500mg) using our brass measuring spoon. Dissolve it in warm water, warm herbal tea, or warm raw milk with raw honey. Consume in the morning on an empty stomach.',
    category: 'Usage'
  },
  {
    id: 'faq-03',
    question: 'Why is Himalluxe Mountain Honey different from supermarket honey?',
    answer: 'Commercial honey is typically micro-filtered, boiled, and blended with corn syrups. Himalluxe honey is 100% raw, unheated, wild cliff honey harvested from high-altitude Apis Laboriosa bees in the Annapurnas. It retains live bee enzymes, pollen grains, propolis, and rich amber complexity.',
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
