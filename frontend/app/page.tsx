import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, TrendingUp, IndianRupee } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900">
      {/* Navbar */}
      <nav className="border-b bg-white/80 backdrop-blur-sm dark:bg-gray-950/80">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="Paydence Logo"
              width={40}
              height={40}
              className="h-10 w-10"
            />
            <span className="text-2xl font-bold text-brand-navy dark:text-white">
              Paydence
            </span>
          </Link>

          <Link href="/dashboard">
            <Button className="bg-brand-teal hover:bg-brand-navy">
              Login
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="mx-auto max-w-4xl space-y-8">
          <h1 className="text-5xl font-bold leading-tight text-brand-navy dark:text-white md:text-6xl">
            Intelligent Debt Recovery<br />
            for <span className="text-brand-teal">Modern India</span>
          </h1>

          <p className="mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-400">
            Leverage AI-powered risk scoring and predictive analytics to optimize your debt collection process. Built specifically for the Indian fintech market.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/dashboard">
              <Button size="lg" className="bg-brand-teal hover:bg-brand-navy px-8 py-6 text-lg">
                Get Started
              </Button>
            </Link>
            <Link href="/Ruby_AI03.pdf" target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline" className="border-brand-navy text-brand-navy hover:bg-brand-navy hover:text-white px-8 py-6 text-lg">
                View Presentation
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 gap-8 pt-12 md:grid-cols-3">
            <div className="space-y-2">
              <div className="text-4xl font-bold text-brand-teal">₹127Cr+</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Recovered for Clients</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-brand-teal">61.5%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">AI Prediction Accuracy</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-brand-teal">10,000+</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Cases Processed</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-6 py-20">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-brand-navy dark:text-white md:text-4xl">
            Powerful Features for Debt Collection
          </h2>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Everything you need to maximize recovery rates
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {/* Feature 1: AI Segmentation */}
          <Card className="border-t-4 border-t-brand-teal transition-shadow hover:shadow-lg">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-brand-teal/10">
                <Brain className="h-6 w-6 text-brand-teal" />
              </div>
              <CardTitle className="text-brand-navy dark:text-white">
                AI-Powered Segmentation
              </CardTitle>
              <CardDescription>
                Automatically segment customers by risk profile using machine learning algorithms trained on Indian market data.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-start gap-2">
                  <span className="mt-1 text-brand-teal">✓</span>
                  <span>XGBoost classifier with 5 key features</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 text-brand-teal">✓</span>
                  <span>Real-time risk score calculation</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 text-brand-teal">✓</span>
                  <span>Color-coded priority badges</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Feature 2: Risk Scoring */}
          <Card className="border-t-4 border-t-brand-navy transition-shadow hover:shadow-lg">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-brand-navy/10">
                <TrendingUp className="h-6 w-6 text-brand-navy" />
              </div>
              <CardTitle className="text-brand-navy dark:text-white">
                Predictive Risk Scoring
              </CardTitle>
              <CardDescription>
                Identify high-risk accounts before they become problematic with our advanced predictive models.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-start gap-2">
                  <span className="mt-1 text-brand-navy">✓</span>
                  <span>Payment likelihood prediction</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 text-brand-navy">✓</span>
                  <span>Income-based risk adjustment</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 text-brand-navy">✓</span>
                  <span>Historical pattern analysis</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Feature 3: INR Optimization */}
          <Card className="border-t-4 border-t-green-500 transition-shadow hover:shadow-lg">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10">
                <IndianRupee className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle className="text-brand-navy dark:text-white">
                INR Market Optimization
              </CardTitle>
              <CardDescription>
                Built specifically for the Indian market with local currency formatting and regional insights.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-start gap-2">
                  <span className="mt-1 text-green-600">✓</span>
                  <span>Indian locale formatting (lakhs/crores)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 text-green-600">✓</span>
                  <span>Regional debt distribution analytics</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 text-green-600">✓</span>
                  <span>Income-based scoring (₹3L-₹25L)</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-brand-navy to-brand-teal py-20 text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold md:text-4xl">
            Ready to Transform Your Debt Collection?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg opacity-90">
            Join leading Indian financial institutions using AI-powered recovery
          </p>
          <Link href="/dashboard">
            <Button size="lg" className="mt-8 bg-white text-brand-navy hover:bg-gray-100 px-8 py-6 text-lg">
              Start Free Trial
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50 py-8 dark:bg-gray-950">
        <div className="container mx-auto px-6 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>© 2026 Paydence. Built for the Indian Fintech Market.</p>
        </div>
      </footer>
    </div>
  );
}
