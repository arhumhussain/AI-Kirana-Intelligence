import { Link } from "wouter";
import { motion } from "framer-motion";
import { Package, BarChart2, Bot, Truck, Bell, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[hsl(228,35%,8%)]/80 backdrop-blur-md border-b border-slate-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2 font-bold text-xl text-white">
              <Package className="text-primary" size={24} />
              <span>AKI</span>
            </div>
            <div className="flex gap-3">
              <Link href="/login" className="cursor-pointer">
                <Button size="sm" variant="outline" className="rounded-full border-slate-600 bg-transparent text-white hover:bg-slate-800 hover:text-white cursor-pointer transition-all duration-200">
                  Sign In
                </Button>
              </Link>
              <Link href="/register" className="cursor-pointer">
                <Button size="sm" className="rounded-full shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer transition-all duration-200">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[hsl(228,35%,8%)] text-white bg-gradient-to-b from-[hsl(228,35%,8%)] to-slate-900 pt-16">
        <div className="absolute inset-0 z-0 opacity-20" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "24px 24px" }}></div>
        <div className="z-10 w-full max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Left Side - Welcome Message with Sliding Effect */}
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-left"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
                Welcome to AI Kirana Intelligence
              </h2>
              <p className="text-lg md:text-xl text-slate-300 leading-relaxed">
                Transform your small retail business with cutting-edge AI-powered inventory management, real-time analytics, and intelligent insights. Everything you need to compete and thrive in the modern marketplace.
              </p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="mt-8"
              >
                <Link href="/register" className="cursor-pointer inline-block">
                  <Button size="lg" className="rounded-full shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer transition-all duration-200 px-8">
                    Start Your Journey
                  </Button>
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Services Showcase Section */}
      <section className="py-24 px-4 bg-gradient-to-b from-background to-card">
        <div className="max-w-6xl mx-auto mb-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl overflow-hidden shadow-2xl"
          >
            <img 
              src="/images/ServicesImage.png" 
              alt="Our Services"
              className="w-full h-auto object-cover hover:scale-105 transition-transform duration-500"
            />
          </motion.div>
        </div>

        {/* Features Grid */}
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Everything you need to grow</h2>
            <p className="text-lg text-muted-foreground">Powerful tools designed specifically for Kirana store owners.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Package, title: "Smart Inventory", desc: "Track stock levels automatically and never run out of bestsellers." },
              { icon: BarChart2, title: "Sales Analytics", desc: "Understand your daily performance with easy-to-read charts." },
              { icon: Bot, title: "AI Assistant", desc: "Get instant answers and insights about your store's data." },
              { icon: Truck, title: "Supplier Hub", desc: "Manage all your supplier contacts and orders in one place." },
              { icon: Bell, title: "Smart Alerts", desc: "Receive timely notifications for low stock and expiring items." },
              { icon: FileText, title: "Reports", desc: "Generate comprehensive reports for tax and business planning." }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="p-8 rounded-xl border-2 border-primary/20 bg-card shadow-lg hover:shadow-xl hover:border-primary/50 hover:scale-105 transition-all duration-300 group"
              >
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary mb-6 group-hover:bg-gradient-to-br group-hover:from-primary/40 group-hover:to-primary/10 transition-all">
                  <feature.icon size={28} />
                </div>
                <h3 className="text-xl font-bold mb-3 text-card-foreground group-hover:text-primary transition-colors">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="py-20 bg-[hsl(228,35%,8%)] text-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { num: "10,000+", label: "Products" },
              { num: "99.9%", label: "Uptime" },
              { num: "<1s", label: "Response" },
              { num: "AI", label: "Powered" }
            ].map((stat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <div className="text-4xl md:text-5xl font-black mb-2 text-primary">{stat.num}</div>
                <div className="text-slate-400 font-medium tracking-wide uppercase text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 px-4 bg-background text-center">
        <div className="max-w-3xl mx-auto">
          <motion.h2 
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold tracking-tight mb-8"
          >
            Ready to modernize your store?
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <Link href="/register" className="cursor-pointer">
              <Button size="lg" className="text-lg h-14 px-10 rounded-full shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer transition-all duration-200">
                Create Account
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border bg-card text-center">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold text-xl">
            <Package className="text-primary" size={24} />
            <span>AKI</span>
          </div>
          <div className="text-muted-foreground text-sm">
            &copy; {new Date().getFullYear()} AKI Platform. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
