import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Shield, Smartphone, QrCode, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

const Login = () => {
  const [step, setStep] = useState('qr'); // qr, scanning, connecting, success
  const [progress, setProgress] = useState(0);
  const [qrCode, setQrCode] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    // Generate mock QR code
    setQrCode(`https://www.tiktok.com/auth/authorize?client_key=awmfllh5v081ekzp&redirect_uri=https://tiktokshoppro.com/callback&response_type=code&scope=user.info.basic&state=${Date.now()}`);
  }, []);

  const handleQRScan = () => {
    setStep('scanning');
    setProgress(25);
    
    setTimeout(() => {
      setStep('connecting');
      setProgress(60);
      
      setTimeout(() => {
        setProgress(100);
        const mockUser = {
          id: 'tiktok_user_123',
          username: '@demo_creator',
          displayName: 'Demo Creator',
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b1e0?w=150&h=150&fit=crop&crop=face',
          followers: 15420,
          verified: true,
          email: 'demo@example.com',
          phone: '+1234567890',
          requirements: {
            profileComplete: false,
            minimumFollowers: true,
            emailVerified: true,
            phoneVerified: false,
            payoutMethod: false,
            kycVerification: false
          }
        };
        
        login(mockUser);
        setStep('success');
        
        toast({
          title: "Successfully Connected!",
          description: "Your TikTok account has been securely linked.",
        });

        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }, 2000);
    }, 1500);
  };

  const renderQRStep = () => (
    <div className="text-center space-y-6">
      <div className="w-64 h-64 mx-auto bg-white p-4 rounded-2xl shadow-lg border-2 border-gray-200">
        <div className="w-full h-full bg-black flex items-center justify-center rounded-xl relative">
          <QrCode className="w-32 h-32 text-white" />
          <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 to-pink-500/20 rounded-xl"></div>
        </div>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-gray-900">Scan QR Code with TikTok</h3>
        <p className="text-gray-600 max-w-md mx-auto">
          Open TikTok app on your phone and scan this QR code to securely connect your account
        </p>
        <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
          <Shield className="w-4 h-4" />
          <span>Secure OAuth 2.0 Connection</span>
        </div>
      </div>

      <Button 
        onClick={handleQRScan}
        className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-8 py-3"
      >
        <Smartphone className="w-4 h-4 mr-2" />
        Simulate QR Scan (Demo)
      </Button>
    </div>
  );

  const renderScanningStep = () => (
    <div className="text-center space-y-6">
      <div className="w-32 h-32 mx-auto">
        <div className="animate-spin rounded-full h-32 w-32 border-8 border-gray-200 border-t-red-500"></div>
      </div>
      <div className="space-y-2">
        <h3 className="text-2xl font-bold text-gray-900">Scanning QR Code...</h3>
        <p className="text-gray-600">Authenticating with TikTok servers</p>
      </div>
      <Progress value={progress} className="w-64 mx-auto" />
    </div>
  );

  const renderConnectingStep = () => (
    <div className="text-center space-y-6">
      <div className="w-32 h-32 mx-auto">
        <div className="animate-pulse rounded-full h-32 w-32 bg-gradient-to-r from-red-500 to-pink-500 flex items-center justify-center">
          <Shield className="w-16 h-16 text-white" />
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="text-2xl font-bold text-gray-900">Connecting Account...</h3>
        <p className="text-gray-600">Securely linking your TikTok profile</p>
      </div>
      <Progress value={progress} className="w-64 mx-auto" />
    </div>
  );

  const renderSuccessStep = () => (
    <div className="text-center space-y-6">
      <div className="w-32 h-32 mx-auto">
        <div className="rounded-full h-32 w-32 bg-green-100 flex items-center justify-center">
          <CheckCircle2 className="w-16 h-16 text-green-500" />
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="text-2xl font-bold text-green-700">Successfully Connected!</h3>
        <p className="text-gray-600">Redirecting to your dashboard...</p>
      </div>
      <Progress value={100} className="w-64 mx-auto" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate('/')}
              className="absolute left-4 top-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xl">T</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">TikTok Shop Pro</h1>
          </div>
          <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
            Secure Connection
          </Badge>
        </div>

        {/* Main Card */}
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-6">
            <CardTitle className="text-2xl font-bold text-gray-900">
              Connect Your TikTok Account
            </CardTitle>
            <CardDescription className="text-gray-600">
              Secure authentication to access TikTok Shop Affiliate features
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            {step === 'qr' && renderQRStep()}
            {step === 'scanning' && renderScanningStep()}
            {step === 'connecting' && renderConnectingStep()}
            {step === 'success' && renderSuccessStep()}
          </CardContent>
        </Card>

        {/* Security Notice */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center space-x-2 text-sm text-gray-500 bg-white/50 px-4 py-2 rounded-full">
            <Shield className="w-4 h-4" />
            <span>Your data is encrypted and never stored permanently</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;