import React, { useState } from 'react';
import {
  Container,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Grid,
  LinearProgress,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  IconButton,
  Collapse,
  Alert,
  CircularProgress,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import toast from 'react-hot-toast';
import {
  Download,
  Building2,
  MapPin,
  Users,
  Globe,
  Calendar,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Database,
  CheckCircle,
  Clock,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { fetchJobStatus, fetchJobResults, downloadResults } from '../services/api';

const Results = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [expandedCompany, setExpandedCompany] = useState(null);

  // Poll job status every 3 seconds if job is running
  const { data: statusData, isLoading: statusLoading } = useQuery(
    ['jobStatus', jobId],
    () => fetchJobStatus(jobId),
    {
      refetchInterval: (data) => {
        return data?.status === 'running' ? 3000 : false;
      },
      enabled: !!jobId,
    }
  );

  // Fetch results when job is completed
  const { data: resultsData, isLoading: resultsLoading } = useQuery(
    ['jobResults', jobId],
    () => fetchJobResults(jobId),
    {
      enabled: statusData?.status === 'completed',
    }
  );

  const handleDownload = async (format) => {
    try {
      const blob = await downloadResults(jobId, format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `linkedin_data_${jobId.slice(0, 8)}_${new Date().toISOString().slice(0, 10)}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success(`Downloaded as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Failed to download results');
    }
  };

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

  if (statusLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading job status...
        </Typography>
      </Container>
    );
  }

  if (!statusData) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">
          Job not found. Please check the job ID and try again.
        </Alert>
      </Container>
    );
  }

  const StatusIcon = getStatusIcon(statusData.status);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Button
            startIcon={<ArrowLeft size={18} />}
            onClick={() => navigate('/history')}
            sx={{ mb: 2 }}
          >
            Back to History
          </Button>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
            Scraping Results
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Job ID: {jobId}
          </Typography>
        </Box>

        {/* Status Card */}
        <Card sx={{ mb: 4 }}>
          <CardContent sx={{ p: 3 }}>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar
                    sx={{
                      bgcolor: getStatusColor(statusData.status),
                      width: 56,
                      height: 56,
                    }}
                  >
                    <StatusIcon size={28} />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {statusData.status.charAt(0).toUpperCase() + statusData.status.slice(1)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Status
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box sx={{ mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Progress: {statusData.scraped_companies}/{statusData.total_companies} companies
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={statusData.progress}
                  sx={{ height: 8, borderRadius: 4 }}
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {statusData.progress}% complete
                </Typography>
              </Grid>

              <Grid item xs={12} md={3}>
                <Typography variant="body2" color="text.secondary">
                  Created: {new Date(statusData.created_at).toLocaleString()}
                </Typography>
                {statusData.status === 'failed' && statusData.error && (
                  <Alert severity="error" sx={{ mt: 2 }}>
                    {statusData.error}
                  </Alert>
                )}
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Running Status */}
        {statusData.status === 'running' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Card sx={{ mb: 4, background: 'linear-gradient(135deg, #fff3e0, #ffe0b2)' }}>
              <CardContent sx={{ p: 3, textAlign: 'center' }}>
                <CircularProgress sx={{ mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  Scraping in Progress
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Please wait while we extract company data. This page will update automatically.
                </Typography>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Results */}
        {statusData.status === 'completed' && (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              {/* Download Section */}
              <Card sx={{ mb: 4 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Download Results
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <Button
                      variant="contained"
                      startIcon={<Download size={18} />}
                      onClick={() => handleDownload('json')}
                      sx={{ minWidth: 120 }}
                    >
                      JSON
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<FileText size={18} />}
                      onClick={() => handleDownload('csv')}
                      sx={{ minWidth: 120 }}
                    >
                      CSV
                    </Button>
                  </Box>
                </CardContent>
              </Card>

              {/* Results Table */}
              {resultsLoading ? (
                <Card>
                  <CardContent sx={{ p: 4, textAlign: 'center' }}>
                    <CircularProgress sx={{ mb: 2 }} />
                    <Typography>Loading results...</Typography>
                  </CardContent>
                </Card>
              ) : resultsData?.results?.length > 0 ? (
                <Card>
                  <CardContent sx={{ p: 0 }}>
                    <Box sx={{ p: 3, borderBottom: '1px solid #e0e0e0' }}>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Company Data ({resultsData.results.length} companies)
                      </Typography>
                    </Box>
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Company</TableCell>
                            <TableCell>Industry</TableCell>
                            <TableCell>Size</TableCell>
                            <TableCell>Location</TableCell>
                            <TableCell>Jobs</TableCell>
                            <TableCell>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {resultsData.results.map((company, index) => (
                            <React.Fragment key={index}>
                              <TableRow
                                sx={{
                                  '&:hover': { backgroundColor: '#f5f5f5' },
                                  cursor: 'pointer',
                                }}
                              >
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    {company.logo_url ? (
                                      <Avatar src={company.logo_url} sx={{ width: 40, height: 40 }} />
                                    ) : (
                                      <Avatar sx={{ width: 40, height: 40, bgcolor: '#0077b5' }}>
                                        <Building2 size={20} />
                                      </Avatar>
                                    )}
                                    <Box>
                                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                        {company.name || 'Unknown Company'}
                                      </Typography>
                                      {company.website && (
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                          <Globe size={12} />
                                          <Typography variant="caption" color="text.secondary">
                                            {company.website}
                                          </Typography>
                                        </Box>
                                      )}
                                    </Box>
                                  </Box>
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={company.industry || 'Unknown'}
                                    size="small"
                                    variant="outlined"
                                  />
                                </TableCell>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Users size={14} />
                                    <Typography variant="body2">
                                      {company.size || 'Unknown'}
                                    </Typography>
                                  </Box>
                                </TableCell>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <MapPin size={14} />
                                    <Typography variant="body2">
                                      {company.location || 'Unknown'}
                                    </Typography>
                                  </Box>
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={`${company.jobs?.length || 0} jobs`}
                                    size="small"
                                    color={company.jobs?.length > 0 ? 'primary' : 'default'}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Box sx={{ display: 'flex', gap: 1 }}>
                                    <IconButton
                                      size="small"
                                      onClick={() => setExpandedCompany(
                                        expandedCompany === index ? null : index
                                      )}
                                    >
                                      {expandedCompany === index ? <ChevronUp /> : <ChevronDown />}
                                    </IconButton>
                                    {company.url && (
                                      <IconButton
                                        size="small"
                                        onClick={() => window.open(company.url, '_blank')}
                                      >
                                        <ExternalLink size={16} />
                                      </IconButton>
                                    )}
                                  </Box>
                                </TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell colSpan={6} sx={{ p: 0 }}>
                                  <Collapse in={expandedCompany === index}>
                                    <Box sx={{ p: 3, backgroundColor: '#f8f9fa' }}>
                                      <Grid container spacing={3}>
                                        {/* About Section */}
                                        <Grid item xs={12} md={6}>
                                          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                                            About
                                          </Typography>
                                          {company.about?.description && (
                                            <Typography variant="body2" sx={{ mb: 2 }}>
                                              {company.about.description}
                                            </Typography>
                                          )}
                                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                                            {company.about?.founded && (
                                              <Chip
                                                icon={<Calendar size={16} />}
                                                label={`Founded ${company.about.founded}`}
                                                size="small"
                                                variant="outlined"
                                              />
                                            )}
                                            {company.about?.specialties && (
                                              <Chip
                                                label={company.about.specialties}
                                                size="small"
                                                variant="outlined"
                                              />
                                            )}
                                          </Box>
                                        </Grid>

                                        {/* Jobs Section */}
                                        <Grid item xs={12} md={6}>
                                          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                                            Recent Jobs ({company.jobs?.length || 0})
                                          </Typography>
                                          {company.jobs?.length > 0 ? (
                                            <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                                              {company.jobs.slice(0, 5).map((job, jobIndex) => (
                                                <Box
                                                  key={jobIndex}
                                                  sx={{
                                                    p: 2,
                                                    mb: 1,
                                                    backgroundColor: 'white',
                                                    borderRadius: 1,
                                                    border: '1px solid #e0e0e0',
                                                  }}
                                                >
                                                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                                    {job.title}
                                                  </Typography>
                                                  <Typography variant="body2" color="text.secondary">
                                                    {job.location} • {job.posted_date}
                                                  </Typography>
                                                </Box>
                                              ))}
                                            </Box>
                                          ) : (
                                            <Typography variant="body2" color="text.secondary">
                                              No jobs found
                                            </Typography>
                                          )}
                                        </Grid>
                                      </Grid>
                                    </Box>
                                  </Collapse>
                                </TableCell>
                              </TableRow>
                            </React.Fragment>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent sx={{ p: 4, textAlign: 'center' }}>
                    <Database size={64} color="#ccc" style={{ marginBottom: 16 }} />
                    <Typography variant="h6" color="text.secondary">
                      No results found
                    </Typography>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </motion.div>
    </Container>
  );
};

export default Results;
