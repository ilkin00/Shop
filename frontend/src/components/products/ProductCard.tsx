import React from 'react';
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Chip,
  IconButton,
  Rating,
} from '@mui/material';
import {
  AddShoppingCart as AddCartIcon,
  FavoriteBorder as FavoriteIcon,
  Favorite as FavoriteFilledIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { Product } from '../../api/products';
import { formatPrice } from '../../utils/formatters';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (productId: string, variationId?: string) => void;
  onToggleWishlist?: (productId: string) => void;
  isInWishlist?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onToggleWishlist,
  isInWishlist = false,
}) => {
  const hasDiscount = product.discount_price && parseFloat(product.discount_price) > 0;
  const finalPrice = parseFloat(product.final_price);
  const originalPrice = parseFloat(product.base_price);
  const discountPercentage = hasDiscount 
    ? Math.round(((originalPrice - finalPrice) / originalPrice) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onAddToCart) {
      onAddToCart(product.id);
    }
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleWishlist) {
      onToggleWishlist(product.id);
    }
  };

  return (
    <Card
      component={Link}
      to={`/product/${product.slug || product.id}`}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        textDecoration: 'none',
        transition: 'transform 0.3s, box-shadow 0.3s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 6,
        },
      }}
    >
      {/* Badges */}
      <Box sx={{ position: 'absolute', top: 8, left: 8, zIndex: 1, display: 'flex', gap: 1 }}>
        {product.is_featured && (
          <Chip
            label="Öne Çıkan"
            size="small"
            sx={{ backgroundColor: '#FF6B6B', color: 'white', fontWeight: 'bold' }}
          />
        )}
        {hasDiscount && (
          <Chip
            label={`%${discountPercentage}`}
            size="small"
            sx={{ backgroundColor: '#4ECDC4', color: 'white', fontWeight: 'bold' }}
          />
        )}
        {product.product_type === 'digital' && (
          <Chip
            label="Dijital"
            size="small"
            sx={{ backgroundColor: '#45B7D1', color: 'white' }}
          />
        )}
      </Box>

      {/* Wishlist Button */}
      <IconButton
        onClick={handleToggleWishlist}
        sx={{
          position: 'absolute',
          top: 8,
          right: 8,
          zIndex: 1,
          backgroundColor: 'white',
          '&:hover': { backgroundColor: 'white' },
        }}
      >
        {isInWishlist ? (
          <FavoriteFilledIcon sx={{ color: '#FF6B6B' }} />
        ) : (
          <FavoriteIcon />
        )}
      </IconButton>

      {/* Product Image */}
      <CardMedia
        component="img"
        height="200"
        image={product.primary_image || '/placeholder-product.jpg'}
        alt={product.name}
        sx={{ objectFit: 'cover' }}
      />

      <CardContent sx={{ flexGrow: 1 }}>
        {/* Category */}
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', mb: 0.5 }}
        >
          {product.category_name}
        </Typography>

        {/* Product Name */}
        <Typography
          variant="h6"
          component="h3"
          gutterBottom
          sx={{
            fontSize: '1rem',
            fontWeight: 600,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {product.name}
        </Typography>

        {/* Short Description */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 2,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {product.short_description}
        </Typography>

        {/* Rating */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Rating
            value={4.5}
            precision={0.5}
            readOnly
            size="small"
          />
          <Typography variant="caption" sx={{ ml: 1 }}>
            ({product.view_count})
          </Typography>
        </Box>

        {/* Stock Status */}
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mb: 1,
            color: product.in_stock ? 'success.main' : 'error.main',
          }}
        >
          {product.in_stock ? 'Stokta Var' : 'Stokta Yok'}
        </Typography>
      </CardContent>

      <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
        {/* Price */}
        <Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 'bold',
              color: '#2c3e50',
            }}
          >
            {formatPrice(product.final_price)}
          </Typography>
          {hasDiscount && (
            <Typography
              variant="caption"
              sx={{
                textDecoration: 'line-through',
                color: 'text.secondary',
                ml: 1,
              }}
            >
              {formatPrice(product.base_price)}
            </Typography>
          )}
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton
            size="small"
            sx={{ color: 'text.secondary' }}
            title="Hızlı Görünüm"
          >
            <ViewIcon />
          </IconButton>
          <Button
            variant="contained"
            size="small"
            onClick={handleAddToCart}
            disabled={!product.in_stock && product.product_type === 'physical'}
            sx={{
              minWidth: 'auto',
              px: 2,
              background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
              '&:hover': {
                background: 'linear-gradient(45deg, #FF5252, #3DBDB4)',
              },
            }}
          >
            <AddCartIcon sx={{ mr: 0.5, fontSize: 18 }} />
            Sepete
          </Button>
        </Box>
      </CardActions>
    </Card>
  );
};

export default ProductCard;