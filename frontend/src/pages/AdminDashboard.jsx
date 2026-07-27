import React, { useEffect, useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, CircularProgress,
  Alert, Avatar, Divider, Chip
} from '@mui/material';
import {
  People, Description, VerifiedUser, Warning,
  TrendingUp, Pending, CheckCircle, Cancel, RateReview
} from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend, ResponsiveContainer
} from 'recharts';
import { adminAPI } from '../api/services';

const PIE_COLORS = ['#1a237e', '#2e7d32', '#f57f17', '#c62828', '#7b1fa2', '#0277bd', '#558b2f'];

const StatCard = ({ title, value, icon, color, subtitle }) => (
  <Card sx={{
    borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0',
    transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-2px)' }
  }}>
    <CardContent sx={{ p: 2.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ color, lineHeight: 1 }}>{value}</Typography>
          <Typography variant="body2" fontWeight={600} mt={0.5}>{title}</Typography>
          {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
        </Box>
        <Avatar sx={{ backgroundColor: `${color}18`, width: 52, height: 52 }}>
          {React.cloneElement(icon, { sx: { color, fontSize: 26 } })}
        </Avatar>
      </Box>
    </CardContent>
  </Card>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await adminAPI.getStats();
        setStats(res.data.stats);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load admin statistics');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress sx={{ color: '#1a237e' }} /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!stats) return null;

  const statusData = [
    { name: 'Verified', value: stats.verified || 0, color: '#2e7d32' },
    { name: 'Needs Review', value: stats.needs_review || 0, color: '#f57f17' },
    { name: 'Rejected', value: stats.rejected || 0, color: '#c62828' },
    { name: 'Pending', value: stats.pending_verifications || 0, color: '#1a237e' },
  ].filter(d => d.value > 0);

  const docTypeData = (stats.document_types || []).map(t => ({
    name: t.type.length > 15 ? t.type.slice(0, 15) + '…' : t.type,
    count: t.count
  }));

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700} color="#1a237e">Admin Dashboard</Typography>
        <Typography variant="body2" color="text.secondary">
          System-wide overview and analytics
        </Typography>
      </Box>

      {/* Alert for fraud */}
      {stats.fraud_alerts > 0 && (
        <Alert
          severity="error"
          icon={<Warning />}
          sx={{ mb: 3, borderRadius: 2, fontWeight: 600 }}
        >
          {stats.fraud_alerts} document{stats.fraud_alerts > 1 ? 's' : ''} flagged with high fraud risk — immediate review required!
        </Alert>
      )}

      {/* Stat Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <StatCard title="Total Users" value={stats.total_users} icon={<People />} color="#1a237e" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <StatCard title="Total Documents" value={stats.total_documents} icon={<Description />} color="#1565c0" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <StatCard title="Pending Review" value={stats.pending_verifications} icon={<Pending />} color="#f57c00" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <StatCard title="Verified" value={stats.verified} icon={<CheckCircle />} color="#2e7d32" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <StatCard title="Needs Review" value={stats.needs_review} icon={<RateReview />} color="#7b1fa2" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <StatCard title="Fraud Alerts" value={stats.fraud_alerts} icon={<Warning />} color="#c62828" subtitle="High risk" />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        {/* Verification Status Pie */}
        {statusData.length > 0 && (
          <Grid size={{ xs: 12, md: 5 }}>
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>Verification Status Distribution</Typography>
                <Divider sx={{ mb: 2 }} />
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={statusData} cx="50%" cy="50%"
                      outerRadius={90} dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                      labelLine={false}
                    >
                      {statusData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Document Types Bar Chart */}
        {docTypeData.length > 0 && (
          <Grid size={{ xs: 12, md: 7 }}>
            <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>Documents by Type</Typography>
                <Divider sx={{ mb: 2 }} />
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={docTypeData} margin={{ top: 5, right: 20, bottom: 40, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" angle={-30} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#1a237e" radius={[4, 4, 0, 0]} name="Documents" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Summary Card */}
        <Grid size={{ xs: 12 }}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" fontWeight={700} mb={2}>System Summary</Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={3}>
                {[
                  { label: 'Total documents uploaded in last 30 days', value: stats.recent_uploads, color: '#1a237e' },
                  { label: 'Overall verification rate', value: stats.total_documents > 0 ? `${Math.round((stats.verified / stats.total_documents) * 100)}%` : '0%', color: '#2e7d32' },
                  { label: 'Documents needing attention', value: (stats.pending_verifications || 0) + (stats.needs_review || 0), color: '#f57c00' },
                ].map(({ label, value, color }) => (
                  <Grid size={{ xs: 12, sm: 4 }} key={label}>
                    <Box sx={{ textAlign: 'center', p: 2, backgroundColor: '#f8f9fa', borderRadius: 2 }}>
                      <Typography variant="h4" fontWeight={800} sx={{ color }}>{value}</Typography>
                      <Typography variant="body2" color="text.secondary" mt={0.5}>{label}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboard;
