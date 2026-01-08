from sqlalchemy import select
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from schemas import VendorCreate, VendorFilters
from models import Vendor, VendorOwner
from http import HTTPStatus
from typing import Literal, List

async def create_new_vendor(vendor: VendorCreate, db: AsyncSession):
    query = await db.execute(select(Vendor).where(Vendor.company_name == vendor.companyName))
    
    res = query.scalar_one_or_none()
    
    if res:
        raise HTTPException(status_code=HTTPStatus.BAD_REQUEST, detail="Vendor Name exists")
    
    new_vendor= Vendor(
        company_name=vendor.companyName,
        tax_id=vendor.taxId,
        npi=vendor.npi,
        uei=vendor.uei,
        contact_email=vendor.contactEmail,
        compliance_status="Pending"
    )
    # new_vendors = [
    #     Vendor(
    #         company_name=vendor.companyName,
    #         tax_id=vendor.taxId,
    #         npi=vendor.npi,
    #         uei=vendor.uei,
    #         contact_email=vendor.contactEmail,
    #         compliance_status="Pending"
    #     ) for vendor in vendors
    # ]
    
    db.add(new_vendor)
    await db.commit()
    await db.refresh(new_vendor)
    
    vendor_owners = [
        VendorOwner(
            vendor_id=new_vendor.id,
            first_name=owner.firstname,
            last_name=owner.lastname,
            middle_name=owner.middlename,
            dob=owner.dob,
            ownership_percentage=owner.ownershipPercentage
        ) for owner in vendor.owners
    ]
    
    db.add_all(vendor_owners)
    await db.commit()


async def find_all_vendors(page: int, compliance: Literal["All", "Pending", "Compliant", "Flagged"], db: AsyncSession):
    select_all = select(Vendor).options(selectinload(Vendor.owners))
    
    if compliance != "All":
        select_all = select_all.where(
            Vendor.compliance_status == compliance
        )
    select_all = select_all.offset((page -1) * 20).limit(20)
    
    query = await db.execute(select_all)
    
    res = query.scalars().all()
    
    return res
    
    