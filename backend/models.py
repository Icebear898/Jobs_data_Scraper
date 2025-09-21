from pydantic import BaseModel, HttpUrl
from typing import List, Optional, Dict, Any
from datetime import datetime

class ScrapingRequest(BaseModel):
    industry: str
    max_companies: int = 50
    include_jobs: bool = True
    search_url: Optional[str] = None
    
    class Config:
        schema_extra = {
            "example": {
                "industry": "Healthcare",
                "max_companies": 25,
                "include_jobs": True,
                "search_url": "https://www.linkedin.com/search/results/companies/?keywords=Healthcare"
            }
        }

class ScrapingResponse(BaseModel):
    job_id: str
    status: str
    message: str

class JobData(BaseModel):
    title: str
    location: Optional[str] = None
    type: Optional[str] = None
    posted_date: Optional[str] = None
    url: Optional[str] = None
    description: Optional[str] = None

class CompanyAbout(BaseModel):
    description: Optional[str] = None
    founded: Optional[str] = None
    specialties: Optional[str] = None
    company_type: Optional[str] = None
    headquarters: Optional[str] = None

class CompanyData(BaseModel):
    name: str
    url: str
    industry: Optional[str] = None
    size: Optional[str] = None
    location: Optional[str] = None
    website: Optional[str] = None
    logo_url: Optional[str] = None
    about: Optional[CompanyAbout] = None
    jobs: List[JobData] = []
    scraped_at: datetime
