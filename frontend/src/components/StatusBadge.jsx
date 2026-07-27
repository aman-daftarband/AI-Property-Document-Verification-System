import React from 'react';
import { Chip } from '@mui/material';

const statusConfig = {
  pending: { label: 'Pending', color: 'default' },
  processing: { label: 'Processing', color: 'info' },
  extracted: { label: 'OCR Done', color: 'info' },
  verified: { label: 'Verified', color: 'success' },
  needs_review: { label: 'Needs Review', color: 'warning' },
  rejected: { label: 'Rejected', color: 'error' },
};

const StatusBadge = ({ status, size = 'small' }) => {
  const config = statusConfig[status] || { label: status, color: 'default' };
  return (
    <Chip
      label={config.label}
      color={config.color}
      size={size}
      sx={{ fontWeight: 600, textTransform: 'capitalize' }}
    />
  );
};

export default StatusBadge;
