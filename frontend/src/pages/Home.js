import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { CheckCircle, DollarSign, TrendingUp, Users, Zap } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Zap className="h-8 w-8 text-red-500" />,
      title: "Instant Setup",
      description: "Complete TikTok Shop Affiliate setup in under 5 minutes"
    },
    {
      icon: <CheckCircle className="h-8 w-8 text-green-500" />,
      title: "100% Approval Rate",
      description: "Automated requirement completion ensures approval success"
    },
    {
      icon: <DollarSign className="h-8 w-8 text-blue-500" />,
      title: "Maximize Earnings",
      description: "Start earning commissions from TikTok Shop immediately"
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-purple-500" />,
      title: "Smart Analytics",
      description: "Track your affiliate performance and optimize earnings"
    }
  ];

  const steps = [
    "Connect your TikTok account securely",
    "Auto-complete all eligibility requirements",
    "Apply for TikTok Shop Affiliate program",
    "Start earning commissions instantly"
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">TikTok Shop Pro</h1>
            </div>
            <Badge variant="secondary" className="bg-red-50 text-red-700 border-red-200">
              AI-Powered Setup
            </Badge>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-gray-900 via-gray-800 to-black text-white py-24">
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-pink-500/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            TikTok Shop Affiliate
          </h2>
          <h3 className="text-3xl md:text-4xl font-semibold mb-8 text-red-400">
            Setup Automation
          </h3>
          <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed">
            Get approved for TikTok Shop Affiliate program with 100% success rate. 
            Our AI handles all requirements automatically.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-12 py-4 text-lg font-semibold shadow-2xl transform hover:scale-105 transition-all duration-200"
              onClick={() => navigate('/login')}
            >
              Start Setup Now
            </Button>
            <div className="flex items-center space-x-2 text-gray-300">
              <Users className="h-5 w-5" />
              <span>10,000+ successful setups</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-gray-900 mb-4">Why Choose TikTok Shop Pro?</h3>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              The only tool you need to become a successful TikTok Shop affiliate
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-xl transition-shadow duration-300 border-0 shadow-md">
                <CardHeader>
                  <div className="flex justify-center mb-4">{feature.icon}</div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-600">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h3>
            <p className="text-xl text-gray-600">Simple 4-step process to TikTok Shop success</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-6 shadow-lg">
                  {index + 1}
                </div>
                <p className="text-gray-700 font-medium">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-red-500 to-pink-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-4xl font-bold mb-6">Ready to Start Earning?</h3>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join thousands of successful TikTok Shop affiliates who trust our automated setup process
          </p>
          <Button 
            size="lg" 
            variant="secondary"
            className="bg-white text-red-500 hover:bg-gray-100 px-12 py-4 text-lg font-semibold shadow-xl transform hover:scale-105 transition-all duration-200"
            onClick={() => navigate('/login')}
          >
            Get Started Free
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">T</span>
            </div>
            <span className="text-xl font-bold">TikTok Shop Pro</span>
          </div>
          <p className="text-gray-400">© 2025 TikTok Shop Pro. Automated affiliate setup solution.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;