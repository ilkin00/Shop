// import React, { useEffect } from 'react';
import { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Button,
  Paper,
  Divider,
  Link as MuiLink,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  ShoppingCart as CartIcon,
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { cartAPI } from '../api/cart';
import { formatPrice } from '../utils/formatters';

// API yanıtları için interface'ler
interface CartItem {
  id: string;
  quantity: number;
  unit_price: string;
  total_price: string;
  product: {
    id: string;
    name: string;
    slug: string;
    primary_image: string;
  };
  variation?: {
    name: string;
    value: string;
  };
}

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Fetch cart - DÜZELTİLDİ: React Query v4 syntax
  const {
    data: cart,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['cart'],
    queryFn: () => cartAPI.getCart().then(res => res.data),
    retry: 1,
  });

  // Update cart item mutation - DÜZELTİLDİ: React Query v4 syntax
  const updateMutation = useMutation({
    mutationFn: (data: any) => cartAPI.updateCartItem(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  // Remove item mutation - DÜZELTİLDİ: React Query v4 syntax
  const removeMutation = useMutation({
    mutationFn: (itemId: string) => cartAPI.removeCartItem(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  // Clear cart mutation - DÜZELTİLDİ: React Query v4 syntax
  const clearMutation = useMutation({
    mutationFn: () => cartAPI.clearCart(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  const items = cart?.items || [];
  const totalPrice = cart?.total_price || '0';

  const handleUpdateQuantity = (itemId: string, quantity: number) => {
    if (quantity < 1) {
      handleRemoveItem(itemId);
      return;
    }
    updateMutation.mutate({ item_id: itemId, quantity });
  };

  const handleRemoveItem = (itemId: string) => {
    removeMutation.mutate(itemId);
  };

  const handleClearCart = () => {
    if (window.confirm('Sepetinizi temizlemek istediğinize emin misiniz?')) {
      clearMutation.mutate();
    }
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      alert('Sepetiniz boş!');
      return;
    }
    navigate('/checkout');
  };

  const handleContinueShopping = () => {
    navigate('/products');
  };

  if (isLoading) {
    return (
      <Box sx={{ minHeight: '100vh' }}>
        <Header />
        <LoadingSpinner fullScreen />
        <Footer />
      </Box>
    );
  }

  if (error || !cart) {
    return (
      <Box sx={{ minHeight: '100vh' }}>
        <Header />
        <Container sx={{ py: 8, textAlign: 'center' }}>
          <CartIcon sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            Sepetiniz Boş
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Alışverişe devam etmek için ürün ekleyin
          </Typography>
          <Button
            variant="contained"
            component={Link}
            to="/products"
            sx={{
              background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
            }}
          >
            Alışverişe Başla
          </Button>
        </Container>
        <Footer />
      </Box>
    );
  }

  if (items.length === 0) {
    return (
      <Box sx={{ minHeight: '100vh' }}>
        <Header />
        <Container sx={{ py: 8, textAlign: 'center' }}>
          <CartIcon sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            Sepetiniz Boş
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Alışverişe devam etmek için ürün ekleyin
          </Typography>
          <Button
            variant="contained"
            onClick={handleContinueShopping}
            sx={{
              background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
            }}
          >
            Alışverişe Başla
          </Button>
        </Container>
        <Footer />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      
      <Container maxWidth="lg" sx={{ flexGrow: 1, py: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 4 }}>
          Sepetim ({items.length} ürün)
        </Typography>

        {/* Flexbox layout ile iki kolonlu tasarım */}
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', md: 'row' },
          gap: 4 
        }}>
          {/* Cart Items - Sol kolon (daha geniş) */}
          <Box sx={{ flex: { md: 2 } }}>
            <Paper elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Ürün</TableCell>
                      <TableCell align="center">Adet</TableCell>
                      <TableCell align="right">Fiyat</TableCell>
                      <TableCell align="right">Toplam</TableCell>
                      <TableCell align="center">İşlem</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Box
                              component="img"
                              src={item.product.primary_image}
                              alt={item.product.name}
                              sx={{ width: 60, height: 60, borderRadius: 1 }}
                            />
                            <Box>
                              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                <MuiLink
                                  component={Link}
                                  to={`/product/${item.product.slug || item.product.id}`}
                                  sx={{ textDecoration: 'none', color: 'inherit' }}
                                >
                                  {item.product.name}
                                </MuiLink>
                              </Typography>
                              {item.variation && (
                                <Typography variant="body2" color="text.secondary">
                                  {item.variation.name}: {item.variation.value}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                            <IconButton
                              size="small"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                              disabled={updateMutation.isPending}
                            >
                              <RemoveIcon fontSize="small" />
                            </IconButton>
                            <Typography>{item.quantity}</Typography>
                            <IconButton
                              size="small"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                              disabled={updateMutation.isPending}
                            >
                              <AddIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Typography>
                            {formatPrice(item.unit_price)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography sx={{ fontWeight: 600 }}>
                            {formatPrice(item.total_price)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            onClick={() => handleRemoveItem(item.id)}
                            sx={{ color: '#ff6b6b' }}
                            disabled={removeMutation.isPending}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Button
                  component={Link}
                  to="/products"
                  variant="outlined"
                >
                  Alışverişe Devam Et
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  onClick={handleClearCart}
                  disabled={clearMutation.isPending}
                >
                  Sepeti Temizle
                </Button>
              </Box>
            </Paper>
          </Box>

          {/* Order Summary - Sağ kolon (daha dar) */}
          <Box sx={{ 
            flex: { md: 1 },
            maxWidth: { md: '400px' }
          }}>
            <Paper
              elevation={0}
              sx={{
                border: '1px solid #e0e0e0',
                borderRadius: 2,
                p: 3,
                position: 'sticky',
                top: 20,
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Sipariş Özeti
              </Typography>

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography color="text.secondary">Ara Toplam</Typography>
                  <Typography>{formatPrice(totalPrice)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography color="text.secondary">Kargo</Typography>
                  <Typography color="success.main">Ücretsiz</Typography>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6">Toplam</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#2c3e50' }}>
                    {formatPrice(totalPrice)}
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                  KDV dahil
                </Typography>
              </Box>

              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={handleCheckout}
                sx={{
                  py: 1.5,
                  mb: 2,
                  background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #FF5252, #3DBDB4)',
                  },
                }}
              >
                Ödemeye Geç
              </Button>

              <Typography variant="body2" color="text.secondary" align="center">
                Güvenli ödeme ile alışveriş yapın
              </Typography>

              <Divider sx={{ my: 3 }} />

              {/* Payment Methods */}
              <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                Kabul Edilen Ödeme Yöntemleri
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Box>💳</Box>
                <Box>🏦</Box>
                <Box>📱</Box>
                <Box>🔗</Box>
              </Box>
            </Paper>
          </Box>
        </Box>
      </Container>

      <Footer />
    </Box>
  );
};

export default Cart;