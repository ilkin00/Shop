import React from 'react';
import {
  Drawer,
  Box,
  Typography,
  Button,
  Divider,
  IconButton,
  Stack,
  List,
  ListItem,
  ListItemText,
  Badge,
} from '@mui/material';
import {
  Close as CloseIcon,
  ShoppingCart as CartIcon,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleCart } from '../../store/slices/uiSlice';
import CartItem from './CartItem';
import { formatPrice } from '../../utils/formatters';
import { cartAPI } from '../../api/cart';

const CartSidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isCartOpen } = useAppSelector((state) => state.ui);
  const { items, totalPrice } = useAppSelector((state) => state.cart);

  const handleClose = () => {
    dispatch(toggleCart());
  };

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    try {
      await cartAPI.updateCartItem({ item_id: itemId, quantity });
    } catch (error) {
      console.error('Error updating cart item:', error);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      await cartAPI.removeCartItem(itemId);
    } catch (error) {
      console.error('Error removing cart item:', error);
    }
  };

  const handleClearCart = async () => {
    try {
      await cartAPI.clearCart();
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  return (
    <Drawer
      anchor="right"
      open={isCartOpen}
      onClose={handleClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 400 },
          p: 2,
        },
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CartIcon />
          Sepetim
          <Badge
            badgeContent={items.length}
            color="primary"
            sx={{ ml: 1 }}
          />
        </Typography>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Cart Items */}
      {items.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <CartIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Sepetiniz Boş
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Alışverişe devam etmek için ürün ekleyin
          </Typography>
          <Button
            component={Link}
            to="/products"
            variant="contained"
            onClick={handleClose}
            sx={{
              background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
            }}
          >
            Alışverişe Başla
          </Button>
        </Box>
      ) : (
        <>
          <Box sx={{ flex: 1, overflow: 'auto', mb: 2 }}>
            <List>
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  {...item}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemove={handleRemoveItem}
                />
              ))}
            </List>
          </Box>

          {/* Summary */}
          <Box sx={{ mt: 'auto' }}>
            <Stack spacing={2} sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body1">Ara Toplam</Typography>
                <Typography variant="body1">{formatPrice(totalPrice)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body1">Kargo</Typography>
                <Typography variant="body1" color="success.main">
                  Ücretsiz
                </Typography>
              </Box>
              <Divider />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6">Toplam</Typography>
                <Typography variant="h6" sx={{ color: '#2c3e50', fontWeight: 'bold' }}>
                  {formatPrice(totalPrice)}
                </Typography>
              </Box>
            </Stack>

            {/* Actions */}
            <Stack spacing={2}>
              <Button
                component={Link}
                to="/cart"
                variant="outlined"
                size="large"
                onClick={handleClose}
                fullWidth
              >
                Sepeti Görüntüle
              </Button>
              <Button
                component={Link}
                to="/checkout"
                variant="contained"
                size="large"
                onClick={handleClose}
                fullWidth
                sx={{
                  background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                }}
              >
                Ödemeye Geç
              </Button>
              <Button
                variant="text"
                color="error"
                onClick={handleClearCart}
                fullWidth
              >
                Sepeti Temizle
              </Button>
            </Stack>
          </Box>
        </>
      )}
    </Drawer>
  );
};

export default CartSidebar;