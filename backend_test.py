#!/usr/bin/env python3
"""
Backend API Testing for TikTok OAuth QR Code Generation
Tests the real TikTok OAuth integration endpoints
"""

import requests
import json
import time
import base64
from urllib.parse import parse_qs, urlparse
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv('/app/frontend/.env')

# Get the backend URL from frontend environment
BACKEND_URL = os.getenv('REACT_APP_BACKEND_URL', 'http://localhost:8001')
API_BASE_URL = f"{BACKEND_URL}/api"

class TikTokOAuthTester:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        })
        
    def test_qr_generation(self):
        """Test POST /api/auth/tiktok/generate-qr endpoint"""
        print("🔍 Testing QR Code Generation...")
        
        try:
            response = self.session.post(f"{API_BASE_URL}/auth/tiktok/generate-qr")
            
            print(f"Status Code: {response.status_code}")
            print(f"Response Headers: {dict(response.headers)}")
            
            if response.status_code != 200:
                print(f"❌ QR Generation Failed - Status: {response.status_code}")
                print(f"Response: {response.text}")
                return None
                
            data = response.json()
            print(f"Response Data Keys: {list(data.keys())}")
            
            # Validate response structure
            if not data.get('success'):
                print(f"❌ QR Generation Failed - Success: {data.get('success')}")
                return None
                
            qr_data = data.get('data', {})
            required_fields = ['session_id', 'qr_code_base64', 'auth_url', 'expires_in']
            
            for field in required_fields:
                if field not in qr_data:
                    print(f"❌ Missing required field: {field}")
                    return None
                    
            # Validate session_id format (should be UUID)
            session_id = qr_data['session_id']
            if len(session_id) != 36 or session_id.count('-') != 4:
                print(f"❌ Invalid session_id format: {session_id}")
                return None
                
            # Validate QR code base64 format
            qr_code = qr_data['qr_code_base64']
            if not qr_code.startswith('data:image/png;base64,'):
                print(f"❌ Invalid QR code format")
                return None
                
            # Validate auth_url contains TikTok OAuth parameters
            auth_url = qr_data['auth_url']
            parsed_url = urlparse(auth_url)
            
            if 'tiktok.com' not in parsed_url.netloc:
                print(f"❌ Auth URL is not TikTok domain: {parsed_url.netloc}")
                return None
                
            # Parse query parameters
            query_params = parse_qs(parsed_url.query)
            
            # Validate required OAuth parameters
            required_params = ['client_key', 'response_type', 'scope', 'redirect_uri', 'state']
            for param in required_params:
                if param not in query_params:
                    print(f"❌ Missing OAuth parameter: {param}")
                    return None
                    
            # Validate specific parameter values
            if query_params['client_key'][0] != 'awmfllh5v081ekzp':
                print(f"❌ Incorrect client_key: {query_params['client_key'][0]}")
                return None
                
            if query_params['response_type'][0] != 'code':
                print(f"❌ Incorrect response_type: {query_params['response_type'][0]}")
                return None
                
            if 'user.info.basic' not in query_params['scope'][0]:
                print(f"❌ Missing required scope: {query_params['scope'][0]}")
                return None
                
            expected_redirect = f"{BACKEND_URL}/api/auth/tiktok/callback"
            if query_params['redirect_uri'][0] != expected_redirect:
                print(f"❌ Incorrect redirect_uri: {query_params['redirect_uri'][0]}")
                print(f"Expected: {expected_redirect}")
                return None
                
            # Validate expires_in is 300 seconds (5 minutes)
            if qr_data['expires_in'] != 300:
                print(f"❌ Incorrect expires_in: {qr_data['expires_in']}")
                return None
                
            print("✅ QR Code Generation - All validations passed!")
            print(f"   Session ID: {session_id}")
            print(f"   Auth URL: {auth_url}")
            print(f"   QR Code Length: {len(qr_code)} characters")
            print(f"   Expires In: {qr_data['expires_in']} seconds")
            
            return session_id
            
        except requests.exceptions.RequestException as e:
            print(f"❌ Network Error: {e}")
            return None
        except json.JSONDecodeError as e:
            print(f"❌ JSON Decode Error: {e}")
            print(f"Response Text: {response.text}")
            return None
        except Exception as e:
            print(f"❌ Unexpected Error: {e}")
            return None
            
    def test_qr_status_pending(self, session_id):
        """Test GET /api/auth/tiktok/status/{session_id} for pending status"""
        print(f"\n🔍 Testing QR Status Check (Pending) for session: {session_id}")
        
        try:
            response = self.session.get(f"{API_BASE_URL}/auth/tiktok/status/{session_id}")
            
            print(f"Status Code: {response.status_code}")
            
            if response.status_code != 200:
                print(f"❌ Status Check Failed - Status: {response.status_code}")
                print(f"Response: {response.text}")
                return False
                
            data = response.json()
            
            if not data.get('success'):
                print(f"❌ Status Check Failed - Success: {data.get('success')}")
                return False
                
            status_data = data.get('data', {})
            
            # Validate status is pending for newly created session
            if status_data.get('status') != 'pending':
                print(f"❌ Expected 'pending' status, got: {status_data.get('status')}")
                return False
                
            print("✅ QR Status Check (Pending) - Passed!")
            print(f"   Status: {status_data.get('status')}")
            
            return True
            
        except Exception as e:
            print(f"❌ Error checking QR status: {e}")
            return False
            
    def test_qr_status_invalid_session(self):
        """Test GET /api/auth/tiktok/status/{session_id} with invalid session ID"""
        print(f"\n🔍 Testing QR Status Check (Invalid Session)...")
        
        invalid_session_id = "invalid-session-id-12345"
        
        try:
            response = self.session.get(f"{API_BASE_URL}/auth/tiktok/status/{invalid_session_id}")
            
            print(f"Status Code: {response.status_code}")
            
            if response.status_code != 200:
                print(f"❌ Status Check Failed - Status: {response.status_code}")
                print(f"Response: {response.text}")
                return False
                
            data = response.json()
            
            if not data.get('success'):
                print(f"❌ Status Check Failed - Success: {data.get('success')}")
                return False
                
            status_data = data.get('data', {})
            
            # Should return expired status for invalid session
            if status_data.get('status') != 'expired':
                print(f"❌ Expected 'expired' status for invalid session, got: {status_data.get('status')}")
                return False
                
            if 'not found' not in status_data.get('message', '').lower():
                print(f"❌ Expected 'not found' message, got: {status_data.get('message')}")
                return False
                
            print("✅ QR Status Check (Invalid Session) - Passed!")
            print(f"   Status: {status_data.get('status')}")
            print(f"   Message: {status_data.get('message')}")
            
            return True
            
        except Exception as e:
            print(f"❌ Error checking invalid session: {e}")
            return False
            
    def test_session_expiration(self, session_id):
        """Test session expiration logic (sessions expire after 5 minutes)"""
        print(f"\n🔍 Testing Session Expiration Logic...")
        
        # Note: We can't wait 5 minutes in a test, so we'll test the logic
        # by checking that a session created now is still valid
        
        try:
            # Check status immediately - should be pending
            response = self.session.get(f"{API_BASE_URL}/auth/tiktok/status/{session_id}")
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and data.get('data', {}).get('status') == 'pending':
                    print("✅ Session Expiration Logic - Session is valid within expiration time")
                    return True
                    
            print("❌ Session Expiration Logic - Session should be valid immediately after creation")
            return False
            
        except Exception as e:
            print(f"❌ Error testing session expiration: {e}")
            return False
            
    def test_multiple_qr_generation(self):
        """Test generating multiple QR codes to ensure unique session IDs"""
        print(f"\n🔍 Testing Multiple QR Code Generation...")
        
        session_ids = []
        
        try:
            # Generate 3 QR codes
            for i in range(3):
                response = self.session.post(f"{API_BASE_URL}/auth/tiktok/generate-qr")
                
                if response.status_code != 200:
                    print(f"❌ QR Generation {i+1} Failed - Status: {response.status_code}")
                    return False
                    
                data = response.json()
                if not data.get('success'):
                    print(f"❌ QR Generation {i+1} Failed - Success: {data.get('success')}")
                    return False
                    
                session_id = data.get('data', {}).get('session_id')
                if not session_id:
                    print(f"❌ QR Generation {i+1} - No session_id returned")
                    return False
                    
                session_ids.append(session_id)
                
            # Check all session IDs are unique
            if len(set(session_ids)) != len(session_ids):
                print(f"❌ Duplicate session IDs found: {session_ids}")
                return False
                
            print("✅ Multiple QR Code Generation - All session IDs are unique!")
            print(f"   Generated {len(session_ids)} unique sessions")
            
            return True
            
        except Exception as e:
            print(f"❌ Error testing multiple QR generation: {e}")
            return False
            
    def test_oauth_callback_endpoint(self):
        """Test OAuth callback endpoint accessibility"""
        print(f"\n🔍 Testing OAuth Callback Endpoint Accessibility...")
        
        try:
            # Test callback endpoint without parameters (should fail gracefully)
            response = self.session.get(f"{API_BASE_URL}/auth/tiktok/callback")
            
            # Should return error or redirect, but not 404
            if response.status_code == 404:
                print(f"❌ OAuth Callback Endpoint Not Found - Status: {response.status_code}")
                return False
                
            print("✅ OAuth Callback Endpoint - Accessible!")
            print(f"   Status Code: {response.status_code}")
            
            return True
            
        except Exception as e:
            print(f"❌ Error testing OAuth callback: {e}")
            return False

def run_all_tests():
    """Run all TikTok OAuth tests"""
    print("=" * 60)
    print("🚀 Starting TikTok OAuth QR Code API Tests")
    print("=" * 60)
    print(f"Backend URL: {BACKEND_URL}")
    print(f"API Base URL: {API_BASE_URL}")
    print()
    
    tester = TikTokOAuthTester()
    results = {}
    
    # Test 1: QR Code Generation
    session_id = tester.test_qr_generation()
    results['qr_generation'] = session_id is not None
    
    if session_id:
        # Test 2: QR Status Check (Pending)
        results['qr_status_pending'] = tester.test_qr_status_pending(session_id)
        
        # Test 3: Session Expiration Logic
        results['session_expiration'] = tester.test_session_expiration(session_id)
    else:
        results['qr_status_pending'] = False
        results['session_expiration'] = False
    
    # Test 4: Invalid Session ID
    results['invalid_session'] = tester.test_qr_status_invalid_session()
    
    # Test 5: Multiple QR Generation
    results['multiple_qr'] = tester.test_multiple_qr_generation()
    
    # Test 6: OAuth Callback Endpoint
    results['oauth_callback'] = tester.test_oauth_callback_endpoint()
    
    # Summary
    print("\n" + "=" * 60)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 60)
    
    passed = 0
    total = len(results)
    
    for test_name, passed_test in results.items():
        status = "✅ PASSED" if passed_test else "❌ FAILED"
        print(f"{test_name.replace('_', ' ').title()}: {status}")
        if passed_test:
            passed += 1
    
    print(f"\nOverall: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All TikTok OAuth tests PASSED!")
        return True
    else:
        print("⚠️  Some TikTok OAuth tests FAILED!")
        return False

if __name__ == "__main__":
    success = run_all_tests()
    exit(0 if success else 1)