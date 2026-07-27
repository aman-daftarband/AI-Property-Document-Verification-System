import React, { useState } from 'react';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  InputAdornment, IconButton, Alert, Divider, Link, CircularProgress
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, AccountBalance } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      const user = await login(data.email, data.password);
      if (user.role === 'admin' || user.role === 'officer') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1a237e 0%, #283593 40%, #1565c0 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      p: 2,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background decoration */}
      {[...Array(6)].map((_, i) => (
        <Box key={i} sx={{
          position: 'absolute',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.03)',
          width: 100 + i * 80,
          height: 100 + i * 80,
          top: `${10 + i * 12}%`,
          left: `${5 + i * 15}%`,
        }} />
      ))}

      <Card sx={{
        width: '100%', maxWidth: 440,
        borderRadius: 4,
        boxShadow: '0 24px 80px rgba(0,0,0,0.3)',
        overflow: 'visible',
        position: 'relative',
        zIndex: 1,
      }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          {/* Header */}
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box sx={{
              width: 72, height: 72,
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #1a237e, #1565c0)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              mx: 'auto', mb: 2,
              boxShadow: '0 8px 24px rgba(26,35,126,0.3)',
            }}>
              <AccountBalance sx={{ color: 'white', fontSize: 36 }} />
            </Box>
            <Typography variant="h5" fontWeight={700} color="#1a237e">
              PropDoc Verify
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              AI Property Document Verification System
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} id="login-form">
            <TextField
              fullWidth
              id="login-email"
              label="Email Address"
              type="email"
              margin="normal"
              autoComplete="email"
              slotProps={{
                input: {
                  startAdornment: <InputAdornment position="start"><Email sx={{ color: '#888' }} /></InputAdornment>
                }
              }}
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' }
              })}
              error={!!errors.email}
              helperText={errors.email?.message}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />

            <TextField
              fullWidth
              id="login-password"
              label="Password"
              type={showPass ? 'text' : 'password'}
              margin="normal"
              autoComplete="current-password"
              slotProps={{
                input: {
                  startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#888' }} /></InputAdornment>,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPass(!showPass)} edge="end">
                        {showPass ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
              {...register('password', { required: 'Password is required' })}
              error={!!errors.password}
              helperText={errors.password?.message}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />

            <Button
              type="submit"
              id="login-submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                mt: 3, mb: 2, py: 1.5, borderRadius: 2,
                background: 'linear-gradient(135deg, #1a237e, #1565c0)',
                fontWeight: 700, fontSize: 16,
                boxShadow: '0 4px 16px rgba(26,35,126,0.3)',
                '&:hover': { boxShadow: '0 6px 20px rgba(26,35,126,0.4)' }
              }}
            >
              {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : 'Sign In'}
            </Button>
          </form>

          <Divider sx={{ my: 2 }}><Typography variant="caption" color="text.secondary">Demo Credentials</Typography></Divider>

          <Box sx={{ background: '#f8f9fa', borderRadius: 2, p: 1.5, mb: 2 }}>
            <Typography variant="caption" display="block" color="text.secondary" fontWeight={600}>
              Admin: admin@propdoc.gov.in / Admin@123
            </Typography>
            <Typography variant="caption" display="block" color="text.secondary">
              Officer: officer@propdoc.gov.in / Officer@123
            </Typography>
          </Box>

          <Typography variant="body2" sx={{ textAlign: 'center' }} color="text.secondary">
            Don't have an account?{' '}
            <Link component={RouterLink} to="/register" fontWeight={600} color="#1a237e">
              Register here
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Login;
