import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Globe, Users, Zap, Box } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function LandingPage() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-metaverse');

  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-6 lg:px-12 h-20 flex items-center border-b sticky top-0 bg-background/80 backdrop-blur-md z-50">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
            <Globe className="w-6 h-6" />
          </div>
          <span className="text-2xl font-bold font-headline tracking-tight text-primary">Mirror AAi</span>
        </Link>
        <nav className="ml-auto hidden md:flex gap-8 items-center text-sm font-medium">
          <Link href="#features" className="hover:text-primary transition-colors">Platform</Link>
          <Link href="#about" className="hover:text-primary transition-colors">Technology</Link>
          <Link href="/metaverse">
            <Button variant="default" className="bg-primary hover:bg-primary/90 rounded-full px-6">
              Enter Metaverse + Create for Free
            </Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        <section className="py-20 px-6 lg:px-12 grid lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
          <div className="space-y-8">
            <h1 className="text-6xl lg:text-7xl font-bold font-headline leading-tight tracking-tight">
              Spatial Digital <span className="text-primary italic">Twin</span> Platform
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-lg">
              Mirror AAi transforms buildings into intelligent living spaces where Humans, AI, XR and Digital Twins interact seamlessly in real time.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/metaverse">
                <Button size="lg" className="bg-primary text-primary-foreground h-14 px-8 text-lg rounded-full">
                  Get Started
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full border-primary text-primary hover:bg-primary/5">
                Watch Demo
              </Button>
            </div>
          </div>
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl ring-1 ring-border">
            {heroImage && (
              <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                fill
                className="object-cover"
                data-ai-hint={heroImage.imageHint}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent" />
          </div>
        </section>

        <section id="features" className="py-24 bg-card/50 px-6 lg:px-12 border-y">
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
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-12 px-6 lg:px-12 text-center text-muted-foreground">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary" />
            <span className="font-bold font-headline text-foreground">Mirror AAi</span>
          </div>
          <p className="text-sm">© 2024 Mirror AAi. All rights reserved.</p>
          <div className="flex gap-6 text-sm">
            <Link href="#" className="hover:text-primary">Privacy</Link>
            <Link href="#" className="hover:text-primary">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-background p-8 rounded-3xl border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all">
      <div className="mb-6">{icon}</div>
      <h3 className="text-xl font-bold mb-3 font-headline">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
