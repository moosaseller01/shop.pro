# TikTok Shop Affiliate Setup - API Contracts

## Overview
This document outlines the API contracts and integration plan for connecting the frontend mock data with real TikTok API functionality.

## TikTok API Credentials
- **Client Key**: `awmfllh5v081ekzp`
- **Client Secret**: `q4IXlvqqDG620nWO4ClbZdDWzvWWLnu`
- **Environment**: Store in backend/.env file

## API Endpoints to Implement

### 1. Authentication Endpoints

#### POST /api/auth/generate-qr
- **Purpose**: Generate TikTok OAuth QR code
- **Request**: `{}`
- **Response**: 
```json
{
  "qr_code_url": "https://www.tiktok.com/auth/authorize?...",
  "session_id": "unique_session_id",
  "expires_in": 300
}
```

#### GET /api/auth/status/{session_id}
- **Purpose**: Check QR code scan status
- **Response**: 
```json
{
  "status": "pending|scanned|completed",
  "user_data": {...} // if completed
}
```

#### POST /api/auth/callback
- **Purpose**: Handle TikTok OAuth callback
- **Request**: `{"code": "auth_code", "state": "session_id"}`
- **Response**: User profile data

### 2. User Profile Endpoints

#### GET /api/user/profile
- **Purpose**: Get TikTok user profile
- **Headers**: `Authorization: Bearer {access_token}`
- **Response**: 
```json
{
  "id": "user_id",
  "username": "@username",
  "display_name": "Display Name",
  "avatar": "https://...",
  "followers": 15420,
  "verified": true,
  "email": "user@example.com",
  "phone": "+1234567890",
  "bio": "User bio..."
}
```

#### PUT /api/user/profile
- **Purpose**: Update user profile
- **Request**: 
```json
{
  "bio": "New bio content",
  "avatar": "base64_image_data"
}
```

### 3. Requirements Checking Endpoints

#### GET /api/requirements/check
- **Purpose**: Check all TikTok Shop Affiliate requirements
- **Response**: 
```json
{
  "requirements": [
    {
      "id": "profileComplete",
      "status": "complete|incomplete",
      "details": {...}
    }
  ],
  "overall_status": "eligible|not_eligible",
  "completion_percentage": 67
}
```

#### POST /api/requirements/fix/{requirement_id}
- **Purpose**: Auto-fix specific requirement
- **Request**: `{"data": {...}}` // requirement-specific data
- **Response**: 
```json
{
  "success": true,
  "message": "Requirement completed successfully",
  "updated_status": "complete"
}
```

### 4. Affiliate Application Endpoints

#### POST /api/affiliate/apply
- **Purpose**: Submit TikTok Shop Affiliate application
- **Request**: 
```json
{
  "program_type": "general|premium",
  "additional_info": {...}
}
```
- **Response**: 
```json
{
  "success": true,
  "application_id": "APP_123456",
  "status": "submitted",
  "estimated_review_time": "1-3 business days"
}
```

#### GET /api/affiliate/status
- **Purpose**: Check application status
- **Response**: 
```json
{
  "application_id": "APP_123456",
  "status": "pending|approved|rejected",
  "shop_url": "https://shop.tiktok.com/...",
  "approval_date": "2025-07-15"
}
```

## Mock Data Replacement Strategy

### Current Mock Files to Replace:
1. **`/app/frontend/src/data/mock.js`** - Remove all mock functions
2. **`/app/frontend/src/contexts/AuthContext.js`** - Update to use real API calls
3. **API calls in components** - Replace mock delays with axios calls

### Frontend Integration Changes:
1. Replace `simulateAPICall()` with real axios requests
2. Update `handleQRScan()` to poll `/api/auth/status/{session_id}`
3. Replace `simulateRequirementFix()` with POST to `/api/requirements/fix/`
4. Update `simulateAffiliateApplication()` with POST to `/api/affiliate/apply`

## TikTok API Integration Details

### Required TikTok APIs:
1. **Login Kit API** - For QR code generation and OAuth
2. **User Info API** - For profile data retrieval
3. **Business Account API** - For checking affiliate eligibility
4. **Shop API** - For affiliate program application

### Authentication Flow:
1. Backend generates TikTok OAuth URL with client credentials
2. Frontend displays QR code from the OAuth URL
3. User scans QR code with TikTok app
4. TikTok redirects to callback URL with auth code
5. Backend exchanges auth code for access token
6. Store access token securely for API calls

### Error Handling:
- Invalid credentials → Show user-friendly error
- API rate limits → Implement exponential backoff
- Network failures → Retry mechanism with user feedback
- Expired tokens → Automatic refresh flow

## Database Schema Requirements

### Users Table:
```sql
CREATE TABLE users (
    id VARCHAR PRIMARY KEY,
    tiktok_user_id VARCHAR UNIQUE,
    username VARCHAR,
    display_name VARCHAR,
    avatar_url VARCHAR,
    email VARCHAR,
    phone VARCHAR,
    access_token VARCHAR ENCRYPTED,
    refresh_token VARCHAR ENCRYPTED,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

### Requirements Table:
```sql
CREATE TABLE user_requirements (
    id VARCHAR PRIMARY KEY,
    user_id VARCHAR REFERENCES users(id),
    requirement_type VARCHAR,
    status VARCHAR,
    completed_at TIMESTAMP,
    metadata JSON
);
```

### Applications Table:
```sql
CREATE TABLE affiliate_applications (
    id VARCHAR PRIMARY KEY,
    user_id VARCHAR REFERENCES users(id),
    application_id VARCHAR,
    program_type VARCHAR,
    status VARCHAR,
    submitted_at TIMESTAMP,
    approved_at TIMESTAMP,
    shop_url VARCHAR
);
```

## Implementation Priority:
1. **Phase 1**: Authentication endpoints (QR code generation, OAuth callback)
2. **Phase 2**: User profile endpoints (fetch and update profile)
3. **Phase 3**: Requirements checking and auto-fix functionality
4. **Phase 4**: Affiliate application submission and status tracking

## Environment Variables for Backend:
```env
TIKTOK_CLIENT_KEY=awmfllh5v081ekzp
TIKTOK_CLIENT_SECRET=q4IXlvqqDG620nWO4ClbZdDWzvWWLnu
TIKTOK_REDIRECT_URI=https://your-domain.com/api/auth/callback
JWT_SECRET=your_jwt_secret_key
ENCRYPTION_KEY=your_encryption_key_for_tokens
```

## Testing Strategy:
1. **Unit tests** for each API endpoint
2. **Integration tests** for TikTok API calls
3. **End-to-end tests** for complete user flow
4. **Mock TikTok responses** for development environment

This contracts file will ensure seamless integration between the existing frontend and the real TikTok API backend implementation.