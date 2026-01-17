
"use client";

import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { ArrowRight, Bot, BarChart, Sun, Phone } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { AuthProvider } from "@/components/auth-provider";


function LandingPageContent() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-lg">
        <div className="container flex h-16 items-center">
          <div className="mr-4 flex items-center">
            <Icons.logo className="h-8 w-8 mr-2 text-primary" />
            <span className="text-xl font-bold font-headline">LifeOS AI</span>
          </div>
          <div className="flex flex-1 items-center justify-end space-x-2">
            <Button asChild variant="ghost">
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">
                Get Started <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative w-full py-20 md:py-28 lg:py-36 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background z-0"></div>
          <div className="absolute top-0 -left-4 w-72 h-72 bg-accent/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
          <div className="absolute top-0 -right-4 w-72 h-72 bg-primary/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-secondary rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
          
          <div className="container relative z-10 grid lg:grid-cols-2 gap-12 items-center">
            <div className="flex flex-col justify-center space-y-6 animate-in fade-in slide-in-from-left-12 duration-500">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl font-headline bg-clip-text text-transparent bg-gradient-to-br from-foreground to-foreground/70">
                Orchestrate Your Life with AI & Voice
              </h1>
              <p className="max-w-[600px] text-muted-foreground text-lg md:text-xl">
                LifeOS AI is your personal operating system for a balanced life. Get AI-generated task lists, mood tracking, and progress reports, all accessible via phone call.
              </p>
              <Button asChild size="lg" className="w-fit shadow-lg shadow-primary/30 hover:shadow-primary/40 transition-shadow">
                <Link href="/signup">
                  Sign Up for Free <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </div>
            <div className="relative animate-in fade-in slide-in-from-right-12 duration-500">
              <Image
                src="https://images.pexels.com/photos/3184296/pexels-photo-3184296.jpeg"
                data-ai-hint="person technology"
                width={600}
                height={400}
                alt="LifeOS AI Dashboard"
                className="mx-auto aspect-[4/3] sm:aspect-video overflow-hidden rounded-2xl object-cover object-center shadow-2xl transition-all hover:scale-[1.02] animate-float"
              />
               <div className="absolute -bottom-8 -right-8 w-48 p-4 bg-card/80 backdrop-blur-sm rounded-2xl shadow-lg border border-border/20 animate-in fade-in slide-in-from-bottom-4 duration-700">
                  <p className="text-sm font-bold text-card-foreground">Automated Daily Plan</p>
                  <p className="text-xs text-muted-foreground mt-1">AI just curated your tasks for today.</p>
                  <div className="flex -space-x-2 overflow-hidden mt-3">
                      <Icons.logo className="inline-block h-6 w-6 rounded-full ring-2 ring-card text-primary" />
                  </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="bg-background py-20 md:py-28 lg:py-32">
          <div className="container">
            <div className="text-center max-w-3xl mx-auto">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">A Smarter Way to Plan Your Day</h2>
                <p className="mt-4 text-muted-foreground md:text-lg">LifeOS AI brings clarity and intention to your daily routines, online or over the phone.</p>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8 mt-16">
              <div className="grid gap-2 text-center p-6 rounded-2xl bg-card shadow-sm hover:shadow-lg transition-shadow border border-border/20 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Bot className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold font-headline">Dynamic Task Lists</h3>
                <p className="text-sm text-muted-foreground">
                  AI generates and categorizes your daily tasks based on your unique profile and goals.
                </p>
              </div>
               <div className="grid gap-2 text-center p-6 rounded-2xl bg-card shadow-sm hover:shadow-lg transition-shadow border border-border/20 animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-100">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Phone className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold font-headline">Voice & Phone Integration</h3>
                <p className="text-sm text-muted-foreground">
                  Update tasks, schedule events, and get reminders with a simple phone call.
                </p>
              </div>
              <div className="grid gap-2 text-center p-6 rounded-2xl bg-card shadow-sm hover:shadow-lg transition-shadow border border-border/20 animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-200">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Sun className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold font-headline">Mood-Based Insights</h3>
                <p className="text-sm text-muted-foreground">
                  Log your mood and receive actionable suggestions to improve your well-being.
                </p>
              </div>
              <div className="grid gap-2 text-center p-6 rounded-2xl bg-card shadow-sm hover:shadow-lg transition-shadow border border-border/20 animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-300">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                  <BarChart className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold font-headline">Holistic Progress View</h3>
                <p className="text-sm text-muted-foreground">
                  Visualize your progress across all key areas of your life in one dashboard.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/40 bg-background">
        <div className="container flex items-center justify-between py-6">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} LifeOS AI. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
             <Icons.logo className="h-6 w-6 text-muted-foreground" />
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function LandingPage() {
  return (
    <AuthProvider>
      <LandingPageContent />
    </AuthProvider>
  )
}
