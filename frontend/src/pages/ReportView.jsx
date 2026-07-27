import React, { useEffect, useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Grid, Divider,
  CircularProgress, Alert, Chip, List, ListItem, ListItemText,
  LinearProgress, Table, TableBody, TableCell, TableRow
} from '@mui/material';
import {
  ArrowBack, Download, Print, VerifiedUser, CheckCircle,
  Cancel, Warning, Assessment
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { reportsAPI } from '../api/services';
import StatusBadge from '../components/StatusBadge';

const ScoreBar = ({ label, value, invert = false }) => {
  const good = invert ? value < 30 : value >= 70;
  const mid = invert ? value < 60 : value >= 40;
  const color = good ? '#2e7d32' : mid ? '#f57f17' : '#c62828';

  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="body2" fontWeight={600}>{label}</Typography>
        <Typography variant="body2" fontWeight={700} sx={{ color }}>
          {value?.toFixed(1)} / 100
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate" value={value || 0}
        sx={{
          height: 10, borderRadius: 5,
          backgroundColor: '#f0f0f0',
          '& .MuiLinearProgress-bar': { borderRadius: 5, backgroundColor: color }
        }}
      />
    </Box>
  );
};

const ReportView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await reportsAPI.getReport(id);
        setReport(res.data.report);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load report');
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [id]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await reportsAPI.downloadReport(id);
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `verification_report_${id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Failed to download PDF report');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress sx={{ color: '#1a237e' }} /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!report) return <Alert severity="info">No report available</Alert>;

  const { document: doc, ocr_result, verification_result: vr } = report;
  const fields = ocr_result?.extracted_fields || {};

  const statusColors = {
    verified: '#2e7d32',
    needs_review: '#f57f17',
    rejected: '#c62828',
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <Button id="report-back-btn" startIcon={<ArrowBack />} onClick={() => navigate(-1)} sx={{ color: '#1a237e', fontWeight: 600 }}>
          Back
        </Button>
        <Typography variant="h5" fontWeight={700} color="#1a237e" sx={{ flex: 1 }}>
          Verification Report
        </Typography>
        <Button
          id="report-download-btn"
          variant="contained"
          startIcon={downloading ? <CircularProgress size={16} sx={{ color: 'white' }} /> : <Download />}
          onClick={handleDownload}
          disabled={downloading}
          sx={{ background: 'linear-gradient(135deg, #1a237e, #1565c0)', borderRadius: 2, fontWeight: 600 }}
        >
          {downloading ? 'Generating PDF...' : 'Download PDF'}
        </Button>
      </Box>

      {/* Official Header */}
      <Card sx={{ mb: 3, borderRadius: 3, border: '2px solid #1a237e', boxShadow: '0 4px 20px rgba(26,35,126,0.1)' }}>
        <CardContent sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="overline" color="#666" letterSpacing={2}>Government of India</Typography>
          <Typography variant="h5" fontWeight={800} color="#1a237e">AI Property Document Verification System</Typography>
          <Typography variant="subtitle1" color="#555" fontWeight={600}>Official Verification Report</Typography>
          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Chip
              label={vr.status === 'verified' ? '✓ VERIFIED' : vr.status === 'rejected' ? '✗ REJECTED' : '⚠ NEEDS MANUAL REVIEW'}
              sx={{
                fontSize: 16, fontWeight: 800, px: 3, py: 2, height: 'auto',
                backgroundColor: `${statusColors[vr.status]}18`,
                color: statusColors[vr.status],
                border: `2px solid ${statusColors[vr.status]}`,
              }}
            />
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Left Column */}
        <Grid size={{ xs: 12, md: 5 }}>
          {/* Metadata */}
          <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" fontWeight={700} mb={2}>Report Details</Typography>
              <Divider sx={{ mb: 2 }} />
              <Table size="small">
                <TableBody>
                  {[
                    ['Report ID', `VR-${String(doc.id).padStart(6, '0')}`],
                    ['Document', doc.document_name],
                    ['Type', doc.document_type],
                    ['Status', <StatusBadge key="s" status={vr.status} />],
                    ['Verified By', vr.verified_by],
                    ['Verified On', vr.created_at ? new Date(vr.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : 'N/A'],
                  ].map(([label, val]) => (
                    <TableRow key={label}>
                      <TableCell sx={{ fontWeight: 600, color: '#666', py: 1, border: 0, pl: 0, width: '40%', fontSize: 12 }}>{label}</TableCell>
                      <TableCell sx={{ py: 1, border: 0, fontSize: 12 }}>{val}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Scores */}
          <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" fontWeight={700} mb={2}>Verification Scores</Typography>
              <Divider sx={{ mb: 2 }} />
              <ScoreBar label="Confidence Score" value={vr.confidence_score} />
              <ScoreBar label="Fraud Risk Score" value={vr.risk_score} invert={true} />
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column */}
        <Grid size={{ xs: 12, md: 7 }}>
          {/* Extracted Fields */}
          {ocr_result && (
            <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>Extracted Property Information</Typography>
                <Divider sx={{ mb: 2 }} />
                <Table size="small">
                  <TableBody>
                    {[
                      ['Owner Name', fields.owner_name],
                      ['Property Address', fields.property_address],
                      ['Registration Number', fields.registration_number],
                      ['Survey Number', fields.survey_number],
                      ['Registration Date', fields.registration_date],
                      ['Property Area', fields.property_area],
                      ['Authority', fields.authority_name],
                    ].map(([label, val]) => (
                      <TableRow key={label}>
                        <TableCell sx={{ fontWeight: 600, color: '#666', py: 1.2, width: '40%', fontSize: 12 }}>
                          {label}
                        </TableCell>
                        <TableCell sx={{ py: 1.2, fontSize: 12, color: val ? '#1a1a1a' : '#bbb' }}>
                          {val || '— Not extracted —'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Findings */}
          {vr.findings?.length > 0 && (
            <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>Findings</Typography>
                <Divider sx={{ mb: 1 }} />
                {vr.findings.map((f, i) => (
                  <Typography key={i} variant="body2" sx={{ py: 0.5, display: 'flex', gap: 1 }}>
                    <span style={{ color: '#1565c0', fontWeight: 700 }}>{i + 1}.</span> {f}
                  </Typography>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          {vr.recommendations?.length > 0 && (
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>Recommendations</Typography>
                <Divider sx={{ mb: 1 }} />
                {vr.recommendations.map((r, i) => (
                  <Box key={i} sx={{ display: 'flex', gap: 1, py: 0.5 }}>
                    <Typography variant="body2" sx={{ color: '#f57c00', fontWeight: 700, minWidth: 20 }}>{i + 1}.</Typography>
                    <Typography variant="body2">{r}</Typography>
                  </Box>
                ))}
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Legal Notice */}
      <Card sx={{ mt: 3, borderRadius: 3, border: '1px solid #f0f0f0', backgroundColor: '#fafafa' }}>
        <CardContent sx={{ p: 2 }}>
          <Typography variant="caption" color="text.disabled">
            <strong>Disclaimer:</strong> This report is generated automatically by the AI Property Document Verification System and is intended for reference purposes only.
            It does not constitute a legal opinion. Always verify documents with the concerned Sub-Registrar's Office.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ReportView;
