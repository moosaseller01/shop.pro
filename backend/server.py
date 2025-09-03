from fastapi import FastAPI, APIRouter, HTTPException, Query
from fastapi.responses import RedirectResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime
from tiktok_auth import tiktok_auth


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

# TikTok Authentication Routes
@api_router.get("/auth/tiktok/test")
async def test_tiktok_config():
    """Test TikTok app configuration"""
    try:
        return {
            "success": True,
            "data": {
                "client_key": tiktok_auth.client_key,
                "client_key_length": len(tiktok_auth.client_key) if tiktok_auth.client_key else 0,
                "redirect_uri": tiktok_auth.redirect_uri,
                "has_client_secret": bool(tiktok_auth.client_secret),
                "auth_url": tiktok_auth.auth_url,
                "token_url": tiktok_auth.token_url,
                "user_info_url": tiktok_auth.user_info_url
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/auth/tiktok/generate-qr")
async def generate_tiktok_qr():
    """Generate QR code for TikTok OAuth login"""
    try:
        qr_data = tiktok_auth.generate_qr_code()
        return {
            "success": True,
            "data": qr_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/auth/tiktok/status/{session_id}")
async def check_qr_status(session_id: str):
    """Check QR code scan status"""
    try:
        status_data = tiktok_auth.check_qr_status(session_id)
        return {
            "success": True,
            "data": status_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/auth/tiktok/callback")
async def tiktok_oauth_callback(
    code: str = Query(..., description="Authorization code from TikTok"),
    state: str = Query(..., description="State parameter"),
    error: str = Query(None, description="Error from TikTok"),
    error_description: str = Query(None, description="Error description from TikTok")
):
    """Handle TikTok OAuth callback"""
    try:
        # Log callback parameters for debugging
        logging.info(f"TikTok OAuth callback - Code: {code[:10]}..., State: {state[:10]}..., Error: {error}")
        
        # Check for OAuth errors from TikTok
        if error:
            error_msg = f"TikTok OAuth Error: {error}"
            if error_description:
                error_msg += f" - {error_description}"
            
            logging.error(error_msg)
            return RedirectResponse(
                url=f"http://localhost:3000/login?auth_error=true&message={error_msg}"
            )
        
        callback_result = await tiktok_auth.handle_callback(code, state)
        
        if callback_result['success']:
            # Redirect to frontend success page with session info
            return RedirectResponse(
                url=f"http://localhost:3000/login?auth_success=true&session_id={callback_result['session_id']}"
            )
        else:
            return RedirectResponse(
                url="http://localhost:3000/login?auth_error=true&message=Authentication failed"
            )
            
    except Exception as e:
        logging.error(f"OAuth callback error: {str(e)}")
        return RedirectResponse(
            url=f"http://localhost:3000/login?auth_error=true&message={str(e)}"
        )

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
