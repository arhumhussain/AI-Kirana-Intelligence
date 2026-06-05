import { useState } from "react";
import { useLocation, Link } from "wouter";
import { setToken, apiRequest } from "../lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, ArrowRight, Bot, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (!email || !password) throw new Error("Please enter both email and password.");

      const data = await apiRequest<{ access_token: string; token_type: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (!data?.access_token) throw new Error("Invalid login response");
      setToken(data.access_token);
      setLocation("/dashboard");
    } catch (err: any) {
      toast({
        title: "Login Failed",
        description: err.message || "An error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(228,35%,8%)] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      
      {/* Decorative Radial Lights */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary/20 rounded-full filter blur-[120px] animate-pulse duration-[8s]" />
        <div className="absolute -bottom-40 left-1/3 w-[300px] h-[300px] bg-indigo-500/10 rounded-full filter blur-[80px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="z-10 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link href="/">
            <div className="mx-auto w-14 h-14 bg-gradient-to-br from-primary to-indigo-600 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-primary/20 cursor-pointer hover:scale-105 transition-transform duration-200">
              <Package size={26} />
            </div>
          </Link>
          <h1 className="text-3xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">
            Welcome Back
          </h1>
          <p className="text-slate-400 mt-2 font-medium text-sm">Access your Kirana Intelligence dashboard</p>
        </div>

        <Card className="border-slate-800 bg-slate-900/60 backdrop-blur-xl shadow-2xl p-2 rounded-3xl relative overflow-hidden">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl text-center font-bold text-white">Sign In</CardTitle>
            <CardDescription className="text-center text-slate-400 text-xs">Enter your store owner credentials</CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-300 text-xs font-semibold">Email Address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="owner@store.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  required
                  className="bg-slate-950/50 border-slate-800 text-slate-100 placeholder:text-slate-600 focus-visible:ring-primary focus-visible:border-primary rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="password" className="text-slate-300 text-xs font-semibold">Password</Label>
                </div>
                <Input 
                  id="password" 
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  required
                  className="bg-slate-950/50 border-slate-800 text-slate-100 placeholder:text-slate-600 focus-visible:ring-primary focus-visible:border-primary rounded-xl"
                />
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-4 mt-2">
              <Button type="submit" className="w-full rounded-xl h-11 font-bold bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/95 hover:to-indigo-500 text-white shadow-lg shadow-primary/20 transition-all duration-200" disabled={isLoading} data-testid="button-login">
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                    Signing in...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Sign In <ArrowRight size={16} />
                  </span>
                )}
              </Button>
              <p className="text-xs text-slate-400 text-center">
                Don&apos;t have an account?{" "}
                <Link href="/register" className="text-primary hover:text-indigo-400 font-bold hover:underline">
                  Sign Up Free
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>

        <div className="mt-8 text-center flex items-center justify-center gap-2 text-[10px] text-slate-500">
          <Shield size={12} /> Secure store login powered by SSL Encryption.
        </div>
      </motion.div>
    </div>
  );
}
