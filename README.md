# LinkedIn & Naukri Job Scraper

A comprehensive multi-source web scraping solution for extracting job listings from LinkedIn and Naukri.com using FastAPI backend and React frontend.

## 🚀 Features

### Multi-Source Job Scraping
- **LinkedIn Jobs**: Search and extract job listings from LinkedIn Jobs
- **Naukri.com Integration**: NEW! Scrape jobs from India's leading job portal
- **Multi-Source Search**: Compare jobs from both platforms simultaneously
- **Company Data Extraction**: Scrape Home, About, and Jobs pages from LinkedIn company profiles

### Modern Web Interface
- **Beautiful React Frontend**: Premium UI/UX with Material-UI components
- **Real-time Progress**: Live updates during scraping operations
- **Source Selection**: Choose between LinkedIn, Naukri, or both sources
- **Export Options**: Download results as JSON or CSV
- **Responsive Design**: Works perfectly on desktop and mobile

### Advanced Scraping Features
- **Rate Limiting**: Built-in delays and anti-bot protection
- **Caching**: Intelligent caching to avoid redundant requests
- **Error Handling**: Robust error handling with fallback data
- **Async Processing**: High-performance asynchronous scraping

## 🛠 Tech Stack

### Backend
- **FastAPI**: Modern, fast web framework for building APIs
- **Crawl4AI**: Advanced web scraping with JavaScript rendering
- **BeautifulSoup**: HTML parsing and data extraction
- **Pandas**: Data manipulation and CSV export
- **Asyncio**: Asynchronous programming for better performance

### Frontend
- **React**: Modern JavaScript library for building user interfaces
- **Material-UI**: React components implementing Google's Material Design
- **React Query**: Data fetching and caching library
- **React Router**: Declarative routing for React
- **Framer Motion**: Animation library for React

## 📦 Installation

### Prerequisites
- Python 3.8+
- Node.js 14+
- npm or yarn

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
```

### Frontend Setup
```bash
npm install
```

## 🚀 Usage

### Start Backend Server
```bash
cd backend
python main.py
```
The API will be available at `http://localhost:8000`

### Start Frontend Development Server
```bash
npm start
```
The web interface will be available at `http://localhost:3000`

## 📚 API Endpoints

### LinkedIn Job Search
- `POST /api/jobs/search` - Search LinkedIn jobs by domain/keywords
  ```json
  {
    "domain": "AI",
    "location": "India",
    "max_jobs": 25
  }
  ```

### Naukri Job Search (NEW!)
- `POST /api/jobs/search/naukri` - Search Naukri jobs by keyword
  ```json
  {
    "keyword": "healthcare",
    "max_jobs": 25,
    "page": 1
  }
  ```

- `POST /api/jobs/search/naukri/pages` - Search multiple Naukri pages
  ```json
  {
    "keyword": "software",
    "max_jobs": 50,
    "max_pages": 3
  }
  ```

### Multi-Source Search (NEW!)
- `POST /api/jobs/search/multi-source` - Search both LinkedIn and Naukri
  ```json
  {
    "keyword": "AI",
    "max_jobs_per_source": 25,
    "sources": ["linkedin", "naukri"]
  }
  ```

### Company Scraping
- `POST /api/scrape` - Start a new company scraping job
- `GET /api/jobs` - List all scraping jobs
- `GET /api/jobs/{job_id}` - Get specific job details
- `DELETE /api/jobs/{job_id}` - Delete a scraping job
- `GET /api/jobs/{job_id}/download` - Download results as CSV

## ⚙️ Configuration

### Environment Variables
Create a `.env` file in the backend directory:
```env
# Optional: Set custom rate limits
SCRAPING_DELAY=2
MAX_CONCURRENT_REQUESTS=3

# Optional: Set data directory
DATA_DIR=./data
```

### Frontend Configuration
Create a `.env` file in the root directory:
```env
REACT_APP_API_URL=http://localhost:8000
```

## 📁 Project Structure

```
LINK_Crawl4AI/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── linkedin_scraper.py  # Crawl4AI scraping logic
│   ├── models.py           # Pydantic models
│   └── data/               # Scraped data storage
├── src/
│   ├── components/         # React components
│   ├── pages/             # Page components
│   ├── services/          # API services
│   └── index.js           # React entry point
├── public/                # Static assets
├── requirements.txt       # Python dependencies
├── package.json          # Node.js dependencies
└── README.md             # This file
```

## 🚨 Legal Considerations

- This tool extracts publicly available data only
- Respects LinkedIn's rate limits and terms of service
- Users are responsible for compliance with applicable laws
- Recommended for research and educational purposes

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure backend is running on port 8000
2. **Scraping Failures**: Check internet connection and LinkedIn accessibility
3. **Rate Limiting**: Reduce concurrent requests or increase delays
4. **Memory Issues**: Limit the number of companies per job

### Debug Mode
Enable debug logging in the backend:
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [Crawl4AI](https://github.com/unclecode/crawl4ai) for advanced web scraping capabilities
- [FastAPI](https://fastapi.tiangolo.com/) for the excellent web framework
- [Material-UI](https://mui.com/) for the beautiful React components
- LinkedIn for providing publicly accessible company data

## 📞 Support

For support, please open an issue on GitHub or contact the development team.

---

**⚠️ Disclaimer**: This tool is for educational and research purposes. Users must comply with LinkedIn's Terms of Service and applicable laws when using this software.
