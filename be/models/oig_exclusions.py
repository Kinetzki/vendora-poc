from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Date, UUID
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from connections import Base
import uuid

class OIGExclusionList(Base):
    __tablename__ = "oig_exclusion_list"

    id = Column(UUID, primary_key=True, default=lambda : str(uuid.uuid4()))
    lastname = Column(String(100), index=True)
    firstname = Column(String(100), index=True)
    midname = Column(String(100))
    busname = Column(String(255), index=True)
    general = Column(String(100))
    specialty = Column(String(100))
    upin = Column(String(20))
    npi = Column(String(10), index=True)
    dob = Column(String(10))
    address = Column(String(255))
    city = Column(String(100))
    state = Column(String(2))
    zip = Column(Integer)
    excltype = Column(String(20))
    excldate = Column(String(10)) #yyyy-mm-dd
    reindate = Column(String(10))
    waiverdate = Column(String(10))
    wvrstate = Column(String(2))
    ingested_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    
# {'LASTNAME': None, 'FIRSTNAME': None, 'MIDNAME': None, 'BUSNAME': 'BUCKEYE HEALTH AND RESEARCH, L', 'GENERAL': 'DME COMPANY', 'SPECIALTY': 'DME - PROSTHETICS', 'UPIN': None, 'NPI': 1508297854, 'DOB': None, 'ADDRESS': '65 HIGHVIEW BLVD', 'CITY': 'COLUMBUS', 'STATE': 'OH', 'ZIP': 43207, 'EXCLTYPE': '1128a1', 'EXCLDATE': 20251218, 'REINDATE': 0, 'WAIVERDATE': 0, 'WVRSTATE': None}