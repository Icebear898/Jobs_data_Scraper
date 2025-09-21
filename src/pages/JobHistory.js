import React, { useState } from 'react';
import {
  Container,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  Alert,
} from '@mui/material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import {
  Eye,
  Trash2,
  Calendar,
  Building2,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { fetchJobs, deleteJob } from '../services/api';

const JobHistory = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);

  const { data: jobsData, isLoading, refetch } = useQuery('jobs', fetchJobs);

  const deleteMutation = useMutation(deleteJob, {
    onSuccess: () => {
      toast.success('Job deleted successfully');
      queryClient.invalidateQueries('jobs');
      setDeleteDialogOpen(false);
      setJobToDelete(null);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete job');
    },
  });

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

  const handleDeleteClick = (job) => {
    setJobToDelete(job);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (jobToDelete) {
      deleteMutation.mutate(jobToDelete.job_id);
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
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
              Job History
            </Typography>
            <Typography variant="h6" color="text.secondary">
              View and manage your scraping jobs
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<RefreshCw size={18} />}
              onClick={() => refetch()}
              disabled={isLoading}
            >
              Refresh
            </Button>
            <Button
              variant="contained"
              onClick={() => navigate('/scrape')}
              sx={{
                background: 'linear-gradient(135deg, #0077b5, #004d7a)',
                px: 3,
              }}
            >
              New Scraping Job
            </Button>
          </Box>
        </Box>

        {/* Stats Cards */}
        {jobsData?.jobs && (
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ textAlign: 'center', p: 2 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#0077b5' }}>
                  {jobsData.jobs.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Jobs
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ textAlign: 'center', p: 2 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#4caf50' }}>
                  {jobsData.jobs.filter(job => job.status === 'completed').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Completed
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ textAlign: 'center', p: 2 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#ff9800' }}>
                  {jobsData.jobs.filter(job => job.status === 'running').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Running
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ textAlign: 'center', p: 2 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#757575' }}>
                  {jobsData.jobs.reduce((acc, job) => acc + (job.scraped_companies || 0), 0)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Companies Scraped
                </Typography>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Jobs Table */}
        <Card>
          <CardContent sx={{ p: 0 }}>
            {isLoading ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <LinearProgress sx={{ mb: 2 }} />
                <Typography>Loading job history...</Typography>
              </Box>
            ) : jobsData?.jobs?.length > 0 ? (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Industry</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Progress</TableCell>
                      <TableCell>Companies</TableCell>
                      <TableCell>Created</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {jobsData.jobs.map((job) => {
                      const StatusIcon = getStatusIcon(job.status);
                      return (
                        <TableRow
                          key={job.job_id}
                          sx={{
                            '&:hover': { backgroundColor: '#f5f5f5' },
                          }}
                        >
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Building2 size={18} color="#0077b5" />
                              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                {job.industry || 'Unknown Industry'}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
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
                          </TableCell>
                          <TableCell>
                            <Box sx={{ minWidth: 120 }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                <Typography variant="body2">
                                  {job.progress}%
                                </Typography>
                              </Box>
                              <LinearProgress
                                variant="determinate"
                                value={job.progress}
                                sx={{ height: 6, borderRadius: 3 }}
                              />
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <Users size={14} />
                              <Typography variant="body2">
                                {job.scraped_companies}/{job.total_companies || job.max_companies}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <Calendar size={14} />
                              <Typography variant="body2">
                                {new Date(job.created_at).toLocaleDateString()}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <IconButton
                                size="small"
                                onClick={() => navigate(`/results/${job.job_id}`)}
                                title="View Results"
                              >
                                <Eye size={16} />
                              </IconButton>
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteClick(job)}
                                title="Delete Job"
                                sx={{ color: '#f44336' }}
                              >
                                <Trash2 size={16} />
                              </IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box sx={{ p: 6, textAlign: 'center' }}>
                <Building2 size={64} color="#ccc" style={{ marginBottom: 16 }} />
                <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                  No scraping jobs yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Start your first scraping job to see results here
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => navigate('/scrape')}
                  sx={{
                    background: 'linear-gradient(135deg, #0077b5, #004d7a)',
                  }}
                >
                  Create First Job
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Delete Scraping Job</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete this scraping job? This action cannot be undone.
            </Typography>
            {jobToDelete && (
              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  <strong>Industry:</strong> {jobToDelete.industry || 'Unknown'}<br />
                  <strong>Created:</strong> {new Date(jobToDelete.created_at).toLocaleString()}<br />
                  <strong>Status:</strong> {jobToDelete.status}
                </Typography>
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              color="error"
              variant="contained"
              disabled={deleteMutation.isLoading}
            >
              {deleteMutation.isLoading ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
      </motion.div>
    </Container>
  );
};

export default JobHistory;
