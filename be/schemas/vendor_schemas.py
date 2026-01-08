from pydantic import BaseModel, ConfigDict
from typing import List, Literal, Optional
from datetime import datetime

class VendorOwner(BaseModel):
    lastname: str
    firstname: str
    middlename: str
    dob: str
    ownershipPercentage: float

class VendorCreate(BaseModel):
    companyName: str
    taxId: str
    npi: str
    uei: str
    contactEmail: str
    owners: List[VendorOwner]
    
class VendorFilters(BaseModel):
    page:int = 1
    compliance: Literal["All", "Pending", "Compliant", "Flagged"]
    