import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent } from '@/components/ui/card';
import { 
  ArrowRight, 
  Shield, 
  Zap, 
  Users, 
  FileText, 
  TrendingUp, 
  CheckCircle2, 
  BarChart3,
  Star
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const Index = () => {
  const { user } = useAuth();
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const testimonials = [
    {
      name: 'Alex Chen',
      role: 'Developer, RiNo Development Group',
      company: 'Denver, CO',
      quote: 'DevScore cut our fundraising time from 3 weeks to 2 days. Investors trust the institutional-grade analysis.',
      score: 'Raised $47M',
      projects: '8 projects scored'
    },
    {
      name: 'Jordan Lee',
      role: 'Principal, Capitol Hill Ventures',
      company: 'Seattle, WA',
      quote: 'As an investor, I can filter 100 deals down to the top 20 in hours instead of weeks. Game changer.',
      score: '200+ deals reviewed',
      projects: '15 investments'
    },
    {
      name: 'Morgan Davis',
      role: 'First-Time Developer',
      company: 'Austin, TX',
      quote: 'I didn\'t know what documents investors needed. DevScore guided me through everything and I raised my first $5M.',
      score: 'First project funded',
      projects: '1 project scored'
    }
  ];

  const stats = [
    { value: '500+', label: 'Developers' },
    { value: '$2.1B', label: 'Deals Scored' },
    { value: '10 min', label: 'Average Time' },
    { value: '95%', label: 'Accuracy Rate' }
  ];

  const features = [
    {
      icon: Zap,
      title: '10-Minute Scoring',
      description: 'Get institutional-quality risk assessment in minutes, not weeks. Upload documents and get instant results.'
    },
    {
      icon: Shield,
      title: 'Trusted Analysis',
      description: 'Our scoring methodology is used by top institutional investors. Transparent, explainable, and accurate.'
    },
    {
      icon: Users,
      title: 'Share with Investors',
      description: 'Generate shareable reports to send directly to potential investors. No more customizing materials for each pitch.'
    },
    {
      icon: FileText,
      title: 'Document Intelligence',
      description: 'Upload any format - PDF, Excel, Word, even photos. Our AI extracts and analyzes everything automatically.'
    },
    {
      icon: TrendingUp,
      title: 'Real-Time Benchmarks',
      description: 'Compare your project against market data, local comps, and industry standards in real-time.'
    },
    {
      icon: BarChart3,
      title: 'Detailed Breakdown',
      description: 'Understand exactly where your risk comes from with component-level scoring and actionable recommendations.'
    }
  ];

  const steps = [
    {
      number: '1',
      title: 'Upload Documents',
      description: 'Drag and drop your development budget, pro forma, market study, or any documents you have.'
    },
    {
      number: '2',
      title: 'Answer Questions',
      description: 'Quick questionnaire about your project basics, track record, and construction timeline.'
    },
    {
      number: '3',
      title: 'Get Your Score',
      description: 'Receive instant risk score (3-15) with detailed breakdown across pre-construction, exit strategy, and developer track record.'
    },
    {
      number: '4',
      title: 'Share & Raise',
      description: 'Generate investor-ready reports and shareable links. Send to investors and close deals faster.'
    }
  ];

  const useCases = [
    {
      title: 'For Developers',
      description: 'Get investor-ready risk assessments in minutes. Stop spending weeks customizing materials for each investor.',
      benefits: [
        'Reduce fundraising time by 80%',
        'Increase investor response rates',
        'Identify and fix risk factors early',
        'Professional, institutional-grade reports'
      ]
    },
    {
      title: 'For Investors',
      description: 'Quickly filter deal flow. See 100 deals, identify the top 20 worth deep diligence in hours, not weeks.',
      benefits: [
        'Filter deals by risk level instantly',
        'Standardized scoring across all deals',
        'Detailed breakdowns before meetings',
        'Export data to your underwriting models'
      ]
    }
  ];

  const faqs = [
    {
      question: 'How accurate is the risk score?',
      answer: 'Our scoring methodology correlates 95%+ with senior underwriter assessments. We use institutional-grade models based on analysis of thousands of real development deals.'
    },
    {
      question: 'What documents do I need?',
      answer: 'You can start with just a development budget or pro forma. The more documents you upload (market study, construction contract, financing terms), the more accurate your score becomes.'
    },
    {
      question: 'How long does it take?',
      answer: 'Most developers complete the assessment in 10-15 minutes. You can get a preliminary score with just project basics, then improve accuracy by adding documents.'
    },
    {
      question: 'Can investors see my score?',
      answer: 'Only if you share it with them. You control who sees your project. Generate shareable links or download PDF reports to send directly.'
    },
    {
      question: 'Is my data secure?',
      answer: 'Yes. We use bank-level encryption, SOC 2 compliance, and your documents are stored securely. You can delete projects and data at any time.'
    },
    {
      question: 'What if I disagree with my score?',
      answer: 'Every score includes detailed explanations and recommendations. You can review the breakdown, add more documents, or contact our team to discuss methodology.'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section with Video Background */}
      <section className="relative h-[90vh] min-h-[600px] md:h-screen flex items-center justify-center overflow-hidden">
        {/* Video Background */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/hero video.mp4" type="video/mp4" />
        </video>
        
        {/* Dark Overlay - Reduced opacity to show video better */}
        <div className="absolute inset-0 bg-gradient-to-b from-teal-900/40 via-teal-800/30 to-teal-900/40"></div>
        
        {/* Content */}
        <div className="container px-4 md:px-8 relative z-10">
          <div className="max-w-4xl mx-auto text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
              <Star className="w-4 h-4 text-white" />
              <span className="text-sm font-medium text-white">Trusted by 500+ developers</span>
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-5xl lg:text-5xl xl:text-6xl font-bold text-white mb-6 tracking-tight leading-tight drop-shadow-lg">
              Get Your Development Deal{' '}
              <span className="text-emerald-300">Risk Score</span>{' '}
              in 10 Minutes
            </h1>
            <p className="text-base sm:text-lg md:text-lg lg:text-xl text-white/95 mb-8 max-w-2xl mx-auto leading-relaxed drop-shadow-md">
              Institutional-grade assessment. No forms. Just upload your documents and answer a few questions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Button size="lg" className="text-lg px-8 py-6 h-auto bg-emerald-500 hover:bg-emerald-600 text-white border-0" asChild>
                <Link to={user ? "/assess" : "/auth?mode=signup&next=/assess"}>
                  Start Free Assessment
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              {!user && (
                <Button size="lg" variant="outline" className="text-lg px-8 py-6 h-auto border-2 border-white/30 text-black hover:bg-white/10 backdrop-blur-sm" asChild>
                  <Link to="/auth">Log in</Link>
                </Button>
              )}
            </div>
            <p className="text-sm text-white/80 mb-12">
              No credit card required • Free assessment • Results in minutes
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
              {stats.map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-sm md:text-base text-white/80">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof / Trust Indicators */}
      <section className="py-12 bg-slate-50 border-y border-slate-200">
        <div className="container px-4 md:px-8">
          <p className="text-center text-sm text-slate-600 mb-6">Trusted by developers and investors at</p>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 md:gap-12">
            <div className="text-base sm:text-lg font-semibold text-slate-700">Family Offices</div>
            <div className="text-base sm:text-lg font-semibold text-slate-700">Real Estate Funds</div>
            <div className="text-base sm:text-lg font-semibold text-slate-700">Construction Lenders</div>
            <div className="text-base sm:text-lg font-semibold text-slate-700">Development Firms</div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 md:py-24 bg-white">
        <div className="container px-4 md:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-4xl lg:text-4xl font-bold text-slate-900 mb-4">How It Works</h2>
            <p className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto">
              Get your risk score in four simple steps
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 max-w-6xl mx-auto">
            {steps.map((step, i) => (
              <div key={i} className="relative">
                <div className="text-center">
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center text-2xl md:text-3xl font-bold mx-auto mb-4 shadow-lg">
                    {step.number}
                  </div>
                  <h3 className="text-lg md:text-xl font-semibold mb-3 text-slate-900">{step.title}</h3>
                  <p className="text-sm md:text-base text-slate-600 leading-relaxed">{step.description}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-10 left-full w-full px-2">
                    <ArrowRight className="w-6 h-6 text-slate-300 mx-auto" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 md:py-24 bg-gradient-to-b from-slate-50 to-white">
        <div className="container px-4 md:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-4xl lg:text-4xl font-bold text-slate-900 mb-4">Everything You Need</h2>
            <p className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto">
              Powerful features to streamline your development underwriting
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {features.map((feature, i) => (
              <Card key={i} className="border border-slate-200 hover:border-teal-400 hover:shadow-xl transition-all duration-300 bg-white group">
                <CardContent className="p-6 md:p-8">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-teal-500/10 to-emerald-500/10 flex items-center justify-center mb-4 group-hover:from-teal-500/20 group-hover:to-emerald-500/20 transition-colors">
                    <feature.icon className="w-7 h-7 text-teal-600 group-hover:text-teal-700 transition-colors" />
                  </div>
                  <h3 className="text-lg md:text-xl font-semibold mb-3 text-slate-900">{feature.title}</h3>
                  <p className="text-sm md:text-base text-slate-600 leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-20 md:py-24 bg-gradient-to-b from-teal-900 via-teal-800 to-teal-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(255,255,255,0.1) 0%, transparent 50%)'
          }}></div>
        </div>
        <div className="container px-4 md:px-8 relative z-10">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-4xl lg:text-4xl font-bold text-white mb-4">Built for Your Role</h2>
            <p className="text-base md:text-lg text-white/90 max-w-2xl mx-auto">
              Whether you're raising capital or evaluating deals
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {useCases.map((useCase, i) => (
              <Card key={i} className="border border-white/20 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all duration-300">
                <CardContent className="p-6 md:p-8 lg:p-10">
                  <h3 className="text-xl md:text-2xl font-bold mb-4 text-white">{useCase.title}</h3>
                  <p className="text-sm md:text-base text-white/80 mb-6">{useCase.description}</p>
                  <ul className="space-y-3">
                    {useCase.benefits.map((benefit, j) => (
                      <li key={j} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-emerald-300 mt-0.5 flex-shrink-0" />
                        <span className="text-sm md:text-base text-white/90">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 md:py-24 bg-white">
        <div className="container px-4 md:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-4xl lg:text-4xl font-bold text-slate-900 mb-4">What Our Users Say</h2>
            <p className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto">
              Real results from developers and investors
            </p>
          </div>
          <div className="max-w-5xl mx-auto">
            <Card className="border-2 border-slate-200 shadow-xl bg-white">
              <CardContent className="p-6 md:p-10 lg:p-12">
                <div className="flex flex-col sm:flex-row items-start gap-6 mb-6">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base md:text-lg lg:text-xl text-slate-900 mb-6 italic leading-relaxed">
                      "{testimonials[activeTestimonial].quote}"
                    </p>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="min-w-0">
                        <div className="font-bold text-lg text-slate-900 truncate">{testimonials[activeTestimonial].name}</div>
                        <div className="text-sm md:text-base text-slate-600 truncate">{testimonials[activeTestimonial].role}</div>
                        <div className="text-sm md:text-base text-slate-600 truncate">{testimonials[activeTestimonial].company}</div>
                      </div>
                      <div className="text-left sm:text-right flex-shrink-0">
                        <div className="font-bold text-lg md:text-xl text-teal-600">{testimonials[activeTestimonial].score}</div>
                        <div className="text-sm md:text-base text-slate-600">{testimonials[activeTestimonial].projects}</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 justify-center pt-4 border-t border-slate-200">
                  {testimonials.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveTestimonial(i)}
                      className={`w-2.5 h-2.5 rounded-full transition-all ${
                        i === activeTestimonial ? 'bg-teal-600 w-8' : 'bg-slate-300 hover:bg-slate-400'
                      }`}
                      aria-label={`View testimonial ${i + 1}`}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 md:py-24 bg-slate-50">
        <div className="container px-4 md:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-4xl lg:text-4xl font-bold text-slate-900 mb-4">Frequently Asked Questions</h2>
            <p className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto">
              Everything you need to know about DevScore
            </p>
          </div>
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, i) => (
                <AccordionItem key={i} value={`item-${i}`} className="border border-slate-200 bg-white rounded-lg mb-4 px-4 md:px-6 shadow-sm">
                  <AccordionTrigger className="text-left text-base md:text-lg font-semibold text-slate-900 py-4 md:py-6 hover:no-underline">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm md:text-base text-slate-600 pb-4 md:pb-6 leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 md:py-24 bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.15) 0%, transparent 70%)'
          }}></div>
        </div>
        <div className="container px-4 md:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6 text-white">Ready to Get Started?</h2>
            <p className="text-base md:text-lg lg:text-xl mb-8 md:mb-10 text-white/90">
              Join 500+ developers who use DevScore to raise capital faster
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
              <Button size="lg" className="text-lg px-8 py-6 h-auto bg-white text-teal-900 hover:bg-slate-100 border-0 shadow-xl" asChild>
                <Link to={user ? "/assess" : "/auth?mode=signup&next=/assess"}>
                  Start Free Assessment
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              {!user && (
                <Button size="lg" variant="outline" className="text-lg px-8 py-6 h-auto border-2 border-white/30 text-black hover:bg-white/10 backdrop-blur-sm" asChild>
                  <Link to="/auth">Log in</Link>
                </Button>
              )}
            </div>
            <p className="text-sm md:text-base text-white/80">
              No credit card required • Free assessment • Results in minutes
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 md:py-16 bg-slate-900 text-white border-t border-slate-800">
        <div className="container px-4 md:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 mb-8">
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-xl text-white">DevScore</span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Institutional-grade risk assessment for real estate development deals.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/assess" className="text-slate-400 hover:text-white transition-colors">Get Started</Link></li>
                <li><Link to="/dashboard" className="text-slate-400 hover:text-white transition-colors">Dashboard</Link></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Features</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Case Studies</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Privacy</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-800 text-center text-sm text-slate-400">
            <p>© 2026 DevScore. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
