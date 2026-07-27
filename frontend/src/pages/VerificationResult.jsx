import React, { useEffect, useState } from 'react';
import {
  Box, Card, CardContent, Typography, CircularProgress, Alert,
  Grid, Divider, LinearProgress, Chip, List, ListItem,
  ListItemIcon, ListItemText, Button
} from '@mui/material';
import {
  ArrowBack, VerifiedUser, Warning, CheckCircle, Cancel,
  Info, Security, Assessment
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { verificationAPI } from '../api/services';
import StatusBadge from '../components/StatusBadge';

const ScoreGauge = ({ label, value, lowGood = false }) => {
  const good = lowGood ? value < 30 : value >= 70;
  const mid = lowGood ? value < 60 : value >= 40;
  const color = good ? '#2e7d32' : mid ? '#f57f17' : '#c62828';

  return (
    <Box sx={{ textAlign: 'center', p: 2 }}>
      <Box sx={{ position: 'relative', display: 'inline-flex', mb: 1 }}>
        <CircularProgress
          variant="determinate" value={value}
          size={100} thickness={5}
          sx={{ color, filter: `drop-shadow(0 0 6px ${color}44)` }}
        />
        <CircularProgress
          variant="determinate" value={100}
          size={100} thickness={5}
          sx={{ color: '#f0f0f0', position: 'absolute', left: 0 }}
        />
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography variant="h6" fontWeight={800} sx={{ color }}>
            {value?.toFixed(0)}
          </Typography>
        </Box>
      </Box>
      <Typography variant="body2" fontWeight={600} color="text.secondary">{label}</Typography>
      <Chip
        label={good ? 'Good' : mid ? 'Moderate' : 'Poor'}
        size="small"
        sx={{ mt: 0.5, backgroundColor: `${color}18`, color, fontWeight: 600, fontSize: 11 }}
      />
    </Box>
  );
};

const CheckItem = ({ label, passed }) => (
  <ListItem dense sx={{ py: 0.5 }}>
    <ListItemIcon sx={{ minWidth: 32 }}>
      {passed
        ? <CheckCircle fontSize="small" sx={{ color: '#2e7d32' }} />
        : <Cancel fontSize="small" sx={{ color: '#c62828' }} />
      }
    </ListItemIcon>
    <ListItemText
      primary={label}
      slotProps={{ primary: { style: { fontSize: 13, fontWeight: passed ? 400 : 600, color: passed ? 'inherit' : '#c62828' } } }}
    />
  </ListItem>
);

const VerificationResult = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await verificationAPI.getResult(id);
        setResult(res.data.verification_result);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load verification result');
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id]);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress sx={{ color: '#1a237e' }} /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!result) return <Alert severity="info">No verification result available</Alert>;

  const completeness = result.completeness_check || {};
  const consistency = result.consistency_check || {};
  const fraudIndicators = result.fraud_indicators || [];

  const statusBg = {
    verified: 'linear-gradient(135deg, #1b5e20, #2e7d32)',
    needs_review: 'linear-gradient(135deg, #e65100, #f57c00)',
    rejected: 'linear-gradient(135deg, #b71c1c, #c62828)',
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Button id="verify-back-btn" startIcon={<ArrowBack />} onClick={() => navigate(`/documents/${id}`)} sx={{ color: '#1a237e', fontWeight: 600 }}>
          Back to Document
        </Button>
        <Typography variant="h5" fontWeight={700} color="#1a237e">Verification Result</Typography>
      </Box>

      {/* Status Banner */}
      <Card sx={{
        mb: 3, borderRadius: 3,
        background: statusBg[result.status] || statusBg.needs_review,
        color: 'white'
      }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {result.status === 'verified' ? <CheckCircle sx={{ fontSize: 40 }} /> :
               result.status === 'rejected' ? <Cancel sx={{ fontSize: 40 }} /> :
               <Warning sx={{ fontSize: 40 }} />}
              <Box>
                <Typography variant="h5" fontWeight={800}>
                  {result.status === 'verified' ? 'Document Verified' :
                   result.status === 'rejected' ? 'Document Rejected' : 'Needs Manual Review'}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.85 }}>
                  Verified by: {result.verified_by} •{' '}
                  {result.created_at ? new Date(result.created_at).toLocaleDateString('en-IN') : ''}
                </Typography>
              </Box>
            </Box>
            <Button
              id="verify-report-btn"
              variant="contained"
              startIcon={<Assessment />}
              onClick={() => navigate(`/reports/${id}`)}
              sx={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white', borderRadius: 2, fontWeight: 600, border: '1px solid rgba(255,255,255,0.3)' }}
            >
              View Report
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Scores */}
      <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
        <CardContent sx={{ p: 2.5 }}>
          <Typography variant="h6" fontWeight={700} mb={2}>Verification Scores</Typography>
          <Divider sx={{ mb: 2 }} />
          <Grid container>
            <Grid size={{ xs: 6 }}>
              <ScoreGauge label="Confidence Score" value={result.confidence_score} />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <ScoreGauge label="Fraud Risk Score" value={result.risk_score} lowGood={true} />
            </Grid>
          </Grid>
          {result.ai_summary && (
            <Box sx={{ mt: 2, p: 2, backgroundColor: '#f8f9fa', borderRadius: 2 }}>
              <Typography variant="body2" color="text.secondary" fontStyle="italic">
                "{result.ai_summary}"
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Completeness */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0', height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <CheckCircle sx={{ color: '#2e7d32' }} />
                <Typography variant="h6" fontWeight={700}>Completeness Check</Typography>
              </Box>
              <Divider sx={{ mb: 1 }} />
              <List dense>
                <CheckItem label="Owner Name Present" passed={completeness.has_owner_name} />
                <CheckItem label="Property Address" passed={completeness.has_property_address} />
                <CheckItem label="Registration Number" passed={completeness.has_registration_number} />
                <CheckItem label="Survey Number" passed={completeness.has_survey_number} />
                <CheckItem label="Registration Date" passed={completeness.has_registration_date} />
                <CheckItem label="Authority Seal" passed={completeness.has_authority_seal} />
                <CheckItem label="Signatures" passed={completeness.has_signatures} />
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Fraud Indicators */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0', height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Security sx={{ color: fraudIndicators.length > 0 ? '#c62828' : '#2e7d32' }} />
                <Typography variant="h6" fontWeight={700}>Fraud Indicators</Typography>
                {fraudIndicators.length > 0 && (
                  <Chip label={fraudIndicators.length} size="small" color="error" sx={{ ml: 'auto', fontWeight: 700 }} />
                )}
              </Box>
              <Divider sx={{ mb: 1 }} />
              {fraudIndicators.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <CheckCircle sx={{ fontSize: 48, color: '#2e7d32', mb: 1 }} />
                  <Typography variant="body2" color="text.secondary">No fraud indicators detected</Typography>
                </Box>
              ) : (
                <List dense>
                  {fraudIndicators.map((ind, i) => (
                    <ListItem key={i} dense sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <Warning fontSize="small" sx={{ color: '#c62828' }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={ind}
                        slotProps={{ primary: { style: { fontSize: 13, color: '#c62828' } } }}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Findings */}
        {result.findings?.length > 0 && (
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Info sx={{ color: '#1565c0' }} />
                  <Typography variant="h6" fontWeight={700}>Findings</Typography>
                </Box>
                <Divider sx={{ mb: 1 }} />
                <List dense>
                  {result.findings.map((f, i) => (
                    <ListItem key={i} dense sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <Info fontSize="small" sx={{ color: '#1565c0' }} />
                      </ListItemIcon>
                      <ListItemText primary={f} slotProps={{ primary: { style: { fontSize: 13 } } }} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Recommendations */}
        {result.recommendations?.length > 0 && (
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <VerifiedUser sx={{ color: '#f57c00' }} />
                  <Typography variant="h6" fontWeight={700}>Recommendations</Typography>
                </Box>
                <Divider sx={{ mb: 1 }} />
                <List dense>
                  {result.recommendations.map((r, i) => (
                    <ListItem key={i} dense sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <Typography variant="body2" fontWeight={700} sx={{ color: '#f57c00', width: 20, textAlign: 'center' }}>
                          {i + 1}
                        </Typography>
                      </ListItemIcon>
                      <ListItemText primary={r} slotProps={{ primary: { style: { fontSize: 13 } } }} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default VerificationResult;
