from sqlalchemy import Column, String, Integer, UUID
from connections import Base
import uuid

class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, default=lambda : str(uuid.uuid4()))
    email = Column(String, unique=True)
    password = Column(String)
    role = Column(String) # "Admin", "Reviewer", "Vendor"