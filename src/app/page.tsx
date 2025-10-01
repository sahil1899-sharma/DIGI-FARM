
import { Card, CardContent } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight, Sprout, Leaf, FlaskConical, Bug, RadioTower, Recycle, BookOpenCheck, BotMessageSquare, Mail, Instagram, Linkedin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from '@/components/ui/separator';


const FeatureCard = ({
  icon,
  title,
  description,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
}) => (
   <Link href={href} className="group">
    <Card className="h-full transform transition-transform duration-300 ease-in-out hover:-translate-y-1 hover:shadow-xl bg-background/50 border-border/50 hover:bg-card">
      <CardContent className="flex flex-col items-center p-6 text-center">
        <div className="mb-4 rounded-full bg-primary/10 p-3 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          {icon}
        </div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  </Link>
);


export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'agrivoice-hero');


  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-screen-2xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Sprout className="h-8 w-8 text-primary" />
            <span className="font-bold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              DIGI FARM
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
                <Link href="/dashboard">Log In</Link>
            </Button>
            <Button asChild>
                <Link href="/dashboard">Get Started <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative w-full py-20 md:py-32 lg:py-40">
           {heroImage && (
              <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                fill
                className="object-cover"
                priority
                data-ai-hint={heroImage.imageHint}
              />
            )}
           <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent"></div>
           <div className="container relative z-10 mx-auto max-w-5xl text-center">
              <h1 className="text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
                Smart Farming at Your Fingertips
              </h1>
              <p className="mt-6 max-w-3xl mx-auto text-lg text-muted-foreground md:text-xl">
                Your smart farming assistant. Get crop recommendations, fertilizer plans, and pest detection, all powered by your voice.
              </p>
              <div className="mt-10 flex justify-center gap-4">
                <Button size="lg" asChild>
                  <Link href="/dashboard">Start Farming Smarter</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="#features">Learn More</Link>
                </Button>
              </div>
            </div>
        </section>

        {/* How It Works Section */}
        <section className="py-16 sm:py-24">
           <div className="container mx-auto max-w-5xl text-center">
             <h2 className="text-3xl font-bold font-headline tracking-tight sm:text-4xl">How It Works in 3 Simple Steps</h2>
             <p className="mt-4 text-lg text-muted-foreground">Get personalized farming advice in minutes.</p>
             <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
               <div className="flex flex-col items-center text-center">
                  <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 text-primary font-bold text-2xl mb-4">1</div>
                  <h3 className="text-xl font-semibold">Provide Your Info</h3>
                  <p className="mt-2 text-muted-foreground">Enter your location, optionally scan your Soil Health Card, and select your language.</p>
               </div>
               <div className="flex flex-col items-center text-center">
                  <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 text-primary font-bold text-2xl mb-4">2</div>
                  <h3 className="text-xl font-semibold">Ask Your Question</h3>
                  <p className="mt-2 text-muted-foreground">Use your voice or text to ask for crop recommendations, pest diagnoses, or fertilizer plans.</p>
               </div>
                <div className="flex flex-col items-center text-center">
                  <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 text-primary font-bold text-2xl mb-4">3</div>
                  <h3 className="text-xl font-semibold">Receive Instant Advice</h3>
                  <p className="mt-2 text-muted-foreground">Our AI provides immediate, actionable recommendations tailored to your farm.</p>
               </div>
             </div>
           </div>
        </section>

        {/* Features Section */}
        <section id="features" className="bg-secondary/50 py-16 sm:py-24">
          <div className="container mx-auto max-w-7xl text-center">
            <h2 className="text-3xl font-bold font-headline tracking-tight sm:text-4xl">What We Offer</h2>
             <p className="mt-4 text-lg text-muted-foreground">A complete toolkit for the modern farmer.</p>
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                 <FeatureCard
                    href="/dashboard/crop-recommendation"
                    icon={<Leaf className="h-8 w-8" />}
                    title="Crop Advisory"
                    description="AI-powered suggestions for the most profitable crops for your soil."
                />
                <FeatureCard
                    href="/dashboard/fertilizer-planner"
                    icon={<FlaskConical className="h-8 w-8" />}
                    title="Fertilizer &amp; Irrigation"
                    description="Custom fertilizer and irrigation schedules to optimize resource use."
                />
                <FeatureCard
                    href="/dashboard/pest-detection"
                    icon={<Bug className="h-8 w-8" />}
                    title="Pest &amp; Disease Detection"
                    description="Instantly diagnose plant issues by uploading a photo."
                />
                <FeatureCard
                    href="/dashboard/chatbot"
                    icon={<BotMessageSquare className="h-8 w-8" />}
                    title="AI Farming Assistant"
                    description="Get answers to any farming question in your own language."
                />
                <FeatureCard
                    href="/dashboard/sensor-hub"
                    icon={<RadioTower className="h-8 w-8" />}
                    title="Sensor Hub"
                    description="Monitor real-time IoT sensor data for soil moisture, pH, and temperature."
                />
                <FeatureCard
                    href="/dashboard/agristack-insights"
                    icon={<BookOpenCheck className="h-8 w-8" />}
                    title="AgriStack Insights"
                    description="Access national research data, best practices, and satellite imagery."
                />
                <FeatureCard
                    href="/dashboard/sustainability"
                    icon={<Recycle className="h-8 w-8" />}
                    title="Sustainability Score"
                    description="Track your resource savings and carbon footprint reduction."
                />
                 <FeatureCard
                    href="/dashboard/ask-expert"
                    icon={<Sprout className="h-8 w-8" />}
                    title="Ask an Expert"
                    description="Connect with agricultural experts for personalized advice."
                />
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-16 sm:py-24">
            <div className="container mx-auto max-w-4xl text-center">
                <h2 className="text-3xl font-bold font-headline tracking-tight sm:text-4xl">Trusted by Farmers</h2>
                <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
                    <Card className="bg-card">
                        <CardContent className="p-6">
                            <blockquote className="text-lg text-foreground">“DIGI FARM changed how I manage my crops. The recommendations are accurate and have increased my yield by 20%!”</blockquote>
                            <div className="mt-6">
                                <p className="font-semibold">Ramesh Kumar</p>
                                <p className="text-sm text-muted-foreground">Jammu, India</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-card">
                        <CardContent className="p-6">
                            <blockquote className="text-lg text-foreground">“The pest detection is incredibly fast. I just took a photo and got an action plan in seconds. Highly recommended.”</blockquote>
                            <div className="mt-6">
                                <p className="font-semibold">Sunita Devi</p>
                                <p className="text-sm text-muted-foreground">Haryana, India</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>

      </main>

      <footer className="bg-secondary/50">
          <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <span>&copy; 2025 DIGI FARM. Developed by SAHIL.</span>
                  <span className="text-muted-foreground/50">|</span>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="link" className="text-muted-foreground -ml-2 px-1">Contact</Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto">
                      <div className="grid grid-cols-1 gap-4">
                          <Link href="mailto:sharmasahil2365@gmail.com" className="group flex items-center gap-3 text-muted-foreground hover:text-primary">
                              <Mail className="h-5 w-5" />
                              <span className="font-medium">sharmasahil2365@gmail.com</span>
                          </Link>
                          <Link href="https://www.instagram.com/sahil_1899_" target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 text-muted-foreground hover:text-primary">
                              <Instagram className="h-5 w-5" />
                              <span className="font-medium">sahil_1899_</span>
                          </Link>
                          <Link href="https://www.linkedin.com/in/sahil-sharma-8a5481335?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app" target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 text-muted-foreground hover:text-primary">
                              <Linkedin className="h-5 w-5" />
                              <span className="font-medium">LinkedIn</span>
                          </Link>
                      </div>
                    </PopoverContent>
                  </Popover>
              </div>
          </div>
      </footer>
    </div>
  );
}
