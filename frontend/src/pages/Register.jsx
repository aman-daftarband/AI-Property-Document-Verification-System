import React, { useState } from 'react';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  InputAdornment, IconButton, Alert, Link, CircularProgress
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, Person, AccountBalance } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const password = watch('password');

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      await registerUser(data.name, data.email, data.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1a237e 0%, #283593 40%, #1565c0 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2,
      position: 'relative', overflow: 'hidden',
    }}>
      {[...Array(6)].map((_, i) => (
        <Box key={i} sx={{
          position: 'absolute', borderRadius: '50%',
          background: 'rgba(255,255,255,0.03)',
          width: 100 + i * 80, height: 100 + i * 80,
          top: `${10 + i * 12}%`, right: `${5 + i * 15}%`,
        }} />
      ))}

      <Card sx={{
        width: '100%', maxWidth: 440,
        borderRadius: 4, boxShadow: '0 24px 80px rgba(0,0,0,0.3)',
        position: 'relative', zIndex: 1,
      }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box sx={{
              width: 72, height: 72, borderRadius: '20px',
              background: 'linear-gradient(135deg, #1a237e, #1565c0)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              mx: 'auto', mb: 2, boxShadow: '0 8px 24px rgba(26,35,126,0.3)',
            }}>
              <AccountBalance sx={{ color: 'white', fontSize: 36 }} />
            </Box>
            <Typography variant="h5" fontWeight={700} color="#1a237e">Create Account</Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Join PropDoc Verify Portal
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} id="register-form">
            <TextField
              fullWidth id="register-name" label="Full Name" margin="normal"
              slotProps={{
                input: { startAdornment: <InputAdornment position="start"><Person sx={{ color: '#888' }} /></InputAdornment> }
              }}
              {...register('name', { required: 'Full name is required', minLength: { value: 2, message: 'Name too short' } })}
              error={!!errors.name} helperText={errors.name?.message}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
            <TextField
              fullWidth id="register-email" label="Email Address" type="email" margin="normal"
              slotProps={{
                input: { startAdornment: <InputAdornment position="start"><Email sx={{ color: '#888' }} /></InputAdornment> }
              }}
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email address' }
              })}
              error={!!errors.email} helperText={errors.email?.message}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
            <TextField
              fullWidth id="register-password" label="Password"
              type={showPass ? 'text' : 'password'} margin="normal"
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
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'At least 6 characters required' }
              })}
              error={!!errors.password} helperText={errors.password?.message}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
            <TextField
              fullWidth id="register-confirm-password" label="Confirm Password"
              type="password" margin="normal"
              slotProps={{
                input: { startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#888' }} /></InputAdornment> }
              }}
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (val) => val === password || 'Passwords do not match'
              })}
              error={!!errors.confirmPassword} helperText={errors.confirmPassword?.message}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />

            <Button
              type="submit" id="register-submit" fullWidth variant="contained"
              disabled={loading}
              sx={{
                mt: 3, mb: 2, py: 1.5, borderRadius: 2,
                background: 'linear-gradient(135deg, #1a237e, #1565c0)',
                fontWeight: 700, fontSize: 16,
                boxShadow: '0 4px 16px rgba(26,35,126,0.3)',
              }}
            >
              {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : 'Create Account'}
            </Button>
          </form>

          <Typography variant="body2" sx={{ textAlign: 'center' }} color="text.secondary">
            Already have an account?{' '}
            <Link component={RouterLink} to="/login" fontWeight={600} color="#1a237e">
              Sign in
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Register;
