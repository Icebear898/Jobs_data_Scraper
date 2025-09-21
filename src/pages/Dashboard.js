import React from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Avatar,
  Chip,
  LinearProgress,
} from '@mui/material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import {
  TrendingUp,
  Users,
  Building2,
  Download,
  Play,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { fetchJobs } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const { data: jobsData, isLoading } = useQuery('jobs', fetchJobs);

  const stats = [
    {
      title: 'Total Companies Scraped',
      value: jobsData?.jobs?.reduce((acc, job) => acc + (job.scraped_companies || 0), 0) || 0,
      icon: Building2,
      color: '#0077b5',
      gradient: 'linear-gradient(135deg, #0077b5, #004d7a)',
    },
    {
      title: 'Active Jobs',
      value: jobsData?.jobs?.filter(job => job.status === 'running').length || 0,
      icon: Play,
      color: '#ff6b35',
      gradient: 'linear-gradient(135deg, #ff6b35, #e65100)',
    },
    {
      title: 'Completed Jobs',
      value: jobsData?.jobs?.filter(job => job.status === 'completed').length || 0,
      icon: CheckCircle,
      color: '#4caf50',
      gradient: 'linear-gradient(135deg, #4caf50, #2e7d32)',
    },
    {
      title: 'Success Rate',
      value: jobsData?.jobs?.length > 0 
        ? Math.round((jobsData.jobs.filter(job => job.status === 'completed').length / jobsData.jobs.length) * 100)
        : 0,
      icon: TrendingUp,
      color: '#9c27b0',
      gradient: 'linear-gradient(135deg, #9c27b0, #6a1b9a)',
      suffix: '%',
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#4caf50';
      case 'running': return '#ff9800';
      case 'failed': return '#f44336';
      default: return '#757575';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'running': return Clock;
      case 'failed': return AlertCircle;
      default: return Clock;
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
            Welcome to LinkedIn Scraper Pro
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
            Extract comprehensive company data from LinkedIn with advanced AI-powered scraping
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/scrape')}
            startIcon={<Play size={20} />}
            sx={{
              background: 'linear-gradient(135deg, #0077b5, #004d7a)',
              px: 4,
              py: 1.5,
              fontSize: '1.1rem',
              fontWeight: 600,
              boxShadow: '0 8px 32px rgba(0, 119, 181, 0.3)',
              '&:hover': {
                boxShadow: '0 12px 40px rgba(0, 119, 181, 0.4)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            Start New Scraping Job
          </Button>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Card
                    sx={{
                      height: '100%',
                      background: stat.gradient,
                      color: 'white',
                      position: 'relative',
                      overflow: 'hidden',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                        <Avatar
                          sx={{
                            bgcolor: 'rgba(255, 255, 255, 0.2)',
                            width: 56,
                            height: 56,
                          }}
                        >
                          <IconComponent size={28} />
                        </Avatar>
                      </Box>
                      <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                        {stat.value}{stat.suffix || ''}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        {stat.title}
                      </Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            );
          })}
        </Grid>

        {/* Recent Jobs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Card sx={{ mb: 4 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  Recent Scraping Jobs
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/history')}
                  sx={{ borderRadius: 2 }}
                >
                  View All
                </Button>
              </Box>

              {isLoading ? (
                <Box sx={{ py: 4 }}>
                  <LinearProgress />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
                    Loading recent jobs...
                  </Typography>
                </Box>
              ) : jobsData?.jobs?.length > 0 ? (
                <Grid container spacing={2}>
                  {jobsData.jobs.slice(0, 6).map((job) => {
                    const StatusIcon = getStatusIcon(job.status);
                    return (
                      <Grid item xs={12} md={6} key={job.job_id}>
                        <Card
                          variant="outlined"
                          sx={{
                            p: 2,
                            cursor: 'pointer',
                            '&:hover': {
                              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                              transform: 'translateY(-2px)',
                            },
                            transition: 'all 0.3s ease',
                          }}
                          onClick={() => job.status === 'completed' && navigate(`/results/${job.job_id}`)}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {job.industry || 'Unknown Industry'}
                            </Typography>
                            <Chip
                              icon={<StatusIcon size={16} />}
                              label={job.status}
                              size="small"
                              sx={{
                                bgcolor: getStatusColor(job.status),
                                color: 'white',
                                fontWeight: 500,
                              }}
                            />
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              Companies: {job.scraped_companies}/{job.total_companies || job.max_companies}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {job.progress}%
                            </Typography>
                          </Box>
                          {job.status === 'running' && (
                            <LinearProgress
                              variant="determinate"
                              value={job.progress}
                              sx={{ borderRadius: 1, height: 6 }}
                            />
                          )}
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                            Created: {new Date(job.created_at).toLocaleDateString()}
                          </Typography>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>
              ) : (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <Users size={64} color="#ccc" style={{ marginBottom: 16 }} />
                  <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                    No scraping jobs yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Start your first scraping job to see results here
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => navigate('/scrape')}
                    startIcon={<Play size={18} />}
                  >
                    Create First Job
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%', textAlign: 'center', p: 3 }}>
                <Building2 size={48} color="#0077b5" style={{ marginBottom: 16 }} />
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Company Profiles
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Extract comprehensive company information including home, about, and jobs pages
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%', textAlign: 'center', p: 3 }}>
                <TrendingUp size={48} color="#ff6b35" style={{ marginBottom: 16 }} />
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Industry Analysis
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Domain-wise scraping with intelligent categorization and data analysis
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%', textAlign: 'center', p: 3 }}>
                <Download size={48} color="#4caf50" style={{ marginBottom: 16 }} />
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Export Data
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Download results in multiple formats including JSON, CSV, and Excel
                </Typography>
              </Card>
            </Grid>
          </Grid>
        </motion.div>
      </motion.div>
    </Container>
  );
};

export default Dashboard;
