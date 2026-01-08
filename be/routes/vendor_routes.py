from fastapi import APIRouter, Depends, Response, Request
from connections import get_db
from sqlalchemy.ext.asyncio import AsyncSession
from http import HTTPStatus
from schemas import VendorCreate, VendorFilters
from models import Vendor, VendorOwner
from services.vendor_service import (
    create_new_vendor,
    find_all_vendors
)
from typing import Literal, List
router = APIRouter(prefix="/vendor")

@router.post("/create", status_code=HTTPStatus.CREATED)
async def onboard_vendor(vendor: VendorCreate, db: AsyncSession = Depends(get_db)):
    await create_new_vendor(vendor, db)
    
    return {
        "success": True,
        "message": "New Vendor Created"
    }

@router.get("/all")
async def get_all_vendors(
    page:int = 1,
    compliance: Literal["All", "Pending", "Compliant", "Flagged"] = "All", db: AsyncSession = Depends(get_db)):
    vendors = await find_all_vendors(page, compliance, db)

    return vendors