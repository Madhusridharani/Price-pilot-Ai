export interface Product {
  id: string;
  name: string;
  description: string;
  sku: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  supplier: string;
  rating: number;
  reviews: number;
  image?: string;
}

export interface PricingDecision {
  id: string;
  productId: string;
  currentPrice: number;
  recommendedPrice: number;
  optimizedPrice: number;
  profitIncrease: number; // percentage change in unit profit
  expectedRevenue: number; // projected absolute revenue
  demandScore: number; // 0 - 100
  confidence: number; // 0.0 - 1.0
  riskLevel: "Low" | "Medium" | "High";
  reason: string; // Brief natural language explanation
  approved: boolean;
  applied: boolean;
  createdAt: string;
  shapFactors?: {
    factor: string;
    impact: "positive" | "negative";
    weight: number;
    description: string;
  }[];
}

export interface CompetitorPrice {
  id: string;
  productId: string;
  competitor: "Amazon" | "Flipkart" | "Myntra" | "Ajio" | "Meesho";
  price: number;
  discount: number | null;
  delivery: string | null;
  rating: number | null;
  stock: string | null;
  flashSale: boolean | null;
  timestamp: string;
}

export interface Forecast {
  id: string;
  productId: string;
  date: string; // YYYY-MM-DD
  predictedDemand: number;
  predictedRevenue: number;
  confidenceLower: number;
  confidenceUpper: number;
  seasonality: number | null;
  festivalImpact: number | null;
}

export interface Alert {
  id: string;
  type: string;
  title: string;
  message: string;
  severity: "INFO" | "WARNING" | "CRITICAL";
  read: boolean;
  createdAt: string;
}

export interface Activity {
  id: string;
  userId: string;
  action: string;
  details: Record<string, any>;
  createdAt: string;
}

export interface SimulationResult {
  revenueImpact: number; // absolute difference
  profitImpact: number; // absolute difference
  salesVolume: number; // expected unit sales
  stockDrainDays: number; // estimated stock out days
  roiPercent: number; // projected ROI of marketing promos
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}
