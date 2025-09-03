import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { 
  CheckCircle2, 
  Clock, 
  ExternalLink, 
  TrendingUp, 
  DollarSign,
  Users,
  BarChart3,
  Gift,
  Star,
  ArrowRight,
  Home
} from 'lucide-react';
import { mockApplicationSteps } from '../data/mock';

const Success = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [applicationSteps, setApplicationSteps] = useState(mockApplicationSteps);
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Simulate application progress
    const timer = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < applicationSteps.length - 1) {
          // Update step status
          setApplicationSteps(steps => steps.map((step, index) => ({
            ...step,
            status: index <= prev + 1 ? 'complete' : 'pending'
          })));
          return prev + 1;
        } else {
          setShowCelebration(true);
          clearInterval(timer);
          return prev;
        }
      });
    }, 2000);

    return () => clearInterval(timer);
  }, [user, navigate, applicationSteps.length]);

  const progressPercentage = ((currentStep + 1) / applicationSteps.length) * 100;
  const isComplete = currentStep === applicationSteps.length - 1;

  const nextSteps = [
    {
      icon: <BarChart3 className="w-5 h-5 text-blue-500" />,
      title: "Set Up Analytics",
      description: "Track your performance and earnings",
      action: "View Dashboard"
    },
    {
      icon: <Gift className="w-5 h-5 text-purple-500" />,
      title: "Browse Products",
      description: "Find products to promote",
      action: "Explore Catalog"
    },
    {
      icon: <Users className="w-5 h-5 text-green-500" />,
      title: "Create Content",
      description: "Start promoting products in your videos",
      action: "Creator Tips"
    }
  ];

  const stats = [
    { label: "Potential Monthly Earnings", value: "$500 - $5,000", icon: DollarSign },
    { label: "Product Categories", value: "50,000+", icon: Gift },
    { label: "Commission Rate", value: "2% - 15%", icon: TrendingUp },
    { label: "Payout Frequency", value: "Weekly", icon: Clock }
  ];

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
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
            <Button variant="outline" onClick={() => navigate('/')}>
              <Home className="w-4 h-4 mr-2" />
              Home
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Celebration Animation */}
        {showCelebration && (
          <div className="text-center mb-12">
            <div className="relative">
              <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-r from-green-400 to-green-500 rounded-full flex items-center justify-center shadow-2xl animate-bounce">
                <CheckCircle2 className="w-16 h-16 text-white" />
              </div>
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-40 bg-gradient-to-r from-green-400/20 to-green-500/20 rounded-full animate-ping"></div>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              🎉 Congratulations! 🎉
            </h2>
            <p className="text-xl text-gray-600 mb-6">
              Your TikTok Shop Affiliate application has been approved!
            </p>
            <div className="flex items-center justify-center space-x-2">
              <Star className="w-5 h-5 text-yellow-500 fill-current" />
              <Star className="w-5 h-5 text-yellow-500 fill-current" />
              <Star className="w-5 h-5 text-yellow-500 fill-current" />
              <Star className="w-5 h-5 text-yellow-500 fill-current" />
              <Star className="w-5 h-5 text-yellow-500 fill-current" />
            </div>
          </div>
        )}

        {/* Application Progress */}
        <Card className="mb-8 border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl">Application Progress</CardTitle>
            <CardDescription>
              {isComplete 
                ? "Your TikTok Shop Affiliate account is now active!" 
                : "Processing your application..."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Overall Progress</span>
                <span className="text-sm font-bold">{Math.round(progressPercentage)}%</span>
              </div>
              <Progress value={progressPercentage} className="h-3" />
              
              <div className="space-y-4">
                {applicationSteps.map((step, index) => (
                  <div key={step.id} className="flex items-center space-x-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      step.status === 'complete' 
                        ? 'bg-green-100 text-green-600' 
                        : index === currentStep
                        ? 'bg-blue-100 text-blue-600 animate-pulse'
                        : 'bg-gray-100 text-gray-400'
                    }`}>
                      {step.status === 'complete' ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : index === currentStep ? (
                        <Clock className="w-4 h-4 animate-spin" />
                      ) : (
                        <span className="text-xs font-bold">{index + 1}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{step.title}</h4>
                      <p className="text-sm text-gray-600">{step.description}</p>
                    </div>
                    <div className="text-xs text-gray-500">
                      {step.estimatedTime}
                    </div>
                    {step.status === 'complete' && (
                      <Badge className="bg-green-100 text-green-700 border-green-200">
                        Complete
                      </Badge>
                    )}
                    {index === currentStep && step.status !== 'complete' && (
                      <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                        Processing
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Info & Application Details */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>Account Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                <img 
                  src={user.avatar} 
                  alt={user.displayName}
                  className="w-12 h-12 rounded-full"
                />
                <div>
                  <h4 className="font-medium">{user.displayName}</h4>
                  <p className="text-sm text-gray-600">{user.username}</p>
                  <p className="text-xs text-gray-500">{user.followers.toLocaleString()} followers</p>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Application ID:</span>
                  <span className="font-mono text-xs">{user.applicationId || 'APP_' + Date.now()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status:</span>
                  <Badge className="bg-green-100 text-green-700 border-green-200">Approved</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Approved Date:</span>
                  <span>{new Date().toLocaleDateString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5" />
                <span>Earning Potential</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <stat.icon className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                    <div className="text-lg font-bold text-gray-900">{stat.value}</div>
                    <div className="text-xs text-gray-600">{stat.label}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Next Steps */}
        {isComplete && (
          <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-purple-50">
            <CardHeader>
              <CardTitle className="text-2xl">What's Next?</CardTitle>
              <CardDescription>
                Get started with these recommended actions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                {nextSteps.map((step, index) => (
                  <div key={index} className="bg-white p-6 rounded-lg shadow-sm border">
                    <div className="flex items-center space-x-3 mb-3">
                      {step.icon}
                      <h4 className="font-semibold">{step.title}</h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">{step.description}</p>
                    <Button variant="outline" size="sm" className="w-full">
                      {step.action}
                      <ArrowRight className="w-3 h-3 ml-2" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="text-center">
                <Button 
                  size="lg"
                  className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 px-8 py-3 shadow-xl"
                >
                  <ExternalLink className="w-5 h-5 mr-2" />
                  Open TikTok Shop Dashboard
                </Button>
                <p className="text-sm text-gray-600 mt-2">
                  Access your affiliate dashboard to start earning
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Help & Support */}
        <Card className="mt-8 border-0 shadow-md bg-gray-50">
          <CardContent className="py-6">
            <div className="text-center">
              <h4 className="font-semibold mb-2">Need Help Getting Started?</h4>
              <p className="text-sm text-gray-600 mb-4">
                Our support team is ready to help you maximize your affiliate earnings
              </p>
              <div className="flex justify-center space-x-4">
                <Button variant="outline" size="sm">
                  📚 Creator Guide
                </Button>
                <Button variant="outline" size="sm">
                  💬 Live Chat
                </Button>
                <Button variant="outline" size="sm">
                  📧 Email Support
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Success;