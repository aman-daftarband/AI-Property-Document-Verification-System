import React from 'react';
import {
  Card, CardContent, CardActions, Typography,
  Box, IconButton, Tooltip, Divider
} from '@mui/material';
import {
  PictureAsPdf, Image, Delete, Visibility,
  VerifiedUser, DocumentScanner
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge';

const typeIcons = {
  'application/pdf': <PictureAsPdf sx={{ color: '#f44336', fontSize: 32 }} />,
  'image/jpeg': <Image sx={{ color: '#1976d2', fontSize: 32 }} />,
  'image/png': <Image sx={{ color: '#1976d2', fontSize: 32 }} />,
};

const formatFileSize = (bytes) => {
  if (!bytes) return 'N/A';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const DocumentCard = ({ document, onDelete }) => {
  const navigate = useNavigate();
  const icon = typeIcons[document.mime_type] || <DocumentScanner sx={{ fontSize: 32, color: '#666' }} />;

  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        transition: 'all 0.2s',
        '&:hover': { boxShadow: '0 6px 24px rgba(0,0,0,0.1)', transform: 'translateY(-2px)' },
        border: '1px solid #f0f0f0',
      }}
    >
      <CardContent sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
          <Box sx={{
            p: 1.5, borderRadius: 2,
            backgroundColor: '#f8f9fa',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            {icon}
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Tooltip title={document.document_name}>
              <Typography variant="subtitle2" fontWeight={700} noWrap>
                {document.document_name}
              </Typography>
            </Tooltip>
            <Typography variant="caption" color="text.secondary" display="block">
              {document.document_type}
            </Typography>
            <Box sx={{ mt: 1 }}>
              <StatusBadge status={document.status} />
            </Box>
          </Box>
        </Box>

        <Divider sx={{ my: 1.5 }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="caption" color="text.secondary">
            {formatFileSize(document.file_size)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {document.uploaded_at
              ? new Date(document.uploaded_at).toLocaleDateString('en-IN')
              : 'N/A'}
          </Typography>
        </Box>
      </CardContent>

      <CardActions sx={{ pt: 0, px: 2, pb: 1.5, gap: 0.5 }}>
        <Tooltip title="View Details">
          <IconButton
            id={`doc-view-${document.id}`}
            size="small"
            onClick={() => navigate(`/documents/${document.id}`)}
            sx={{ color: '#1a237e', '&:hover': { backgroundColor: 'rgba(26,35,126,0.08)' } }}
          >
            <Visibility fontSize="small" />
          </IconButton>
        </Tooltip>
        {document.has_verification && (
          <Tooltip title="View Verification">
            <IconButton
              id={`doc-verify-${document.id}`}
              size="small"
              onClick={() => navigate(`/verification/${document.id}`)}
              sx={{ color: '#2e7d32', '&:hover': { backgroundColor: 'rgba(46,125,50,0.08)' } }}
            >
              <VerifiedUser fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        <Box sx={{ flexGrow: 1 }} />
        {onDelete && (
          <Tooltip title="Delete">
            <IconButton
              id={`doc-delete-${document.id}`}
              size="small"
              onClick={() => onDelete(document.id)}
              sx={{ color: '#c62828', '&:hover': { backgroundColor: 'rgba(198,40,40,0.08)' } }}
            >
              <Delete fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </CardActions>
    </Card>
  );
};

export default DocumentCard;
