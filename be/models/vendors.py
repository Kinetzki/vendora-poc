from sqlalchemy import Column, Integer, String, Float, DateTime, UUID
from sqlalchemy.orm import relationship
import enum
import uuid
from connections import Base

class EntityType(enum.Enum):
    INDIVIDUAL = "Individual"
    ORGANIZATION = "Organization"

class Vendor(Base):
    __tablename__ = "vendors"

    id = Column(String, primary_key=True, default=lambda : str(uuid.uuid4()))
    company_name = Column(String(255), nullable=False)
    tax_id = Column(String(20), unique=True, index=True)
    npi = Column(String(10), index=True)
    uei = Column(String(12))
    
    # Contact & Status
    contact_email = Column(String(255))
    compliance_status = Column(String(50), default="Pending") # Pending, Compliant, Flagged
    last_screened_at = Column(DateTime, nullable=True)
    owners = relationship("VendorOwner", back_populates="vendor", cascade="all, delete-orphan")
