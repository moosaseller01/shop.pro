import os
import qrcode
import base64
import uuid
import requests
import secrets
from io import BytesIO
from urllib.parse import urlencode
from datetime import datetime, timedelta
from jose import jwt
from typing import Optional
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables from backend/.env
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

class TikTokAuth:
    def __init__(self):
        self.client_key = os.getenv('TIKTOK_CLIENT_KEY')
        self.client_secret = os.getenv('TIKTOK_CLIENT_SECRET')
        self.redirect_uri = os.getenv('TIKTOK_REDIRECT_URI')
        self.jwt_secret = os.getenv('JWT_SECRET')
        
        # TikTok API endpoints (updated to v2)
        self.auth_url = "https://www.tiktok.com/v2/auth/authorize/"
        self.token_url = "https://open.tiktokapis.com/v2/oauth/token/"
        self.user_info_url = "https://open.tiktokapis.com/v2/user/info/"
        
        # QR Code v2 API endpoints
        self.qr_generate_url = "https://open.tiktokapis.com/v2/oauth/get_qrcode/"
        self.qr_check_url = "https://open.tiktokapis.com/v2/oauth/check_qrcode/"
        
        # In-memory storage for QR sessions (use Redis in production)
        self.qr_sessions = {}
    
    def generate_qr_code(self) -> dict:
        """Generate a QR code for TikTok OAuth login using v2 API"""
        try:
            # Validate required credentials
            if not self.client_key or not self.client_secret:
                raise Exception("TikTok client credentials not configured")
            
            # Generate unique session ID
            session_id = str(uuid.uuid4())
            
            # Use TikTok's QR Code v2 API
            qr_payload = {
                'client_key': self.client_key,
                'scope': 'user.info.basic',
                'redirect_uri': self.redirect_uri,
                'state': secrets.token_urlsafe(32)
            }
            
            headers = {
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache'
            }
            
            # Call TikTok's QR code generation API
            response = requests.post(
                self.qr_generate_url,
                json=qr_payload,
                headers=headers,
                timeout=30
            )
            
            print(f"TikTok QR API Response Status: {response.status_code}")
            print(f"TikTok QR API Response: {response.text}")
            
            if response.status_code != 200:
                # Fallback to web OAuth URL if QR API fails
                print("QR API failed, falling back to web OAuth URL")
                return self._generate_web_oauth_qr(session_id)
            
            qr_response = response.json()
            
            if qr_response.get('data', {}).get('qr_code'):
                # Use TikTok's provided QR code
                tiktok_qr_data = qr_response['data']['qr_code']
                
                # Generate QR code image for the TikTok QR data
                qr = qrcode.QRCode(
                    version=1,
                    error_correction=qrcode.constants.ERROR_CORRECT_L,
                    box_size=10,
                    border=4,
                )
                qr.add_data(tiktok_qr_data)
                qr.make(fit=True)
                
                # Create QR code image
                qr_image = qr.make_image(fill_color="black", back_color="white")
                
                # Convert to base64
                buffer = BytesIO()
                qr_image.save(buffer, format='PNG')
                qr_base64 = base64.b64encode(buffer.getvalue()).decode()
                
                # Store session data with TikTok's QR token
                self.qr_sessions[session_id] = {
                    'qr_token': qr_response['data'].get('qr_token'),
                    'state': qr_payload['state'],
                    'status': 'pending',
                    'created_at': datetime.utcnow(),
                    'expires_at': datetime.utcnow() + timedelta(minutes=5)
                }
                
                return {
                    'session_id': session_id,
                    'qr_code_base64': f"data:image/png;base64,{qr_base64}",
                    'qr_token': qr_response['data'].get('qr_token'),
                    'expires_in': 300  # 5 minutes
                }
            else:
                print("No QR code in TikTok response, falling back to web OAuth")
                return self._generate_web_oauth_qr(session_id)
            
        except Exception as e:
            print(f"QR generation error: {str(e)}")
            # Fallback to web OAuth URL
            return self._generate_web_oauth_qr(str(uuid.uuid4()))
    
    def _generate_web_oauth_qr(self, session_id: str) -> dict:
        """Fallback method to generate web OAuth QR code"""
        try:
            state = secrets.token_urlsafe(32)
            
            # Build TikTok OAuth URL
            auth_params = {
                'client_key': self.client_key,
                'response_type': 'code',
                'scope': 'user.info.basic',
                'redirect_uri': self.redirect_uri,
                'state': state
            }
            
            auth_url = f"{self.auth_url}?{urlencode(auth_params)}"
            
            # Log the auth URL for debugging
            print(f"Generated TikTok OAuth URL: {auth_url}")
            print(f"Client Key: {self.client_key}")
            print(f"Redirect URI: {self.redirect_uri}")
            
            # Generate QR code
            qr = qrcode.QRCode(
                version=1,
                error_correction=qrcode.constants.ERROR_CORRECT_L,
                box_size=10,
                border=4,
            )
            qr.add_data(auth_url)
            qr.make(fit=True)
            
            # Create QR code image
            qr_image = qr.make_image(fill_color="black", back_color="white")
            
            # Convert to base64
            buffer = BytesIO()
            qr_image.save(buffer, format='PNG')
            qr_base64 = base64.b64encode(buffer.getvalue()).decode()
            
            # Store session data
            self.qr_sessions[session_id] = {
                'state': state,
                'status': 'pending',
                'created_at': datetime.utcnow(),
                'expires_at': datetime.utcnow() + timedelta(minutes=5)
            }
            
            return {
                'session_id': session_id,
                'qr_code_base64': f"data:image/png;base64,{qr_base64}",
                'auth_url': auth_url,
                'expires_in': 300  # 5 minutes
            }
            
        except Exception as e:
            raise Exception(f"Failed to generate web OAuth QR code: {str(e)}")
    
    def check_qr_status_v2(self, session_id: str) -> dict:
        """Check QR code status using TikTok's v2 API"""
        session = self.qr_sessions.get(session_id)
        
        if not session:
            return {'status': 'expired', 'message': 'Session not found or expired'}
        
        if datetime.utcnow() > session['expires_at']:
            del self.qr_sessions[session_id]
            return {'status': 'expired', 'message': 'QR code expired'}
        
        # If we have a QR token, check with TikTok's API
        if 'qr_token' in session:
            try:
                check_payload = {
                    'client_key': self.client_key,
                    'qr_token': session['qr_token']
                }
                
                headers = {
                    'Content-Type': 'application/json'
                }
                
                response = requests.post(
                    self.qr_check_url,
                    json=check_payload,
                    headers=headers,
                    timeout=10
                )
                
                if response.status_code == 200:
                    check_result = response.json()
                    
                    if check_result.get('data', {}).get('status') == 'confirmed':
                        # QR code was scanned and confirmed
                        auth_code = check_result['data'].get('code')
                        if auth_code:
                            # Exchange code for tokens
                            user_data = self.exchange_qr_code_for_user_data(auth_code)
                            session.update({
                                'status': 'completed',
                                'user_data': user_data
                            })
                            return {
                                'status': 'completed',
                                'user_data': user_data
                            }
                    elif check_result.get('data', {}).get('status') == 'expired':
                        del self.qr_sessions[session_id]
                        return {'status': 'expired', 'message': 'QR code expired'}
                        
            except Exception as e:
                print(f"QR status check error: {str(e)}")
                # Fall back to pending status
        
        return {
            'status': session['status'],
            'user_data': session.get('user_data')
        }
    
    async def exchange_qr_code_for_user_data(self, auth_code: str) -> dict:
        """Exchange QR code authorization for user data"""
        try:
            # Exchange code for access token
            token_data = await self.exchange_code_for_token(auth_code)
            access_token = token_data['access_token']
            
            # Get user info
            user_info = await self.get_user_info(access_token)
            
            return user_info
            
        except Exception as e:
            raise Exception(f"Failed to exchange QR code for user data: {str(e)}")
    
    def check_qr_status(self, session_id: str) -> dict:
        """Check the status of a QR code session"""
        session = self.qr_sessions.get(session_id)
        
        if not session:
            return {'status': 'expired', 'message': 'Session not found or expired'}
        
        if datetime.utcnow() > session['expires_at']:
            del self.qr_sessions[session_id]
            return {'status': 'expired', 'message': 'QR code expired'}
        
        return {
            'status': session['status'],
            'user_data': session.get('user_data')
        }
    
    async def handle_callback(self, code: str, state: str) -> dict:
        """Handle TikTok OAuth callback"""
        try:
            # Find session by state
            session_id = None
            for sid, session in self.qr_sessions.items():
                if session['state'] == state:
                    session_id = sid
                    break
            
            if not session_id:
                raise Exception("Invalid state parameter")
            
            # Exchange code for access token
            token_data = await self.exchange_code_for_token(code)
            access_token = token_data['access_token']
            
            # Get user info
            user_info = await self.get_user_info(access_token)
            
            # Update session status
            self.qr_sessions[session_id].update({
                'status': 'completed',
                'user_data': user_info,
                'access_token': access_token
            })
            
            return {
                'success': True,
                'session_id': session_id,
                'user_data': user_info
            }
            
        except Exception as e:
            raise Exception(f"OAuth callback failed: {str(e)}")
    
    async def exchange_code_for_token(self, code: str) -> dict:
        """Exchange authorization code for access token"""
        try:
            token_payload = {
                'client_key': self.client_key,
                'client_secret': self.client_secret,
                'code': code,
                'grant_type': 'authorization_code',
                'redirect_uri': self.redirect_uri
            }
            
            headers = {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Cache-Control': 'no-cache'
            }
            
            response = requests.post(
                self.token_url,
                data=token_payload,
                headers=headers,
                timeout=30
            )
            
            if response.status_code != 200:
                raise Exception(f"Token exchange failed: {response.text}")
            
            return response.json()
            
        except Exception as e:
            raise Exception(f"Failed to exchange code for token: {str(e)}")
    
    async def get_user_info(self, access_token: str) -> dict:
        """Get user profile information from TikTok"""
        try:
            headers = {
                'Authorization': f'Bearer {access_token}',
                'Content-Type': 'application/json'
            }
            
            params = {
                'fields': 'open_id,union_id,avatar_url,display_name,username,follower_count,is_verified'
            }
            
            response = requests.get(
                self.user_info_url,
                headers=headers,
                params=params,
                timeout=30
            )
            
            if response.status_code != 200:
                raise Exception(f"User info request failed: {response.text}")
            
            user_data = response.json()
            
            # Transform to our format
            return {
                'id': user_data['data']['user']['open_id'],
                'username': f"@{user_data['data']['user'].get('username', 'user')}",
                'displayName': user_data['data']['user'].get('display_name', 'TikTok User'),
                'avatar': user_data['data']['user'].get('avatar_url', ''),
                'followers': user_data['data']['user'].get('follower_count', 0),
                'verified': user_data['data']['user'].get('is_verified', False),
                'email': '',  # TikTok doesn't provide email in basic scope
                'phone': '',  # TikTok doesn't provide phone in basic scope
                'requirements': {
                    'profileComplete': bool(user_data['data']['user'].get('display_name') and user_data['data']['user'].get('avatar_url')),
                    'minimumFollowers': user_data['data']['user'].get('follower_count', 0) >= 1000,
                    'emailVerified': False,  # Would need additional verification
                    'phoneVerified': False,  # Would need additional verification
                    'payoutMethod': False,
                    'kycVerification': False
                }
            }
            
        except Exception as e:
            raise Exception(f"Failed to get user info: {str(e)}")
    
    def generate_jwt_token(self, user_data: dict) -> str:
        """Generate JWT token for authenticated user"""
        payload = {
            'user_id': user_data['id'],
            'username': user_data['username'],
            'exp': datetime.utcnow() + timedelta(hours=24)
        }
        
        return jwt.encode(payload, self.jwt_secret, algorithm='HS256')
    
    def verify_jwt_token(self, token: str) -> Optional[dict]:
        """Verify and decode JWT token"""
        try:
            payload = jwt.decode(token, self.jwt_secret, algorithms=['HS256'])
            return payload
        except jwt.ExpiredSignatureError:
            return None
        except jwt.JWTError:
            return None

# Global instance
tiktok_auth = TikTokAuth()