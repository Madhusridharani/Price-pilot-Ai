import { Product, CompetitorPrice, SimulationResult } from "./types";

/**
 * Currency formatter helper
 */
export const formatCurrency = (val: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(val);
};

/**
 * Percentage formatter helper
 */
export const formatPercent = (val: number): string => {
  return `${val > 0 ? "+" : ""}${val.toFixed(1)}%`;
};

/**
 * Calculate pricing metrics based on price elasticity of demand
 */
export const calculatePricingElasticity = (
  product: Product,
  newPrice: number,
  baseElasticity: number = -1.8
): {
  projectedDemand: number;
  projectedRevenue: number;
  projectedProfit: number;
  marginPercent: number;
  oldMarginPercent: number;
} => {
  const oldPrice = product.price;
  const cost = product.cost;
  const stock = product.stock;

  // Elasticity equation: % Change in Quantity = Elasticity * % Change in Price
  const priceChangePercent = (newPrice - oldPrice) / oldPrice;
  const demandChangePercent = baseElasticity * priceChangePercent;

  // Assume standard daily base sales velocity is ~8% of stock level
  const baseDailySales = Math.max(2, Math.round(stock * 0.08));
  const projectedDemand = Math.max(1, Math.round(baseDailySales * (1 + demandChangePercent)));

  const projectedRevenue = projectedDemand * newPrice;
  const projectedProfit = projectedDemand * (newPrice - cost);

  const marginPercent = ((newPrice - cost) / newPrice) * 100;
  const oldMarginPercent = ((oldPrice - cost) / oldPrice) * 100;

  return {
    projectedDemand,
    projectedRevenue,
    projectedProfit,
    marginPercent,
    oldMarginPercent,
  };
};

/**
 * Run Price War Simulation
 * Predicts outcome when undercut is matched or ignored
 */
export const simulatePriceWar = (
  product: Product,
  competitorPrices: CompetitorPrice[],
  markdownPercent: number,
  competitorMatch: boolean
): SimulationResult => {
  const currentPrice = product.price;
  const cost = product.cost;
  const stock = product.stock;

  const newPrice = currentPrice * (1 - markdownPercent / 100);
  const unitCost = cost;

  // Elasticity for electronics is higher, apparel is lower
  const elasticity = product.category === "Electronics" ? -2.2 : -1.6;

  // Find lowest competitor price
  const compPricesForProduct = competitorPrices.filter((c) => c.productId === product.id);
  const minCompPrice = compPricesForProduct.length > 0 
    ? Math.min(...compPricesForProduct.map((c) => c.price)) 
    : currentPrice;

  // Volume calculations
  let volumeMultiplier = 1.0;
  
  if (newPrice < minCompPrice) {
    // We are the cheapest! Big volume boost
    volumeMultiplier = 2.0 + (minCompPrice - newPrice) / currentPrice * 10;
  } else if (newPrice === minCompPrice) {
    volumeMultiplier = 1.4;
  } else {
    // Still more expensive than competitor
    volumeMultiplier = 0.85;
  }

  // If competitor matches, it dampens our volume boost
  if (competitorMatch) {
    volumeMultiplier *= 0.65;
  }

  // Elasticity boost on top
  const basePriceChange = (newPrice - currentPrice) / currentPrice;
  const elasticityVolumeBoost = 1 + (basePriceChange * elasticity);
  
  const finalVolumeMultiplier = Math.max(0.5, volumeMultiplier * elasticityVolumeBoost);

  const baseSales = Math.max(5, Math.round(stock * 0.1));
  const simulatedSales = Math.round(baseSales * finalVolumeMultiplier);

  const baseRevenue = baseSales * currentPrice;
  const simulatedRevenue = simulatedSales * newPrice;

  const baseProfit = baseSales * (currentPrice - unitCost);
  const simulatedProfit = simulatedSales * (newPrice - unitCost);

  const revenueImpact = simulatedRevenue - baseRevenue;
  const profitImpact = simulatedProfit - baseProfit;

  const stockDrainDays = Math.max(1, Math.round(stock / simulatedSales));

  return {
    revenueImpact,
    profitImpact,
    salesVolume: simulatedSales,
    stockDrainDays,
    roiPercent: simulatedProfit > 0 ? (simulatedProfit / (simulatedSales * unitCost)) * 100 : 0,
  };
};

/**
 * Run Promotion ROI Simulation
 */
export const simulatePromotion = (
  product: Product,
  discountPercent: number,
  marketingBudget: number,
  durationDays: number
): SimulationResult => {
  const currentPrice = product.price;
  const cost = product.cost;
  const stock = product.stock;

  const promoPrice = currentPrice * (1 - discountPercent / 100);
  const marginPerUnit = promoPrice - cost;

  // Conversion rate lift from marketing push and discount
  // Every ₹8,000 ($100) marketing budget adds 15% volume. Every 1% discount adds 3% volume.
  const budgetLift = ((marketingBudget / 80) / 100) * 0.15;
  const discountLift = (discountPercent / 100) * 3.0;
  const finalVolumeLift = 1.0 + budgetLift + discountLift;

  const baseSalesPerDay = Math.max(3, Math.round(stock * 0.05));
  const baseTotalSales = baseSalesPerDay * durationDays;
  const promoTotalSales = Math.min(stock, Math.round(baseTotalSales * finalVolumeLift));

  const baseRevenue = baseTotalSales * currentPrice;
  const promoRevenue = promoTotalSales * promoPrice;

  const baseProfit = baseTotalSales * (currentPrice - cost);
  const promoProfit = promoTotalSales * marginPerUnit - marketingBudget;

  const revenueImpact = promoRevenue - baseRevenue;
  const profitImpact = promoProfit - baseProfit;

  const stockDrainDays = promoTotalSales > 0 ? Math.max(1, Math.round(stock / (promoTotalSales / durationDays))) : 99;
  
  // ROI = Net Profit Increase / Marketing Investment
  const roiPercent = marketingBudget > 0 ? (profitImpact / marketingBudget) * 100 : 0;

  return {
    revenueImpact,
    profitImpact,
    salesVolume: promoTotalSales,
    stockDrainDays,
    roiPercent,
  };
};
