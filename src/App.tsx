import React, { useState, useEffect, useRef } from "react";
import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  Percent,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowRight,
  Search,
  MessageSquare,
  Play,
  Sliders,
  Shield,
  Activity,
  ChevronRight,
  Info,
  ShoppingBag,
  Sparkles,
  RefreshCw,
  SlidersHorizontal,
  Zap,
  BarChart3,
  Layers,
  Settings,
  Send,
  X,
  LogOut
} from "lucide-react";
import {
  initialProducts,
  initialCompetitorPrices,
  initialDecisions,
  initialForecasts,
  initialAlerts,
  initialActivities
} from "./data";
import { Product, PricingDecision, CompetitorPrice, Forecast, Alert, Activity as UserActivity, ChatMessage } from "./types";
import { formatCurrency, formatPercent, calculatePricingElasticity, simulatePriceWar, simulatePromotion } from "./utils";
import LoginScreen from "./components/LoginScreen";

export default function App() {
  // User Authentication State
  const [user, setUser] = useState<{ email: string; name: string; role: string } | null>(() => {
    const stored = localStorage.getItem("pricepilot_user");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"dashboard" | "simulator" | "copilot" | "competitors" | "activities">("dashboard");

  // Core local states (synchronizes price changes and updates simulated KPIs!)
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [competitorPrices, setCompetitorPrices] = useState<CompetitorPrice[]>(initialCompetitorPrices);
  const [decisions, setDecisions] = useState<PricingDecision[]>(initialDecisions);
  const [forecasts, setForecasts] = useState<Forecast[]>(initialForecasts);
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);
  const [activities, setActivities] = useState<UserActivity[]>(initialActivities);

  // Interaction State
  const [selectedProduct, setSelectedProduct] = useState<Product>(initialProducts[0]);
  const [selectedDecision, setSelectedDecision] = useState<PricingDecision | null>(initialDecisions[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Elasticity Simulator Sliders
  const [simulatedPrice, setSimulatedPrice] = useState<number>(initialProducts[0].price);
  
  // Price War Simulator Parameters
  const [selectedWarProduct, setSelectedWarProduct] = useState<Product>(initialProducts[1]); // Default VoltCharge
  const [warMarkdown, setWarMarkdown] = useState<number>(15);
  const [competitorMatch, setCompetitorMatch] = useState<boolean>(true);

  // Promotion ROI Optimizer Parameters
  const [promoProduct, setPromoProduct] = useState<Product>(initialProducts[0]);
  const [promoDiscount, setPromoDiscount] = useState<number>(15);
  const [promoBudget, setPromoBudget] = useState<number>(24000);
  const [promoDuration, setPromoDuration] = useState<number>(7);

  // Copilot Chat
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-msg",
      role: "assistant",
      content: "Hello! I am **PricePilot Copilot**, your real-time strategic pricing consultant. I have loaded your product catalog, recent competitor undercuts, and latest sales forecasts. How can I assist you with your pricing strategy today?",
      createdAt: new Date().toISOString()
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Toast Feedback State
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "warning" } | null>(null);

  const triggerToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Sync simulator price slider when selected product changes
  useEffect(() => {
    setSimulatedPrice(selectedProduct.price);
  }, [selectedProduct]);

  // Scroll copilot chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Handle Copilot Presets
  const handlePresetClick = (promptText: string) => {
    setChatInput(promptText);
    sendMessage(promptText);
  };

  // Chat Submission to API
  const sendMessage = async (overrideText?: string) => {
    const textToSend = overrideText || chatInput;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: textToSend,
      createdAt: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!overrideText) setChatInput("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
          context: {
            products,
            alerts,
            competitorPrices: competitorPrices.filter(c => c.productId === selectedProduct.id)
          }
        })
      });

      if (!response.ok) {
        throw new Error("Failed to contact PricePilot Copilot server.");
      }

      const data = await response.json();
      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: data.content || "I couldn't process that command. Let me try again shortly.",
        createdAt: new Date().toISOString()
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-error-${Date.now()}`,
          role: "assistant",
          content: "⚠️ **Connection Error**: Unable to reach the server. Please check your network or verify that your `GEMINI_API_KEY` is added to the AI Studio Secrets.",
          createdAt: new Date().toISOString()
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // Action: Approve pricing recommendation
  const handleApprove = (decisionId: string) => {
    setDecisions(prev =>
      prev.map(d => (d.id === decisionId ? { ...d, approved: true } : d))
    );
    triggerToast("Pricing recommendation approved successfully!", "success");

    // Add activity log
    const decision = decisions.find(d => d.id === decisionId);
    if (decision) {
      const product = products.find(p => p.id === decision.productId);
      const newActivity: UserActivity = {
        id: `act-${Date.now()}`,
        userId: "madhusridharan1805@gmail.com",
        action: "RECOMMENDATION_APPROVED",
        details: {
          productId: decision.productId,
          productName: product?.name || "Unknown SKU",
          recommendedPrice: decision.recommendedPrice,
          optimizedPrice: decision.optimizedPrice
        },
        createdAt: new Date().toISOString()
      };
      setActivities(prev => [newActivity, ...prev]);
    }
  };

  // Action: Apply pricing recommendation (actually updates the live product catalog!)
  const handleApply = (decisionId: string) => {
    const decision = decisions.find(d => d.id === decisionId);
    if (!decision) return;

    // Update Live Product Price with optimizedPrice
    setProducts(prev =>
      prev.map(p => {
        if (p.id === decision.productId) {
          return { ...p, price: decision.optimizedPrice };
        }
        return p;
      })
    );

    // Update Decision Status
    setDecisions(prev =>
      prev.map(d => (d.id === decisionId ? { ...d, approved: true, applied: true } : d))
    );

    // Clear alert matching this product warning
    setAlerts(prev =>
      prev.map(a => {
        if (decision.productId === "prod-102" && a.type === "COMPETITOR_UNDER_CUT") {
          return { ...a, read: true };
        }
        if (decision.productId === "prod-103" && a.type === "STOCK_DRAIN_RISK") {
          return { ...a, read: true };
        }
        return a;
      })
    );

    triggerToast(`Optimized price of ${formatCurrency(decision.optimizedPrice)} applied instantly to product catalog!`, "success");

    // Add activity log
    const product = products.find(p => p.id === decision.productId);
    const newActivity: UserActivity = {
      id: `act-${Date.now()}`,
      userId: "madhusridharan1805@gmail.com",
      action: "PRICE_APPLIED_LIVE",
      details: {
        productId: decision.productId,
        productName: product?.name || "Unknown SKU",
        oldPrice: decision.currentPrice,
        appliedPrice: decision.optimizedPrice,
        profitIncreasePercent: decision.profitIncrease
      },
      createdAt: new Date().toISOString()
    };
    setActivities(prev => [newActivity, ...prev]);
  };

  // Action: Mark alert as read
  const handleDismissAlert = (alertId: string) => {
    setAlerts(prev => prev.map(a => (a.id === alertId ? { ...a, read: true } : a)));
    triggerToast("Alert marked as completed.", "info");
  };

  // Category filter selection helper
  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = categoryFilter === "All" || p.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  // Dynamic KPI Calculation base
  const totalOriginalRevenue = initialProducts.reduce((sum, p) => sum + p.price * p.stock, 0);
  const totalCurrentRevenue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
  const grossProfitGain = products.reduce((sum, p) => {
    const originalProduct = initialProducts.find(ip => ip.id === p.id);
    const originalUnitProfit = (originalProduct?.price || p.price) - p.cost;
    const currentUnitProfit = p.price - p.cost;
    return sum + (currentUnitProfit - originalUnitProfit) * p.stock;
  }, 0);

  const pendingDecisionsCount = decisions.filter(d => !d.applied).length;
  const criticalAlertsCount = alerts.filter(a => !a.read && a.severity === "CRITICAL").length;

  // Elasticity Simulation calculations
  const elasticityMetrics = calculatePricingElasticity(selectedProduct, simulatedPrice);

  // Price War Simulation output
  const priceWarResult = simulatePriceWar(selectedWarProduct, competitorPrices, warMarkdown, competitorMatch);

  // Promotion ROI Simulation output
  const promoResult = simulatePromotion(promoProduct, promoDiscount, promoBudget, promoDuration);

  // Formatter for timestamp date
  const formatDate = (isoStr: string) => {
    const d = new Date(isoStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " - " + d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  if (!user) {
    return (
      <LoginScreen
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          localStorage.setItem("pricepilot_user", JSON.stringify(loggedInUser));
          triggerToast(`Welcome back, ${loggedInUser.name}! Secure session initiated.`, "success");
        }}
      />
    );
  }

  return (
    <div id="pricepilot-root" className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-teal-500 selection:text-slate-950">
      
      {/* Dynamic Toast Feedback Banner */}
      {toast && (
        <div id="toast-notification" className={`fixed top-6 right-6 z-50 flex items-center gap-3.5 px-5 py-4 rounded-2xl shadow-2xl border backdrop-blur-md transition-all duration-300 ${
          toast.type === "success" ? "bg-teal-950/90 border-teal-500/40 text-teal-200 shadow-teal-500/10" :
          toast.type === "warning" ? "bg-cyan-950/90 border-cyan-500/40 text-cyan-200 shadow-cyan-500/10" :
          "bg-slate-900/90 border-slate-700/50 text-slate-200 shadow-slate-950/55"
        }`}>
          {toast.type === "success" && <CheckCircle className="h-5 w-5 text-teal-400 shrink-0" />}
          {toast.type === "warning" && <AlertTriangle className="h-5 w-5 text-cyan-400 shrink-0" />}
          {toast.type === "info" && <Info className="h-5 w-5 text-blue-400 shrink-0" />}
          <span className="text-sm font-semibold tracking-wide">{toast.message}</span>
        </div>
      )}

      {/* Main Structural Layout Wrapper */}
      <div className="flex flex-col min-h-screen">
        
        {/* Top Header Panel */}
        <header id="pricepilot-header" className="border-b border-slate-800/80 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40 shadow-lg shadow-slate-950/10">
          {/* Aesthetic Gradient Top accent bar */}
          <div className="h-[2px] w-full bg-gradient-to-r from-teal-500 via-emerald-400 to-indigo-600"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            
            {/* Branding Identity */}
            <div className="flex items-center gap-3.5">
              <div className="bg-gradient-to-tr from-teal-500 to-indigo-600 p-2.5 rounded-xl text-slate-950 shadow-lg shadow-teal-500/20 hover:rotate-6 transition-all duration-300">
                <Zap className="h-5.5 w-5.5 text-white animate-pulse" />
              </div>
              <div>
                <h1 className="text-lg font-black tracking-tight bg-gradient-to-r from-teal-400 via-emerald-300 to-indigo-300 bg-clip-text text-transparent">
                  PricePilot AI
                </h1>
                <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-teal-400 animate-pulse"></span>
                  Budget-Friendly Retail Catalog • Stable Pricing Mode
                </p>
              </div>
            </div>

            {/* Main Tabs Navigation */}
            <nav id="pricepilot-navigation" className="flex flex-wrap items-center gap-1 bg-slate-950/60 p-1.5 rounded-2xl border border-slate-800/80 self-start lg:self-auto">
              <button
                id="tab-dashboard"
                onClick={() => setActiveTab("dashboard")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer ${
                  activeTab === "dashboard" 
                    ? "bg-slate-900 text-teal-400 border border-slate-800 shadow shadow-teal-500/5" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/20"
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Dashboard
              </button>
              <button
                id="tab-simulator"
                onClick={() => setActiveTab("simulator")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer ${
                  activeTab === "simulator" 
                    ? "bg-slate-900 text-teal-400 border border-slate-800 shadow shadow-teal-500/5" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/20"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Simulator
              </button>
              <button
                id="tab-copilot"
                onClick={() => setActiveTab("copilot")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer relative ${
                  activeTab === "copilot" 
                    ? "bg-slate-900 text-teal-400 border border-slate-800 shadow shadow-teal-500/5" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/20"
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Copilot
                <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
                </span>
              </button>
              <button
                id="tab-competitors"
                onClick={() => setActiveTab("competitors")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer ${
                  activeTab === "competitors" 
                    ? "bg-slate-900 text-teal-400 border border-slate-800 shadow shadow-teal-500/5" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/20"
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Competitors
              </button>
              <button
                id="tab-activities"
                onClick={() => setActiveTab("activities")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer ${
                  activeTab === "activities" 
                    ? "bg-slate-900 text-teal-400 border border-slate-800 shadow shadow-teal-500/5" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/20"
                }`}
              >
                <Activity className="h-3.5 w-3.5" />
                Audit Logs
              </button>
            </nav>

            {/* Profile / System status */}
            <div id="profile-meta" className="flex items-center gap-3 border-l border-slate-800 pl-4 shrink-0">
              <div className="text-right hidden sm:block">
                <span className="block text-[9px] text-teal-400 font-mono font-bold leading-none mb-1 uppercase tracking-wider">{user.role}</span>
                <span className="block text-xs font-bold text-slate-200">{user.name}</span>
              </div>
              <div className="h-8.5 w-8.5 rounded-xl bg-gradient-to-tr from-teal-500/10 to-indigo-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 font-bold text-xs shadow shadow-teal-500/5">
                {user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
              </div>
              <button
                id="btn-logout"
                onClick={() => {
                  localStorage.removeItem("pricepilot_user");
                  setUser(null);
                  triggerToast("Logged out successfully.", "info");
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-violet-400 hover:bg-violet-500/10 transition-all cursor-pointer border border-transparent hover:border-violet-500/20"
                title="Logout from PricePilot"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>

          </div>
        </header>

        {/* Outer body area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          {/* ==================== ACTIVE ALERTS CORNER ==================== */}
          {alerts.filter(a => !a.read).length > 0 && (
            <div id="urgent-alerts-banner" className="mb-8 space-y-3">
              {alerts.filter(a => !a.read).map(alert => (
                <div
                  key={alert.id}
                  id={`alert-row-${alert.id}`}
                  className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center md:justify-between gap-4 transition-all duration-300 ${
                    alert.severity === "CRITICAL"
                      ? "bg-cyan-950/30 border-cyan-800/60 text-cyan-200"
                      : alert.severity === "WARNING"
                      ? "bg-cyan-950/30 border-cyan-800/60 text-cyan-200"
                      : "bg-slate-900/60 border-slate-800 text-slate-300"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      {alert.severity === "CRITICAL" ? (
                        <AlertTriangle className="h-5 w-5 text-cyan-400 animate-pulse" />
                      ) : (
                        <Info className="h-5 w-5 text-cyan-400" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs uppercase font-mono tracking-widest font-bold text-cyan-400">
                          {alert.severity}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">• {formatDate(alert.createdAt)}</span>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-100">{alert.title}</h4>
                      <p className="text-xs text-slate-300 mt-1">{alert.message}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-auto">
                    {alert.type === "COMPETITOR_UNDER_CUT" && (
                      <button
                        id={`btn-alert-respond-${alert.id}`}
                        onClick={() => {
                          const matchingDecision = decisions.find(d => d.productId === "prod-102");
                          if (matchingDecision) {
                            setSelectedDecision(matchingDecision);
                            setActiveTab("dashboard");
                            triggerToast("Navigated to VoltCharge optimization recommendation.", "info");
                          } else {
                            setActiveTab("simulator");
                          }
                        }}
                        className="px-3 py-1.5 text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition"
                      >
                        Match Price Optimization
                      </button>
                    )}
                    {alert.type === "STOCK_DRAIN_RISK" && (
                      <button
                        id={`btn-alert-mitigate-${alert.id}`}
                        onClick={() => {
                          const matchingDecision = decisions.find(d => d.productId === "prod-103");
                          if (matchingDecision) {
                            setSelectedDecision(matchingDecision);
                            setActiveTab("dashboard");
                          } else {
                            setActiveTab("simulator");
                          }
                        }}
                        className="px-3 py-1.5 text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition"
                      >
                        Adjust Premium Surcharge
                      </button>
                    )}
                    <button
                      id={`btn-alert-dismiss-${alert.id}`}
                      onClick={() => handleDismissAlert(alert.id)}
                      className="px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 rounded-lg transition"
                    >
                      Acknowledge
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ==================== TAB 1: EXECUTIVE DASHBOARD ==================== */}
          {activeTab === "dashboard" && (
            <div id="dashboard-tab-content" className="space-y-8 animate-fade-in">
              
              {/* Executive Summary Cards */}
              <div id="executive-stats" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                
                <div id="stat-revenue" className="bg-slate-900/60 backdrop-blur-md border border-slate-800/80 p-5 rounded-2xl relative overflow-hidden shadow-xl shadow-slate-950/20 hover:border-teal-500/30 hover:shadow-teal-500/5 hover:-translate-y-1 transition-all duration-300 group">
                  <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-br from-teal-500/10 to-transparent rounded-bl-full pointer-events-none transition-all duration-300 group-hover:scale-110" />
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-teal-500" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Dynamic Revenue</span>
                    <div className="p-2 bg-teal-500/10 text-teal-400 rounded-xl border border-teal-500/20 transition-all duration-300 group-hover:bg-teal-500 group-hover:text-slate-950">
                      <TrendingUp className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-2xl font-black tracking-tight text-white font-mono leading-none">
                      {formatCurrency(totalCurrentRevenue)}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-2.5">
                      <span className="text-xs font-black text-teal-400 font-mono">
                        {formatPercent(((totalCurrentRevenue - totalOriginalRevenue) / totalOriginalRevenue) * 100)}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">vs catalog baseline</span>
                    </div>
                  </div>
                </div>

                <div id="stat-profit" className="bg-slate-900/60 backdrop-blur-md border border-slate-800/80 p-5 rounded-2xl relative overflow-hidden shadow-xl shadow-slate-950/20 hover:border-emerald-500/30 hover:shadow-emerald-500/5 hover:-translate-y-1 transition-all duration-300 group">
                  <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-bl-full pointer-events-none transition-all duration-300 group-hover:scale-110" />
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Gross Profit Gain</span>
                    <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20 transition-all duration-300 group-hover:bg-emerald-500 group-hover:text-slate-950">
                      <IndianRupee className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-2xl font-black tracking-tight text-emerald-400 font-mono leading-none">
                      +{formatCurrency(grossProfitGain)}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-2.5">
                      <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block"></span>
                        Active margin captures
                      </span>
                    </div>
                  </div>
                </div>

                <div id="stat-pending" className="bg-slate-900/60 backdrop-blur-md border border-slate-800/80 p-5 rounded-2xl relative overflow-hidden shadow-xl shadow-slate-950/20 hover:border-indigo-500/30 hover:shadow-indigo-500/5 hover:-translate-y-1 transition-all duration-300 group">
                  <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-bl-full pointer-events-none transition-all duration-300 group-hover:scale-110" />
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Pending Decisions</span>
                    <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20 transition-all duration-300 group-hover:bg-indigo-500 group-hover:text-slate-950">
                      <Clock className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-2xl font-black tracking-tight text-white font-mono leading-none">
                      {pendingDecisionsCount}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-2.5">
                      <span className="text-[10px] text-slate-500 font-mono">SKU optimization requests</span>
                    </div>
                  </div>
                </div>

                <div id="stat-alerts" className="bg-slate-900/60 backdrop-blur-md border border-slate-800/80 p-5 rounded-2xl relative overflow-hidden shadow-xl shadow-slate-950/20 hover:border-violet-500/30 hover:shadow-violet-500/5 hover:-translate-y-1 transition-all duration-300 group">
                  <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-br from-violet-500/10 to-transparent rounded-bl-full pointer-events-none transition-all duration-300 group-hover:scale-110" />
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-violet-500" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Critical Alerts</span>
                    <div className="p-2 bg-violet-500/10 text-violet-400 rounded-xl border border-violet-500/20 transition-all duration-300 group-hover:bg-violet-500 group-hover:text-slate-950">
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-2xl font-black tracking-tight text-violet-500 font-mono leading-none">
                      {criticalAlertsCount}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-2.5">
                      <span className="text-[10px] text-slate-500 font-mono">Urgent pricing deviations</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Central Panel Grid: Left is Optimization Queue, Right is SHAP Explainable Factors */}
              <div id="optimization-control" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Pending Recommendations Queue */}
                <div id="queue-container" className="lg:col-span-2 space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                        <Sparkles className="h-4.5 w-4.5 text-teal-400 animate-pulse" />
                        AI-Powered Pricing Recommendations Queue
                      </h2>
                      <p className="text-[11px] text-slate-400 mt-0.5">Select a catalog SKU to inspect granular SHAP relative factors and margins.</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {decisions.map(decision => {
                      const product = products.find(p => p.id === decision.productId);
                      if (!product) return null;

                      const isSelected = selectedDecision?.id === decision.id;

                      return (
                        <div
                          key={decision.id}
                          id={`decision-card-${decision.id}`}
                          onClick={() => setSelectedDecision(decision)}
                          className={`p-4.5 rounded-2xl border transition-all duration-300 cursor-pointer relative overflow-hidden ${
                            isSelected
                              ? "bg-slate-900/90 border-teal-500 shadow-lg shadow-teal-500/5 translate-x-1"
                              : "bg-slate-900/50 border-slate-800/80 hover:border-slate-700/80 hover:bg-slate-900/70"
                          }`}
                        >
                          {/* Left accent vertical indicator */}
                          <div className={`absolute left-0 top-0 bottom-0 w-1 transition-all duration-300 ${
                            isSelected ? "bg-teal-500" : "bg-transparent group-hover:bg-slate-700"
                          }`} />

                          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                            
                            {/* Product Info */}
                            <div className="flex items-center gap-3.5">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="h-12 w-12 rounded-xl object-cover border border-slate-800/60 shadow-md shadow-slate-950/20"
                              />
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-[9px] font-mono bg-slate-850 border border-slate-800 text-slate-300 px-2 py-0.5 rounded-lg font-bold">
                                    {product.sku}
                                  </span>
                                  <span className="text-[9px] font-mono bg-indigo-950/80 border border-indigo-900/40 text-indigo-300 px-2 py-0.5 rounded-lg">
                                    {product.category}
                                  </span>
                                  {!decision.applied && (
                                    <span className="h-1.5 w-1.5 rounded-full bg-teal-400 animate-ping"></span>
                                  )}
                                </div>
                                <h3 className="text-sm font-bold text-slate-100 mt-1.5">{product.name}</h3>
                              </div>
                            </div>

                            {/* Price Comparison Block */}
                            <div className="flex items-center gap-4 sm:gap-5 self-start xl:self-center flex-wrap sm:flex-nowrap">
                              
                              <div className="text-right">
                                <span className="block text-[9px] text-slate-500 font-mono uppercase tracking-widest">Current</span>
                                <span className="text-xs font-bold text-slate-300 font-mono">
                                  {formatCurrency(decision.currentPrice)}
                                </span>
                              </div>

                              <div className="flex flex-col items-center justify-center shrink-0">
                                <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                                <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded mt-1 ${
                                  decision.optimizedPrice > decision.currentPrice
                                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10"
                                    : "bg-violet-500/10 text-violet-400 border border-violet-500/10"
                                }`}>
                                  {decision.optimizedPrice > decision.currentPrice ? "Markup" : "Markdown"}
                                </span>
                              </div>

                              <div className="text-right">
                                <span className="block text-[9px] text-slate-500 font-mono uppercase tracking-widest">Baseline</span>
                                <span className="text-xs font-bold text-indigo-300 font-mono">
                                  {formatCurrency(decision.recommendedPrice)}
                                </span>
                              </div>

                              <div className="text-right bg-gradient-to-r from-teal-500/5 to-emerald-500/5 border border-teal-500/20 px-3 py-1.5 rounded-xl shadow-inner">
                                <span className="block text-[8px] text-teal-400 font-mono uppercase font-black tracking-wider flex items-center justify-end gap-1">
                                  <Sparkles className="h-2.5 w-2.5 animate-pulse" /> AI OPTIMIZED
                                </span>
                                <span className="text-xs sm:text-sm font-black text-teal-400 font-mono">
                                  {formatCurrency(decision.optimizedPrice)}
                                </span>
                              </div>

                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2 self-end xl:self-auto shrink-0">
                              {decision.applied ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-teal-500/10 text-teal-400 border border-teal-500/20">
                                  <CheckCircle className="h-3.5 w-3.5" />
                                  Applied Live
                                </span>
                              ) : (
                                <>
                                  <button
                                    id={`btn-approve-${decision.id}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleApprove(decision.id);
                                    }}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-250 cursor-pointer ${
                                      decision.approved
                                        ? "bg-slate-800/50 text-slate-500 border border-slate-800/80 cursor-not-allowed"
                                        : "bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-slate-200 active:scale-95"
                                    }`}
                                    disabled={decision.approved}
                                  >
                                    {decision.approved ? "Approved" : "Approve"}
                                  </button>
                                  <button
                                    id={`btn-apply-${decision.id}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleApply(decision.id);
                                    }}
                                    className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 transition-all duration-200 cursor-pointer active:scale-95 shadow-md shadow-teal-500/10"
                                  >
                                    Apply Live Price
                                  </button>
                                </>
                              )}
                            </div>

                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Explainable AI Sidebar (SHAP factors) */}
                <div id="explainable-sidebar" className="bg-slate-900/60 backdrop-blur-md border border-slate-800/85 p-6 rounded-2xl space-y-6 shadow-xl shadow-slate-950/20">
                  
                  <div>
                    <h3 className="text-sm font-black text-slate-100 flex items-center gap-2">
                      <Shield className="h-4.5 w-4.5 text-teal-400" />
                      Explainable SHAP Model Factors
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Dynamic weights driving the active catalog recommendation.
                    </p>
                  </div>

                  {selectedDecision ? (
                    <div className="space-y-6 animate-fade-in">
                      
                      {/* Pricing reason summary */}
                      <div className="p-4 rounded-xl bg-slate-950 border border-slate-850/80 relative overflow-hidden">
                        <div className="absolute top-0 left-0 bottom-0 w-[3px] bg-gradient-to-b from-teal-500 to-indigo-500" />
                        <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block mb-1">
                          Strategic Justification
                        </span>
                        <p className="text-xs text-slate-200 leading-relaxed italic">
                          &ldquo;{selectedDecision.reason}&rdquo;
                        </p>
                      </div>

                      {/* AI Model Price Comparison */}
                      <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-850 space-y-3 shadow-inner">
                        <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">
                          AI Model Comparison
                        </span>
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="p-2 rounded-xl bg-slate-900 border border-slate-850">
                            <span className="block text-[8px] text-slate-500 uppercase font-mono tracking-wider">Current</span>
                            <span className="text-xs font-bold text-slate-300 font-mono">
                              {formatCurrency(selectedDecision.currentPrice)}
                            </span>
                          </div>
                          <div className="p-2 rounded-xl bg-slate-900 border border-slate-850">
                            <span className="block text-[8px] text-slate-500 uppercase font-mono tracking-wider">Baseline</span>
                            <span className="text-xs font-bold text-indigo-300 font-mono">
                              {formatCurrency(selectedDecision.recommendedPrice)}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-teal-500/10 border border-teal-500/20">
                            <span className="block text-[8px] text-teal-400 uppercase font-black font-mono tracking-wider">Optimized</span>
                            <span className="text-xs font-black text-teal-400 font-mono">
                              {formatCurrency(selectedDecision.optimizedPrice)}
                            </span>
                          </div>
                        </div>
                        <div className="text-[10px] text-slate-400 leading-relaxed flex items-center gap-1 justify-center bg-slate-900/40 py-1.5 rounded-lg border border-slate-850">
                          <span className="text-teal-400 font-bold">★ Calibrated:</span> Model maximizes gross catalog volume.
                        </div>
                      </div>

                      {/* SHAP impact factor visual graph */}
                      <div className="space-y-4">
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">
                          Feature Relative Weights
                        </span>

                        <div className="space-y-4">
                          {selectedDecision.shapFactors?.map((f, idx) => {
                            const isPositive = f.impact === "positive";
                            const weightPercent = Math.min(100, Math.round(Math.abs(f.weight) * 100));

                            return (
                              <div key={idx} className="space-y-1.5">
                                <div className="flex justify-between items-center text-xs">
                                  <span className="font-semibold text-slate-300">{f.factor}</span>
                                  <span className={`font-mono font-bold text-xs ${isPositive ? "text-emerald-400" : "text-violet-400"}`}>
                                    {isPositive ? "+" : ""}{Math.round(f.weight * 100)}%
                                  </span>
                                </div>
                                
                                {/* Progress slider */}
                                <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden relative border border-slate-900 shadow-inner">
                                  <div
                                    className={`h-full rounded-full ${
                                      isPositive ? "bg-gradient-to-r from-teal-500 via-emerald-400 to-teal-400" : "bg-gradient-to-r from-violet-600 to-violet-400"
                                    }`}
                                    style={{ width: `${weightPercent}%` }}
                                  />
                                </div>
                                <p className="text-[10px] text-slate-500 leading-normal">{f.description}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Technical Confidence Margin */}
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800 text-xs">
                        <div>
                          <span className="text-slate-500 block text-[10px] font-mono uppercase tracking-wider mb-0.5">Confidence</span>
                          <span className="font-mono text-slate-200 font-bold">
                            {(selectedDecision.confidence * 100).toFixed(0)}% Accuracy
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px] font-mono uppercase tracking-wider mb-0.5">Risk Level</span>
                          <span className={`font-mono font-bold ${
                            selectedDecision.riskLevel === "High" ? "text-violet-400" :
                            selectedDecision.riskLevel === "Medium" ? "text-cyan-400" :
                            "text-teal-400"
                          }`}>
                            {selectedDecision.riskLevel} Risk
                          </span>
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="text-center py-16 text-slate-500 text-xs flex flex-col items-center justify-center gap-3">
                      <div className="p-3 bg-slate-950 rounded-full border border-slate-850/80 text-slate-600">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <p>Select a pending card on the left to review Strategic Model weights.</p>
                    </div>
                  )}

                </div>

              </div>

              {/* Demand Forecasting & Seasonality section */}
              <div id="demand-forecast" className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 p-6 rounded-3xl shadow-xl shadow-slate-950/10">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                      <TrendingUp className="h-4.5 w-4.5 text-indigo-400" />
                      Dynamic 7-Day Demand & Revenue Forecast
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Predictive simulation of daily sales volumes with calendar-adjusted festival surges and weekend boosts.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800/60 self-start md:self-auto">
                    {products.slice(0, 3).map(p => (
                      <button
                        key={p.id}
                        id={`btn-forecast-p-${p.id}`}
                        onClick={() => setSelectedProduct(p)}
                        className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                          selectedProduct.id === p.id 
                            ? "bg-slate-800 text-teal-400 shadow shadow-teal-500/5 font-bold" 
                            : "text-slate-500 hover:text-slate-300"
                        }`}
                      >
                        {p.name.split(" ")[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Customized SVG line graph (Guarantees zero React 19 type errors or responsive bugs) */}
                <div id="forecast-chart-panel" className="bg-slate-950/70 rounded-2xl border border-slate-850/80 p-5">
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-5 px-1">
                    <span className="flex items-center gap-1.5 font-mono">
                      <span className="h-2 w-2 rounded-full bg-teal-500 inline-block shadow shadow-teal-500/30" />
                      Predicted Demand (Units)
                    </span>
                    <span className="flex items-center gap-1.5 font-mono">
                      <span className="h-2 w-2 rounded-full bg-indigo-500 inline-block shadow shadow-indigo-500/30" />
                      Predicted Revenue (₹)
                    </span>
                  </div>

                  {/* SVG Canvas Area */}
                  <div className="relative h-64 w-full">
                    {(() => {
                      const productForecasts = forecasts.filter(f => f.productId === selectedProduct.id);
                      
                      const demandPointsStr = productForecasts.map((f, idx) => {
                        const x = 40 + idx * 100;
                        const demandY = 220 - (f.predictedDemand / 80) * 190;
                        return `${x},${demandY}`;
                      }).join(" ");

                      const revPointsStr = productForecasts.map((f, idx) => {
                        const x = 40 + idx * 100;
                        const revY = 220 - (f.predictedRevenue / 8000) * 190;
                        return `${x},${revY}`;
                      }).join(" ");

                      const demandAreaPointsStr = `${demandPointsStr} ${40 + (productForecasts.length - 1) * 100},220 40,220`;
                      const revAreaPointsStr = `${revPointsStr} ${40 + (productForecasts.length - 1) * 100},220 40,220`;

                      return (
                        <svg className="w-full h-full" viewBox="0 0 700 240" preserveAspectRatio="none">
                          <defs>
                            <linearGradient id="demandAreaGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.25" />
                              <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.00" />
                            </linearGradient>
                            <linearGradient id="revAreaGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.00" />
                            </linearGradient>
                          </defs>

                          {/* Grid lines */}
                          <line x1="40" y1="20" x2="680" y2="20" stroke="#1e293b" strokeOpacity="0.4" strokeDasharray="3 3" />
                          <line x1="40" y1="70" x2="680" y2="70" stroke="#1e293b" strokeOpacity="0.4" strokeDasharray="3 3" />
                          <line x1="40" y1="120" x2="680" y2="120" stroke="#1e293b" strokeOpacity="0.4" strokeDasharray="3 3" />
                          <line x1="40" y1="170" x2="680" y2="170" stroke="#1e293b" strokeOpacity="0.4" strokeDasharray="3 3" />
                          <line x1="40" y1="220" x2="680" y2="220" stroke="#1e293b" strokeOpacity="0.7" />

                          {/* Area fills */}
                          <polygon points={demandAreaPointsStr} fill="url(#demandAreaGradient)" />
                          <polygon points={revAreaPointsStr} fill="url(#revAreaGradient)" />

                          {/* Connected Polylines */}
                          <polyline points={demandPointsStr} fill="none" stroke="#14b8a6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                          <polyline points={revPointsStr} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" />

                          {/* Vertical line and labels */}
                          {productForecasts.map((f, idx) => {
                            const x = 40 + idx * 100;
                            const dateLabel = f.date.split("-").slice(1).join("/"); // MM/DD
                            const demandY = 220 - (f.predictedDemand / 80) * 190;
                            const revY = 220 - (f.predictedRevenue / 8000) * 190;

                            return (
                              <g key={f.id}>
                                <line x1={x} y1="20" x2={x} y2="220" stroke="#0f172a" strokeWidth="1.5" strokeOpacity="0.3" />
                                <text x={x} y="235" fill="#64748b" fontSize="10" textAnchor="middle" fontFamily="monospace" fontWeight="500">
                                  {dateLabel}
                                </text>
                                
                                <g>
                                  {/* Demand Circle marker */}
                                  <circle cx={x} cy={demandY} r="4" fill="#0f172a" stroke="#14b8a6" strokeWidth="2.5" />
                                  <text x={x} y={demandY - 9} fill="#14b8a6" fontSize="9.5" textAnchor="middle" fontWeight="700" fontFamily="monospace">
                                    {Math.round(f.predictedDemand)}
                                  </text>

                                  {/* Revenue Circle marker */}
                                  <circle cx={x} cy={revY} r="4" fill="#0f172a" stroke="#6366f1" strokeWidth="2.5" />
                                  <text x={x} y={revY - 9} fill="#a5b4fc" fontSize="9.5" textAnchor="middle" fontWeight="600" fontFamily="monospace">
                                    ₹{Math.round(f.predictedRevenue).toLocaleString('en-IN')}
                                  </text>

                                  {/* Festival / Event Annotations */}
                                  {f.festivalImpact && f.festivalImpact > 0 ? (
                                    <g>
                                      <rect x={x - 32} y="24" width="64" height="15" rx="5" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="1" strokeOpacity="0.7" />
                                      <text x={x} y="34" fill="#c084fc" fontSize="8.5" textAnchor="middle" fontWeight="bold">
                                        Festival Surge
                                      </text>
                                    </g>
                                  ) : null}
                                </g>
                              </g>
                            );
                          })}
                        </svg>
                      );
                    })()}
                  </div>

                  <div className="mt-5 p-4 bg-slate-900/40 rounded-xl border border-slate-850 text-xs text-slate-400 leading-relaxed">
                    <span className="text-teal-400 font-bold uppercase tracking-wider block mb-1 font-mono">Forecast Analysis Insight</span>
                    Selected Product: <strong className="text-slate-200">{selectedProduct.name}</strong>. Peak sales demand is projected around weekend periods, boosted by active promotions. Seasonal baseline adjustment is set at <strong className="text-slate-200">1.15x</strong> for this category.
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ==================== TAB 2: PRICING SIMULATOR ==================== */}
          {activeTab === "simulator" && (
            <div id="simulator-tab-content" className="space-y-8 animate-fade-in">
              
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <SlidersHorizontal className="h-4.5 w-4.5 text-teal-400" />
                    Dynamic Pricing Intelligence & Elasticity Simulator
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Interact with real market variables, simulate competitor responses, and calculate peak profitability.
                  </p>
                </div>
              </div>

              {/* Grid: Left is Sliders/Calculators, Right is Outputs */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* 1. Dynamic Slider controls */}
                <div className="lg:col-span-1 space-y-6">
                  
                  {/* Elasticity Calculator (Single SKU) */}
                  <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800/85 p-6 rounded-2xl space-y-5 shadow-xl shadow-slate-950/20">
                    <h3 className="text-sm font-black text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
                      <Sliders className="h-4.5 w-4.5 text-teal-400" />
                      Elasticity Price Simulator
                    </h3>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-400">Target Product</label>
                      <select
                        id="select-sim-product"
                        value={selectedProduct.id}
                        onChange={(e) => {
                          const p = products.find(prod => prod.id === e.target.value);
                          if (p) setSelectedProduct(p);
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-teal-500/50 focus:ring-1 focus:ring-teal-500/20 transition-all cursor-pointer"
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-3 bg-slate-950/40 p-3 rounded-xl border border-slate-850/60">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500 font-mono">Current Catalog Price</span>
                        <span className="font-mono text-slate-200 font-bold">{formatCurrency(selectedProduct.price)}</span>
                      </div>
                      <div className="flex justify-between text-xs border-t border-slate-900/60 pt-2">
                        <span className="text-slate-500 font-mono">Base Unit Cost</span>
                        <span className="font-mono text-slate-300">{formatCurrency(selectedProduct.cost)}</span>
                      </div>
                    </div>

                    {/* Elasticity settings */}
                    <div className="space-y-4 pt-3 border-t border-slate-800">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-300">Simulate Custom Price</label>
                        <span className="text-sm font-black text-teal-400 font-mono bg-teal-500/10 border border-teal-500/20 px-2 py-0.5 rounded-lg">
                          {formatCurrency(simulatedPrice)}
                        </span>
                      </div>

                      <input
                        id="price-elasticity-slider"
                        type="range"
                        min={selectedProduct.cost * 1.05} // guarantee above cost
                        max={selectedProduct.price * 1.5}
                        step="0.01"
                        value={simulatedPrice}
                        onChange={(e) => setSimulatedPrice(parseFloat(e.target.value))}
                        className="w-full accent-teal-400 h-1.5 bg-slate-950 rounded-lg cursor-ew-resize focus:outline-none"
                      />

                      <div className="flex justify-between text-[9px] font-mono text-slate-500">
                        <span>Cost Floor (₹{Math.round(selectedProduct.cost * 1.05).toLocaleString('en-IN')})</span>
                        <span>Ceiling Cap (₹{Math.round(selectedProduct.price * 1.5).toLocaleString('en-IN')})</span>
                      </div>
                    </div>

                    {/* Preset helper values */}
                    <div className="flex gap-2 pt-2">
                      <button
                        id="btn-preset-reset"
                        onClick={() => setSimulatedPrice(selectedProduct.price)}
                        className="flex-1 py-1.5 px-2 text-[10px] font-bold bg-slate-850 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800 hover:border-slate-700 transition active:scale-95 cursor-pointer"
                      >
                        Reset Base
                      </button>
                      <button
                        id="btn-preset-markup"
                        onClick={() => setSimulatedPrice(selectedProduct.price * 1.1)}
                        className="flex-1 py-1.5 px-2 text-[10px] font-bold bg-slate-850 hover:bg-slate-800 text-teal-400 rounded-lg border border-slate-800 hover:border-slate-700 transition active:scale-95 cursor-pointer"
                      >
                        +10% Mark
                      </button>
                      <button
                        id="btn-preset-markdown"
                        onClick={() => setSimulatedPrice(selectedProduct.price * 0.9)}
                        className="flex-1 py-1.5 px-2 text-[10px] font-bold bg-slate-850 hover:bg-slate-800 text-violet-400 rounded-lg border border-slate-800 hover:border-slate-700 transition active:scale-95 cursor-pointer"
                      >
                        -10% Disc
                      </button>
                    </div>

                  </div>

                </div>

                {/* 2. Elasticity simulation output results */}
                <div className="lg:col-span-2 space-y-6">
                  
                  <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800/85 p-6 rounded-2xl space-y-6 shadow-xl shadow-slate-950/20">
                    <h3 className="text-sm font-black text-slate-100 flex items-center gap-2">
                      <Zap className="h-4.5 w-4.5 text-teal-400" />
                      Dynamic Price Elasticity Simulation Output
                    </h3>

                    {/* Top Stats output */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      
                      <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-850/60 relative overflow-hidden group">
                        <div className="absolute top-0 left-0 bottom-0 w-[2px] bg-slate-800" />
                        <span className="text-[9px] text-slate-500 font-mono block uppercase tracking-wider">Projected Demand</span>
                        <span className="text-lg font-black text-slate-100 font-mono block mt-1.5">
                          {elasticityMetrics.projectedDemand} Units
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">predicted sales volume</span>
                      </div>

                      <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-850/60 relative overflow-hidden group">
                        <div className="absolute top-0 left-0 bottom-0 w-[2px] bg-teal-500" />
                        <span className="text-[9px] text-slate-500 font-mono block uppercase tracking-wider">Projected Revenue</span>
                        <span className="text-lg font-black text-teal-400 font-mono block mt-1.5">
                          {formatCurrency(elasticityMetrics.projectedRevenue)}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">expected turnover</span>
                      </div>

                      <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-850/60 relative overflow-hidden group">
                        <div className="absolute top-0 left-0 bottom-0 w-[2px] bg-indigo-500" />
                        <span className="text-[9px] text-slate-500 font-mono block uppercase tracking-wider">Unit Margin</span>
                        <span className="text-lg font-black text-indigo-400 font-mono block mt-1.5">
                          {elasticityMetrics.marginPercent.toFixed(1)}%
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          baseline: {elasticityMetrics.oldMarginPercent.toFixed(1)}%
                        </span>
                      </div>

                    </div>

                    {/* Narrative helper block */}
                    <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-300 leading-relaxed relative">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500" />
                      {simulatedPrice > selectedProduct.price ? (
                        <p>
                          📈 By optimizing the price upward to <strong className="text-teal-400">{formatCurrency(simulatedPrice)}</strong> (a {(((simulatedPrice - selectedProduct.price) / selectedProduct.price) * 100).toFixed(1)}% markup), unit margin increases. 
                          The simulated demand model expects daily sales to contract slightly to <strong className="text-slate-100">{elasticityMetrics.projectedDemand} units</strong>. Total daily net profit is estimated to perform with an upside potential.
                        </p>
                      ) : simulatedPrice < selectedProduct.price ? (
                        <p>
                          📉 Applying a markdown to <strong className="text-teal-400">{formatCurrency(simulatedPrice)}</strong> (a {(((selectedProduct.price - simulatedPrice) / selectedProduct.price) * 100).toFixed(1)}% discount) will trigger a conversion multiplier.
                          Daily sales volume is predicted to surge to <strong className="text-slate-100">{elasticityMetrics.projectedDemand} units</strong>, generating total daily revenue of <strong className="text-slate-100">{formatCurrency(elasticityMetrics.projectedRevenue)}</strong>.
                        </p>
                      ) : (
                        <p>
                          ⚖️ Currently displaying baseline pricing metrics. Adjust the price slider left to markdown or right to simulate premium catalog positioning.
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2.5">
                      <button
                        id="btn-apply-sim-price"
                        onClick={() => {
                          setProducts(prev =>
                            prev.map(p => (p.id === selectedProduct.id ? { ...p, price: simulatedPrice } : p))
                          );
                          triggerToast(`Successfully adjusted ${selectedProduct.name} catalog price to ${formatCurrency(simulatedPrice)}!`, "success");

                          // Add activity log
                          const newActivity: UserActivity = {
                            id: `act-${Date.now()}`,
                            userId: "madhusridharan1805@gmail.com",
                            action: "MANUAL_PRICE_ADJUSTMENT",
                            details: {
                              productId: selectedProduct.id,
                              productName: selectedProduct.name,
                              oldPrice: selectedProduct.price,
                              newPrice: simulatedPrice
                            },
                            createdAt: new Date().toISOString()
                          };
                          setActivities(prev => [newActivity, ...prev]);
                        }}
                        className="w-full py-3 rounded-xl text-xs font-black bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-350 text-slate-950 transition flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-teal-500/10 active:scale-98"
                      >
                        Apply Simulated Price to Catalog
                      </button>
                    </div>

                  </div>

                </div>

              </div>

              {/* Price War Simulator Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6 border-t border-slate-800">
                
                {/* 1. Price War Match/Ignore simulation */}
                <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800/85 p-6 rounded-2xl space-y-6 shadow-xl shadow-slate-950/20">
                  <div>
                    <h3 className="text-sm font-black text-slate-100 flex items-center gap-2">
                      <Shield className="h-5 w-5 text-violet-400" />
                      Competitor Price War Simulator
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Determine the ultimate financial fallout of undercutting active competitors or matching their markdown rates.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500">Target Product</label>
                      <select
                        id="select-war-product"
                        value={selectedWarProduct.id}
                        onChange={(e) => {
                          const p = products.find(prod => prod.id === e.target.value);
                          if (p) setSelectedWarProduct(p);
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500">Your Markdown (%)</label>
                      <input
                        id="input-war-markdown"
                        type="number"
                        min="1"
                        max="50"
                        value={warMarkdown}
                        onChange={(e) => setWarMarkdown(parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                      />
                    </div>
                  </div>

                  {/* Toggle Match */}
                  <div className="flex items-center justify-between p-4 bg-slate-950 rounded-xl border border-slate-850">
                    <div>
                      <span className="block text-xs font-bold text-slate-300">Competitors Will Match</span>
                      <span className="text-[10px] text-slate-500 font-mono leading-relaxed block mt-0.5">
                        Simulate if Amazon/Meesho match our undercutting rate
                      </span>
                    </div>
                    <button
                      id="btn-toggle-match"
                      onClick={() => setCompetitorMatch(!competitorMatch)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 border cursor-pointer active:scale-95 ${
                        competitorMatch ? "bg-violet-500/10 text-violet-400 border-violet-500/20" : "bg-slate-850 text-slate-400 border-slate-800"
                      }`}
                    >
                      {competitorMatch ? "YES (Match Rate)" : "NO (Ignored)"}
                    </button>
                  </div>

                  {/* Simulator outcome columns */}
                  <div className="grid grid-cols-2 gap-4">
                    
                    <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-850">
                      <span className="block text-[9px] text-slate-500 font-mono uppercase tracking-wider">Revenue Impact</span>
                      <span className={`text-sm font-black font-mono block mt-1.5 ${
                        priceWarResult.revenueImpact > 0 ? "text-emerald-400" : "text-violet-400"
                      }`}>
                        {priceWarResult.revenueImpact > 0 ? "+" : ""}{formatCurrency(priceWarResult.revenueImpact)}
                      </span>
                    </div>

                    <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-850">
                      <span className="block text-[9px] text-slate-500 font-mono uppercase tracking-wider">Profit Fallout</span>
                      <span className={`text-sm font-black font-mono block mt-1.5 ${
                        priceWarResult.profitImpact > 0 ? "text-emerald-400" : "text-violet-400"
                      }`}>
                        {priceWarResult.profitImpact > 0 ? "+" : ""}{formatCurrency(priceWarResult.profitImpact)}
                      </span>
                    </div>

                  </div>

                  {/* Warning on high burn rate */}
                  {priceWarResult.stockDrainDays < 5 && (
                    <div className="p-3.5 bg-violet-950/20 border border-violet-900/40 rounded-xl text-[11px] text-violet-300 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-violet-400 flex-shrink-0 animate-pulse" />
                      <span>
                        <strong>Stock depletion risk!</strong> Estimated stock drain in <strong className="text-white">{priceWarResult.stockDrainDays} days</strong>. Ensure restock is dispatched.
                      </span>
                    </div>
                  )}

                </div>

                {/* 2. Promotion ROI Optimizer */}
                <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800/85 p-6 rounded-2xl space-y-6 shadow-xl shadow-slate-950/20">
                  <div>
                    <h3 className="text-sm font-black text-slate-100 flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-indigo-400" />
                      Promotion ROI Optimizer
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Model coupon discounts, flash sales, and ad budgets to project total volume lift and net ROI percentages.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500">Select Promo SKU</label>
                      <select
                        id="select-promo-product"
                        value={promoProduct.id}
                        onChange={(e) => {
                          const p = products.find(prod => prod.id === e.target.value);
                          if (p) setPromoProduct(p);
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500">Discount Rate (%)</label>
                      <input
                        id="input-promo-discount"
                        type="number"
                        min="5"
                        max="60"
                        value={promoDiscount}
                        onChange={(e) => setPromoDiscount(parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500">Marketing Spend (₹)</label>
                      <input
                        id="input-promo-budget"
                        type="number"
                        min="0"
                        max="160000"
                        value={promoBudget}
                        onChange={(e) => setPromoBudget(parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500">Duration (Days)</label>
                      <input
                        id="input-promo-duration"
                        type="number"
                        min="1"
                        max="30"
                        value={promoDuration}
                        onChange={(e) => setPromoDuration(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                      />
                    </div>
                  </div>

                  {/* Promotion results */}
                  <div className="grid grid-cols-3 gap-3">
                    
                    <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-850 text-center">
                      <span className="block text-[8px] text-slate-500 font-mono uppercase tracking-wider">Sales Volume</span>
                      <span className="text-xs sm:text-sm font-black text-slate-100 font-mono block mt-1.5">
                        {promoResult.salesVolume} Units
                      </span>
                    </div>

                    <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-850 text-center">
                      <span className="block text-[8px] text-slate-500 font-mono uppercase tracking-wider">Profit Impact</span>
                      <span className={`text-xs sm:text-sm font-black font-mono block mt-1.5 ${
                        promoResult.profitImpact > 0 ? "text-emerald-400" : "text-violet-400"
                      }`}>
                        {promoResult.profitImpact > 0 ? "+" : ""}{formatCurrency(promoResult.profitImpact)}
                      </span>
                    </div>

                    <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-850 text-center">
                      <span className="block text-[8px] text-slate-500 font-mono uppercase tracking-wider">ROI Percent</span>
                      <span className={`text-xs sm:text-sm font-black font-mono block mt-1.5 ${
                        promoResult.roiPercent > 0 ? "text-teal-400" : "text-violet-400"
                      }`}>
                        {promoResult.roiPercent.toFixed(1)}%
                      </span>
                    </div>

                  </div>

                </div>

              </div>

            </div>
          )}

          {/* ==================== TAB 3: COPILOT CONVERSATIONAL CHAT ==================== */}
          {activeTab === "copilot" && (
            <div id="copilot-tab-content" className="bg-slate-900/60 backdrop-blur-md border border-slate-800/85 rounded-3xl overflow-hidden flex flex-col h-[650px] animate-fade-in shadow-xl shadow-slate-950/20">
              
              {/* Copilot Header */}
              <div id="copilot-header" className="bg-slate-950/90 px-6 py-4.5 border-b border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 bg-gradient-to-tr from-teal-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-teal-500/10">
                    <Sparkles className="h-4.5 w-4.5 animate-spin" style={{ animationDuration: '4s' }} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-100">PricePilot Copilot</h3>
                    <p className="text-[10px] text-slate-500 font-mono">Powered by Gemini 3.5 Flash • Context Grounded</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-slate-900 px-3 py-1 rounded-full border border-slate-850">
                  <span className="h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
                  <span className="text-[10px] font-mono text-slate-400">Server Connected</span>
                </div>
              </div>

              {/* Chat Messages Log */}
              <div id="chat-messages-container" className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-950/40">
                {messages.map((msg) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      <div className={`max-w-2xl px-5 py-3.5 rounded-2xl text-xs sm:text-sm shadow-md leading-relaxed ${
                        isUser 
                          ? "bg-slate-800 border border-slate-700/80 text-teal-300 rounded-br-none font-medium" 
                          : "bg-slate-900/95 border border-slate-800/80 text-slate-200 rounded-bl-none"
                      }`}>
                        {/* Simple Markdown Bold handler */}
                        {msg.content.split("\n").map((line, idx) => {
                          let formattedLine = line;
                          const boldRegex = /\*\*(.*?)\*\*/g;
                          const parts = [];
                          let lastIndex = 0;
                          let match;
                          
                          while ((match = boldRegex.exec(line)) !== null) {
                            if (match.index > lastIndex) {
                              parts.push(line.substring(lastIndex, match.index));
                            }
                            parts.push(<strong key={match.index} className={isUser ? "text-white font-bold" : "text-teal-400 font-bold"}>{match[1]}</strong>);
                            lastIndex = boldRegex.lastIndex;
                          }
                          if (lastIndex < line.length) {
                            parts.push(line.substring(lastIndex));
                          }

                          return (
                            <p key={idx} className={idx > 0 ? "mt-2" : ""}>
                              {parts.length > 0 ? parts : line}
                            </p>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-slate-900 border border-slate-800 px-5 py-3.5 rounded-2xl rounded-bl-none flex items-center gap-1.5 shadow-md">
                      <span className="h-1.5 w-1.5 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="h-1.5 w-1.5 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="h-1.5 w-1.5 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                )}
                
                <div ref={chatBottomRef} />
              </div>

              {/* Suggestions chips */}
              <div id="suggested-chips" className="px-6 py-3.5 bg-slate-950 border-t border-slate-900 flex flex-wrap gap-2.5">
                <button
                  id="chip-undercut"
                  onClick={() => handlePresetClick("How should we respond to Meesho's VoltCharge undercut of ₹3,920?")}
                  className="px-3.5 py-2 rounded-xl text-[10px] font-bold bg-slate-900/60 hover:bg-slate-800 border border-slate-850 text-slate-300 transition-all duration-200 cursor-pointer active:scale-95 shadow-sm"
                >
                  ⚡ Respond to Meesho Undercut
                </button>
                <button
                  id="chip-headphones"
                  onClick={() => handlePresetClick("Suggest an optimized pricing strategy for AeroSound Pro Headphones.")}
                  className="px-3.5 py-2 rounded-xl text-[10px] font-bold bg-slate-900/60 hover:bg-slate-800 border border-slate-850 text-slate-300 transition-all duration-200 cursor-pointer active:scale-95 shadow-sm"
                >
                  🎧 Optimize Headphones Price
                </button>
                <button
                  id="chip-sneakers"
                  onClick={() => handlePresetClick("What is the stock drain forecast for StreetPulse Sneakers, and what action should we take?")}
                  className="px-3.5 py-2 rounded-xl text-[10px] font-bold bg-slate-900/60 hover:bg-slate-800 border border-slate-850 text-slate-300 transition-all duration-200 cursor-pointer active:scale-95 shadow-sm"
                >
                  👟 Inspect Sneakers Stock Risk
                </button>
              </div>

              {/* Chat Input form */}
              <div id="chat-form-container" className="px-6 py-4 bg-slate-950 border-t border-slate-850 flex items-center gap-3">
                <input
                  id="chat-user-input"
                  type="text"
                  placeholder="Ask PricePilot Copilot to draft strategies, analyze competitors, or predict ROI..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  disabled={isTyping}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all duration-200 focus:ring-1 focus:ring-teal-500/10"
                />
                <button
                  id="btn-send-message"
                  onClick={() => sendMessage()}
                  disabled={!chatInput.trim() || isTyping}
                  className="p-3 bg-teal-500 hover:bg-teal-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 rounded-xl transition-all duration-200 cursor-pointer active:scale-95"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>

            </div>
          )}

          {/* ==================== TAB 4: COMPETITOR INTELLIGENCE ==================== */}
          {activeTab === "competitors" && (
            <div id="competitors-tab-content" className="space-y-8 animate-fade-in">
              
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                    <ShoppingBag className="h-5.5 w-5.5 text-teal-400" />
                    Real-Time Competitor Intelligence Engine
                  </h2>
                  <p className="text-xs text-slate-400">
                    Live pricing positioning metrics across top marketplaces: Amazon, Flipkart, Myntra, Ajio, and Meesho.
                  </p>
                </div>
                
                {/* Search / Filters */}
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                    <input
                      id="search-competitor-products"
                      type="text"
                      placeholder="Search SKU or name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-300 focus:outline-none focus:border-teal-500"
                    />
                  </div>
                  <select
                    id="select-competitor-category"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full sm:w-auto bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none"
                  >
                    <option value="All">All Categories</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Apparel & Fashion">Apparel & Fashion</option>
                    <option value="Home & Kitchen">Home & Kitchen</option>
                  </select>
                </div>
              </div>

              {/* Products and competitor price positions matrix */}
              <div id="competitor-intelligence-matrix" className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-950 border-b border-slate-800 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                        <th className="py-4 px-6">Product Details</th>
                        <th className="py-4 px-4 text-right">Our Catalog Price</th>
                        <th className="py-4 px-4 text-center">Amazon</th>
                        <th className="py-4 px-4 text-center">Flipkart</th>
                        <th className="py-4 px-4 text-center">Myntra/Ajio</th>
                        <th className="py-4 px-4 text-center">Meesho</th>
                        <th className="py-4 px-6 text-center">Position Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-xs text-slate-300">
                      {filteredProducts.map(p => {
                        const productCompetitorPrices = competitorPrices.filter(c => c.productId === p.id);
                        
                        const amazonPrice = productCompetitorPrices.find(c => c.competitor === "Amazon")?.price;
                        const flipkartPrice = productCompetitorPrices.find(c => c.competitor === "Flipkart")?.price;
                        const fashionPrice = productCompetitorPrices.find(c => c.competitor === "Myntra" || c.competitor === "Ajio")?.price;
                        const meeshoPrice = productCompetitorPrices.find(c => c.competitor === "Meesho")?.price;

                        // Calculate status position
                        const activeCompetitorPrices = productCompetitorPrices.map(c => c.price);
                        const minCompPrice = activeCompetitorPrices.length > 0 ? Math.min(...activeCompetitorPrices) : p.price;
                        const isCheapest = p.price < minCompPrice;
                        const isMatchingCheapest = p.price === minCompPrice;
                        const isHighPrice = activeCompetitorPrices.length > 0 && p.price > Math.max(...activeCompetitorPrices);

                        return (
                          <tr key={p.id} id={`row-comp-product-${p.id}`} className="hover:bg-slate-800/30 transition">
                            {/* Product Info Column */}
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-3">
                                <img
                                  src={p.image}
                                  alt={p.name}
                                  className="h-10 w-10 rounded-lg object-cover border border-slate-800"
                                />
                                <div>
                                  <h4 className="font-semibold text-slate-100">{p.name}</h4>
                                  <span className="text-[10px] font-mono text-slate-500">{p.sku} • {p.category}</span>
                                </div>
                              </div>
                            </td>

                            {/* Catalog Price */}
                            <td className="py-4 px-4 text-right font-bold text-slate-200 font-mono">
                              {formatCurrency(p.price)}
                            </td>

                            {/* Amazon */}
                            <td className="py-4 px-4 text-center">
                              {amazonPrice ? (
                                <span className="font-mono text-slate-300">{formatCurrency(amazonPrice)}</span>
                              ) : (
                                <span className="text-slate-600 font-mono">-</span>
                              )}
                            </td>

                            {/* Flipkart */}
                            <td className="py-4 px-4 text-center">
                              {flipkartPrice ? (
                                <span className="font-mono text-slate-300">{formatCurrency(flipkartPrice)}</span>
                              ) : (
                                <span className="text-slate-600 font-mono">-</span>
                              )}
                            </td>

                            {/* Fashion / Myntra / Ajio */}
                            <td className="py-4 px-4 text-center">
                              {fashionPrice ? (
                                <span className="font-mono text-slate-300">{formatCurrency(fashionPrice)}</span>
                              ) : (
                                <span className="text-slate-600 font-mono">-</span>
                              )}
                            </td>

                            {/* Meesho */}
                            <td className="py-4 px-4 text-center">
                              {meeshoPrice ? (
                                <span className="font-mono text-slate-300">{formatCurrency(meeshoPrice)}</span>
                              ) : (
                                <span className="text-slate-600 font-mono">-</span>
                              )}
                            </td>

                            {/* Positioning status pill */}
                            <td className="py-4 px-6 text-center">
                              {isCheapest ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                  Price Leader (Cheapest)
                                </span>
                              ) : isMatchingCheapest ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-teal-500/10 text-teal-400 border border-teal-500/20">
                                  Matching Cheapest
                                </span>
                              ) : isHighPrice ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-violet-500/10 text-violet-400 border border-violet-500/20">
                                  Premium Position
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                                  Mid-Market Position
                                </span>
                              )}
                            </td>

                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* ==================== TAB 5: AUDIT LOGS ACTIVITY ==================== */}
          {activeTab === "activities" && (
            <div id="audit-logs-tab-content" className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                  <Activity className="h-5.5 w-5.5 text-teal-400" />
                  Operator Audit Logs & Activity Trails
                </h2>
                <p className="text-xs text-slate-400">
                  Full historical records of approved pricing policies, simulated scenarios, and live catalog changes.
                </p>
              </div>

              <div id="logs-container" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                <div className="divide-y divide-slate-800">
                  {activities.map((act) => (
                    <div key={act.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 first:pt-0 last:pb-0">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-slate-950 rounded-xl border border-slate-800 mt-1">
                          {act.action.includes("PRICE_APPLIED") ? (
                            <Zap className="h-4 w-4 text-teal-400" />
                          ) : act.action.includes("APPROVED") ? (
                            <CheckCircle className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <Activity className="h-4 w-4 text-indigo-400" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono bg-slate-800 px-2 py-0.5 rounded text-slate-300">
                              {act.action}
                            </span>
                            <span className="text-xs text-slate-500 font-mono">{formatDate(act.createdAt)}</span>
                          </div>
                          
                          <p className="text-sm text-slate-200 mt-2 font-medium">
                            {act.action === "PRICE_APPLIED_LIVE" && (
                              <span>
                                Adjusted price of <strong className="text-slate-100">{act.details.productName}</strong> to <strong className="text-teal-400">{formatCurrency(act.details.appliedPrice || 0)}</strong> (baseline: {formatCurrency(act.details.oldPrice || 0)}).
                              </span>
                            )}
                            {act.action === "RECOMMENDATION_APPROVED" && (
                              <span>
                                Approved target AI optimization recommendation of <strong className="text-slate-100">{formatCurrency(act.details.recommendedPrice || 0)}</strong> for SKU <strong className="text-slate-100">{act.details.productName}</strong>.
                              </span>
                            )}
                            {act.action === "MANUAL_PRICE_ADJUSTMENT" && (
                              <span>
                                Manually calibrated price of <strong className="text-slate-100">{act.details.productName}</strong> from {formatCurrency(act.details.oldPrice || 0)} to <strong className="text-indigo-400">{formatCurrency(act.details.newPrice || 0)}</strong>.
                              </span>
                            )}
                            {act.action === "SIMULATION_RUN" && (
                              <span>
                                Ran price war scenario simulator for SKU <strong className="text-slate-100">{products.find(p => p.id === act.details.productId)?.name || "product"}</strong> at a {act.details.markdown}% markdown.
                              </span>
                            )}
                            {act.action === "LOGIN" && (
                              <span>
                                Admin session authorized via platform: <strong className="text-slate-100">{act.details.platform}</strong>.
                              </span>
                            )}
                          </p>
                          <span className="text-[10px] text-slate-500 font-mono block mt-1">Authorized Operator: {act.userId}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </main>

        {/* Footer info line */}
        <footer className="mt-auto py-6 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-500 font-mono">
          <div className="max-w-7xl mx-auto px-4">
            PricePilot AI Intelligence Systems &copy; 2026. Built securely using server-side Gemini 3.5 Flash.
          </div>
        </footer>

      </div>
    </div>
  );
}
