import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Package, 
  BarChart2, 
  Bot, 
  Truck, 
  Sparkles, 
  ArrowRight, 
  ChevronDown, 
  Shield, 
  TrendingUp, 
  DollarSign, 
  AlertTriangle, 
  MessageSquare, 
  Zap, 
  Plus, 
  Minus,
  RefreshCw,
  Star,
  ArrowUpRight,
  Bell,
  FileText,
  ShoppingBag
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  // Navigation scroll state
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // AI chat loop simulation for Hero Section
  const [chatStep, setChatStep] = useState(0);
  const heroChatMessages = [
    { sender: "merchant", text: "What needs my attention today?" },
    { sender: "bot", text: "🚨 Stock Alert: Atta (Wheat Flour) is at 3 units left. Weekend demand is high (avg 20+ units). Reorder suggested." },
    { sender: "merchant", text: "Create draft order for 25 units." },
    { sender: "bot", text: "📝 WhatsApp draft order ready: 🌾 Atta Premium (5kg) x 25 bags. Send to Raj Distributors?" },
    { sender: "merchant", text: "Yes, send it." },
    { sender: "bot", text: "✅ Order request sent to Raj Distributors! Est. delivery: Tomorrow 10:00 AM." }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setChatStep((prev) => (prev + 1) % (heroChatMessages.length + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Interactive Feature Tabs State
  const [activeTab, setActiveTab] = useState<"chat" | "shelf" | "trends">("chat");

  // Tab 1: AI Chat Simulator State
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [botResponse, setBotResponse] = useState<string>("");
  const [isTyping, setIsTyping] = useState(false);

  const simulateAiResponse = (prompt: string) => {
    setSelectedPrompt(prompt);
    setIsTyping(true);
    setBotResponse("");

    const responses: Record<string, string> = {
      low_stock: "🔍 Here are the products with low stock:\n• Tea - 3 units left\n• Sugar - 2 units left\n• Maggi - 5 units left\n💡 Tip: You can draft a WhatsApp order directly for these products.",
      payments: "💰 Due Payments:\n• Amit Traders: ₹5,200 (Active)\n• Sharma Distributors: ₹2,450 (Active)\n💡 Alert: Amit Traders payment is due soon.",
      yesterday_sales: "📈 Yesterday's Performance:\n• Total Sales: ₹1,25,000 (+12.5% vs avg)\n• Total Profit: ₹25,300\n• Total Orders: 320"
    };

    setTimeout(() => {
      setIsTyping(false);
      setBotResponse(responses[prompt]);
    }, 1200);
  };

  // Tab 2: Interactive Stock Shelf State
  const [shelfItems, setShelfItems] = useState([
    { id: 1, name: "Rice 5kg", stock: 25, limit: 10, category: "Grains" },
    { id: 2, name: "Sunflower Oil 1L", stock: 15, limit: 5, category: "Oil" },
    { id: 3, name: "Aashirvaad Atta 5kg", stock: 8, limit: 10, category: "Grains" },
    { id: 4, name: "Maggi 70g", stock: 2, limit: 5, category: "Snacks" },
    { id: 5, name: "Boost 500g", stock: 0, limit: 5, category: "Health Drinks" }
  ]);

  const updateStock = (id: number, delta: number) => {
    setShelfItems(prev => prev.map(item => {
      if (item.id === id) {
        const newStock = Math.max(0, item.stock + delta);
        return { ...item, stock: newStock };
      }
      return item;
    }));
  };

  const restockItem = (id: number) => {
    setShelfItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, stock: 30 };
      }
      return item;
    }));
  };

  // Tab 3: Sales Trends Category State
  const [activeCategory, setActiveCategory] = useState<"all" | "upi" | "cash">("all");
  const salesStats = {
    all: { revenue: "₹1,25,000", orders: "320", topProduct: "Rice 5kg", growth: "+12.5%" },
    upi: { revenue: "₹65,000", orders: "166", topProduct: "Sunflower Oil 1L", growth: "+15.2%" },
    cash: { revenue: "₹37,500", orders: "96", topProduct: "Aashirvaad Atta 5kg", growth: "+8.4%" }
  };

  // FAQ Accordion State
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const faqs = [
    {
      q: "Do I need technical skills or a computer to use AKI?",
      a: "Not at all! AKI is designed for mobile phones and is as simple as using WhatsApp. If you can type a message, you can manage your entire store inventory using our AI Assistant."
    },
    {
      q: "How does the AI assistant predict low stock?",
      a: "Our AI algorithm monitors your daily sales volume. It compares this speed with historical patterns and local demand to tell you exactly how many days of stock you have left, alerting you before you run out."
    },
    {
      q: "Is my store's financial data secure?",
      a: "Yes, absolutely. All store records, transactions, and supplier details are fully encrypted. Your data is private, secure, and will never be shared with third parties or competitors."
    },
    {
      q: "Can I coordinate multiple suppliers directly?",
      a: "Yes! You can register all your suppliers inside the dashboard. AKI groups low-stock items automatically by supplier and generates pre-filled order forms that you can text over WhatsApp in a single click."
    }
  ];

  return (
    <div className="min-h-screen bg-[hsl(228,35%,8%)] text-slate-100 flex flex-col font-sans overflow-x-hidden selection:bg-primary selection:text-white">
      
      {/* Decorative Radial Lights (Grid Mesh) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full filter blur-[120px] animate-pulse duration-[8s]" />
        <div className="absolute top-20 right-1/4 w-[400px] h-[400px] bg-indigo-500/10 rounded-full filter blur-[100px]" />
      </div>

      {/* Navigation Bar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? "bg-[hsl(228,35%,8%)]/80 backdrop-blur-md border-b border-slate-800 shadow-xl py-3" 
          : "bg-transparent py-5"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-12">
            
            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-indigo-500 flex items-center justify-center shadow-lg shadow-primary/20">
                <Package className="text-white" size={20} />
              </div>
              <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-300">
                AKI<span className="text-primary">.</span>
              </span>
            </div>

            {/* Middle Nav Links (Desktop) */}
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
              <a href="#features" className="hover:text-white transition-colors duration-200">Features</a>
              <a href="#how-it-works" className="hover:text-white transition-colors duration-200">How It Works</a>
              <a href="#testimonials" className="hover:text-white transition-colors duration-200">Reviews</a>
              <a href="#faq" className="hover:text-white transition-colors duration-200">FAQs</a>
            </div>

            {/* Auth Buttons */}
            <div className="flex items-center gap-3">
              <Link href="/login" className="cursor-pointer">
                <Button variant="ghost" size="sm" className="rounded-full text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all">
                  Sign In
                </Button>
              </Link>
              <Link href="/register" className="cursor-pointer">
                <Button size="sm" className="rounded-full px-5 bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/95 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-primary/20 hover:scale-[1.03] transition-all duration-200">
                  Get Started Free
                </Button>
              </Link>
            </div>

          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-28 pb-16 px-4">
        {/* Visual background grid pattern */}
        <div className="absolute inset-0 z-0 opacity-5" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "32px 32px" }}></div>
        
        <div className="z-10 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-6 text-left flex flex-col items-start">
            
            {/* Pill Notification Badge */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary-foreground text-xs font-semibold mb-6 backdrop-blur-md shadow-inner"
            >
              <Sparkles size={13} className="text-primary animate-pulse" />
              <span>Next-Gen AI Intelligence for Kirana Stores</span>
            </motion.div>

            {/* Main Headline */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight mb-6 leading-[1.15] bg-clip-text text-transparent bg-gradient-to-br from-white via-slate-100 to-slate-400"
            >
              Transform Your Kirana Store with{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-indigo-400 to-fuchsia-400 font-extrabold">
                Real-Time AI
              </span>
            </motion.h1>

            {/* Subtext */}
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-slate-400 leading-relaxed mb-8 max-w-xl"
            >
              Modernize your retail business instantly. Let AI optimize your shelf stock, alert you of expiries, automate supplier messages, and track sales performance in seconds.
            </motion.p>

            {/* Action Buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
            >
              <Link href="/register" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto rounded-full font-bold px-8 py-6 text-base bg-gradient-to-r from-primary to-indigo-600 text-white shadow-xl shadow-primary/30 hover:scale-105 hover:shadow-primary/40 transition-all duration-300">
                  Launch Your Store <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
              <a href="#features" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full font-semibold px-8 py-6 text-base border-slate-700 bg-slate-900/40 text-slate-300 hover:bg-slate-800/80 hover:text-white transition-all duration-300">
                  See Demo
                </Button>
              </a>
            </motion.div>

            {/* Quick Metrics */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-12 grid grid-cols-3 gap-6 sm:gap-10 border-t border-slate-800/80 pt-8 w-full max-w-lg"
            >
              <div>
                <div className="text-2xl font-bold text-white">₹45k+</div>
                <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold mt-1">Avg. Saved/Yr</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">99%</div>
                <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold mt-1">Stock Accuracy</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">100%</div>
                <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold mt-1">Local Control</div>
              </div>
            </motion.div>

          </div>

          {/* Hero Right Content - Coded Interactive Browser Mockup */}
          <div className="lg:col-span-6 flex justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative w-full aspect-[4/3] max-w-xl bg-slate-950/60 border border-slate-800/80 rounded-2xl shadow-2xl backdrop-blur-xl overflow-hidden shadow-primary/5 hover:border-slate-700 transition-all duration-500"
            >
              
              {/* Window Header */}
              <div className="bg-slate-900/80 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                </div>
                <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 bg-slate-950/50 px-3 py-1 rounded-md border border-slate-800/50">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping"></span>
                  aki-assistant-live.app
                </div>
                <div className="w-4"></div>
              </div>

              {/* Window Body (Interactive Loop View) */}
              <div className="p-5 h-[calc(100%-48px)] flex flex-col justify-between bg-gradient-to-b from-transparent to-slate-900/40">
                
                {/* Header Mockup */}
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-800/50">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
                      <Bot size={14} className="text-primary" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">AKI Chatbot</div>
                      <div className="text-[10px] text-emerald-400 font-medium">Auto-pilot online</div>
                    </div>
                  </div>
                  <div className="bg-slate-800/50 px-2 py-1 rounded text-[10px] text-slate-400 font-mono">
                    Session: ₹42.5k Rev
                  </div>
                </div>

                {/* Messages Panel */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
                  <AnimatePresence mode="popLayout">
                    {heroChatMessages.map((msg, index) => {
                      if (index >= chatStep) return null;
                      return (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.4 }}
                          className={`flex ${msg.sender === "merchant" ? "justify-end" : "justify-start"}`}
                        >
                          <div className={`max-w-[85%] rounded-xl px-3.5 py-2 shadow-md ${
                            msg.sender === "merchant"
                              ? "bg-primary text-white rounded-br-none"
                              : "bg-slate-900 border border-slate-800 text-slate-300 rounded-bl-none"
                          }`}>
                            {msg.text}
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

                  {/* Typing Indicator */}
                  {chatStep < heroChatMessages.length && heroChatMessages[chatStep].sender === "bot" && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex justify-start items-center gap-1.5 bg-slate-900 border border-slate-800 text-slate-400 w-16 px-3 py-2 rounded-xl rounded-bl-none"
                    >
                      <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </motion.div>
                  )}
                </div>

                {/* Simulated Floating Alert Overlay */}
                <motion.div 
                  animate={{ y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  className="mt-4 bg-slate-900/90 border border-red-500/20 rounded-xl p-3 flex items-center justify-between shadow-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400">
                      <AlertTriangle size={16} />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-white">Urgent Restocking Alert</div>
                      <div className="text-[9px] text-slate-400">Atta stock down to critical levels (3 bags)</div>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20">
                    Low Stock
                  </span>
                </motion.div>

              </div>
            </motion.div>
          </div>

        </div>
      </section>

      {/* Featured Visual Showcase Section */}
      <section className="py-16 px-4 bg-gradient-to-b from-slate-900/10 to-slate-900/40 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full filter blur-[120px] pointer-events-none -z-10"></div>
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="inline-block p-1 rounded-3xl bg-gradient-to-br from-slate-800/80 via-slate-900/50 to-slate-800/80 border border-slate-800/80 shadow-2xl backdrop-blur-xl max-w-4xl overflow-hidden"
          >
            <div className="p-3 bg-slate-950/80 rounded-[22px] border border-slate-800/50">
              <img 
                src="/images/ServicesImage.png" 
                alt="AI Kirana Intelligence Services Suite" 
                className="w-full h-auto rounded-[18px] opacity-95 hover:opacity-100 transition-opacity duration-300"
              />
            </div>
          </motion.div>
          <p className="text-sm text-slate-450 mt-6 max-w-2xl mx-auto italic">
            &ldquo;A unified retail operations platform combining sales, chatbot assistance, inventory, and supplier tracking.&rdquo;
          </p>
        </div>
      </section>

      {/* Interactive Feature Demo Showcase Section */}
      <section id="demo" className="py-24 px-4 bg-slate-900/30 border-y border-slate-800/50 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-indigo-500/5 rounded-full filter blur-[120px] pointer-events-none -z-10"></div>
        <div className="max-w-6xl mx-auto">
          
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4">Try It Yourself</h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">Click through our interactive simulator below to see exactly how AKI modernizes store operations.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            
            {/* Left Column: Tab Selectors */}
            <div className="lg:col-span-5 flex flex-col justify-center gap-4">
              
              <button 
                onClick={() => setActiveTab("chat")}
                className={`text-left p-6 rounded-2xl border transition-all duration-300 ${
                  activeTab === "chat" 
                    ? "bg-slate-900 border-primary shadow-lg shadow-primary/5 translate-x-2" 
                    : "bg-slate-950/40 border-slate-800/80 hover:bg-slate-900/50 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${activeTab === "chat" ? "bg-primary text-white" : "bg-slate-800 text-slate-400"}`}>
                    <Bot size={18} />
                  </div>
                  <h3 className="font-bold text-lg">RAG Chatbot (KiranaBot)</h3>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed pl-12">Ask your personal AI assistant to check low-stock items, pending due payments, or yesterday&apos;s performance.</p>
              </button>

              <button 
                onClick={() => setActiveTab("shelf")}
                className={`text-left p-6 rounded-2xl border transition-all duration-300 ${
                  activeTab === "shelf" 
                    ? "bg-slate-900 border-primary shadow-lg shadow-primary/5 translate-x-2" 
                    : "bg-slate-950/40 border-slate-800/80 hover:bg-slate-900/50 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${activeTab === "shelf" ? "bg-primary text-white" : "bg-slate-800 text-slate-400"}`}>
                    <Package size={18} />
                  </div>
                  <h3 className="font-bold text-lg">Inventory Management</h3>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed pl-12">Sell items and watch the stock level update automatically with threshold alert lights and critical indicators.</p>
              </button>

              <button 
                onClick={() => setActiveTab("trends")}
                className={`text-left p-6 rounded-2xl border transition-all duration-300 ${
                  activeTab === "trends" 
                    ? "bg-slate-900 border-primary shadow-lg shadow-primary/5 translate-x-2" 
                    : "bg-slate-950/40 border-slate-800/80 hover:bg-slate-900/50 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${activeTab === "trends" ? "bg-primary text-white" : "bg-slate-800 text-slate-400"}`}>
                    <BarChart2 size={18} />
                  </div>
                  <h3 className="font-bold text-lg">Analytics Dashboard</h3>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed pl-12">Monitor your real-time total sales, profits, orders, and payment method distribution percentages.</p>
              </button>

            </div>

            {/* Right Column: Tab View Showcase */}
            <div className="lg:col-span-7">
              <div className="bg-slate-950/80 border border-slate-800 rounded-3xl p-6 h-full min-h-[380px] flex flex-col justify-between shadow-2xl relative">
                
                {/* 1. Chat Tab Content */}
                {activeTab === "chat" && (
                  <div className="flex flex-col h-full justify-between gap-6">
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">KiranaBot AI Assistant</span>
                        <span className="text-xs bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full font-bold">Try Queries</span>
                      </div>
                      
                      {/* Interactive Prompts Selectors */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
                        {[
                          { id: "low_stock", label: "🔍 Check Low Stock", icon: Package },
                          { id: "payments", label: "💰 Due Payments", icon: DollarSign },
                          { id: "yesterday_sales", label: "📈 Yesterday's Sales", icon: TrendingUp }
                        ].map((prompt) => (
                          <button
                            key={prompt.id}
                            onClick={() => simulateAiResponse(prompt.id)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                              selectedPrompt === prompt.id
                                ? "bg-primary text-white border-primary"
                                : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
                            }`}
                          >
                            <prompt.icon size={13} />
                            {prompt.label}
                          </button>
                        ))}
                      </div>

                      {/* Screen Console */}
                      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 min-h-[180px] font-mono text-xs text-slate-300 space-y-3 overflow-y-auto">
                        {!selectedPrompt ? (
                          <div className="h-[150px] flex flex-col items-center justify-center text-slate-500 text-center gap-2">
                            <Bot size={28} className="text-slate-600 animate-bounce" />
                            <p>Click one of the queries above to simulate KiranaBot.</p>
                          </div>
                        ) : (
                          <>
                            <div className="text-slate-450 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
                              Merchant: <span className="text-white">{selectedPrompt === "low_stock" ? "Which product has low stock?" : selectedPrompt === "payments" ? "Is there any payment due?" : "What were yesterday's sales?"}</span>
                            </div>
                            
                            {isTyping ? (
                              <div className="flex items-center gap-2 text-slate-500">
                                <RefreshCw size={12} className="animate-spin text-primary" />
                                KiranaBot is searching store database...
                              </div>
                            ) : (
                              <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="whitespace-pre-line leading-relaxed text-indigo-200 border-t border-slate-800/50 pt-3"
                              >
                                {botResponse}
                              </motion.div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1.5">
                      <Shield size={12} /> Powered by KiranaBot RAG Database.
                    </div>
                  </div>
                )}

                {/* 2. Shelf Tab Content */}
                {activeTab === "shelf" && (
                  <div className="flex flex-col h-full justify-between gap-6">
                    <div>
                      <div className="flex justify-between items-center mb-6">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Inventory Stock Levels</span>
                        <button 
                          onClick={() => setShelfItems([
                            { id: 1, name: "Rice 5kg", stock: 25, limit: 10, category: "Grains" },
                            { id: 2, name: "Sunflower Oil 1L", stock: 15, limit: 5, category: "Oil" },
                            { id: 3, name: "Aashirvaad Atta 5kg", stock: 8, limit: 10, category: "Grains" },
                            { id: 4, name: "Maggi 70g", stock: 2, limit: 5, category: "Snacks" },
                            { id: 5, name: "Boost 500g", stock: 0, limit: 5, category: "Health Drinks" }
                          ])}
                          className="flex items-center gap-1 text-xs text-primary hover:underline font-bold"
                        >
                          <RefreshCw size={12} /> Reset Shelf
                        </button>
                      </div>

                      {/* Stock list */}
                      <div className="space-y-3">
                        {shelfItems.map((item) => {
                          const isLow = item.stock <= item.limit;
                          const isOut = item.stock === 0;

                          return (
                            <div key={item.id} className="bg-slate-900/50 border border-slate-850 p-2.5 rounded-xl flex items-center justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-white">{item.name}</span>
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">{item.category}</span>
                                  {isOut && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20">Out of Stock</span>}
                                  {!isOut && isLow && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">Low Stock</span>}
                                </div>
                                
                                {/* Progress Bar */}
                                <div className="w-full bg-slate-950 h-2 rounded-full mt-2 overflow-hidden">
                                  <div 
                                    className={`h-full transition-all duration-300 ${
                                      isOut ? "w-0" : isLow ? "bg-yellow-500" : "bg-emerald-500"
                                    }`}
                                    style={{ width: `${Math.min(100, (item.stock / 30) * 100)}%` }}
                                  />
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <div className="text-right">
                                  <span className="text-xs font-bold font-mono text-slate-300">{item.stock}</span>
                                  <span className="text-[10px] text-slate-500 block">units</span>
                                </div>
                                <div className="flex gap-1">
                                  <button 
                                    onClick={() => updateStock(item.id, -1)}
                                    className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 border border-slate-700/50"
                                  >
                                    <Minus size={12} />
                                  </button>
                                  <button 
                                    onClick={() => updateStock(item.id, 1)}
                                    className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 border border-slate-700/50"
                                  >
                                    <Plus size={12} />
                                  </button>
                                  {isLow && (
                                    <button 
                                      onClick={() => restockItem(item.id)}
                                      className="px-2 py-1 h-7 rounded-lg bg-primary/20 hover:bg-primary/30 text-primary text-[10px] font-bold border border-primary/30 flex items-center gap-1"
                                    >
                                      Restock
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-500 text-center">
                      Try clicking <span className="text-slate-400 font-semibold">-</span> to test warnings or trigger <span className="text-primary font-semibold">Restock</span>!
                    </div>
                  </div>
                )}

                {/* 3. Trends Tab Content */}
                {activeTab === "trends" && (
                  <div className="flex flex-col h-full justify-between gap-6">
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Store Sales Performance</span>
                        <div className="flex gap-1.5">
                          {["all", "upi", "cash"].map((cat) => (
                            <button
                              key={cat}
                              onClick={() => setActiveCategory(cat as any)}
                              className={`px-2.5 py-1 rounded-md text-[10px] font-bold capitalize border transition-all ${
                                activeCategory === cat 
                                  ? "bg-primary text-white border-primary" 
                                  : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* KPI cards Grid */}
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="bg-slate-900/60 border border-slate-850 p-3.5 rounded-xl">
                          <span className="text-[10px] font-medium text-slate-400 uppercase">Revenue (30d)</span>
                          <div className="text-lg font-bold text-white mt-1 flex items-baseline gap-1.5">
                            {salesStats[activeCategory].revenue}
                            <span className="text-[10px] text-emerald-400 flex items-center">
                              <ArrowUpRight size={10} /> {salesStats[activeCategory].growth}
                            </span>
                          </div>
                        </div>
                        <div className="bg-slate-900/60 border border-slate-850 p-3.5 rounded-xl">
                          <span className="text-[10px] font-medium text-slate-400 uppercase">Total Orders</span>
                          <div className="text-lg font-bold text-white mt-1">
                            {salesStats[activeCategory].orders} <span className="text-[10px] text-slate-500 font-normal font-sans">orders</span>
                          </div>
                        </div>
                      </div>

                      {/* Payment Methods Breakdown */}
                      <div className="bg-slate-900/30 border border-slate-850 p-3.5 rounded-xl">
                        <span className="text-[10px] font-medium text-slate-400 uppercase">Payment Methods Distribution</span>
                        <div className="flex items-center justify-between gap-4 mt-3">
                          <div className="flex-1">
                            <div className="flex justify-between text-[11px] mb-1">
                              <span className="text-slate-350">UPI</span>
                              <span className="text-primary font-bold">52%</span>
                            </div>
                            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                              <div className="h-full bg-primary" style={{ width: "52%" }}></div>
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between text-[11px] mb-1">
                              <span className="text-slate-350">Cash</span>
                              <span className="text-emerald-450 font-bold">30%</span>
                            </div>
                            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500" style={{ width: "30%" }}></div>
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between text-[11px] mb-1">
                              <span className="text-slate-350">Card</span>
                              <span className="text-indigo-400 font-bold">18%</span>
                            </div>
                            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                              <div className="h-full bg-indigo-500" style={{ width: "18%" }}></div>
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                    <div className="text-[11px] text-slate-500 text-center">
                      Top product in category: <span className="text-indigo-450 font-bold">{salesStats[activeCategory].topProduct}</span>
                    </div>
                  </div>
                )}

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Bento Grid Features Section */}
      <section id="features" className="py-24 px-4 relative">
        <div className="max-w-6xl mx-auto">
          
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4">All-In-One Kirana Suite</h2>
            <p className="text-lg text-slate-400 max-w-xl mx-auto">A modern control panel engineered specifically for busy store owners.</p>
          </div>

          {/* Asymmetrical Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Box 1 - RAG Chatbot (col-span-2) */}
            <div className="md:col-span-2 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:shadow-2xl hover:border-slate-700 transition-all duration-300 group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                  <Bot size={24} />
                </div>
                <h3 className="text-2xl font-bold mb-3">RAG Chatbot (KiranaBot)</h3>
                <p className="text-slate-400 leading-relaxed max-w-lg">
                  Ask KiranaBot natural questions about your store&apos;s inventory, unpaid bills, or sales. It queries your local database to give instant answers on WhatsApp or your dashboard.
                </p>
              </div>
              <div className="mt-8 bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 font-mono text-[11px] text-slate-450 leading-relaxed space-y-1">
                <div><span className="text-primary font-bold">User:</span> Which product has low stock?</div>
                <div className="text-emerald-450"><span className="text-slate-400">KiranaBot:</span> Tea - 3 units, Sugar - 2 units, Maggi - 5 units</div>
              </div>
            </div>

            {/* Box 2 - Alerts & Notifications (col-span-1) */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:shadow-2xl hover:border-slate-700 transition-all duration-300 group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-400 mb-6 group-hover:bg-red-500 group-hover:text-white transition-colors duration-300">
                  <Bell size={24} />
                </div>
                <h3 className="text-2xl font-bold mb-3">Alerts & Notifications</h3>
                <p className="text-slate-400 leading-relaxed">
                  Get real-time indicators for critical stock levels, expired batches, and supplier dues.
                </p>
              </div>
              <div className="mt-8 space-y-2">
                <div className="bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl text-xs flex justify-between items-center text-red-400 font-medium">
                  <span>Boost 500g is out of stock</span>
                  <span className="text-[9px] bg-red-500/20 px-1.5 py-0.5 rounded font-bold uppercase">Critical</span>
                </div>
                <div className="bg-yellow-500/10 border border-yellow-500/20 p-2.5 rounded-xl text-xs flex justify-between items-center text-yellow-400 font-medium">
                  <span>Tea is running low</span>
                  <span className="text-[9px] bg-yellow-500/20 px-1.5 py-0.5 rounded font-bold uppercase">Low</span>
                </div>
              </div>
            </div>

            {/* Box 3 - Sales Management (col-span-1) */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:shadow-2xl hover:border-slate-700 transition-all duration-300 group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-6 group-hover:bg-indigo-500 group-hover:text-white transition-colors duration-300">
                  <ShoppingBag size={24} />
                </div>
                <h3 className="text-2xl font-bold mb-3">Sales Management</h3>
                <p className="text-slate-400 leading-relaxed">
                  Fast, lightweight POS interface to record daily sales and print customer invoices instantly.
                </p>
              </div>
              <div className="mt-8 bg-slate-950 p-4 border border-slate-850 rounded-2xl text-[11px] font-mono text-slate-350">
                <div className="flex justify-between border-b border-slate-850 pb-1.5 mb-1.5 font-bold">
                  <span>Item</span>
                  <span>Qty x Price</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between"><span>Maggi 70g</span> <span>2 x ₹30</span></div>
                  <div className="flex justify-between"><span>Sugar 1kg</span> <span>1 x ₹45</span></div>
                  <div className="flex justify-between"><span>Tea Pack</span> <span>1 x ₹120</span></div>
                </div>
                <div className="flex justify-between border-t border-slate-850 pt-1.5 mt-1.5 font-bold text-white">
                  <span>Total</span>
                  <span>₹195</span>
                </div>
              </div>
            </div>

            {/* Box 4 - Reports & Insights (col-span-2) */}
            <div className="md:col-span-2 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:shadow-2xl hover:border-slate-700 transition-all duration-300 group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-6 group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-300">
                  <FileText size={24} />
                </div>
                <h3 className="text-2xl font-bold mb-3">Reports & Insights</h3>
                <p className="text-slate-400 leading-relaxed max-w-lg">
                  Generate PDF and Excel reports for sales, margins, taxes, and supplier lists. Perfect for monthly reviews or submitting financial summaries.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <div className="bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs flex items-center gap-2 text-slate-300 font-semibold cursor-pointer hover:border-slate-750">
                  <span className="w-2 h-2 rounded-full bg-red-400"></span> Sales Report.pdf
                </div>
                <div className="bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs flex items-center gap-2 text-slate-300 font-semibold cursor-pointer hover:border-slate-750">
                  <span className="w-2 h-2 rounded-full bg-green-400"></span> Inventory.xlsx
                </div>
                <div className="bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs flex items-center gap-2 text-slate-300 font-semibold cursor-pointer hover:border-slate-750">
                  <span className="w-2 h-2 rounded-full bg-red-400"></span> Purchase.pdf
                </div>
              </div>
            </div>

            {/* Box 5 - Suppliers Management (col-span-3) */}
            <div className="md:col-span-3 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-8 hover:shadow-2xl hover:border-slate-700 transition-all duration-300 group">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div className="max-w-xl">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-400 mb-6 group-hover:bg-amber-500 group-hover:text-white transition-colors duration-300">
                    <Truck size={24} />
                  </div>
                  <h3 className="text-2xl font-bold mb-3">Suppliers Management</h3>
                  <p className="text-slate-400 leading-relaxed">
                    Track pending supplier balances, active order sheets, and delivery logs. Select products, draft orders, and send WhatsApp messages in one click.
                  </p>
                </div>
                <div className="w-full lg:w-auto bg-slate-950 border border-slate-850 p-4 rounded-2xl shrink-0 text-xs font-mono">
                  <div className="grid grid-cols-3 gap-6 border-b border-slate-850 pb-2 mb-2 font-bold text-slate-500">
                    <span>Supplier</span>
                    <span>Due Balance</span>
                    <span>Status</span>
                  </div>
                  <div className="space-y-2">
                    <div className="grid grid-cols-3 gap-6 text-slate-300">
                      <span className="font-semibold text-white">Amit Traders</span>
                      <span>₹5,200</span>
                      <span className="text-red-400">Due</span>
                    </div>
                    <div className="grid grid-cols-3 gap-6 text-slate-300">
                      <span className="font-semibold text-white">Sharma Dist.</span>
                      <span>₹2,450</span>
                      <span className="text-emerald-450">Active</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Onboarding Timeline Section */}
      <section id="how-it-works" className="py-24 px-4 bg-slate-900/10 border-t border-slate-800/40">
        <div className="max-w-6xl mx-auto">
          
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4">Three Steps to Modernize</h2>
            <p className="text-lg text-slate-400 max-w-xl mx-auto">Getting started is simple. Upgrade your operations in minutes.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            
            {/* Step 1 */}
            <div className="relative flex flex-col items-center text-center group">
              <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center font-bold text-xl text-primary mb-6 shadow-xl group-hover:border-primary transition-all duration-300">
                1
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Create Account</h3>
              <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                Register your business with your mobile number in under 60 seconds. Setup is fully optimized for mobile screens.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative flex flex-col items-center text-center group">
              <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center font-bold text-xl text-primary mb-6 shadow-xl group-hover:border-primary transition-all duration-300">
                2
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Scan / Sync Items</h3>
              <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                Import your products using our smart presets, or simply type your current inventory. Barcode scanning coming soon.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative flex flex-col items-center text-center group">
              <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center font-bold text-xl text-primary mb-6 shadow-xl group-hover:border-primary transition-all duration-300">
                3
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Receive AI Actions</h3>
              <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                Open the chatbot or dashboards to see low stock warnings, dead stock alerts, and instant WhatsApp ordering scripts.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* Testimonial / Feedback Section */}
      <section id="testimonials" className="py-24 px-4 bg-slate-950/20">
        <div className="max-w-6xl mx-auto">
          
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4">Loved by Kirana Owners</h2>
            <p className="text-lg text-slate-400">See how merchants are using AKI to eliminate stock outages.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                quote: "AKI saved me from running out of milk and bread during weekend rushes. The automated WhatsApp ordering makes reordering stock a breeze.",
                author: "Ramesh Kumar",
                role: "Store Owner, Kumar Groceries",
                location: "Delhi, IN"
              },
              {
                quote: "I found ₹12,000 worth of old inventory that was sitting in the back. The AI dead stock tool helped me bundle it and clear it in a week.",
                author: "Anitha Patel",
                role: "Proprietor, Patel & Sons",
                location: "Mumbai, IN"
              },
              {
                quote: "No complex spreadsheets or computer screens needed. I do everything on my phone. The AI assistant answers like an experienced store manager.",
                author: "Mohammad Yusuf",
                role: "Owner, Yusuf General Mart",
                location: "Hyderabad, IN"
              }
            ].map((t, i) => (
              <div key={i} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700 transition-all duration-300">
                <div>
                  <div className="flex gap-1 mb-4 text-amber-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={15} fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-300 italic leading-relaxed mb-6">
                    &quot;{t.quote}&quot;
                  </p>
                </div>
                <div className="border-t border-slate-800/80 pt-4 flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-xs text-white">{t.author}</h4>
                    <span className="text-[10px] text-slate-500">{t.role}</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-750 font-bold uppercase tracking-wider">{t.location}</span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Interactive FAQ Section */}
      <section id="faq" className="py-24 px-4 border-t border-slate-800/40 relative">
        <div className="max-w-4xl mx-auto">
          
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4">Frequently Asked Questions</h2>
            <p className="text-lg text-slate-400">Everything you need to know about the platform.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div 
                  key={index} 
                  className="bg-slate-900/30 border border-slate-800 rounded-2xl overflow-hidden transition-all duration-300"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full px-6 py-5 flex items-center justify-between text-left font-bold text-base hover:text-primary transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown 
                      size={18} 
                      className={`text-slate-500 transition-transform duration-300 ${isOpen ? "rotate-180 text-primary" : ""}`} 
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                      >
                        <div className="px-6 pb-5 text-sm text-slate-450 leading-relaxed border-t border-slate-850 pt-3">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Final Call To Action */}
      <section className="py-28 px-4 bg-gradient-to-b from-transparent to-black/30 text-center relative border-t border-slate-800/50">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[250px] bg-primary/10 rounded-full filter blur-[120px] pointer-events-none -z-10"></div>
        <div className="max-w-3xl mx-auto">
          
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-6">
            Ready to Unlock AI for Your Store?
          </h2>
          <p className="text-base sm:text-lg text-slate-400 mb-8 max-w-xl mx-auto">
            Get started for free today. Set up in less than 60 seconds, no credit card required.
          </p>

          <Link href="/register" className="cursor-pointer inline-block">
            <Button size="lg" className="rounded-full font-bold px-10 py-7 text-base bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/95 hover:to-indigo-500 text-white shadow-xl shadow-primary/30 hover:scale-105 transition-all duration-300">
              Get Started for Free <ArrowRight size={18} className="ml-2" />
            </Button>
          </Link>

        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-850 bg-slate-950/80">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <Package className="text-primary" size={16} />
            </div>
            <span className="font-extrabold text-sm tracking-tight text-white">
              AI Kirana Intelligence
            </span>
          </div>

          <div className="flex items-center gap-8 text-xs text-slate-500">
            <a href="#features" className="hover:text-slate-350 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-slate-350 transition-colors">How It Works</a>
            <a href="#testimonials" className="hover:text-slate-350 transition-colors">Reviews</a>
            <a href="#faq" className="hover:text-slate-350 transition-colors font-semibold">FAQs</a>
          </div>

          <div className="text-slate-600 text-xs font-mono">
            &copy; {new Date().getFullYear()} AKI Platform. All rights reserved.
          </div>

        </div>
      </footer>

    </div>
  );
}
