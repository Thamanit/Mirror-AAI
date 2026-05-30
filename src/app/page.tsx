"use client"

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Globe, 
  Users, 
  Zap, 
  Box, 
  Heart, 
  Eye, 
  Monitor, 
  Smartphone, 
  Glasses,
  Bot,
  Cpu,
  Layers,
  Activity,
  Home,
  Sparkles,
  Moon,
  Sun
} from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark'); // Default to dark as per black background theme

  useEffect(() => {
    setMounted(true);
    // Initialize theme from document class
    const isDark = document.documentElement.classList.contains('dark');
    setTheme(isDark ? 'dark' : 'light');
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme, mounted]);

  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-metaverse');
  const exploreImages = PlaceHolderImages.filter(img => img.id.startsWith('explore-'));

  const exploreData = [
    { id: 'explore-1', title: 'THE VERSE', views: '8K', loves: '237' },
    { id: 'explore-2', title: 'KASAMA', views: '130.9K', loves: '1.3K' },
    { id: 'explore-3', title: 'SUPERBIKE RACING', views: '360.8K', loves: '1.2K' },
    { id: 'explore-4', title: 'WALMART UNLIMITED', views: '572.8K', loves: '467' },
    { id: 'explore-5', title: 'PIRELLI METAWORLD', views: '2K', loves: '31' },
    { id: 'explore-6', title: 'NEON GHOST', views: '254K', loves: '2.9K' },
    { id: 'explore-7', title: 'ABSOLUT LAND', views: '36K', loves: '611' },
    { id: 'explore-8', title: 'KAI CARD MASTER', views: '5K', loves: '148' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300">
      <header className="px-6 lg:px-12 h-20 flex items-center border-b border-border/10 sticky top-0 bg-background/80 backdrop-blur-md z-50">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
            <Globe className="w-6 h-6" />
          </div>
          <span className="text-2xl font-bold font-headline tracking-tight text-primary">Mirror AAi</span>
        </Link>
        <nav className="ml-auto hidden md:flex gap-8 items-center text-sm font-medium">
          <Link href="#" className="hover:text-primary transition-colors">Log In</Link>
          <Link href="#features" className="hover:text-primary transition-colors">Technology</Link>
          <Link href="/metaverse">
            <Button variant="default" className="bg-primary hover:bg-primary/90 rounded-full px-6 text-primary-foreground">
              + Create for Free
            </Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section with Background Image */}
        <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
          {/* Background Image Container */}
          <div className="absolute inset-0 z-0">
            {heroImage && (
              <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                fill
                priority
                className="object-cover"
                data-ai-hint={heroImage.imageHint}
              />
            )}
            {/* Overlay for Readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80 dark:from-black/80 dark:via-black/60 dark:to-black/90" />
            <div className="absolute inset-0 bg-black/30 dark:bg-black/50" />
          </div>

          {/* Centered Content */}
          <div className="relative z-10 max-w-4xl mx-auto px-6 text-center space-y-8 animate-in fade-in zoom-in duration-700">
            <h1 className="text-6xl lg:text-8xl font-bold font-headline leading-tight tracking-tight drop-shadow-2xl text-white">
              Spatial Digital <span className="text-primary italic">Twin</span> Platform
            </h1>
            <p className="text-xl md:text-2xl text-white/90 leading-relaxed max-w-2xl mx-auto drop-shadow-lg">
              Mirror AAi transforms buildings into intelligent living spaces where Humans, AI, XR and Digital Twins interact seamlessly in real time.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center pt-8">
              <Link href="/metaverse">
                <Button size="lg" className="bg-primary text-primary-foreground h-16 px-10 text-xl rounded-full shadow-2xl shadow-primary/40 hover:scale-105 transition-transform">
                  + Create for Free
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="h-16 px-10 text-xl rounded-full border-white/30 text-white backdrop-blur-md hover:bg-white/10 hover:border-white transition-all">
                Watch Demo
              </Button>
            </div>
          </div>
        </section>

        {/* Explore Section */}
        <section className="py-24 bg-muted/30 px-6 lg:px-12 border-y border-border/10">
          <div className="max-w-7xl mx-auto space-y-12">
            <div className="text-center space-y-4 max-w-3xl mx-auto">
              <h3 className="text-primary font-bold tracking-[0.2em] uppercase text-sm">Explore</h3>
              <h2 className="text-4xl md:text-5xl font-bold font-headline">Explore Limitless Experiences Today</h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Dive into millions of virtual worlds, connect with others, and explore creations from the Spatial community and the brands you love.
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {exploreData.map((world) => {
                const img = exploreImages.find(i => i.id === world.id);
                return (
                  <div key={world.id} className="group relative aspect-[16/10] rounded-2xl overflow-hidden cursor-pointer bg-card border border-border/50 hover:scale-[1.02] transition-all duration-300">
                    {img && (
                      <Image 
                        src={img.imageUrl} 
                        alt={world.title} 
                        fill 
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        data-ai-hint={img.imageHint}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 space-y-1">
                      <h4 className="font-bold text-sm tracking-wide truncate text-white">{world.title}</h4>
                      <div className="flex items-center gap-3 text-[10px] text-white/70 font-medium">
                        <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {world.views} views</span>
                        <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {world.loves} loves</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Cross-Platform Section */}
        <section className="py-24 px-6 lg:px-12 text-center">
          <div className="max-w-7xl mx-auto space-y-12">
            <div className="space-y-4">
              <h3 className="text-blue-500 font-bold uppercase tracking-wider text-sm">Cross-Platform</h3>
              <h2 className="text-4xl md:text-5xl font-bold font-headline">Publish Your Experience to Web, Mobile & XR</h2>
              <p className="text-muted-foreground text-lg">Access Mirror AAi worlds from any device, anywhere.</p>
              <div className="pt-4">
                <Link href="/metaverse">
                  <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-12 h-14 text-lg">
                    Get started
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-8">
              <div className="space-y-6 flex flex-col items-center group">
                <div className="w-24 h-24 rounded-3xl bg-muted flex items-center justify-center border border-border group-hover:bg-primary/20 group-hover:border-primary/50 transition-all duration-300">
                  <Monitor className="w-12 h-12 text-foreground group-hover:text-primary transition-colors" />
                </div>
                <div className="text-center space-y-2 w-full">
                  <h4 className="text-xl font-bold font-headline">Web</h4>
                  <p className="text-muted-foreground text-sm leading-relaxed max-w-[250px] mx-auto">
                    Enjoy immersive experiences as webpages on your PC, no download required.
                  </p>
                </div>
              </div>

              <div className="space-y-6 flex flex-col items-center group">
                <div className="w-24 h-24 rounded-3xl bg-muted flex items-center justify-center border border-border group-hover:bg-primary/20 group-hover:border-primary/50 transition-all duration-300">
                  <Glasses className="w-12 h-12 text-foreground group-hover:text-primary transition-colors" />
                </div>
                <div className="text-center space-y-2 w-full">
                  <h4 className="text-xl font-bold font-headline">XR / VR</h4>
                  <p className="text-muted-foreground text-sm leading-relaxed max-w-[250px] mx-auto">
                    Deep immersion and meaningful personal connections through Mirror AAi worlds.
                  </p>
                </div>
              </div>

              <div className="space-y-6 flex flex-col items-center group">
                <div className="w-24 h-24 rounded-3xl bg-muted flex items-center justify-center border border-border group-hover:bg-primary/20 group-hover:border-primary/50 transition-all duration-300">
                  <Smartphone className="w-12 h-12 text-foreground group-hover:text-primary transition-colors" />
                </div>
                <div className="text-center space-y-2 w-full">
                  <h4 className="text-xl font-bold font-headline">Mobile</h4>
                  <p className="text-muted-foreground text-sm leading-relaxed max-w-[250px] mx-auto">
                    Explore virtual experiences and connect with others from anywhere, anytime.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 px-6 lg:px-12 bg-muted/10">
          <div className="max-w-7xl mx-auto space-y-12">
            <div className="text-center space-y-4 max-w-2xl mx-auto">
              <h2 className="text-4xl font-bold font-headline">Infinite Possibilities</h2>
              <p className="text-muted-foreground text-lg">
                Explore tools designed to help you build and interact in the next generation of the internet.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <FeatureCard 
                icon={<Box className="w-8 h-8 text-secondary" />}
                title="3D Asset Management"
                description="Upload houses, buildings, and robots. Scale them numerically and place them on our flat map interface."
              />
              <FeatureCard 
                icon={<Users className="w-8 h-8 text-primary" />}
                title="Interactive Social"
                description="Real-time text and voice chat. Invite friends, select who can hear you, and build your digital community."
              />
              <FeatureCard 
                icon={<Zap className="w-8 h-8 text-secondary" />}
                title="AI Companions"
                description="Bring your robot models to life with generative AI. Customize their personalities and engage in meaningful chat."
              />
              <FeatureCard 
                icon={<Layers className="w-8 h-8 text-primary" />}
                title="Spatial Digital Twin"
                description="Create a living digital replica of homes, hospitals, buildings and future smart cities."
              />
              <FeatureCard 
                icon={<Bot className="w-8 h-8 text-secondary" />}
                title="AI Avatar"
                description="AI companion for healthcare, elderly care, learning and future collaboration."
              />
              <FeatureCard 
                icon={<Monitor className="w-8 h-8 text-primary" />}
                title="Hybrid XR Interface"
                description="Combine floating interfaces with real-world architectural surfaces for safer interaction."
              />
              <FeatureCard 
                icon={<Activity className="w-8 h-8 text-secondary" />}
                title="Smart Healthcare"
                description="Support telemedicine, remote monitoring and virtual healthcare services."
              />
              <FeatureCard 
                icon={<Cpu className="w-8 h-8 text-primary" />}
                title="Bosch Sensor Ecosystem"
                description="BMI560, BMM350, BHI360 and BME690 enable precise spatial awareness."
              />
              <FeatureCard 
                icon={<Home className="w-8 h-8 text-secondary" />}
                title="Future Living Space"
                description="Shared digital spaces connecting families, elderly people and AI assistants."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/10 py-12 px-6 lg:px-12 text-muted-foreground">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary" />
            <span className="font-bold font-headline text-foreground">Mirror AAi</span>
          </div>
          <p className="text-sm">© 2026 Mirror AAi. By Pyramid CM All rights reserved.</p>
          <div className="flex gap-6 text-sm items-center">
            <Link href="#" className="hover:text-primary transition-colors">Privacy</Link>
            
            {mounted && (
              <Popover>
                <PopoverTrigger asChild>
                  <button className="hover:text-primary transition-colors text-sm font-medium">Theme</button>
                </PopoverTrigger>
                <PopoverContent className="w-32 p-1 bg-card border-border shadow-xl rounded-xl" align="end">
                  <div className="flex flex-col gap-1">
                    <Button 
                      variant={theme === 'light' ? 'secondary' : 'ghost'} 
                      size="sm" 
                      className="justify-start gap-2 h-9 rounded-lg" 
                      onClick={() => setTheme('light')}
                    >
                      <Sun className="w-4 h-4" /> Light
                    </Button>
                    <Button 
                      variant={theme === 'dark' ? 'secondary' : 'ghost'} 
                      size="sm" 
                      className="justify-start gap-2 h-9 rounded-lg" 
                      onClick={() => setTheme('dark')}
                    >
                      <Moon className="w-4 h-4" /> Dark
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-card p-8 rounded-3xl border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all">
      <div className="mb-6">{icon}</div>
      <h3 className="text-xl font-bold mb-3 font-headline text-foreground">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
