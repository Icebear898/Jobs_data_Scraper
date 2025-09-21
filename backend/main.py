from fastapi import FastAPI, HTTPException, BackgroundTasks, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pathlib import Path
import uuid
import json
from datetime import datetime
from typing import Dict, Any, List
import pandas as pd
import asyncio
import logging

# Import the scraper
from linkedin_scraper import LinkedInScraper
from models import ScrapingRequest, ScrapingResponse, CompanyData, JobData

app = FastAPI(
    title="LinkedIn Company Data Scraper",
    description="Premium LinkedIn company data scraper with domain-wise extraction",
    version="1.0.0"
)

# CORS middleware for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods including OPTIONS
    allow_headers=["*"],
)

# Global storage for scraping jobs
scraping_jobs: Dict[str, Dict[str, Any]] = {}

# Ensure data directory exists
DATA_DIR = Path("data")
DATA_DIR.mkdir(exist_ok=True)

# Handle CORS preflight requests
@app.options("/{full_path:path}")
async def options_handler(request: Request, full_path: str):
    return JSONResponse(
        content={"message": "OK"},
        headers={
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "*",
            "Access-Control-Allow-Credentials": "true",
        }
    )

@app.get("/")
async def root():
    return {"message": "LinkedIn Company Data Scraper API", "version": "1.0.0"}

@app.post("/api/scrape/start", response_model=ScrapingResponse)
async def start_scraping(request: ScrapingRequest, background_tasks: BackgroundTasks):
    """Start a new scraping job"""
    job_id = str(uuid.uuid4())
    
    # Initialize job status
    scraping_jobs[job_id] = {
        "status": "started",
        "progress": 0,
        "total_companies": 0,
        "scraped_companies": 0,
        "results": [],
        "error": None,
        "created_at": datetime.now().isoformat(),
        "request": request.model_dump()
    }
    
    # Start scraping in background
    background_tasks.add_task(run_scraping_job, job_id, request)
    
    return ScrapingResponse(
        job_id=job_id,
        status="started",
        message="Scraping job started successfully"
    )

@app.get("/api/scrape/status/{job_id}")
async def get_scraping_status(job_id: str):
    """Get the status of a scraping job"""
    if job_id not in scraping_jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job = scraping_jobs[job_id]
    return {
        "job_id": job_id,
        "status": job["status"],
        "progress": job["progress"],
        "total_companies": job["total_companies"],
        "scraped_companies": job["scraped_companies"],
        "error": job.get("error"),
        "created_at": job["created_at"]
    }

@app.get("/api/scrape/results/{job_id}")
async def get_scraping_results(job_id: str):
    """Get the results of a completed scraping job"""
    if job_id not in scraping_jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job = scraping_jobs[job_id]
    if job["status"] != "completed":
        raise HTTPException(status_code=400, detail="Job not completed yet")
    
    return {
        "job_id": job_id,
        "results": job["results"],
        "total_companies": job["total_companies"],
        "scraped_companies": job["scraped_companies"]
    }

@app.get("/api/scrape/download/{job_id}")
async def download_results(job_id: str, format: str = "json"):
    """Download scraping results in specified format"""
    if job_id not in scraping_jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job = scraping_jobs[job_id]
    if job["status"] != "completed":
        raise HTTPException(status_code=400, detail="Job not completed yet")
    
    results = job["results"]
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    
    if format.lower() == "json":
        filename = f"linkedin_data_{job_id[:8]}_{timestamp}.json"
        filepath = DATA_DIR / filename
        
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(results, f, indent=2, ensure_ascii=False)
        
        return FileResponse(
            path=filepath,
            filename=filename,
            media_type='application/json'
        )
    
    elif format.lower() == "csv":
        filename = f"linkedin_data_{job_id[:8]}_{timestamp}.csv"
        filepath = DATA_DIR / filename
        
        # Flatten the data for CSV with complete field mapping
        flattened_data = []
        for company in results:
            about_data = company.get("about", {})
            base_data = {
                "company_name": company.get("name", ""),
                "company_url": company.get("url", ""),
                "industry": company.get("industry", ""),
                "size": company.get("size", ""),
                "location": company.get("location", ""),
                "website": company.get("website", ""),
                "logo_url": company.get("logo_url", ""),
                "follower_count": company.get("follower_count", ""),
                "tagline": company.get("tagline", ""),
                "description": company.get("description", ""),
                "about_description": about_data.get("description", ""),
                "founded": about_data.get("founded", ""),
                "company_type": about_data.get("company_type", ""),
                "headquarters": about_data.get("headquarters", ""),
                "about_website": about_data.get("website", ""),
                "phone": about_data.get("phone", ""),
                "employees": about_data.get("employees", ""),
                "specialties": ", ".join(about_data.get("specialties", [])) if isinstance(about_data.get("specialties"), list) else str(about_data.get("specialties", "")),
                "scraped_at": company.get("scraped_at", ""),
                "total_jobs": len(company.get("jobs", []))
            }
            
            # Add job details
            jobs = company.get("jobs", [])
            if jobs:
                for job in jobs:
                    job_data = base_data.copy()
                    job_data.update({
                        "job_title": job.get("title", ""),
                        "job_location": job.get("location", ""),
                        "job_type": job.get("type", ""),
                        "job_posted": job.get("posted_date", ""),
                        "job_url": job.get("url", "")
                    })
                    flattened_data.append(job_data)
            else:
                flattened_data.append(base_data)
        
        df = pd.DataFrame(flattened_data)
        df.to_csv(filepath, index=False, encoding='utf-8')
        
        return FileResponse(
            path=filepath,
            filename=filename,
            media_type='text/csv'
        )
    
    else:
        raise HTTPException(status_code=400, detail="Unsupported format. Use 'json' or 'csv'")

@app.delete("/api/scrape/{job_id}")
async def delete_job(job_id: str):
    """Delete a scraping job and its results"""
    if job_id not in scraping_jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    
    del scraping_jobs[job_id]
    return {"message": "Job deleted successfully"}

@app.get("/api/jobs")
async def list_jobs():
    """List all scraping jobs"""
    jobs_summary = []
    for job_id, job in scraping_jobs.items():
        jobs_summary.append({
            "job_id": job_id,
            "status": job["status"],
            "progress": job["progress"],
            "total_companies": job["total_companies"],
            "scraped_companies": job["scraped_companies"],
            "created_at": job["created_at"],
            "industry": job["request"].get("industry", ""),
            "max_companies": job["request"].get("max_companies", 0)
        })
    
    return {"jobs": jobs_summary}

@app.post("/api/jobs/search")
async def search_jobs_by_domain(request: dict):
    """Search for jobs by domain/keywords directly from LinkedIn Jobs"""
    try:
        domain = request.get("domain", "AI")
        location = request.get("location", "India")
        max_jobs = request.get("max_jobs", 25)
        
        scraper = LinkedInScraper()
        jobs = await scraper.scrape_jobs_by_domain(
            domain=domain,
            location=location,
            max_jobs=max_jobs
        )
        
        return {
            "success": True,
            "source": "LinkedIn",
            "domain": domain,
            "location": location,
            "total_jobs": len(jobs),
            "jobs": jobs
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching jobs: {str(e)}")

@app.post("/api/jobs/search/naukri")
async def search_naukri_jobs_by_keyword(request: dict):
    """Search for jobs by keyword directly from Naukri.com"""
    try:
        keyword = request.get("keyword", "healthcare")
        max_jobs = request.get("max_jobs", 25)
        page = request.get("page", 1)
        
        scraper = LinkedInScraper()
        jobs = await scraper.scrape_naukri_jobs_by_keyword(
            keyword=keyword,
            max_jobs=max_jobs,
            page=page
        )
        
        return {
            "success": True,
            "source": "Naukri.com",
            "keyword": keyword,
            "page": page,
            "total_jobs": len(jobs),
            "jobs": jobs
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching Naukri jobs: {str(e)}")

@app.post("/api/jobs/search/multi-source")
async def search_jobs_multiple_sources(request: dict):
    """Search for jobs from multiple sources (LinkedIn and Naukri)"""
    try:
        keyword = request.get("keyword", "AI")
        max_jobs_per_source = request.get("max_jobs_per_source", 25)
        sources = request.get("sources", ["linkedin", "naukri"])
        
        scraper = LinkedInScraper()
        results = await scraper.scrape_jobs_from_multiple_sources(
            keyword=keyword,
            max_jobs_per_source=max_jobs_per_source,
            sources=sources
        )
        
        # Calculate totals
        total_jobs = sum(len(jobs) for jobs in results.values())
        
        return {
            "success": True,
            "keyword": keyword,
            "sources": sources,
            "total_jobs": total_jobs,
            "results": results,
            "summary": {
                source: len(jobs) for source, jobs in results.items()
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching jobs from multiple sources: {str(e)}")

@app.post("/api/jobs/search/naukri/pages")
async def search_naukri_jobs_multiple_pages(request: dict):
    """Search for jobs from multiple Naukri pages"""
    try:
        keyword = request.get("keyword", "healthcare")
        max_jobs = request.get("max_jobs", 50)
        max_pages = request.get("max_pages", 3)
        
        scraper = LinkedInScraper()
        jobs = await scraper.scrape_naukri_multiple_pages(
            keyword=keyword,
            max_jobs=max_jobs,
            max_pages=max_pages
        )
        
        return {
            "success": True,
            "source": "Naukri.com",
            "keyword": keyword,
            "pages_scraped": max_pages,
            "total_jobs": len(jobs),
            "jobs": jobs
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching Naukri jobs from multiple pages: {str(e)}")

@app.post("/api/jobs/companies-from-search")
async def companies_from_jobs_search(request: dict):
    """Scrape companies starting from a LinkedIn Jobs search URL, then fetch company info and jobs.

    Body:
    - search_url: str (required)
    - max_companies: int (default 10)
    - include_jobs: bool (default True)
    """
    try:
        search_url = request.get("search_url")
        if not search_url:
            raise HTTPException(status_code=400, detail="search_url is required")
        max_companies = int(request.get("max_companies", 10))
        include_jobs = bool(request.get("include_jobs", True))

        scraper = LinkedInScraper()
        results = await scraper.scrape_companies_from_jobs_search(
            search_url=search_url,
            max_companies=max_companies,
            include_jobs=include_jobs
        )

        return {
            "success": True,
            "total_companies": len(results),
            "results": results
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error scraping companies from jobs search: {str(e)}")

async def run_scraping_job(job_id: str, request: ScrapingRequest):
    """Background task to run the scraping job"""
    try:
        scraper = LinkedInScraper()
        
        # Update job status
        scraping_jobs[job_id]["status"] = "running"
        
        # Choose strategy based on provided search_url
        results = []
        search_url = (request.search_url or "").strip()
        if search_url:
            # If a LinkedIn Jobs search URL is provided, use the jobs->companies flow
            if "/jobs/search" in search_url:
                results = await scraper.scrape_companies_from_jobs_search(
                    search_url=search_url,
                    max_companies=request.max_companies,
                    include_jobs=request.include_jobs,
                    progress_callback=lambda progress, total, scraped: update_job_progress(
                        job_id, progress, total, scraped
                    )
                )
            else:
                # Fallback to industry flow if an unsupported search URL is provided
                results = await scraper.scrape_companies_by_industry(
                    industry=request.industry,
                    max_companies=request.max_companies,
                    include_jobs=request.include_jobs,
                    job_id=job_id,
                    progress_callback=lambda progress, total, scraped: update_job_progress(
                        job_id, progress, total, scraped
                    )
                )
        else:
            # No search URL: default to industry-based scraping
            results = await scraper.scrape_companies_by_industry(
                industry=request.industry,
                max_companies=request.max_companies,
                include_jobs=request.include_jobs,
                job_id=job_id,
                progress_callback=lambda progress, total, scraped: update_job_progress(
                    job_id, progress, total, scraped
                )
            )
        
        # Update job with results
        scraping_jobs[job_id].update({
            "status": "completed",
            "progress": 100,
            "results": results,
            "completed_at": datetime.now().isoformat()
        })
        
    except Exception as e:
        scraping_jobs[job_id].update({
            "status": "failed",
            "error": str(e),
            "failed_at": datetime.now().isoformat()
        })

def update_job_progress(job_id: str, progress: int, total: int, scraped: int):
    """Update job progress"""
    if job_id in scraping_jobs:
        scraping_jobs[job_id].update({
            "progress": progress,
            "total_companies": total,
            "scraped_companies": scraped
        })

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
