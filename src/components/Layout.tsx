import { useEffect } from 'react';
import { Alert, Box, Container, Snackbar, Typography } from '@mui/material';
import { StorefrontRounded } from '@mui/icons-material';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';

export const Layout = () => {
  const userId = useAuthStore((state) => state.user?.id);
  const fetchCart = useCartStore((state) => state.fetchCart);
  const cartError = useCartStore((state) => state.error);
  const clearCartError = useCartStore((state) => state.clearError);

  // Load the user's cart from the server once they are logged in.
  useEffect(() => {
    if (userId) fetchCart();
  }, [userId, fetchCart]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        bgcolor: 'background.default',
      }}
    >
      <Navbar />
      <Container component="main" maxWidth="xl" sx={{ flexGrow: 1, py: 5, px: { xs: 2, md: 4 } }}>
        <Outlet />
      </Container>
      <Snackbar
        open={!!cartError}
        autoHideDuration={4000}
        onClose={clearCartError}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="error" onClose={clearCartError} variant="filled">
          {cartError}
        </Alert>
      </Snackbar>
      <Box
        component="footer"
        sx={{
          py: 3,
          px: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
          borderTop: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <StorefrontRounded sx={{ color: 'primary.main', fontSize: 20 }} />
        <Typography variant="body2" color="text.secondary">
          © {new Date().getFullYear()} Posh Shop. All rights reserved.
        </Typography>
      </Box>
    </Box>
  );
};
