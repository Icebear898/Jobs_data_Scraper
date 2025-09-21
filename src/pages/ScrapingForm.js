import React, { useState } from 'react';
import {
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  FormControlLabel,
  Switch,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useMutation } from 'react-query';
import toast from 'react-hot-toast';
import {
  Search,
  Building2,
  Users,
  Briefcase,
  Globe,
  TrendingUp,
} from 'lucide-react';
import { startScraping } from '../services/api';

const ScrapingForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    industry: '',
    max_companies: 25,
    include_jobs: true,
    search_url: '',
  });

  const popularIndustries = [
    'Healthcare', 'Technology', 'Finance', 'Education', 'Manufacturing',
    'Retail', 'Consulting', 'Real Estate', 'Marketing', 'Automotive',
    'Energy', 'Telecommunications', 'Pharmaceuticals', 'Food & Beverage',
    'Entertainment', 'Transportation', 'Construction', 'Aerospace'
  ];

  const scrapingMutation = useMutation(startScraping, {
    onSuccess: (data) => {
      toast.success('Scraping job started successfully!');
      navigate(`/results/${data.job_id}`);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to start scraping job');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.industry.trim()) {
      toast.error('Please enter an industry');
      return;
    }
    if (formData.max_companies < 1 || formData.max_companies > 100) {
      toast.error('Number of companies must be between 1 and 100');
      return;
    }
    scrapingMutation.mutate(formData);
  };

  const handleIndustryChipClick = (industry) => {
    setFormData({ ...formData, industry });
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 2 }}>
            Start New Scraping Job
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Extract comprehensive company data from LinkedIn by industry
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Main Form */}
          <Grid item xs={12} md={8}>
            <Card sx={{ mb: 3 }}>
              <CardContent sx={{ p: 4 }}>
                <form onSubmit={handleSubmit}>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                    Scraping Configuration
                  </Typography>

                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 500, mb: 2 }}>
                      Industry / Domain
                    </Typography>
                    <TextField
                      fullWidth
                      placeholder="e.g., Healthcare, Technology, Finance"
                      value={formData.industry}
                      onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                      InputProps={{
                        startAdornment: <Building2 size={20} style={{ marginRight: 8, color: '#666' }} />,
                      }}
                      sx={{ mb: 2 }}
                    />
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Popular industries:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {popularIndustries.map((industry) => (
                        <Chip
                          key={industry}
                          label={industry}
                          onClick={() => handleIndustryChipClick(industry)}
                          variant={formData.industry === industry ? 'filled' : 'outlined'}
                          color={formData.industry === industry ? 'primary' : 'default'}
                          sx={{ 
                            cursor: 'pointer',
                            '&:hover': { backgroundColor: 'primary.light', color: 'white' }
                          }}
                        />
                      ))}
                    </Box>
                  </Box>

                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 500, mb: 2 }}>
                      Number of Companies
                    </Typography>
                    <TextField
                      type="number"
                      fullWidth
                      value={formData.max_companies}
                      onChange={(e) => setFormData({ ...formData, max_companies: parseInt(e.target.value) || 1 })}
                      inputProps={{ min: 1, max: 100 }}
                      InputProps={{
                        startAdornment: <Users size={20} style={{ marginRight: 8, color: '#666' }} />,
                      }}
                      helperText="Maximum number of companies to scrape (1-100)"
                    />
                  </Box>

                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 500, mb: 2 }}>
                      LinkedIn Search URL (Optional)
                    </Typography>
                    <TextField
                      fullWidth
                      placeholder="https://www.linkedin.com/search/results/companies/?keywords=Healthcare"
                      value={formData.search_url}
                      onChange={(e) => setFormData({ ...formData, search_url: e.target.value })}
                      InputProps={{
                        startAdornment: <Globe size={20} style={{ marginRight: 8, color: '#666' }} />,
                      }}
                      helperText="Paste a LinkedIn company search URL to use specific search criteria"
                    />
                  </Box>

                  <Box sx={{ mb: 4 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.include_jobs}
                          onChange={(e) => setFormData({ ...formData, include_jobs: e.target.checked })}
                          color="primary"
                        />
                      }
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Briefcase size={18} />
                          <Typography>Include job listings</Typography>
                        </Box>
                      }
                    />
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 4 }}>
                      Scrape job postings from each company's careers page
                    </Typography>
                  </Box>

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={scrapingMutation.isLoading}
                    startIcon={
                      scrapingMutation.isLoading ? 
                        <CircularProgress size={20} color="inherit" /> : 
                        <Search size={20} />
                    }
                    sx={{
                      py: 2,
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      background: 'linear-gradient(135deg, #0077b5, #004d7a)',
                      boxShadow: '0 8px 32px rgba(0, 119, 181, 0.3)',
                      '&:hover': {
                        boxShadow: '0 12px 40px rgba(0, 119, 181, 0.4)',
                        transform: 'translateY(-2px)',
                      },
                      '&:disabled': {
                        background: '#ccc',
                        transform: 'none',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    {scrapingMutation.isLoading ? 'Starting Scraping Job...' : 'Start Scraping'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </Grid>

          {/* Info Panel */}
          <Grid item xs={12} md={4}>
            <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #f8fafc, #e2e8f0)' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  What We Extract
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Building2 size={18} color="#0077b5" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                      Company Profile
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 3 }}>
                    Name, industry, size, location, website, logo
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <TrendingUp size={18} color="#ff6b35" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                      About Section
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 3 }}>
                    Description, specialties, founded year, headquarters
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Briefcase size={18} color="#4caf50" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                      Job Listings
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 3 }}>
                    Job titles, locations, types, posting dates
                  </Typography>
                </Box>
              </CardContent>
            </Card>

            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="body2">
                <strong>Rate Limiting:</strong> We automatically handle LinkedIn's rate limits 
                to ensure reliable data extraction without getting blocked.
              </Typography>
            </Alert>

            <Alert severity="warning">
              <Typography variant="body2">
                <strong>Legal Notice:</strong> This tool extracts publicly available data only. 
                Please ensure compliance with LinkedIn's Terms of Service and applicable laws.
              </Typography>
            </Alert>
          </Grid>
        </Grid>
      </motion.div>
    </Container>
  );
};

export default ScrapingForm;
