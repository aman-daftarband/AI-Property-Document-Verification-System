import React, { useEffect, useState } from 'react';
import {
  Box, Card, CardContent, Typography, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper,
  Chip, Button, IconButton, FormControl, InputLabel,
  Select, MenuItem, Pagination, CircularProgress, Alert,
  Grid, LinearProgress
} from '@mui/material';
import {
  Visibility, Download, Shield, Warning,
  Refresh, FilterList
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const VerificationHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [riskLevel, setRiskLevel] = useState('');
  const [status, setStatus] = useState('');
  const navigate = useNavigate();

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get('/verify/history', {
        params: {
          page,
          per_page: 10,
          risk_level: riskLevel,
          status
        }
      });
      setHistory(response.data.history || []);
      setTotalPages(response.data.pages || 1);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch verification history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page, riskLevel, status]);

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handleDownloadReport = async (documentId) => {
    try {
      const response = await axiosInstance.get(`/reports/download/${documentId}`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `verification_report_${documentId}.pdf`;
      link.click();
    } catch (err) {
      alert('Failed to download PDF report. Make sure verification was run successfully.');
    }
  };

  const getRiskChip = (level) => {
    const configs = {
      LOW: { label: 'Low Risk', color: 'success', icon: <Shield fontSize="small" /> },
      MEDIUM: { label: 'Medium Risk', color: 'warning', icon: <Warning fontSize="small" /> },
      HIGH: { label: 'High Risk', color: 'error', icon: <Warning fontSize="small" /> }
    };
    const config = configs[level] || { label: level, color: 'default', icon: null };
    return <Chip icon={config.icon} label={config.label} color={config.color} size="small" variant="outlined" sx={{ fontWeight: 600 }} />;
  };

  const getStatusChip = (status) => {
    const configs = {
      VERIFIED: { label: 'Verified', color: 'success' },
      PENDING: { label: 'Needs Review', color: 'warning' },
      MISMATCH: { label: 'Mismatch', color: 'error' }
    };
    const config = configs[status] || { label: status, color: 'default' };
    return <Chip label={config.label} color={config.color} size="small" sx={{ fontWeight: 600 }} />;
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" color="primary">
          Verification History & Audit Logs
        </Typography>
        <Button
          startIcon={<Refresh />}
          variant="outlined"
          onClick={fetchHistory}
          size="small"
        >
          Refresh Logs
        </Button>
      </Box>

      {/* Filters Card */}
      <Card sx={{ mb: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
        <CardContent sx={{ pb: '16px !important' }}>
          <Grid container spacing={2} sx={{ alignItems: 'center' }}>
            <Grid size={{ xs: 12, sm: 1, md: 1 }} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <FilterList color="action" />
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#666' }}>Filters</Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 4, md: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Risk Level</InputLabel>
                <Select
                  value={riskLevel}
                  label="Risk Level"
                  onChange={(e) => { setRiskLevel(e.target.value); setPage(1); }}
                >
                  <MenuItem value="">All Risk Levels</MenuItem>
                  <MenuItem value="LOW">Low Risk</MenuItem>
                  <MenuItem value="MEDIUM">Medium Risk</MenuItem>
                  <MenuItem value="HIGH">High Risk</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 4, md: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={status}
                  label="Status"
                  onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                >
                  <MenuItem value="">All Statuses</MenuItem>
                  <MenuItem value="VERIFIED">Verified</MenuItem>
                  <MenuItem value="PENDING">Needs Review</MenuItem>
                  <MenuItem value="MISMATCH">Mismatch</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            {(riskLevel || status) && (
              <Grid size={{ xs: 12, sm: 3, md: 2 }}>
                <Button 
                  onClick={() => { setRiskLevel(''); setStatus(''); setPage(1); }}
                  color="secondary"
                  size="small"
                >
                  Clear Filters
                </Button>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Table Card */}
      <Card sx={{ boxShadow: '0 4px 20px rgba(0,0,0,0.04)', borderRadius: 3 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
            <CircularProgress size={40} />
          </Box>
        ) : history.length === 0 ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              No Verification Logs Found
            </Typography>
            <Typography variant="body2" color="text.disabled">
              Perform document verification to start building audit trails.
            </Typography>
          </Box>
        ) : (
          <>
            <TableContainer component={Paper} elevation={0}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ backgroundColor: '#f8f9fa' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Document Name</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Verified At</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Confidence Score</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Risk Level</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {history.map((row) => (
                    <TableRow 
                      key={row.id} 
                      hover
                      sx={{ '&:hover': { backgroundColor: 'rgba(26,35,126,0.01)' } }}
                    >
                      <TableCell sx={{ fontWeight: 500 }}>{row.document_name}</TableCell>
                      <TableCell>{row.document_type}</TableCell>
                      <TableCell>
                        {row.verified_at ? new Date(row.verified_at).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 'N/A'}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700, minWidth: 40 }}>
                            {row.confidence.toFixed(1)}%
                          </Typography>
                          <Box sx={{ width: '80px' }}>
                            <LinearProgress
                              variant="determinate"
                              value={row.confidence}
                              color={row.confidence >= 85 ? 'success' : row.confidence >= 60 ? 'warning' : 'error'}
                              sx={{ height: 6, borderRadius: 3 }}
                            />
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>{getRiskChip(row.risk_level)}</TableCell>
                      <TableCell>{getStatusChip(row.status)}</TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                          <IconButton
                            component={Link}
                            to={`/verification/${row.document_id}`}
                            color="primary"
                            size="small"
                            title="View Verification Details"
                          >
                            <Visibility />
                          </IconButton>
                          <IconButton
                            onClick={() => handleDownloadReport(row.document_id)}
                            color="secondary"
                            size="small"
                            title="Download PDF Report"
                          >
                            <Download />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
              />
            </Box>
          </>
        )}
      </Card>
    </Box>
  );
};

export default VerificationHistory;
