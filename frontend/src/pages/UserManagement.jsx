import React, { useEffect, useState } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, InputAdornment,
  Button, Table, TableHead, TableBody, TableRow, TableCell,
  TableContainer, Chip, CircularProgress, Alert, Pagination,
  Select, MenuItem, FormControl, Avatar, Tooltip, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import { Search, Block, CheckCircle, PersonAdd } from '@mui/icons-material';
import { adminAPI } from '../api/services';

const roleColors = {
  admin: '#c62828',
  officer: '#1565c0',
  user: '#2e7d32',
};

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [roleDialog, setRoleDialog] = useState({ open: false, user: null, role: '' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getUsers({ page, per_page: 10, search });
      setUsers(res.data.users);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [page]);

  useEffect(() => {
    const timer = setTimeout(() => { setPage(1); fetchUsers(); }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const handleToggle = async (userId) => {
    try {
      const res = await adminAPI.toggleUser(userId);
      setSuccess(res.data.message);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update user');
    }
  };

  const handleRoleUpdate = async () => {
    try {
      const res = await adminAPI.updateRole(roleDialog.user.id, roleDialog.role);
      setSuccess('User role updated successfully');
      setRoleDialog({ open: false, user: null, role: '' });
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update role');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700} color="#1a237e">User Management</Typography>
          <Typography variant="body2" color="text.secondary">{total} user{total !== 1 ? 's' : ''} registered</Typography>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid #f0f0f0' }}>
        <CardContent sx={{ p: 2 }}>
          <TextField
            fullWidth id="user-search"
            placeholder="Search by name or email..."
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
        </CardContent>
      </Card>

      <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 6 }}>
            <CircularProgress sx={{ color: '#1a237e' }} />
          </Box>
        ) : (
          <TableContainer>
            <Table id="users-table">
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                  <TableCell sx={{ fontWeight: 700, color: '#555' }}>User</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#555' }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#555' }}>Role</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#555' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#555' }}>Joined</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#555' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ width: 34, height: 34, backgroundColor: `${roleColors[u.role]}22`, fontSize: 14, fontWeight: 700, color: roleColors[u.role] }}>
                          {u.name?.charAt(0).toUpperCase()}
                        </Avatar>
                        <Typography variant="body2" fontWeight={600}>{u.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">{u.email}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={u.role}
                        size="small"
                        sx={{ backgroundColor: `${roleColors[u.role]}18`, color: roleColors[u.role], fontWeight: 700, textTransform: 'capitalize' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={u.is_active ? 'Active' : 'Inactive'}
                        size="small"
                        color={u.is_active ? 'success' : 'default'}
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {u.created_at ? new Date(u.created_at).toLocaleDateString('en-IN') : 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title="Change Role">
                          <Button
                            id={`user-role-${u.id}`}
                            size="small" variant="outlined"
                            onClick={() => setRoleDialog({ open: true, user: u, role: u.role })}
                            sx={{ fontSize: 11, borderRadius: 1.5, borderColor: '#1a237e', color: '#1a237e', minWidth: 0, px: 1 }}
                          >
                            Role
                          </Button>
                        </Tooltip>
                        <Tooltip title={u.is_active ? 'Deactivate' : 'Activate'}>
                          <IconButton
                            id={`user-toggle-${u.id}`}
                            size="small"
                            onClick={() => handleToggle(u.id)}
                            sx={{ color: u.is_active ? '#c62828' : '#2e7d32' }}
                          >
                            {u.is_active ? <Block fontSize="small" /> : <CheckCircle fontSize="small" />}
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {pages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <Pagination count={pages} page={page} onChange={(_, val) => setPage(val)} color="primary" />
          </Box>
        )}
      </Card>

      {/* Role Dialog */}
      <Dialog open={roleDialog.open} onClose={() => setRoleDialog({ open: false, user: null, role: '' })} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight={700}>Change User Role</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Updating role for: <strong>{roleDialog.user?.name}</strong>
          </Typography>
          <FormControl fullWidth>
            <Select
              id="role-dialog-select"
              value={roleDialog.role}
              onChange={(e) => setRoleDialog((prev) => ({ ...prev, role: e.target.value }))}
              sx={{ borderRadius: 2 }}
            >
              <MenuItem value="user">User</MenuItem>
              <MenuItem value="officer">Verification Officer</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button id="role-cancel-btn" onClick={() => setRoleDialog({ open: false, user: null, role: '' })} sx={{ borderRadius: 2 }}>Cancel</Button>
          <Button
            id="role-save-btn"
            onClick={handleRoleUpdate}
            variant="contained"
            sx={{ background: 'linear-gradient(135deg, #1a237e, #1565c0)', borderRadius: 2, fontWeight: 600 }}
          >
            Update Role
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserManagement;
