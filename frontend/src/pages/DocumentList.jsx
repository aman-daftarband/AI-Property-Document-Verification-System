import React, { useEffect, useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, TextField, InputAdornment,
  Select, MenuItem, FormControl, InputLabel, CircularProgress,
  Pagination, Alert, Button, Chip
} from '@mui/material';
import { Search, CloudUpload, Description } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { documentsAPI } from '../api/services';
import DocumentCard from '../components/DocumentCard';

const DOCUMENT_TYPES = [
  '', 'Sale Deed', 'Title Deed', 'Encumbrance Certificate',
  'Tax Receipt', 'Khata Certificate', 'Property Registration Document', 'Land Ownership Certificate'
];
const STATUSES = ['', 'pending', 'processing', 'extracted', 'verified', 'needs_review', 'rejected'];

const DocumentList = () => {
  const navigate = useNavigate();
  const [docs, setDocs] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [docType, setDocType] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteError, setDeleteError] = useState('');

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const res = await documentsAPI.list({ page, per_page: 9, search, type: docType, status });
      setDocs(res.data.documents);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDocs(); }, [page, docType, status]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => { setPage(1); fetchDocs(); }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    try {
      await documentsAPI.delete(id);
      fetchDocs();
    } catch (err) {
      setDeleteError(err.response?.data?.error || 'Failed to delete document');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700} color="#1a237e">My Documents</Typography>
          <Typography variant="body2" color="text.secondary">
            {total} document{total !== 1 ? 's' : ''} found
          </Typography>
        </Box>
        <Button
          id="doclist-upload-btn"
          variant="contained" startIcon={<CloudUpload />}
          onClick={() => navigate('/upload')}
          sx={{ background: 'linear-gradient(135deg, #1a237e, #1565c0)', borderRadius: 2, fontWeight: 600 }}
        >
          Upload New
        </Button>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid #f0f0f0' }}>
        <CardContent sx={{ p: 2 }}>
          <Grid container spacing={2} sx={{ alignItems: 'center' }}>
            <Grid size={{ xs: 12, sm: 5 }}>
              <TextField
                fullWidth id="doclist-search"
                placeholder="Search documents..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: <InputAdornment position="start"><Search sx={{ color: '#888' }} /></InputAdornment>
                  }
                }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 3.5 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Document Type</InputLabel>
                <Select
                  id="doclist-type-filter"
                  value={docType} label="Document Type"
                  onChange={(e) => { setDocType(e.target.value); setPage(1); }}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="">All Types</MenuItem>
                  {DOCUMENT_TYPES.filter(Boolean).map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6, sm: 3.5 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  id="doclist-status-filter"
                  value={status} label="Status"
                  onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                  sx={{ borderRadius: 2 }}
                >
                  {STATUSES.map((s) => <MenuItem key={s} value={s}>{s || 'All Status'}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {deleteError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setDeleteError('')}>{deleteError}</Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', pt: 6 }}>
          <CircularProgress sx={{ color: '#1a237e' }} />
        </Box>
      ) : docs.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Description sx={{ fontSize: 80, color: '#e0e0e0', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" fontWeight={600}>No documents found</Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            {search || docType || status ? 'Try adjusting your filters' : 'Upload your first document to get started'}
          </Typography>
          {!search && !docType && !status && (
            <Button
              id="doclist-upload-first-btn"
              variant="contained" startIcon={<CloudUpload />}
              onClick={() => navigate('/upload')}
              sx={{ background: 'linear-gradient(135deg, #1a237e, #1565c0)', borderRadius: 2 }}
            >
              Upload Document
            </Button>
          )}
        </Box>
      ) : (
        <>
          <Grid container spacing={2.5}>
            {docs.map((doc) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={doc.id}>
                <DocumentCard document={doc} onDelete={handleDelete} />
              </Grid>
            ))}
          </Grid>

          {pages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={pages} page={page}
                onChange={(_, val) => setPage(val)}
                color="primary"
                sx={{ '& .MuiPaginationItem-root': { borderRadius: 2 } }}
              />
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default DocumentList;
