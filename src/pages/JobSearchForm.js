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
  Chip,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Link,
} from '@mui/material';
import { motion } from 'framer-motion';
import { useMutation } from 'react-query';
import toast from 'react-hot-toast';
import {
  Search,
  MapPin,
  Briefcase,
  ExternalLink,
  Calendar,
  Building2,
  Globe,
} from 'lucide-react';
import { 
  searchJobsByDomain, 
  searchNaukriJobs, 
  searchJobsMultiSource 
} from '../services/api';

const JobSearchForm = () => {
  const [formData, setFormData] = useState({
    domain: '',
    location: 'United States',
    max_jobs: 25,
    source: 'linkedin', // 'linkedin', 'naukri', 'multi-source'
  });
  const [searchResults, setSearchResults] = useState(null);

  const popularDomains = [
    'AI', 'Machine Learning', 'Data Science', 'Software Engineering', 
    'Frontend Developer', 'Backend Developer', 'DevOps', 'Product Manager',
    'UX Designer', 'Marketing', 'Sales', 'Finance', 'Healthcare', 'Consulting'
  ];

  const popularLocations = [
    'United States', 'India', 'United Kingdom', 'Canada', 'Germany',
    'Australia', 'Singapore', 'Netherlands', 'France', 'Remote'
  ];

  const jobSearchMutation = useMutation(
    async (searchData) => {
      const { source, ...requestData } = searchData;
      
      switch (source) {
        case 'naukri':
          return await searchNaukriJobs({ keyword: requestData.domain, max_jobs: requestData.max_jobs });
        case 'multi-source':
          return await searchJobsMultiSource({ 
            keyword: requestData.domain, 
            max_jobs_per_source: Math.ceil(requestData.max_jobs / 2),
            sources: ['linkedin', 'naukri']
          });
        case 'linkedin':
        default:
          return await searchJobsByDomain(requestData);
      }
    },
    {
      onSuccess: (data) => {
        const totalJobs = data.total_jobs || (data.results ? Object.values(data.results).reduce((sum, jobs) => sum + jobs.length, 0) : 0);
        const searchTerm = data.domain || data.keyword;
        toast.success(`Found ${totalJobs} jobs for ${searchTerm}!`);
        setSearchResults(data);
      },
      onError: (error) => {
        toast.error(error.message || 'Failed to search jobs');
      },
    }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.domain.trim()) {
      toast.error('Please enter a domain/keyword');
      return;
    }
    if (formData.max_jobs < 1 || formData.max_jobs > 100) {
      toast.error('Number of jobs must be between 1 and 100');
      return;
    }
    jobSearchMutation.mutate(formData);
  };

  const handleDomainChipClick = (domain) => {
    setFormData({ ...formData, domain });
  };

  const handleLocationChipClick = (location) => {
    setFormData({ ...formData, location });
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
            LinkedIn Job Search
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Search for jobs directly from LinkedIn by domain and location
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Search Form */}
          <Grid item xs={12} md={6}>
            <Card sx={{ mb: 3 }}>
              <CardContent sx={{ p: 4 }}>
                <form onSubmit={handleSubmit}>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                    Job Search Configuration
                  </Typography>

                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 500, mb: 2 }}>
                      Domain / Keywords
                    </Typography>
                    <TextField
                      fullWidth
                      placeholder="e.g., AI, Software Engineering, Data Science"
                      value={formData.domain}
                      onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                      InputProps={{
                        startAdornment: <Briefcase size={20} style={{ marginRight: 8, color: '#666' }} />,
                      }}
                      sx={{ mb: 2 }}
                    />
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Popular domains:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                      {popularDomains.map((domain) => (
                        <Chip
                          key={domain}
                          label={domain}
                          onClick={() => handleDomainChipClick(domain)}
                          variant={formData.domain === domain ? 'filled' : 'outlined'}
                          color={formData.domain === domain ? 'primary' : 'default'}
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
                      Job Source
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                      {[
                        { value: 'linkedin', label: 'LinkedIn', icon: '💼' },
                        { value: 'naukri', label: 'Naukri.com', icon: '🇮🇳' },
                        { value: 'multi-source', label: 'Both Sources', icon: '🌐' }
                      ].map((source) => (
                        <Chip
                          key={source.value}
                          label={`${source.icon} ${source.label}`}
                          onClick={() => setFormData({ ...formData, source: source.value })}
                          variant={formData.source === source.value ? 'filled' : 'outlined'}
                          color={formData.source === source.value ? 'primary' : 'default'}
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
                      Location
                    </Typography>
                    <TextField
                      fullWidth
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      InputProps={{
                        startAdornment: <MapPin size={20} style={{ marginRight: 8, color: '#666' }} />,
                      }}
                      sx={{ mb: 2 }}
                    />
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Popular locations:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                      {popularLocations.map((location) => (
                        <Chip
                          key={location}
                          label={location}
                          onClick={() => handleLocationChipClick(location)}
                          variant={formData.location === location ? 'filled' : 'outlined'}
                          color={formData.location === location ? 'secondary' : 'default'}
                          sx={{ 
                            cursor: 'pointer',
                            '&:hover': { backgroundColor: 'secondary.light', color: 'white' }
                          }}
                        />
                      ))}
                    </Box>
                  </Box>

                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 500, mb: 2 }}>
                      Number of Jobs
                    </Typography>
                    <TextField
                      type="number"
                      fullWidth
                      value={formData.max_jobs}
                      onChange={(e) => setFormData({ ...formData, max_jobs: parseInt(e.target.value) || 1 })}
                      inputProps={{ min: 1, max: 100 }}
                      helperText="Maximum number of jobs to fetch (1-100)"
                    />
                  </Box>

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={jobSearchMutation.isLoading}
                    startIcon={
                      jobSearchMutation.isLoading ? 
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
                    {jobSearchMutation.isLoading ? 'Searching Jobs...' : 'Search Jobs'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </Grid>

          {/* Info Panel */}
          <Grid item xs={12} md={6}>
            <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #f8fafc, #e2e8f0)' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Direct LinkedIn Job Search
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Search size={18} color="#0077b5" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                      Real-time Search
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 3 }}>
                    Searches LinkedIn Jobs directly using your keywords and location
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Briefcase size={18} color="#ff6b35" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                      Live Job Data
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 3 }}>
                    Job title, company, location, posted date, LinkedIn URL
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <MapPin size={18} color="#4caf50" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                      Location Filtering
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 3 }}>
                    Filter jobs by specific countries, cities, or remote work
                  </Typography>
                </Box>
              </CardContent>
            </Card>

            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="body2">
                <strong>Fast Results:</strong> Get instant job results directly from LinkedIn's 
                job search pages without waiting for company profile scraping.
              </Typography>
            </Alert>
          </Grid>
        </Grid>

        {/* Search Results */}
        {searchResults && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card sx={{ mt: 4 }}>
              <CardContent sx={{ p: 4 }}>
                {searchResults.results ? (
                  // Multi-source results
                  <>
                    <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                      Multi-Source Results: {searchResults.total_jobs} jobs found for "{searchResults.keyword}"
                    </Typography>
                    
                    {Object.entries(searchResults.results).map(([source, jobs]) => (
                      <Box key={source} sx={{ mb: 4 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, textTransform: 'capitalize' }}>
                          {source === 'linkedin' ? '💼 LinkedIn' : '🇮🇳 Naukri.com'} ({jobs.length} jobs)
                        </Typography>
                        
                        <TableContainer component={Paper} sx={{ boxShadow: 'none', border: '1px solid #e0e0e0', mb: 3 }}>
                          <Table>
                            <TableHead>
                              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                <TableCell sx={{ fontWeight: 600 }}>Job Title</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Company</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Posted</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Source</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>URL</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {jobs.map((job, index) => (
                                <TableRow key={index} sx={{ '&:hover': { backgroundColor: '#f9f9f9' } }}>
                                  <TableCell>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                      <Briefcase size={16} color="#0077b5" />
                                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                        {job.title}
                                      </Typography>
                                    </Box>
                                  </TableCell>
                                  <TableCell>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                      <Building2 size={16} color="#666" />
                                      <Typography variant="body2">
                                        {job.company}
                                      </Typography>
                                    </Box>
                                  </TableCell>
                                  <TableCell>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                      <MapPin size={16} color="#666" />
                                      <Typography variant="body2">
                                        {job.location}
                                      </Typography>
                                    </Box>
                                  </TableCell>
                                  <TableCell>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                      <Calendar size={16} color="#666" />
                                      <Typography variant="body2">
                                        {job.posted_date}
                                      </Typography>
                                    </Box>
                                  </TableCell>
                                  <TableCell>
                                    <Chip 
                                      label={job.source || source} 
                                      size="small" 
                                      color={source === 'linkedin' ? 'primary' : 'secondary'}
                                    />
                                  </TableCell>
                                  <TableCell>
                                    <Link
                                      href={job.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      sx={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: 1,
                                        textDecoration: 'none',
                                        color: '#0077b5',
                                        '&:hover': { textDecoration: 'underline' }
                                      }}
                                    >
                                      <ExternalLink size={16} />
                                      <Typography variant="body2">
                                        View Job
                                      </Typography>
                                    </Link>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </Box>
                    ))}
                  </>
                ) : (
                  // Single source results
                  <>
                    <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                      Search Results: {searchResults.total_jobs} jobs found for "{searchResults.domain || searchResults.keyword}" 
                      {searchResults.location && ` in ${searchResults.location}`}
                    </Typography>

                    <TableContainer component={Paper} sx={{ boxShadow: 'none', border: '1px solid #e0e0e0' }}>
                      <Table>
                        <TableHead>
                          <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                            <TableCell sx={{ fontWeight: 600 }}>Job Title</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Company</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Posted</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Source</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>URL</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {searchResults.jobs.map((job, index) => (
                            <TableRow key={index} sx={{ '&:hover': { backgroundColor: '#f9f9f9' } }}>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Briefcase size={16} color="#0077b5" />
                                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                    {job.title}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Building2 size={16} color="#666" />
                                  <Typography variant="body2">
                                    {job.company}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <MapPin size={16} color="#666" />
                                  <Typography variant="body2">
                                    {job.location}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Calendar size={16} color="#666" />
                                  <Typography variant="body2">
                                    {job.posted_date}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Chip 
                                  label={searchResults.source || job.source || 'LinkedIn'} 
                                  size="small" 
                                  color={searchResults.source === 'Naukri.com' ? 'secondary' : 'primary'}
                                />
                              </TableCell>
                              <TableCell>
                                <Link
                                  href={job.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: 1,
                                    textDecoration: 'none',
                                    color: '#0077b5',
                                    '&:hover': { textDecoration: 'underline' }
                                  }}
                                >
                                  <ExternalLink size={16} />
                                  <Typography variant="body2">
                                    View Job
                                  </Typography>
                                </Link>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </Container>
  );
};

export default JobSearchForm;
