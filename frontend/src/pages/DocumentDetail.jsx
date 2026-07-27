import React, { useEffect, useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Grid, Divider,
  CircularProgress, Alert, Chip, Table, TableBody, TableCell,
  TableRow, Tooltip
} from '@mui/material';
import {
  ArrowBack, DocumentScanner, VerifiedUser, Assessment,
  CheckCircle, Science
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { documentsAPI, ocrAPI, verificationAPI } from '../api/services';
import StatusBadge from '../components/StatusBadge';

const FieldRow = ({ label, value }) => (
  <TableRow>
    <TableCell sx={{ fontWeight: 600, color: '#555', width: '35%', py: 1.2, border: 0, pl: 0 }}>
      {label}
    </TableCell>
    <TableCell sx={{ py: 1.2, border: 0, color: value ? '#1a1a1a' : '#999' }}>
      {value || '— Not extracted —'}
    </TableCell>
  </TableRow>
);

const DocumentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchDoc = async () => {
    try {
      const res = await documentsAPI.getById(id);
      setDoc(res.data.document);
    } catch (err) {
      setError('Failed to load document');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDoc(); }, [id]);

  const handleOCR = async () => {
    setOcrLoading(true);
    setError('');
    setSuccess('');
    try {
      await ocrAPI.extract(id);
      setSuccess('Text extraction completed successfully!');
      fetchDoc();
    } catch (err) {
      setError(err.response?.data?.error || 'OCR extraction failed');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleVerify = async () => {
    setVerifyLoading(true);
    setError('');
    setSuccess('');
    try {
      await verificationAPI.verify(id);
      setSuccess('AI verification completed!');
      fetchDoc();
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed');
    } finally {
      setVerifyLoading(false);
    }
  };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}>
      <CircularProgress sx={{ color: '#1a237e' }} />
    </Box>
  );

  if (!doc) return <Alert severity="error">Document not found</Alert>;

  const fields = doc.ocr_result?.extracted_fields || {};

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <Button
          id="docdetail-back-btn"
          startIcon={<ArrowBack />} onClick={() => navigate('/documents')}
          sx={{ color: '#1a237e', fontWeight: 600 }}
        >
          Back
        </Button>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h5" fontWeight={700} color="#1a237e" noWrap>
            {doc.document_name}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
            <Chip label={doc.document_type} size="small" variant="outlined" sx={{ borderColor: '#1a237e', color: '#1a237e' }} />
            <StatusBadge status={doc.status} />
          </Box>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <Grid container spacing={3}>
        {/* Left: Document Info + Actions */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0', mb: 2 }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" fontWeight={700} mb={2}>Document Information</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {[
                  ['Type', doc.document_type],
                  ['Status', <StatusBadge key="s" status={doc.status} />],
                  ['File Size', doc.file_size ? `${(doc.file_size / 1024).toFixed(1)} KB` : 'N/A'],
                  ['Uploaded', doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString('en-IN') : 'N/A'],
                  ['OCR Done', doc.has_ocr ? '✓ Yes' : '✗ No'],
                  ['Verified', doc.has_verification ? '✓ Yes' : '✗ No'],
                ].map(([label, val]) => (
                  <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>{label}</Typography>
                    <Typography variant="caption" fontWeight={500}>{val}</Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" fontWeight={700} mb={2}>Actions</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Button
                  id="docdetail-ocr-btn"
                  fullWidth variant="contained"
                  startIcon={ocrLoading ? <CircularProgress size={16} sx={{ color: 'white' }} /> : <DocumentScanner />}
                  onClick={handleOCR}
                  disabled={ocrLoading || doc.has_ocr}
                  sx={{ borderRadius: 2, background: doc.has_ocr ? '#e0e0e0' : 'linear-gradient(135deg, #1565c0, #1976d2)', fontWeight: 600 }}
                >
                  {ocrLoading ? 'Extracting...' : doc.has_ocr ? 'OCR Complete' : 'Extract Text (OCR)'}
                </Button>

                <Button
                  id="docdetail-verify-btn"
                  fullWidth variant="contained"
                  startIcon={verifyLoading ? <CircularProgress size={16} sx={{ color: 'white' }} /> : <Science />}
                  onClick={handleVerify}
                  disabled={verifyLoading || !doc.has_ocr}
                  sx={{ borderRadius: 2, background: !doc.has_ocr ? '#e0e0e0' : 'linear-gradient(135deg, #2e7d32, #388e3c)', fontWeight: 600 }}
                >
                  {verifyLoading ? 'Verifying...' : 'Run AI Verification'}
                </Button>

                {doc.has_verification && (
                  <>
                    <Button
                      id="docdetail-result-btn"
                      fullWidth variant="outlined"
                      startIcon={<VerifiedUser />}
                      onClick={() => navigate(`/verification/${id}`)}
                      sx={{ borderRadius: 2, borderColor: '#1a237e', color: '#1a237e', fontWeight: 600 }}
                    >
                      View Verification Result
                    </Button>
                    <Button
                      id="docdetail-report-btn"
                      fullWidth variant="outlined"
                      startIcon={<Assessment />}
                      onClick={() => navigate(`/reports/${id}`)}
                      sx={{ borderRadius: 2, borderColor: '#2e7d32', color: '#2e7d32', fontWeight: 600 }}
                    >
                      View Report
                    </Button>
                  </>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right: OCR Extracted Fields */}
        <Grid size={{ xs: 12, md: 8 }}>
          {doc.has_ocr ? (
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0', mb: 3 }}>
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <DocumentScanner sx={{ color: '#1565c0' }} />
                  <Typography variant="h6" fontWeight={700}>Extracted Fields</Typography>
                  <Chip label="OCR" size="small" sx={{ backgroundColor: '#e3f2fd', color: '#1565c0', fontWeight: 600, ml: 'auto' }} />
                </Box>
                <Divider sx={{ mb: 2 }} />
                <Table size="small">
                  <TableBody>
                    <FieldRow label="Owner Name" value={fields.owner_name} />
                    <FieldRow label="Property Address" value={fields.property_address} />
                    <FieldRow label="Registration Number" value={fields.registration_number} />
                    <FieldRow label="Survey Number" value={fields.survey_number} />
                    <FieldRow label="Registration Date" value={fields.registration_date} />
                    <FieldRow label="Property Area" value={fields.property_area} />
                    <FieldRow label="Authority Name" value={fields.authority_name} />
                  </TableBody>
                </Table>

                {doc.ocr_result?.raw_text && (
                  <Box mt={3}>
                    <Typography variant="subtitle2" fontWeight={700} color="#555" mb={1}>Raw Extracted Text</Typography>
                    <Box sx={{
                      p: 2, backgroundColor: '#f8f9fa', borderRadius: 2,
                      maxHeight: 200, overflow: 'auto',
                      fontFamily: 'monospace', fontSize: 12, whiteSpace: 'pre-wrap',
                      border: '1px solid #e0e0e0'
                    }}>
                      {doc.ocr_result.raw_text || 'No text extracted'}
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '2px dashed #e0e0e0', textAlign: 'center' }}>
              <CardContent sx={{ p: 5 }}>
                <DocumentScanner sx={{ fontSize: 64, color: '#e0e0e0', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" fontWeight={600}>
                  OCR Extraction Pending
                </Typography>
                <Typography variant="body2" color="text.secondary" mt={1}>
                  Click "Extract Text (OCR)" to analyze this document
                </Typography>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default DocumentDetail;
