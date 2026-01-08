import React from 'react';
import { Box, Typography, Pagination } from '@mui/material';
import ProductCard from './ProductCard';
import LoadingSpinner from '../common/LoadingSpinner';
import { Product } from '../../api/products';

interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  error?: string | null;
  onPageChange?: (page: number) => void;
  totalPages?: number;
  currentPage?: number;
  onAddToCart?: (productId: string, variationId?: string) => void;
  onToggleWishlist?: (productId: string) => void;
  wishlistItems?: string[];
}

const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  loading = false,
  error = null,
  onPageChange,
  totalPages = 1,
  currentPage = 1,
  onAddToCart,
  onToggleWishlist,
  wishlistItems = [],
}) => {
  if (loading) {
    return <LoadingSpinner message="Ürünler yükleniyor..." />;
  }

  if (error) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="error" paragraph>
          {error}
        </Typography>
      </Box>
    );
  }

  if (products.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h6" color="text.secondary">
          Ürün bulunamadı
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Arama kriterlerinize uygun ürün bulunamadı.
        </Typography>
      </Box>
    );
  }

  return (
    <>
      {/* CSS Grid ile ürün grid'i */}
      <Box 
        sx={{ 
          display: 'grid',
          gridTemplateColumns: { 
            xs: '1fr',
            sm: '1fr 1fr',
            md: '1fr 1fr 1fr',
            lg: '1fr 1fr 1fr 1fr'
          },
          gap: 3
        }}
      >
        {products.map((product) => (
          <Box key={product.id}>
            <ProductCard
              product={product}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
              isInWishlist={wishlistItems.includes(product.id)}
            />
          </Box>
        ))}
      </Box>

      {totalPages > 1 && onPageChange && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={(_, page) => onPageChange(page)}
            color="primary"
            size="large"
            showFirstButton
            showLastButton
          />
        </Box>
      )}
    </>
  );
};

export default ProductGrid;