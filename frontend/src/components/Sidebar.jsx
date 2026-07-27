import React from 'react';
import {
  Drawer, List, ListItem, ListItemButton, ListItemIcon,
  ListItemText, Divider, Box, Typography, Collapse
} from '@mui/material';
import {
  Dashboard, CloudUpload, Description, VerifiedUser,
  Assessment, AdminPanelSettings, People, FolderOpen,
  ExpandLess, ExpandMore
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DRAWER_WIDTH = 260;

const navItems = [
  { label: 'Dashboard', icon: <Dashboard />, path: '/dashboard', roles: ['user', 'officer', 'admin'] },
  { label: 'Upload Document', icon: <CloudUpload />, path: '/upload', roles: ['user', 'officer', 'admin'] },
  { label: 'My Documents', icon: <FolderOpen />, path: '/documents', roles: ['user', 'officer', 'admin'] },
  { label: 'Verification History', icon: <VerifiedUser />, path: '/history', roles: ['user', 'officer', 'admin'] },
  { label: 'Reports', icon: <Assessment />, path: '/reports', roles: ['user', 'officer', 'admin'] },
];

const adminItems = [
  { label: 'Admin Dashboard', icon: <AdminPanelSettings />, path: '/admin', roles: ['admin', 'officer'] },
  { label: 'User Management', icon: <People />, path: '/admin/users', roles: ['admin'] },
  { label: 'All Documents', icon: <Description />, path: '/admin/documents', roles: ['admin', 'officer'] },
];

const NavItem = ({ item, isActive, onClick }) => (
  <ListItem disablePadding sx={{ mb: 0.5 }}>
    <ListItemButton
      id={`sidebar-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
      onClick={() => onClick(item.path)}
      sx={{
        borderRadius: 2,
        mx: 1,
        backgroundColor: isActive ? 'rgba(26,35,126,0.1)' : 'transparent',
        color: isActive ? '#1a237e' : '#555',
        '&:hover': { backgroundColor: 'rgba(26,35,126,0.07)' },
        transition: 'all 0.2s',
      }}
    >
      <ListItemIcon sx={{ minWidth: 40, color: isActive ? '#1a237e' : '#888' }}>
        {item.icon}
      </ListItemIcon>
      <ListItemText
        primary={item.label}
        slotProps={{ primary: { style: { fontSize: 14, fontWeight: isActive ? 700 : 400 } } }}
      />
      {isActive && (
        <Box sx={{
          width: 4, height: 20, backgroundColor: '#1a237e',
          borderRadius: 2, position: 'absolute', right: 8
        }} />
      )}
    </ListItemButton>
  </ListItem>
);

const Sidebar = ({ open, variant = 'permanent' }) => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const filteredNav = navItems.filter(item =>
    item.roles.includes(user?.role)
  );
  const filteredAdmin = adminItems.filter(item =>
    item.roles.includes(user?.role)
  );

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', pt: 1 }}>
      {/* Brand spacer */}
      <Box sx={{ height: 64 }} />

      {/* Main nav */}
      <Box sx={{ flexGrow: 1, overflow: 'auto', py: 1 }}>
        <Typography variant="overline" sx={{ px: 3, color: '#999', fontSize: 10, letterSpacing: 1.5 }}>
          Main Menu
        </Typography>
        <List dense sx={{ mt: 0.5 }}>
          {filteredNav.map((item) => (
            <NavItem
              key={item.path}
              item={item}
              isActive={location.pathname === item.path}
              onClick={navigate}
            />
          ))}
        </List>

        {filteredAdmin.length > 0 && (
          <>
            <Divider sx={{ my: 2, mx: 2 }} />
            <Typography variant="overline" sx={{ px: 3, color: '#999', fontSize: 10, letterSpacing: 1.5 }}>
              Administration
            </Typography>
            <List dense sx={{ mt: 0.5 }}>
              {filteredAdmin.map((item) => (
                <NavItem
                  key={item.path}
                  item={item}
                  isActive={location.pathname === item.path}
                  onClick={navigate}
                />
              ))}
            </List>
          </>
        )}
      </Box>

      {/* Footer */}
      <Box sx={{ p: 2, borderTop: '1px solid #f0f0f0' }}>
        <Typography variant="caption" color="text.disabled" display="block" sx={{ textAlign: 'center' }}>
          PropDoc Verify v1.0
        </Typography>
        <Typography variant="caption" color="text.disabled" display="block" sx={{ textAlign: 'center' }}>
          AI-Powered Verification System
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Drawer
      variant={variant}
      open={open}
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          border: 'none',
          boxShadow: '2px 0 12px rgba(0,0,0,0.05)',
          backgroundColor: '#fff',
        },
      }}
    >
      {drawer}
    </Drawer>
  );
};

export { DRAWER_WIDTH };
export default Sidebar;
