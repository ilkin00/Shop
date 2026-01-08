import React, { useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Button,
  TextField,
  Divider,
  Avatar,
  Stack,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
} from '@mui/icons-material';
import { formatPrice } from '../../utils/formatters';

interface CartItemProps {
  id: string;
  product: {
    id: string;
    name: string;
    image?: string;
    final_price: string;
    in_stock: boolean;
  };
  variation?: {
    name: string;
    value: string;
    price_adjustment?: string;
  };
  quantity: number;
  unit_price: string;
  total_price: string;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

const CartItem: React.FC<CartItemProps> = ({
  id,
  product,
  variation,
  quantity,
  unit_price,
  total_price,
  onUpdateQuantity,
  onRemove,
}) => {
  const [localQuantity, setLocalQuantity] = useState(quantity);

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity < 1) return;
    setLocalQuantity(newQuantity);
    onUpdateQuantity(id, newQuantity);
  };

  const handleIncrement = () => {
    handleQuantityChange(localQuantity + 1);
  };

  const handleDecrement = () => {
    handleQuantityChange(localQuantity - 1);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value > 0) {
      setLocalQuantity(value);
      onUpdateQuantity(id, value);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 3, py: 3 }}>
        {/* Product Image */}
        <Avatar
          variant="rounded"
          src={product.image}
          sx={{ width: 100, height: 100, borderRadius: 2 }}
        >
          {product.name.charAt(0)}
        </Avatar>

        {/* Product Info */}
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            {product.name}
          </Typography>
          
          {variation && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {variation.name}: {variation.value}
              {variation.price_adjustment && (
                <Box component="span" sx={{ ml: 1 }}>
                  ({formatPrice(variation.price_adjustment)})
                </Box>
              )}
            </Typography>
          )}

          <Typography variant="body2" color={product.in_stock ? 'success.main' : 'error.main'}>
            {product.in_stock ? 'Stokta' : 'Stokta Yok'}
          </Typography>
        </Box>

        {/* Quantity Controls */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            size="small"
            onClick={handleDecrement}
            disabled={localQuantity <= 1}
            sx={{ border: '1px solid #e0e0e0' }}
          >
            <RemoveIcon fontSize="small" />
          </IconButton>
          
          <TextField
            size="small"
            value={localQuantity}
            onChange={handleInputChange}
            sx={{
              width: 60,
              '& .MuiInputBase-input': {
                textAlign: 'center',
                py: 0.5,
              },
            }}
            inputProps={{ min: 1 }}
          />
          
          <IconButton
            size="small"
            onClick={handleIncrement}
            sx={{ border: '1px solid #e0e0e0' }}
          >
            <AddIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* Price */}
        <Box sx={{ textAlign: 'right', minWidth: 120 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#2c3e50' }}>
            {formatPrice(total_price)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {formatPrice(unit_price)} adet
          </Typography>
        </Box>

        {/* Remove Button */}
        <IconButton
          onClick={() => onRemove(id)}
          sx={{ color: '#ff6b6b' }}
        >
          <DeleteIcon />
        </IconButton>
      </Box>
      <Divider />
    </Box>
  );
};

export default CartItem;