// Mock data for TikTok Shop Affiliate application

export const mockUserData = {
  id: 'tiktok_user_123',
  username: '@demo_creator',
  displayName: 'Demo Creator',
  avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b1e0?w=150&h=150&fit=crop&crop=face',
  followers: 15420,
  verified: true,
  email: 'demo@example.com',
  phone: '+1234567890',
  bio: '',
  region: 'US',
  requirements: {
    profileComplete: false,
    minimumFollowers: true,
    emailVerified: true,
    phoneVerified: false,
    payoutMethod: false,
    kycVerification: false
  },
  affiliateStatus: 'pending', // pending, approved, rejected
  applicationDate: null,
  shopStatus: null
};

export const requirementChecks = [
  {
    id: 'profileComplete',
    title: 'Complete Profile',
    description: 'Profile picture, bio, and username must be set',
    required: true,
    status: 'incomplete',
    autoFix: true,
    fixSteps: [
      'Upload profile picture',
      'Write professional bio',
      'Verify username is appropriate'
    ]
  },
  {
    id: 'minimumFollowers',
    title: 'Minimum Followers',
    description: 'Must have at least 1,000 followers (varies by region)',
    required: true,
    status: 'complete',
    autoFix: false,
    fixSteps: []
  },
  {
    id: 'emailVerified',
    title: 'Email Verification',
    description: 'Email address must be verified in TikTok account',
    required: true,
    status: 'complete',
    autoFix: false,
    fixSteps: []
  },
  {
    id: 'phoneVerified',
    title: 'Phone Verification',
    description: 'Phone number must be verified for security',
    required: true,
    status: 'incomplete',
    autoFix: true,
    fixSteps: [
      'Add phone number to account',
      'Verify with SMS code'
    ]
  },
  {
    id: 'payoutMethod',
    title: 'Payout Method',
    description: 'Bank account or payment method for commission payouts',
    required: true,
    status: 'incomplete',
    autoFix: true,
    fixSteps: [
      'Add bank account details',
      'Verify account ownership',
      'Set up automatic payouts'
    ]
  },
  {
    id: 'kycVerification',
    title: 'Identity Verification',
    description: 'Government ID verification for compliance',
    required: true,
    status: 'incomplete',
    autoFix: true,
    fixSteps: [
      'Upload government ID',
      'Take verification selfie',
      'Wait for approval (24-48 hours)'
    ]
  }
];

export const mockBioSuggestions = [
  "🎯 Content Creator | Lifestyle & Fashion | Sharing my favorite finds ✨",
  "💫 Digital Creator | Product Reviews & Recommendations | Shop my favs 🛍️",
  "🌟 Creator & Entrepreneur | Honest Reviews | Building community through authentic content",
  "✨ Lifestyle Blogger | Beauty & Fashion | Curating the best products for you 💖",
  "🎨 Creative Content | Product Discovery | Your go-to for trending finds 🔥"
];

export const mockPayoutMethods = [
  {
    id: 'bank',
    name: 'Bank Transfer',
    description: 'Direct deposit to your bank account',
    processingTime: '3-5 business days',
    fees: 'No fees',
    supported: true
  },
  {
    id: 'payoneer',
    name: 'Payoneer',
    description: 'International payment platform',
    processingTime: '1-2 business days', 
    fees: 'Standard Payoneer fees apply',
    supported: true
  },
  {
    id: 'paypal',
    name: 'PayPal',
    description: 'Popular digital wallet',
    processingTime: 'Instant',
    fees: 'Standard PayPal fees apply',
    supported: false,
    reason: 'Not available in your region'
  }
];

export const affiliatePrograms = [
  {
    id: 'general',
    name: 'General Affiliate',
    description: 'Standard affiliate program for all creators',
    commission: '2-10%',
    requirements: 'Basic eligibility met',
    benefits: ['Commission on sales', 'Performance tracking', 'Creator tools'],
    recommended: true
  },
  {
    id: 'premium',
    name: 'Premium Partner',
    description: 'Enhanced program for top creators',
    commission: '5-15%',
    requirements: '10K+ followers, proven track record',
    benefits: ['Higher commissions', 'Priority support', 'Exclusive products', 'Early access'],
    recommended: false,
    locked: true,
    unlockRequirements: 'Complete 30 days as General Affiliate with $1000+ in sales'
  }
];

export const mockApplicationSteps = [
  {
    id: 'requirements',
    title: 'Check Requirements',
    description: 'Verify all eligibility requirements are met',
    status: 'complete',
    estimatedTime: '2 minutes'
  },
  {
    id: 'application',
    title: 'Submit Application',
    description: 'Submit your TikTok Shop Affiliate application',
    status: 'pending',
    estimatedTime: '1 minute'
  },
  {
    id: 'review',
    title: 'Review Process',
    description: 'TikTok reviews your application',
    status: 'pending',
    estimatedTime: '1-3 business days'
  },
  {
    id: 'approval',
    title: 'Account Activation',
    description: 'Your TikTok Shop is activated and ready',
    status: 'pending',
    estimatedTime: 'Instant after approval'
  }
];

export const simulateAPICall = (delay = 1000) => {
  return new Promise(resolve => setTimeout(resolve, delay));
};

export const simulateRequirementFix = async (requirementId) => {
  await simulateAPICall(2000);
  
  // Mock different outcomes
  const outcomes = {
    profileComplete: { success: true, message: 'Profile completed successfully!' },
    phoneVerified: { success: true, message: 'Phone number verified!' },
    payoutMethod: { success: true, message: 'Bank account added successfully!' },
    kycVerification: { success: true, message: 'Identity verification submitted! Review takes 24-48 hours.' }
  };
  
  return outcomes[requirementId] || { success: true, message: 'Requirement completed!' };
};

export const simulateAffiliateApplication = async () => {
  await simulateAPICall(3000);
  
  return {
    success: true,
    applicationId: 'APP_' + Date.now(),
    estimatedReviewTime: '1-3 business days',
    message: 'Application submitted successfully! You will receive an email confirmation shortly.'
  };
};