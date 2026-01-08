from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum, Boolean, Date, UUID
import uuid
from sqlalchemy.orm import relationship, declarative_base
import enum

from connections import Base

class VendorOwner(Base):
    __tablename__ = "vendor_owners"

    id = Column(String, primary_key=True, default=lambda : str(uuid.uuid4()))
    vendor_id = Column(String, ForeignKey("vendors.id"))
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    middle_name = Column(String(100))
    dob = Column(String) #yyyy-mm-dd
    ownership_percentage = Column(Float, default=0.0)
    
    vendor = relationship("Vendor", back_populates="owners")


