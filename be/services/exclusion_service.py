from fastapi import File, UploadFile, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, and_, exists, update
from sqlalchemy.orm import selectinload
from models import OIGExclusionList, Vendor, VendorOwner
import pandas as pd
from http import HTTPStatus
import asyncio
import numpy as np
from typing import List
from datetime import datetime

async def bulk_create_exclusions(files: List[UploadFile], db: AsyncSession):
    all_exclusions = []
    
    def load_file(file: UploadFile):
        df = pd.read_csv(file.file, encoding="utf-8")
        
        required_columns = ['LASTNAME', 'FIRSTNAME', 'BUSNAME', 'NPI', 'EXCLTYPE']
        if not all(col in df.columns for col in required_columns):
            raise HTTPException(status_code=HTTPStatus.BAD_REQUEST, detail="Missing required OIG columns")
        
        df = df.replace({np.nan: None})
        items = df.to_dict(orient="records")
    
        new_exclusions = [
            OIGExclusionList(
                lastname=oig["LASTNAME"],
                firstname=oig["FIRSTNAME"],
                midname=oig["MIDNAME"],
                busname=oig["BUSNAME"],
                general=oig["GENERAL"],
                specialty=oig["SPECIALTY"],
                upin=str(oig["UPIN"]),
                npi=str(oig["NPI"]),
                dob=str(oig["DOB"]),
                address=oig["ADDRESS"],
                city=oig["CITY"],
                state=oig["STATE"],
                zip=oig["ZIP"],
                excltype=oig["EXCLTYPE"],
                excldate=str(oig["EXCLDATE"]),
                reindate=str(oig["REINDATE"]),
                waiverdate=str(oig["WAIVERDATE"]),
                wvrstate=oig["WVRSTATE"]
            ) for oig in items
        ]
        
        all_exclusions.extend(new_exclusions)
    
    for file in files:
        load_file(file)
        
    db.add_all(all_exclusions)
    await db.commit()


async def screen_vendor_exclusions(vendor_id: str, db: AsyncSession):
    # 1. Fetch the vendor and its owners
    stmt = select(Vendor).options(selectinload(Vendor.owners)).where(Vendor.id == vendor_id)
    result = await db.execute(stmt)
    vendor = result.scalar_one_or_none()

    if not vendor:
        return {"error": "Vendor not found"}

    matches = []

    # 2. Check Entity Match (Business Name)
    bus_stmt = select(OIGExclusionList).where(
        OIGExclusionList.busname.ilike(vendor.company_name)
    )
    bus_result = await db.execute(bus_stmt)
    bus_match = bus_result.scalar_one_or_none()
    
    if bus_match:
        matches.append({
            "type": "Entity Match",
            "source": vendor.company_name,
            "exclusion_details": bus_match.excltype
        })

    # 3. Check Individual Matches (Owners)
    for owner in vendor.owners:
        owner_stmt = select(OIGExclusionList).where(
            and_(
                OIGExclusionList.firstname.ilike(owner.first_name),
                OIGExclusionList.lastname.ilike(owner.last_name)
            )
        )
        owner_result = await db.execute(owner_stmt)
        individual_match = owner_result.scalar_one_or_none()

        if individual_match:
            # Optional: Verify with DOB if both have it to reduce false positives
            matches.append({
                "type": "Individual Match",
                "source": f"{owner.first_name} {owner.last_name}",
                "exclusion_details": individual_match.excltype
            })

    # 4. Update Vendor Status based on results
    vendor.compliance_status = "Flagged" if matches else "Compliant"
    await db.commit()

    return {
        "vendor": vendor,
        "vendor_id": vendor_id,
        "status": vendor.compliance_status,
        "matches": matches
    }


async def screen_all_vendors_bulk(db: AsyncSession):
    # 1. First, Reset everyone to 'Compliant' (or leave as is)
    # 2. Identify Vendors who have a match for the Company Name
    company_match_subquery = exists().where(
        OIGExclusionList.busname.ilike(Vendor.company_name)
    )

    # 3. Identify Vendors who have a match for any of their Owners
    owner_match_subquery = exists().where(
        and_(
            VendorOwner.vendor_id == Vendor.id,
            OIGExclusionList.firstname.ilike(VendorOwner.first_name),
            OIGExclusionList.lastname.ilike(VendorOwner.last_name)
        )
    )

    # 4. Execute the Bulk Update
    # This flags any vendor meeting either condition
    stmt = (
        update(Vendor)
        .where(or_(company_match_subquery, owner_match_subquery))
        .values(
            compliance_status="Flagged",
            last_screened_at=datetime.utcnow()
        )
        .execution_options(synchronize_session="fetch")
    )

    await db.execute(stmt)
    
    # 5. Optional: Set everyone else who WASN'T flagged to 'Compliant'
    # (Only if they were previously 'Pending' or 'Flagged')
    clean_stmt = (
        update(Vendor)
        .where(~or_(company_match_subquery, owner_match_subquery))
        .values(
            compliance_status="Compliant",
            last_screened_at=datetime.utcnow()
        )
        .execution_options(synchronize_session="fetch")
    )
    
    await db.execute(clean_stmt)
    await db.commit()
    