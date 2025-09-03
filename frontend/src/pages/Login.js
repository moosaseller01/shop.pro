import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Shield, Smartphone, QrCode, CheckCircle2, ArrowLeft, RefreshCw } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Login = () => {
  const [step, setStep] = useState('loading'); // loading, qr, scanning, connecting, success, error
  const [progress, setProgress] = useState(0);
  const [qrCodeImage, setQrCodeImage] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    // Check if returning from OAuth callback
    const authSuccess = searchParams.get('auth_success');
    const authError = searchParams.get('auth_error');
    const callbackSessionId = searchParams.get('session_id');
    const errorMsg = searchParams.get('message');

    if (authSuccess && callbackSessionId) {
      handleAuthCallback(callbackSessionId);
    } else if (authError) {
      setStep('error');
      setErrorMessage(errorMsg || 'Authentication failed. Please try again.');
    } else {
      generateQRCode();
    }
  }, [searchParams]);

  const generateQRCode = async () => {
    try {
      setStep('loading');
      const response = await axios.post(`${API}/auth/tiktok/generate-qr`);
      
      if (response.data.success) {
        const { session_id, qr_code_base64 } = response.data.data;
        setSessionId(session_id);
        setQrCodeImage(qr_code_base64);
        setStep('qr');
        
        // Start polling for QR code status
        startStatusPolling(session_id);
      } else {
        throw new Error('Failed to generate QR code');
      }
    } catch (error) {
      console.error('QR generation error:', error);
      setStep('error');
      setErrorMessage('Failed to generate QR code. Please try again.');
      toast({
        title: "Error",
        description: "Failed to generate QR code. Please try again.",
        variant: "destructive"
      });
    }
  };

  const startStatusPolling = (sessionId) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await axios.get(`${API}/auth/tiktok/status/${sessionId}`);
        
        if (response.data.success) {
          const { status, user_data } = response.data.data;
          
          if (status === 'completed' && user_data) {
            clearInterval(pollInterval);
            handleSuccessfulAuth(user_data);
          } else if (status === 'expired') {
            clearInterval(pollInterval);
            setStep('error');
            setErrorMessage('QR code expired. Please generate a new one.');
          }
        }
      } catch (error) {
        console.error('Status polling error:', error);
        // Continue polling on error, don't break the flow
      }
    }, 2000); // Poll every 2 seconds

    // Clear interval after 5 minutes
    setTimeout(() => {
      clearInterval(pollInterval);
      if (step === 'qr') {
        setStep('error');
        setErrorMessage('QR code expired. Please generate a new one.');
      }
    }, 300000);
  };

  const handleAuthCallback = async (callbackSessionId) => {
    try {
      setStep('connecting');
      setProgress(75);
      
      const response = await axios.get(`${API}/auth/tiktok/status/${callbackSessionId}`);
      
      if (response.data.success && response.data.data.status === 'completed') {
        handleSuccessfulAuth(response.data.data.user_data);
      } else {
        throw new Error('Authentication not completed');
      }
    } catch (error) {
      console.error('Auth callback error:', error);
      setStep('error');
      setErrorMessage('Authentication failed. Please try again.');
    }
  };

  const handleSuccessfulAuth = (userData) => {
    setStep('success');
    setProgress(100);
    
    login(userData);
    
    toast({
      title: "Successfully Connected!",
      description: "Your TikTok account has been securely linked.",
    });

    setTimeout(() => {
      navigate('/dashboard');
    }, 2000);
  };

  const handleRetry = () => {
    setStep('loading');
    setErrorMessage('');
    generateQRCode();
  };

  const renderQRStep = () => (
    <div className="text-center space-y-6">
      <div className="w-64 h-64 mx-auto bg-white p-4 rounded-2xl shadow-lg border-2 border-gray-200">
        {qrCodeImage ? (
          <img 
            src={qrCodeImage} 
            alt="TikTok Login QR Code" 
            className="w-full h-full object-contain rounded-xl"
          />
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center rounded-xl">
            <QrCode className="w-32 h-32 text-gray-400" />
          </div>
        )}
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

      <div className="space-y-3">
        <p className="text-sm text-blue-600">Waiting for you to scan the QR code...</p>
        <Button 
          variant="outline"
          onClick={handleRetry}
          className="mx-auto"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Generate New QR Code
        </Button>
      </div>
    </div>
  );

  const renderLoadingStep = () => (
    <div className="text-center space-y-6">
      <div className="w-32 h-32 mx-auto">
        <div className="animate-spin rounded-full h-32 w-32 border-8 border-gray-200 border-t-red-500"></div>
      </div>
      <div className="space-y-2">
        <h3 className="text-2xl font-bold text-gray-900">Generating QR Code...</h3>
        <p className="text-gray-600">Setting up secure TikTok authentication</p>
      </div>
    </div>
  );

  const renderScanningStep = () => (
    <div className="text-center space-y-6">
      <div className="w-32 h-32 mx-auto">
        <div className="animate-spin rounded-full h-32 w-32 border-8 border-gray-200 border-t-red-500"></div>
      </div>
      <div className="space-y-2">
        <h3 className="text-2xl font-bold text-gray-900">QR Code Scanned!</h3>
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

  const renderErrorStep = () => (
    <div className="text-center space-y-6">
      <div className="w-32 h-32 mx-auto">
        <div className="rounded-full h-32 w-32 bg-red-100 flex items-center justify-center">
          <QrCode className="w-16 h-16 text-red-500" />
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="text-2xl font-bold text-red-700">Connection Failed</h3>
        <p className="text-gray-600">{errorMessage}</p>
      </div>
      <Button 
        onClick={handleRetry}
        className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 px-8 py-3"
      >
        <RefreshCw className="w-4 h-4 mr-2" />
        Try Again
      </Button>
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
            {step === 'loading' && renderLoadingStep()}
            {step === 'qr' && renderQRStep()}
            {step === 'scanning' && renderScanningStep()}
            {step === 'connecting' && renderConnectingStep()}
            {step === 'success' && renderSuccessStep()}
            {step === 'error' && renderErrorStep()}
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