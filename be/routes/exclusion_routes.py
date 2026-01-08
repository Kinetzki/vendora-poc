from fastapi import APIRouter, Depends, File, UploadFile
from services.exclusion_service import (
    bulk_create_exclusions, 
    screen_vendor_exclusions,
    screen_all_vendors_bulk
)
from connections import get_db
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

router = APIRouter(prefix="/exclusions")

@router.post("/upload")
async def upload_monthly_exclusions(files: List[UploadFile] = File(...), db: AsyncSession = Depends(get_db)):
    await bulk_create_exclusions(files, db)


@router.get("/{vendor_id}/screen")
async def get_vendor_exclusions(vendor_id: str, db: AsyncSession= Depends(get_db)):
    matches = await screen_vendor_exclusions(vendor_id, db)
    
    return matches

@router.get("/screen-all")
async def screen_all_vendors(db: AsyncSession = Depends(get_db)):
    await screen_all_vendors_bulk(db)
    
    return {
        "success": True,
        "message": "All Vendors Screened"
    }