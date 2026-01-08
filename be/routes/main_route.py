from fastapi import APIRouter, Depends, Response, Request
from .vendor_routes import router as vendor_router
from .exclusion_routes import router as exclusion_router

router = APIRouter(prefix="/api")

router.include_router(vendor_router)
router.include_router(exclusion_router)
