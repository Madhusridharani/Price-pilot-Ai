import { Product, PricingDecision, CompetitorPrice, Forecast, Alert, Activity } from "./types";

export const initialProducts: Product[] = [
  {
    id: "prod-101",
    name: "AeroSound Go Wireless Neckband",
    description: "Affordable and durable wireless neckband with heavy bass, magnetic earbuds, and 20-hour battery life.",
    sku: "SKU-AERO-101",
    category: "Electronics",
    price: 999.00,
    cost: 450.00,
    stock: 125,
    supplier: "Acoustix Global Inc.",
    rating: 4.6,
    reviews: 342,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: "prod-102",
    name: "VoltCharge 18W Fast USB Charger",
    description: "Budget-friendly dual-port wall charger with smart power delivery and over-current protection.",
    sku: "SKU-VOLT-102",
    category: "Electronics",
    price: 399.00,
    cost: 180.00,
    stock: 450,
    supplier: "VoltLabs Tech",
    rating: 4.8,
    reviews: 189,
    image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: "prod-103",
    name: "StreetPulse Lightweight Canvas Shoes",
    description: "High-comfort, budget-friendly everyday canvas sneakers with breathable fabric and flexible rubber soles.",
    sku: "SKU-STPT-103",
    category: "Apparel & Fashion",
    price: 799.00,
    cost: 350.00,
    stock: 40, // Low stock -> positive impact on price recommendation
    supplier: "Pulsewear Ltd.",
    rating: 4.3,
    reviews: 95,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: "prod-104",
    name: "MetroTech All-Weather Windcheater",
    description: "Water-resistant, pocket-friendly active windbreaker perfect for daily commutes and light showers.",
    sku: "SKU-METR-104",
    category: "Apparel & Fashion",
    price: 1199.00,
    cost: 550.00,
    stock: 180,
    supplier: "MetroStyle Garments",
    rating: 4.5,
    reviews: 154,
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: "prod-105",
    name: "ThermaBrew 1.5L Standard Kettle",
    description: "Rapid-boil stainless steel electric kettle with auto shut-off, boil-dry protection, and a sleek design.",
    sku: "SKU-TBRE-105",
    category: "Home & Kitchen",
    price: 899.00,
    cost: 400.00,
    stock: 85,
    supplier: "ThermaBrew Appliances",
    rating: 4.7,
    reviews: 215,
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: "prod-106",
    name: "LuxSnooze Soft Polyester Pillow",
    description: "Highly comfortable, pocket-friendly fiber-filled sleeping pillow designed for optimum neck support.",
    sku: "SKU-LUXS-106",
    category: "Home & Kitchen",
    price: 349.00,
    cost: 150.00,
    stock: 310,
    supplier: "LuxSnooze Comfort",
    rating: 4.2,
    reviews: 78,
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80&w=400",
  }
];

export const initialCompetitorPrices: CompetitorPrice[] = [
  // AeroSound Pro Headphones (prod-101)
  { id: "comp-1", productId: "prod-101", competitor: "Amazon", price: 949.00, discount: 10, delivery: "Same Day", rating: 4.5, stock: "In Stock", flashSale: false, timestamp: "2026-07-06T08:00:00Z" },
  { id: "comp-2", productId: "prod-101", competitor: "Flipkart", price: 979.00, discount: 5, delivery: "2 Days", rating: 4.4, stock: "In Stock", flashSale: false, timestamp: "2026-07-06T08:00:00Z" },
  { id: "comp-3", productId: "prod-101", competitor: "Ajio", price: 1049.00, discount: null, delivery: "3-5 Days", rating: 4.2, stock: "Low Stock", flashSale: false, timestamp: "2026-07-06T08:00:00Z" },
  
  // VoltCharge Charger (prod-102)
  { id: "comp-4", productId: "prod-102", competitor: "Amazon", price: 429.00, discount: null, delivery: "Next Day", rating: 4.7, stock: "In Stock", flashSale: false, timestamp: "2026-07-06T08:00:00Z" },
  { id: "comp-5", productId: "prod-102", competitor: "Flipkart", price: 359.00, discount: 15, delivery: "Next Day", rating: 4.6, stock: "In Stock", flashSale: true, timestamp: "2026-07-06T08:00:00Z" },
  { id: "comp-6", productId: "prod-102", competitor: "Meesho", price: 329.00, discount: 20, delivery: "5 Days", rating: 4.1, stock: "In Stock", flashSale: false, timestamp: "2026-07-06T08:00:00Z" },

  // StreetPulse Sneakers (prod-103)
  { id: "comp-7", productId: "prod-103", competitor: "Amazon", price: 849.00, discount: null, delivery: "Next Day", rating: 4.4, stock: "In Stock", flashSale: false, timestamp: "2026-07-06T08:00:00Z" },
  { id: "comp-8", productId: "prod-103", competitor: "Myntra", price: 749.00, discount: 10, delivery: "2 Days", rating: 4.5, stock: "In Stock", flashSale: false, timestamp: "2026-07-06T08:00:00Z" },
  { id: "comp-9", productId: "prod-103", competitor: "Ajio", price: 769.00, discount: 5, delivery: "Next Day", rating: 4.3, stock: "Low Stock", flashSale: true, timestamp: "2026-07-06T08:00:00Z" },

  // MetroTech Parka (prod-104)
  { id: "comp-10", productId: "prod-104", competitor: "Amazon", price: 1249.00, discount: null, delivery: "2 Days", rating: 4.5, stock: "In Stock", flashSale: false, timestamp: "2026-07-06T08:00:00Z" },
  { id: "comp-11", productId: "prod-104", competitor: "Myntra", price: 1149.00, discount: 15, delivery: "3 Days", rating: 4.6, stock: "In Stock", flashSale: false, timestamp: "2026-07-06T08:00:00Z" },

  // Precision Kettle (prod-105)
  { id: "comp-12", productId: "prod-105", competitor: "Amazon", price: 929.00, discount: null, delivery: "Next Day", rating: 4.8, stock: "In Stock", flashSale: false, timestamp: "2026-07-06T08:00:00Z" },
  { id: "comp-13", productId: "prod-105", competitor: "Flipkart", price: 879.00, discount: 5, delivery: "2 Days", rating: 4.6, stock: "Out of Stock", flashSale: false, timestamp: "2026-07-06T08:00:00Z" },

  // Ergo Pillow (prod-106)
  { id: "comp-14", productId: "prod-106", competitor: "Amazon", price: 319.00, discount: 10, delivery: "Next Day", rating: 4.2, stock: "In Stock", flashSale: true, timestamp: "2026-07-06T08:00:00Z" },
  { id: "comp-15", productId: "prod-106", competitor: "Meesho", price: 279.00, discount: 25, delivery: "4 Days", rating: 3.9, stock: "In Stock", flashSale: false, timestamp: "2026-07-06T08:00:00Z" },
];

export const initialDecisions: PricingDecision[] = [
  {
    id: "dec-101",
    productId: "prod-101",
    currentPrice: 999.00,
    recommendedPrice: 1149.00,
    optimizedPrice: 999.00,
    profitIncrease: 18.25,
    expectedRevenue: 143625.00,
    demandScore: 88,
    confidence: 0.92,
    riskLevel: "Low",
    reason: "The standard Recommended Price (₹1,149.00) suggests a higher markup to capitalize on traffic. However, PricePilot AI's Optimized Price stays at ₹999.00 (the same as your Current Price) to maintain a friendly, budget-first positioning and secure steady high-volume conversions.",
    approved: false,
    applied: false,
    createdAt: "2026-07-06T09:00:00-07:00",
    shapFactors: [
      {
        factor: "Demand increased",
        impact: "positive",
        weight: 0.35,
        description: "Customer search demand and organic traffic for this SKU has increased by 18% over the past 30 days."
      },
      {
        factor: "Competitor price increase",
        impact: "positive",
        weight: 0.25,
        description: "Competitors Flipkart and Ajio have adjusted prices upward, raising the category average by 4.2%."
      },
      {
        factor: "Low risk cushion",
        impact: "positive",
        weight: 0.20,
        description: "The product maintains a strong 4.6 rating with 340+ positive reviews, suggesting high brand loyalty."
      },
      {
        factor: "Supplier cost constant",
        impact: "negative",
        weight: -0.10,
        description: "Unit cost is stable at ₹450.00, leaving direct profit margin optimizations fully flexible."
      }
    ]
  },
  {
    id: "dec-102",
    productId: "prod-102",
    currentPrice: 399.00,
    recommendedPrice: 459.00,
    optimizedPrice: 399.00,
    profitIncrease: 22.4,
    expectedRevenue: 184500.00,
    demandScore: 94,
    confidence: 0.89,
    riskLevel: "Medium",
    reason: "The standard Recommended Price (₹459.00) proposes a higher markup. However, the AI-Optimized Price remains identical to your Current Price of ₹399.00 to safeguard your budget leadership, preventing customer churn to Meesho.",
    approved: false,
    applied: false,
    createdAt: "2026-07-06T09:10:00-07:00",
    shapFactors: [
      {
        factor: "Competitor Underpricing",
        impact: "negative",
        weight: -0.45,
        description: "Meesho and Flipkart are undercutting VoltCharge by up to 18%, causing a 12% drop in our conversion rate."
      },
      {
        factor: "High Elasticity Factor",
        impact: "positive",
        weight: 0.30,
        description: "Sales volumes for GaN Chargers have proven highly elastic (-2.4), responding aggressively to price decreases."
      },
      {
        factor: "Overstock Cushion",
        impact: "positive",
        weight: 0.25,
        description: "Active stock is very high at 450 units. High stock volume suggests pushing for rapid turnover."
      }
    ]
  },
  {
    id: "dec-103",
    productId: "prod-103",
    currentPrice: 799.00,
    recommendedPrice: 949.00,
    optimizedPrice: 799.00,
    profitIncrease: 31.2,
    expectedRevenue: 41960.00,
    demandScore: 72,
    confidence: 0.85,
    riskLevel: "Low",
    reason: "The standard Recommended Price (₹949.00) handles low-inventory demand control. However, PricePilot AI recommends keeping the Optimized Price steady at ₹799.00 to preserve customer brand loyalty and sustain affordable shoe segment leadership.",
    approved: false,
    applied: false,
    createdAt: "2026-07-06T09:15:00-07:00",
    shapFactors: [
      {
        factor: "Low Stock Constraint",
        impact: "positive",
        weight: 0.55,
        description: "Active inventory is at 40 units (below 10-day safety limit). Raising price controls burn-rate."
      },
      {
        factor: "Supplier restock lag",
        impact: "positive",
        weight: 0.25,
        description: "Lead time for supplier Pulsewear Ltd is 14 days, making rapid stock conservation necessary."
      },
      {
        factor: "High rating value",
        impact: "positive",
        weight: 0.15,
        description: "Steady 4.3 customer score provides price resilience."
      }
    ]
  }
];

export const initialForecasts: Forecast[] = [
  // AeroSound Pro Headphones (prod-101)
  { id: "f-1", productId: "prod-101", date: "2026-07-07", predictedDemand: 22, predictedRevenue: 21978, confidenceLower: 18, confidenceUpper: 26, seasonality: 1.05, festivalImpact: 0 },
  { id: "f-2", productId: "prod-101", date: "2026-07-08", predictedDemand: 24, predictedRevenue: 23976, confidenceLower: 20, confidenceUpper: 28, seasonality: 1.08, festivalImpact: 0 },
  { id: "f-3", productId: "prod-101", date: "2026-07-09", predictedDemand: 28, predictedRevenue: 27972, confidenceLower: 23, confidenceUpper: 33, seasonality: 1.12, festivalImpact: 5 },
  { id: "f-4", productId: "prod-101", date: "2026-07-10", predictedDemand: 35, predictedRevenue: 34965, confidenceLower: 30, confidenceUpper: 40, seasonality: 1.15, festivalImpact: 15 }, // Diwali/Weekend effect
  { id: "f-5", productId: "prod-101", date: "2026-07-11", predictedDemand: 38, predictedRevenue: 37962, confidenceLower: 32, confidenceUpper: 44, seasonality: 1.18, festivalImpact: 20 },
  { id: "f-6", productId: "prod-101", date: "2026-07-12", predictedDemand: 26, predictedRevenue: 25974, confidenceLower: 22, confidenceUpper: 30, seasonality: 1.10, festivalImpact: 5 },
  { id: "f-7", productId: "prod-101", date: "2026-07-13", predictedDemand: 21, predictedRevenue: 20979, confidenceLower: 17, confidenceUpper: 25, seasonality: 1.02, festivalImpact: 0 },

  // VoltCharge (prod-102)
  { id: "f-8", productId: "prod-102", date: "2026-07-07", predictedDemand: 45, predictedRevenue: 17955, confidenceLower: 40, confidenceUpper: 50, seasonality: 1.0, festivalImpact: 0 },
  { id: "f-9", productId: "prod-102", date: "2026-07-08", predictedDemand: 48, predictedRevenue: 19152, confidenceLower: 42, confidenceUpper: 54, seasonality: 1.0, festivalImpact: 0 },
  { id: "f-10", productId: "prod-102", date: "2026-07-09", predictedDemand: 52, predictedRevenue: 20748, confidenceLower: 46, confidenceUpper: 58, seasonality: 1.05, festivalImpact: 2 },
  { id: "f-11", productId: "prod-102", date: "2026-07-10", predictedDemand: 65, predictedRevenue: 25935, confidenceLower: 55, confidenceUpper: 75, seasonality: 1.10, festivalImpact: 10 },
  { id: "f-12", productId: "prod-102", date: "2026-07-11", predictedDemand: 72, predictedRevenue: 28728, confidenceLower: 62, confidenceUpper: 82, seasonality: 1.15, festivalImpact: 12 },
  { id: "f-13", productId: "prod-102", date: "2026-07-12", predictedDemand: 50, predictedRevenue: 19950, confidenceLower: 44, confidenceUpper: 56, seasonality: 1.05, festivalImpact: 3 },
  { id: "f-14", productId: "prod-102", date: "2026-07-13", predictedDemand: 42, predictedRevenue: 16758, confidenceLower: 37, confidenceUpper: 47, seasonality: 1.0, festivalImpact: 0 },
];

export const initialAlerts: Alert[] = [
  {
    id: "alert-1",
    type: "COMPETITOR_UNDER_CUT",
    title: "Aggressive Competitor Undercutting",
    message: "Meesho has slashed price on VoltCharge 18W Fast USB Charger by 20% to ₹329.00. This is 18% lower than your current price.",
    severity: "CRITICAL",
    read: false,
    createdAt: "2026-07-06T08:15:00-07:00"
  },
  {
    id: "alert-2",
    type: "STOCK_DRAIN_RISK",
    title: "High Stock Burn Rate",
    message: "StreetPulse Lightweight Canvas Shoes are selling 3x faster than forecast due to active social ads. Only 40 units remaining. Stock out expected in 3 days.",
    severity: "WARNING",
    read: false,
    createdAt: "2026-07-06T09:02:00-07:00"
  },
  {
    id: "alert-3",
    type: "MARGIN_EROSION",
    title: "Cost Adjustment Notification",
    message: "Supplier LuxSnooze Comfort noted a potential 5% shipping surcharge on pillows next month. Watch your gross margins.",
    severity: "INFO",
    read: false,
    createdAt: "2026-07-05T14:30:00-07:00"
  }
];

export const initialActivities: Activity[] = [
  {
    id: "act-1",
    userId: "user-ceo",
    action: "LOGIN",
    details: { platform: "Admin Web Panel", status: "Success" },
    createdAt: "2026-07-06T09:00:00-07:00"
  },
  {
    id: "act-2",
    userId: "user-ceo",
    action: "SIMULATION_RUN",
    details: { type: "PRICE_WAR", productId: "prod-102", markdown: 15, competitor: "Meesho" },
    createdAt: "2026-07-06T09:20:00-07:00"
  }
];
