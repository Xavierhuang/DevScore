import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';
import { ArrowRight, BarChart3, Shield, Zap, Users } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const Index = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="gradient-hero py-24 md:py-32">
        <div className="container px-4 md:px-8">
          <div className="max-w-3xl mx-auto text-center animate-fade-in">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 tracking-tight">
              Get Your Development Deal{' '}
              <span className="text-primary">Risk Score</span>{' '}
              in 10 Minutes
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Institutional-grade assessment. No forms. Just upload your documents and answer a few questions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="text-lg px-8 py-6" asChild>
                <Link to={user ? "/assess" : "/auth?mode=signup&next=/assess"}>
                  Start Free Assessment
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              {!user && (
                <Button size="lg" variant="outline" className="text-lg px-8 py-6" asChild>
                  <Link to="/auth">Log in</Link>
                </Button>
              )}
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Used by 500+ developers to raise capital
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="container px-4 md:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Zap className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">10-Minute Scoring</h3>
              <p className="text-muted-foreground">
                Get institutional-quality risk assessment in minutes, not weeks.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Shield className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Trusted Analysis</h3>
              <p className="text-muted-foreground">
                Our scoring methodology is used by top institutional investors.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Users className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Share with Investors</h3>
              <p className="text-muted-foreground">
                Generate shareable reports to send directly to potential investors.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
