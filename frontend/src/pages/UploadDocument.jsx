import React, { useState, useCallback } from 'react';
import {
  Box, Card, CardContent, Typography, Button, MenuItem,
  Select, FormControl, InputLabel, LinearProgress, Alert,
  Stepper, Step, StepLabel, CircularProgress, Chip
} from '@mui/material';
import { useDropzone } from 'react-dropzone';
import { CloudUpload, CheckCircle, InsertDriveFile, Close } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { documentsAPI } from '../api/services';

const DOCUMENT_TYPES = [
  'Sale Deed', 'Title Deed', 'Encumbrance Certificate',
  'Tax Receipt', 'Khata Certificate',
  'Property Registration Document', 'Land Ownership Certificate'
];

const steps = ['Select File', 'Choose Type', 'Upload'];

const UploadDocument = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [docType, setDocType] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const [activeStep, setActiveStep] = useState(0);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      setError('Invalid file type. Please upload PDF, JPG, or PNG.');
      return;
    }
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setError('');
      setActiveStep(1);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
    },
    maxSize: 50 * 1024 * 1024,
    multiple: false,
  });

  const handleUpload = async () => {
    if (!file || !docType) return;
    setUploading(true);
    setError('');
    setProgress(0);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', docType);

    try {
      // Fake progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 15, 90));
      }, 300);

      const res = await documentsAPI.upload(formData);
      clearInterval(progressInterval);
      setProgress(100);
      setSuccess(res.data.document);
      setActiveStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Box sx={{ maxWidth: 680, mx: 'auto' }}>
      <Typography variant="h5" fontWeight={700} color="#1a237e" mb={1}>
        Upload Property Document
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Upload your property documents for AI-powered verification analysis
      </Typography>

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success ? (
        <Card sx={{ borderRadius: 3, border: '2px solid #2e7d32', boxShadow: '0 4px 20px rgba(46,125,50,0.1)' }}>
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            <CheckCircle sx={{ fontSize: 64, color: '#2e7d32', mb: 2 }} />
            <Typography variant="h6" fontWeight={700} color="#2e7d32">Upload Successful!</Typography>
            <Typography variant="body2" color="text.secondary" mt={1} mb={3}>
              <strong>{success.document_name}</strong> has been uploaded and is ready for verification.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                id="upload-view-btn"
                variant="contained"
                onClick={() => navigate(`/documents/${success.id}`)}
                sx={{ background: 'linear-gradient(135deg, #1a237e, #1565c0)', borderRadius: 2 }}
              >
                View Document
              </Button>
              <Button
                id="upload-another-btn"
                variant="outlined"
                onClick={() => { setFile(null); setDocType(''); setSuccess(null); setActiveStep(0); setProgress(0); }}
                sx={{ borderRadius: 2, borderColor: '#1a237e', color: '#1a237e' }}
              >
                Upload Another
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
          <CardContent sx={{ p: 3 }}>
            {/* Drop Zone */}
            <Box
              {...getRootProps()}
              id="upload-dropzone"
              sx={{
                border: `2px dashed ${isDragActive ? '#1a237e' : file ? '#2e7d32' : '#d0d0d0'}`,
                borderRadius: 3,
                p: 4, mb: 3, textAlign: 'center', cursor: 'pointer',
                backgroundColor: isDragActive ? 'rgba(26,35,126,0.04)' : file ? 'rgba(46,125,50,0.04)' : '#fafafa',
                transition: 'all 0.2s',
                '&:hover': { borderColor: '#1a237e', backgroundColor: 'rgba(26,35,126,0.04)' }
              }}
            >
              <input {...getInputProps()} id="upload-file-input" />

              {file ? (
                <Box>
                  <InsertDriveFile sx={{ fontSize: 48, color: '#2e7d32', mb: 1 }} />
                  <Typography variant="subtitle1" fontWeight={700} color="#2e7d32">{file.name}</Typography>
                  <Typography variant="body2" color="text.secondary" mt={0.5}>
                    {formatSize(file.size)} • {file.type || 'Unknown type'}
                  </Typography>
                  <Button
                    id="upload-remove-btn"
                    size="small" startIcon={<Close />}
                    onClick={(e) => { e.stopPropagation(); setFile(null); setActiveStep(0); }}
                    sx={{ mt: 1.5, color: '#c62828' }}
                  >
                    Remove
                  </Button>
                </Box>
              ) : (
                <Box>
                  <CloudUpload sx={{ fontSize: 56, color: isDragActive ? '#1a237e' : '#bdbdbd', mb: 1.5 }} />
                  <Typography variant="h6" fontWeight={600} color={isDragActive ? '#1a237e' : 'text.secondary'}>
                    {isDragActive ? 'Drop your file here' : 'Drag & drop your document'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mt={0.5}>
                    or click to browse files
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', mt: 2, flexWrap: 'wrap' }}>
                    {['PDF', 'JPG', 'PNG'].map((f) => (
                      <Chip key={f} label={f} size="small" sx={{ backgroundColor: '#e8eaf6', color: '#1a237e', fontWeight: 600 }} />
                    ))}
                  </Box>
                  <Typography variant="caption" color="text.disabled" display="block" mt={1}>
                    Maximum file size: 50 MB
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Document Type */}
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel id="doc-type-label">Document Type *</InputLabel>
              <Select
                labelId="doc-type-label"
                id="upload-doc-type"
                value={docType}
                label="Document Type *"
                onChange={(e) => { setDocType(e.target.value); if (file) setActiveStep(2); }}
                sx={{ borderRadius: 2 }}
              >
                {DOCUMENT_TYPES.map((type) => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
            </FormControl>

            {uploading && (
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">Uploading...</Typography>
                  <Typography variant="caption" fontWeight={600}>{progress}%</Typography>
                </Box>
                <LinearProgress
                  variant="determinate" value={progress}
                  sx={{ borderRadius: 1, height: 6, backgroundColor: '#e8eaf6', '& .MuiLinearProgress-bar': { backgroundColor: '#1a237e' } }}
                />
              </Box>
            )}

            <Button
              id="upload-submit-btn"
              fullWidth variant="contained"
              onClick={handleUpload}
              disabled={!file || !docType || uploading}
              startIcon={uploading ? <CircularProgress size={18} sx={{ color: 'white' }} /> : <CloudUpload />}
              sx={{
                py: 1.5, borderRadius: 2,
                background: 'linear-gradient(135deg, #1a237e, #1565c0)',
                fontWeight: 700, fontSize: 16,
                '&:disabled': { background: '#e0e0e0' }
              }}
            >
              {uploading ? 'Uploading...' : 'Upload Document'}
            </Button>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default UploadDocument;
