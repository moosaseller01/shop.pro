import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { AlertCircle, CheckCircle2, ExternalLink, Settings } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TikTokTest = () => {
  const [config, setConfig] = useState(null);
  const [qrData, setQrData] = useState(null);
  const [authUrl, setAuthUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTikTokConfig();
  }, []);

  const loadTikTokConfig = async () => {
    try {
      const response = await axios.get(`${API}/auth/tiktok/test`);
      if (response.data.success) {
        setConfig(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load TikTok config:', error);
      setError('Failed to load TikTok configuration');
    }
  };

  const generateQR = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post(`${API}/auth/tiktok/generate-qr`);
      
      if (response.data.success) {
        setQrData(response.data.data);
        setAuthUrl(response.data.data.auth_url);
      } else {
        setError('Failed to generate QR code');
      }
    } catch (error) {
      console.error('QR generation error:', error);
      setError(error.response?.data?.detail || 'Failed to generate QR code');
    } finally {
      setLoading(false);
    }
  };

  const testAuthUrl = () => {
    if (authUrl) {
      window.open(authUrl, '_blank');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">TikTok OAuth Diagnostics</h1>
          <p className="text-gray-600">Test and diagnose TikTok authentication integration</p>
        </div>

        {/* Configuration Check */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="w-5 h-5" />
              <span>TikTok App Configuration</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {config ? (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Client Key</label>
                  <div className="flex items-center space-x-2">
                    <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                      {config.client_key || 'Not configured'}
                    </code>
                    {config.client_key ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Length: {config.client_key_length} characters
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Client Secret</label>
                  <div className="flex items-center space-x-2">
                    <Badge variant={config.has_client_secret ? "default" : "destructive"}>
                      {config.has_client_secret ? 'Configured' : 'Missing'}
                    </Badge>
                    {config.has_client_secret ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Redirect URI</label>
                  <code className="bg-gray-100 px-2 py-1 rounded text-sm block">
                    {config.redirect_uri || 'Not configured'}
                  </code>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Auth URL</label>
                  <code className="bg-gray-100 px-2 py-1 rounded text-xs block">
                    {config.auth_url}
                  </code>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Token URL</label>
                  <code className="bg-gray-100 px-2 py-1 rounded text-xs block">
                    {config.token_url}
                  </code>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">Loading configuration...</p>
            )}
          </CardContent>
        </Card>

        {/* QR Code Generation Test */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>QR Code Generation Test</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button 
                onClick={generateQR} 
                disabled={loading}
                className="bg-red-500 hover:bg-red-600"
              >
                {loading ? 'Generating...' : 'Generate TikTok QR Code'}
              </Button>
              
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <span className="text-red-700 font-medium">Error</span>
                  </div>
                  <p className="text-red-600 mt-1">{error}</p>
                </div>
              )}
              
              {qrData && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <span className="text-green-700 font-medium">QR Code Generated Successfully</span>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">QR Code</h4>
                      <img 
                        src={qrData.qr_code_base64} 
                        alt="TikTok QR Code" 
                        className="w-48 h-48 border rounded"
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Session ID</label>
                        <code className="bg-white px-2 py-1 rounded text-sm border">
                          {qrData.session_id}
                        </code>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Expires In</label>
                        <Badge variant="outline">{qrData.expires_in} seconds</Badge>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700">OAuth URL</label>
                        <div className="bg-white border rounded p-2">
                          <code className="text-xs break-all">{qrData.auth_url}</code>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={testAuthUrl}
                          className="mt-2"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Test OAuth URL in Browser
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Troubleshooting Tips */}
        <Card>
          <CardHeader>
            <CardTitle>Troubleshooting Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2">Common Issues:</h4>
                <ul className="text-blue-800 text-sm space-y-1 list-disc list-inside">
                  <li>App not registered or approved in TikTok Developer Portal</li>
                  <li>Redirect URI doesn't match the one registered in TikTok app settings</li>
                  <li>Client key is invalid or app is in sandbox mode</li>
                  <li>Required permissions/scopes not granted to the app</li>
                  <li>App domain not whitelisted in TikTok developer settings</li>
                </ul>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-medium text-yellow-900 mb-2">Next Steps:</h4>
                <ol className="text-yellow-800 text-sm space-y-1 list-decimal list-inside">
                  <li>Click "Test OAuth URL in Browser" to see TikTok's response</li>
                  <li>Check if TikTok shows an error page or invalid app message</li>
                  <li>Verify app registration in TikTok Developer Portal</li>
                  <li>Ensure redirect URI matches exactly (including protocol and path)</li>
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TikTokTest;