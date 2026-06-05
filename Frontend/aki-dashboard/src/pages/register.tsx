import { useState } from "react";
import { useLocation, Link } from "wouter";
import { apiRequest } from "../lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, ArrowRight, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { motion } from "framer-motion";

const registerSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirm_password: z.string()
}).refine((data) => data.password === data.confirm_password, {
  message: "Passwords do not match",
  path: ["confirm_password"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: "",
      email: "",
      password: "",
      confirm_password: "",
    },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          full_name: data.full_name
        })
      });
      toast({
        title: "Registration Successful",
        description: "Please sign in with your new account.",
      });
      setLocation("/login");
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred during registration.");
      toast({
        title: "Registration Failed",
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
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[550px] h-[550px] bg-primary/20 rounded-full filter blur-[120px] animate-pulse duration-[8s]" />
        <div className="absolute -bottom-40 right-1/4 w-[350px] h-[350px] bg-indigo-500/10 rounded-full filter blur-[100px]" />
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="z-10 w-full max-w-md my-8"
      >
        <div className="text-center mb-8">
          <Link href="/">
            <div className="mx-auto w-14 h-14 bg-gradient-to-br from-primary to-indigo-600 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-primary/20 cursor-pointer hover:scale-105 transition-transform duration-200">
              <Package size={26} />
            </div>
          </Link>
          <h1 className="text-3xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">
            Join AKI
          </h1>
          <p className="text-slate-400 mt-2 font-medium text-sm">Create your store command center</p>
        </div>

        <Card className="border-slate-800 bg-slate-900/60 backdrop-blur-xl shadow-2xl p-2 rounded-3xl relative overflow-hidden">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl text-center font-bold text-white">Register</CardTitle>
            <CardDescription className="text-center text-slate-400 text-xs">Start managing your Kirana smartly</CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="full_name"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-slate-300 text-xs font-semibold">Full Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="John Doe" 
                          disabled={isLoading} 
                          className="bg-slate-950/50 border-slate-800 text-slate-100 placeholder:text-slate-650 focus-visible:ring-primary focus-visible:border-primary rounded-xl"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-slate-300 text-xs font-semibold">Email Address</FormLabel>
                      <FormControl>
                        <Input 
                          type="email" 
                          placeholder="owner@store.com" 
                          disabled={isLoading} 
                          className="bg-slate-950/50 border-slate-800 text-slate-100 placeholder:text-slate-650 focus-visible:ring-primary focus-visible:border-primary rounded-xl"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-slate-300 text-xs font-semibold">Password</FormLabel>
                      <FormControl>
                        <Input 
                          type="password" 
                          placeholder="••••••••"
                          disabled={isLoading} 
                          className="bg-slate-950/50 border-slate-800 text-slate-100 placeholder:text-slate-650 focus-visible:ring-primary focus-visible:border-primary rounded-xl"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confirm_password"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-slate-300 text-xs font-semibold">Confirm Password</FormLabel>
                      <FormControl>
                        <Input 
                          type="password" 
                          placeholder="••••••••"
                          disabled={isLoading} 
                          className="bg-slate-950/50 border-slate-800 text-slate-100 placeholder:text-slate-650 focus-visible:ring-primary focus-visible:border-primary rounded-xl"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {errorMsg && (
                  <div className="text-xs text-red-400 font-medium p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                    {errorMsg}
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex-col gap-4 mt-2">
                <Button type="submit" className="w-full rounded-xl h-11 font-bold bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/95 hover:to-indigo-500 text-white shadow-lg shadow-primary/20 transition-all duration-200" disabled={isLoading}>
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                      Creating Account...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      Create Account <ArrowRight size={16} />
                    </span>
                  )}
                </Button>
                <p className="text-xs text-slate-400 text-center">
                  Already have an account?{" "}
                  <Link href="/login" className="text-primary hover:text-indigo-400 font-bold hover:underline">
                    Sign In
                  </Link>
                </p>
              </CardFooter>
            </form>
          </Form>
        </Card>
        
        <div className="mt-8 text-center flex items-center justify-center gap-2 text-[10px] text-slate-500">
          <Shield size={12} /> Secure merchant signup with SSL Encryption.
        </div>
      </motion.div>
    </div>
  );
}
