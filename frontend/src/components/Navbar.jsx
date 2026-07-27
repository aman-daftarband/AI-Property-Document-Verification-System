import React, { useState } from 'react';
import {
  AppBar, Toolbar, Typography, IconButton, Avatar,
  Menu, MenuItem, Box, Tooltip, Chip, Badge
} from '@mui/material';
import {
  Menu as MenuIcon,
  AccountCircle,
  Logout,
  Dashboard,
  Notifications
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleColors = {
  admin: '#c62828',
  officer: '#1565c0',
  user: '#2e7d32',
};

const Navbar = ({ onMenuToggle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/login');
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        background: 'linear-gradient(135deg, #1a237e 0%, #283593 100%)',
        boxShadow: '0 2px 20px rgba(26,35,126,0.3)',
      }}
    >
      <Toolbar sx={{ gap: 1 }}>
        <IconButton
          color="inherit"
          edge="start"
          onClick={onMenuToggle}
          sx={{ mr: 1 }}
          id="nav-menu-toggle"
        >
          <MenuIcon />
        </IconButton>

        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexGrow: 1 }}>
          <Box
            sx={{
              width: 36, height: 36, borderRadius: '8px',
              background: 'linear-gradient(135deg, #ff8f00, #ffa000)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '18px', fontWeight: 'bold', color: 'white',
            }}
          >
            🏛
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1, letterSpacing: 0.5 }}>
              PropDoc Verify
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.7, lineHeight: 1 }}>
              AI Property Verification Portal
            </Typography>
          </Box>
        </Box>

        {/* Notifications */}
        <Tooltip title="Notifications">
          <IconButton color="inherit" id="nav-notifications">
            <Badge badgeContent={0} color="error">
              <Notifications />
            </Badge>
          </IconButton>
        </Tooltip>

        {/* User menu */}
        {user && (
          <>
            <Chip
              label={user.role.toUpperCase()}
              size="small"
              sx={{
                backgroundColor: roleColors[user.role] || '#555',
                color: 'white',
                fontWeight: 700,
                fontSize: '10px',
                display: { xs: 'none', sm: 'flex' }
              }}
            />
            <Tooltip title={user.name}>
              <IconButton onClick={handleMenuOpen} id="nav-user-menu" sx={{ p: 0.5 }}>
                <Avatar
                  sx={{
                    width: 36, height: 36,
                    backgroundColor: roleColors[user.role] || '#1a237e',
                    fontSize: '14px', fontWeight: 700
                  }}
                >
                  {user.name?.charAt(0).toUpperCase()}
                </Avatar>
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              PaperProps={{
                sx: { mt: 1.5, minWidth: 200, borderRadius: 2, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }
              }}
            >
              <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid #f0f0f0' }}>
                <Typography variant="subtitle2" fontWeight={700}>{user.name}</Typography>
                <Typography variant="caption" color="text.secondary">{user.email}</Typography>
              </Box>
              <MenuItem onClick={() => { handleMenuClose(); navigate('/dashboard'); }} id="nav-goto-dashboard">
                <Dashboard fontSize="small" sx={{ mr: 1.5, color: '#1a237e' }} />
                Dashboard
              </MenuItem>
              <MenuItem onClick={handleLogout} id="nav-logout" sx={{ color: 'error.main' }}>
                <Logout fontSize="small" sx={{ mr: 1.5 }} />
                Logout
              </MenuItem>
            </Menu>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
