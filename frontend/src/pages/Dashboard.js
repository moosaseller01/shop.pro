import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  User, 
  Mail, 
  Phone, 
  CreditCard, 
  Shield,
  TrendingUp,
  LogOut,
  Zap,
  ArrowRight,
  Upload
} from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { 
  requirementChecks, 
  mockBioSuggestions, 
  mockPayoutMethods,
  affiliatePrograms,
  simulateRequirementFix,
  simulateAffiliateApplication 
} from '../data/mock';

const Dashboard = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [requirements, setRequirements] = useState(requirementChecks);
  const [isProcessing, setIsProcessing] = useState(null);
  const [selectedBio, setSelectedBio] = useState('');
  const [customBio, setCustomBio] = useState('');
  const [selectedPayoutMethod, setSelectedPayoutMethod] = useState('');
  const [applicationInProgress, setApplicationInProgress] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    // Update requirements based on user data
    const updatedRequirements = requirements.map(req => {
      if (user.requirements[req.id] !== undefined) {
        return {
          ...req,
          status: user.requirements[req.id] ? 'complete' : 'incomplete'
        };
      }
      return req;
    });
    setRequirements(updatedRequirements);
  }, [user, navigate]);

  const completedRequirements = requirements.filter(req => req.status === 'complete').length;
  const totalRequirements = requirements.length;
  const progressPercentage = (completedRequirements / totalRequirements) * 100;
  const allRequirementsMet = completedRequirements === totalRequirements;

  const handleFixRequirement = async (requirementId) => {
    setIsProcessing(requirementId);
    
    try {
      const result = await simulateRequirementFix(requirementId);
      
      if (result.success) {
        // Update requirements status
        setRequirements(prev => prev.map(req => 
          req.id === requirementId ? { ...req, status: 'complete' } : req
        ));
        
        // Update user context
        updateUser({
          requirements: {
            ...user.requirements,
            [requirementId]: true
          }
        });
        
        toast({
          title: "Requirement Completed!",
          description: result.message,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to complete requirement. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleApplyForAffiliate = async () => {
    if (!allRequirementsMet) {
      toast({
        title: "Requirements Not Met",
        description: "Please complete all requirements before applying.",
        variant: "destructive"
      });
      return;
    }

    setApplicationInProgress(true);
    
    try {
      const result = await simulateAffiliateApplication();
      
      if (result.success) {
        updateUser({
          affiliateStatus: 'pending',
          applicationDate: new Date().toISOString(),
          applicationId: result.applicationId
        });
        
        toast({
          title: "Application Submitted!",
          description: result.message,
        });
        
        setTimeout(() => {
          navigate('/success');
        }, 2000);
      }
    } catch (error) {
      toast({
        title: "Application Failed",
        description: "Failed to submit application. Please try again.",
        variant: "destructive"
      });
    } finally {
      setApplicationInProgress(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'complete':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'incomplete':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'complete':
        return <Badge className="bg-green-100 text-green-700 border-green-200">Complete</Badge>;
      case 'incomplete':
        return <Badge variant="destructive">Incomplete</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-sm text-gray-600">TikTok Shop Affiliate Setup</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <img 
                  src={user.avatar} 
                  alt={user.displayName}
                  className="w-8 h-8 rounded-full"
                />
                <span className="font-medium text-gray-700">{user.username}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Overview */}
        <Card className="mb-8 border-0 shadow-lg bg-gradient-to-r from-white to-gray-50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">Setup Progress</CardTitle>
                <CardDescription>
                  {completedRequirements} of {totalRequirements} requirements completed
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-900">{Math.round(progressPercentage)}%</div>
                <p className="text-sm text-gray-600">Complete</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={progressPercentage} className="h-3 mb-4" />
            {allRequirementsMet ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="font-medium text-green-700">All requirements completed!</span>
                </div>
                <p className="text-sm text-green-600 mt-1">You're ready to apply for TikTok Shop Affiliate program.</p>
              </div>
            ) : (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-blue-500" />
                  <span className="font-medium text-blue-700">
                    {totalRequirements - completedRequirements} requirements remaining
                  </span>
                </div>
                <p className="text-sm text-blue-600 mt-1">Complete all requirements to unlock affiliate application.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Requirements List */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {requirements.map((requirement) => (
            <Card key={requirement.id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(requirement.status)}
                    <CardTitle className="text-lg">{requirement.title}</CardTitle>
                  </div>
                  {getStatusBadge(requirement.status)}
                </div>
                <CardDescription>{requirement.description}</CardDescription>
              </CardHeader>
              <CardContent>
                {requirement.status === 'incomplete' && requirement.autoFix && (
                  <div className="space-y-3">
                    <div className="text-sm text-gray-600">
                      <p className="font-medium mb-1">Steps to complete:</p>
                      <ul className="list-disc list-inside space-y-1">
                        {requirement.fixSteps.map((step, index) => (
                          <li key={index}>{step}</li>
                        ))}
                      </ul>
                    </div>
                    
                    {requirement.id === 'profileComplete' ? (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600">
                            <Zap className="w-4 h-4 mr-2" />
                            Complete Profile
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Complete Your Profile</DialogTitle>
                            <DialogDescription>
                              Add missing profile information to meet TikTok Shop requirements
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-6 py-4">
                            <div>
                              <label className="block text-sm font-medium mb-2">Profile Picture</label>
                              <div className="flex items-center space-x-4">
                                <img src={user.avatar} alt="Current" className="w-16 h-16 rounded-full" />
                                <Button variant="outline" size="sm">
                                  <Upload className="w-4 h-4 mr-2" />
                                  Change Picture
                                </Button>
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium mb-2">Bio</label>
                              <div className="space-y-3">
                                <p className="text-sm text-gray-600">Choose a suggested bio or write your own:</p>
                                <Select value={selectedBio} onValueChange={setSelectedBio}>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select a bio template" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {mockBioSuggestions.map((bio, index) => (
                                      <SelectItem key={index} value={bio}>
                                        {bio.substring(0, 50)}...
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <Textarea
                                  placeholder="Or write a custom bio..."
                                  value={customBio}
                                  onChange={(e) => setCustomBio(e.target.value)}
                                  rows={3}
                                />
                              </div>
                            </div>
                            
                            <Button 
                              onClick={() => handleFixRequirement('profileComplete')}
                              disabled={isProcessing === 'profileComplete'}
                              className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600"
                            >
                              {isProcessing === 'profileComplete' ? 'Updating...' : 'Update Profile'}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    ) : requirement.id === 'payoutMethod' ? (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600">
                            <CreditCard className="w-4 h-4 mr-2" />
                            Add Payout Method
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Setup Payout Method</DialogTitle>
                            <DialogDescription>
                              Add a payment method to receive your affiliate commissions
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-6 py-4">
                            <div className="grid gap-4">
                              {mockPayoutMethods.map((method) => (
                                <div 
                                  key={method.id}
                                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                                    method.supported 
                                      ? 'hover:bg-gray-50 border-gray-200' 
                                      : 'bg-gray-50 border-gray-100 opacity-60'
                                  } ${
                                    selectedPayoutMethod === method.id ? 'border-red-500 bg-red-50' : ''
                                  }`}
                                  onClick={() => method.supported && setSelectedPayoutMethod(method.id)}
                                >
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <h4 className="font-medium">{method.name}</h4>
                                      <p className="text-sm text-gray-600">{method.description}</p>
                                      <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                                        <span>⏱️ {method.processingTime}</span>
                                        <span>💰 {method.fees}</span>
                                      </div>
                                    </div>
                                    {!method.supported && (
                                      <Badge variant="secondary" className="text-xs">
                                        Not Available
                                      </Badge>
                                    )}
                                  </div>
                                  {!method.supported && method.reason && (
                                    <p className="text-xs text-gray-500 mt-2">{method.reason}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                            
                            {selectedPayoutMethod === 'bank' && (
                              <div className="space-y-4 border-t pt-4">
                                <h4 className="font-medium">Bank Account Details</h4>
                                <div className="grid grid-cols-2 gap-4">
                                  <Input placeholder="Account Holder Name" />
                                  <Input placeholder="Bank Name" />
                                  <Input placeholder="Account Number" />
                                  <Input placeholder="Routing Number" />
                                </div>
                              </div>
                            )}
                            
                            <Button 
                              onClick={() => handleFixRequirement('payoutMethod')}
                              disabled={isProcessing === 'payoutMethod' || !selectedPayoutMethod}
                              className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600"
                            >
                              {isProcessing === 'payoutMethod' ? 'Setting up...' : 'Setup Payout Method'}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    ) : (
                      <Button 
                        size="sm" 
                        onClick={() => handleFixRequirement(requirement.id)}
                        disabled={isProcessing === requirement.id}
                        className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600"
                      >
                        {isProcessing === requirement.id ? (
                          <>
                            <Clock className="w-4 h-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Zap className="w-4 h-4 mr-2" />
                            Auto-Fix
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                )}
                
                {requirement.status === 'complete' && (
                  <div className="flex items-center space-x-2 text-sm text-green-600">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Requirement completed</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Affiliate Application Section */}
        <Card className="border-0 shadow-lg bg-gradient-to-r from-red-50 to-pink-50">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center space-x-2">
              <TrendingUp className="w-6 h-6 text-red-500" />
              <span>TikTok Shop Affiliate Application</span>
            </CardTitle>
            <CardDescription>
              Ready to start earning commissions from TikTok Shop?
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {affiliatePrograms.map((program) => (
                  <div 
                    key={program.id}
                    className={`p-6 border rounded-xl transition-all ${
                      program.recommended 
                        ? 'border-red-200 bg-white shadow-md' 
                        : 'border-gray-200 bg-gray-50'
                    } ${program.locked ? 'opacity-60' : ''}`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold">{program.name}</h3>
                      {program.recommended && (
                        <Badge className="bg-red-100 text-red-700 border-red-200">Recommended</Badge>
                      )}
                      {program.locked && (
                        <Badge variant="secondary">Locked</Badge>
                      )}
                    </div>
                    <p className="text-gray-600 mb-4">{program.description}</p>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Commission Rate</span>
                        <span className="text-sm font-bold text-green-600">{program.commission}</span>
                      </div>
                      <div className="space-y-2">
                        <span className="text-sm font-medium">Benefits:</span>
                        <ul className="text-sm text-gray-600 space-y-1">
                          {program.benefits.map((benefit, index) => (
                            <li key={index} className="flex items-center space-x-2">
                              <CheckCircle2 className="w-3 h-3 text-green-500" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      {program.locked && (
                        <p className="text-xs text-gray-500 mt-2">{program.unlockRequirements}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center">
                <Button 
                  size="lg"
                  onClick={handleApplyForAffiliate}
                  disabled={!allRequirementsMet || applicationInProgress}
                  className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 px-12 py-4 text-lg font-semibold shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  {applicationInProgress ? (
                    <>
                      <Clock className="w-5 h-5 mr-2 animate-spin" />
                      Submitting Application...
                    </>
                  ) : allRequirementsMet ? (
                    <>
                      Apply for TikTok Shop Affiliate
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  ) : (
                    <>
                      Complete Requirements First
                      <Shield className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
                
                {!allRequirementsMet && (
                  <p className="text-sm text-gray-600 mt-2">
                    Complete all requirements above to unlock the application
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;