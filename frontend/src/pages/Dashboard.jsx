import React, { useEffect, useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, CircularProgress,
  Avatar, Chip, LinearProgress, Button, Divider, Alert
} from '@mui/material';
import {
  CloudUpload, VerifiedUser, Description, Warning,
  TrendingUp, Schedule, Shield, ListAlt
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axios';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const StatCard = ({ title, value, icon, color, subtitle }) => (
  <Card sx={{
    borderRadius: 3, 
    boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
    border: '1px solid #f2f2f2',
    transition: 'transform 0.2s',
    '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }
  }}>
    <CardContent sx={{ p: 2.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ color, lineHeight: 1.1 }}>{value}</Typography>
          <Typography variant="body2" fontWeight={600} color="text.secondary" mt={0.5}>{title}</Typography>
          {subtitle && <Typography variant="caption" color="text.disabled">{subtitle}</Typography>}
        </Box>
        <Avatar sx={{ backgroundColor: `${color}12`, width: 48, height: 48 }}>
          {React.cloneElement(icon, { sx: { color, fontSize: 24 } })}
        </Avatar>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total_verified: 0,
    low_risk_count: 0,
    med_risk_count: 0,
    high_risk_count: 0,
    avg_confidence: 0,
    avg_processing_time: 0,
    trend: [],
    risk_distribution: [],
    recent_verifications: []
  });

  const fetchDashboardStats = async () => {
    try {
      const res = await axiosInstance.get('/verify/dashboard/stats');
      setStats(res.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch dashboard metrics.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', pt: 12 }}>
      <CircularProgress size={45} sx={{ color: '#1a237e' }} />
    </Box>
  );

  return (
    <Box>
      {/* Welcome Banner */}
      <Card sx={{
        mb: 3, 
        borderRadius: 3,
        background: 'linear-gradient(135deg, #1a237e 0%, #1565c0 100%)',
        color: 'white', 
        boxShadow: '0 6px 25px rgba(26,35,126,0.25)'
      }}>
        <CardContent sx={{ p: 3.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h5" fontWeight={700}>{getTimeGreeting()}, {user?.name?.split(' ')[0]}! 👋</Typography>
              <Typography variant="body2" sx={{ opacity: 0.85, mt: 0.5 }}>
                AI-powered land registration deed audits, OCR text conditioning, and fuzzy record matching
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<CloudUpload />}
              onClick={() => navigate('/upload')}
              sx={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                backdropFilter: 'blur(10px)',
                color: 'white', 
                borderRadius: 2,
                border: '1px solid rgba(255,255,255,0.3)',
                fontWeight: 600,
                textTransform: 'none',
                '&:hover': { backgroundColor: 'rgba(255,255,255,0.3)' }
              }}
            >
              Upload Document
            </Button>
          </Box>
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* KPI Cards Grid */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard title="Total Audited" value={stats.total_verified} icon={<Description />} color="#1a237e" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard title="Verified Deeds" value={stats.low_risk_count} icon={<Shield />} color="#2e7d32" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard title="High Risk Alerts" value={stats.high_risk_count} icon={<Warning />} color="#d32f2f" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard title="Avg Confidence" value={`${stats.avg_confidence}%`} icon={<TrendingUp />} color="#0288d1" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard title="Avg Speed" value={`${stats.avg_processing_time}ms`} icon={<Schedule />} color="#7b1fa2" />
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Verification Trend Chart */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #f2f2f2' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Verification Trend (Last 7 Days)
              </Typography>
              <Box sx={{ height: 280, width: '100%' }}>
                {stats.trend.length === 0 ? (
                  <Box sx={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <Typography color="text.secondary">No trend data available.</Typography>
                  </Box>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={stats.trend}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                      <XAxis dataKey="date" tickLine={false} axisLine={false} style={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} style={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="total" name="Total Run" stroke="#1a237e" strokeWidth={3} activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey="low" name="Low Risk" stroke="#2e7d32" strokeWidth={2} />
                      <Line type="monotone" dataKey="high" name="High Risk" stroke="#d32f2f" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Risk Distribution Chart */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #f2f2f2' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Risk Classification Share
              </Typography>
              <Box sx={{ height: 280, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                {stats.total_verified === 0 ? (
                  <Typography color="text.secondary">No risk data available.</Typography>
                ) : (
                  <>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={stats.risk_distribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {stats.risk_distribution.map((entry, idx) => (
                            <Cell key={`cell-${idx}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center', mt: 2 }}>
                      {stats.risk_distribution.map((item, idx) => (
                        <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: item.color }} />
                          <Typography variant="caption" fontWeight={600} color="text.secondary">
                            {item.name}: {item.value}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Verifications Table */}
      <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #f2f2f2' }}>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={700}>Recent Audit History</Typography>
            <Button
              size="small" 
              variant="outlined"
              onClick={() => navigate('/history')}
              sx={{ borderRadius: 2 }}
            >
              Full History
            </Button>
          </Box>
          <Divider />

          {stats.recent_verifications.length === 0 ? (
            <Box sx={{ p: 5, textAlign: 'center' }}>
              <ListAlt sx={{ fontSize: 48, color: '#e0e0e0', mb: 2 }} />
              <Typography variant="subtitle1" color="text.secondary" fontWeight={600}>No audit records yet</Typography>
              <Typography variant="caption" color="text.disabled" display="block" mb={2}>
                Uploaded deeds will appear here after verification.
              </Typography>
            </Box>
          ) : (
            stats.recent_verifications.map((item, i) => (
              <Box key={item.id}>
                <Box
                  sx={{
                    p: 2, 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 2,
                    cursor: 'pointer',
                    '&:hover': { backgroundColor: '#fcfcfc' },
                    transition: 'background 0.15s'
                  }}
                  onClick={() => navigate(`/verification/${item.document_id}`)}
                >
                  <Avatar sx={{ backgroundColor: '#e8eaf6', width: 38, height: 38 }}>
                    <VerifiedUser sx={{ color: '#1a237e', fontSize: 18 }} />
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" fontWeight={600} noWrap>{item.document_name}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.document_type}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'right' }}>
                      <Typography variant="caption" display="block" fontWeight={700} color="text.primary">
                        Match Score: {item.confidence.toFixed(1)}%
                      </Typography>
                      <Typography variant="caption" color="text.disabled">
                        {new Date(item.verified_at).toLocaleDateString('en-IN')}
                      </Typography>
                    </Box>
                    <Chip 
                      label={item.risk_level} 
                      color={item.risk_level === 'LOW' ? 'success' : item.risk_level === 'MEDIUM' ? 'warning' : 'error'}
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                  </Box>
                </Box>
                {i < stats.recent_verifications.length - 1 && <Divider />}
              </Box>
            ))
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default Dashboard;
