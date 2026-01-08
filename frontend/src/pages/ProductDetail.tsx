import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  Button,
  IconButton,
  Chip,
  Rating,
  Divider,
  Tab,
  Tabs,
  Breadcrumbs,
  Link as MuiLink,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  FavoriteBorder,
  Favorite,
  Share,
  CompareArrows,
  LocalShipping,
  AssignmentReturn,
  VerifiedUser,
} from '@mui/icons-material';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { productAPI, Product, ProductImage, Variation, ProductAttribute } from '../api/products';
import { cartAPI } from '../api/cart';
import { formatPrice } from '../utils/formatters';

const ProductDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariation, setSelectedVariation] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [tabValue, setTabValue] = useState(0);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  });

  // Fetch product details
  const {
    data: productData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productAPI.getProductBySlug(slug!),
    enabled: !!slug,
  });

  const product = productData?.data;

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: (data: any) => cartAPI.addToCart(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      setSnackbar({
        open: true,
        message: 'Ürün sepete eklendi!',
        severity: 'success',
      });
    },
    onError: (error: any) => {
      setSnackbar({
        open: true,
        message: error.response?.data?.error || 'Ürün sepete eklenirken hata oluştu',
        severity: 'error',
      });
    },
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const handleQuantityChange = (value: number) => {
    if (value < 1) return;
    setQuantity(value);
  };

  const handleAddToCart = () => {
    if (!product) return;

    const data = {
      product_id: product.id,
      variation_id: selectedVariation || undefined,
      quantity,
    };

    addToCartMutation.mutate(data);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    setTimeout(() => {
      navigate('/cart');
    }, 500);
  };

  const handleToggleWishlist = () => {
    setIsInWishlist(!isInWishlist);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product?.name,
        text: product?.short_description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      setSnackbar({
        open: true,
        message: 'Link kopyalandı!',
        severity: 'success',
      });
    }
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

  if (error || !product) {
    return (
      <Box sx={{ minHeight: '100vh' }}>
        <Header />
        <Container sx={{ py: 8, textAlign: 'center' }}>
          <Typography variant="h5" color="error" gutterBottom>
            Ürün bulunamadı
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/products')}
            sx={{ mt: 2 }}
          >
            Ürünlere Geri Dön
          </Button>
        </Container>
        <Footer />
      </Box>
    );
  }

  const hasDiscount = product.discount_price && parseFloat(product.discount_price) > 0;
  const discountPercentage = hasDiscount
    ? Math.round(
        ((parseFloat(product.base_price) - parseFloat(product.final_price)) /
          parseFloat(product.base_price)) *
          100
      )
    : 0;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      
      <Container maxWidth="lg" sx={{ flexGrow: 1, py: 4 }}>
        {/* Breadcrumbs */}
        <Breadcrumbs sx={{ mb: 3 }}>
          <MuiLink component={Link} to="/" color="inherit">
            Ana Sayfa
          </MuiLink>
          <MuiLink component={Link} to="/products" color="inherit">
            Ürünler
          </MuiLink>
          {product.category_name && (
            <MuiLink component={Link} to={`/category/${product.category_name.toLowerCase()}`} color="inherit">
              {product.category_name}
            </MuiLink>
          )}
          <Typography color="text.primary">{product.name}</Typography>
        </Breadcrumbs>

        {/* Flexbox ile iki kolonlu layout */}
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', md: 'row' },
          gap: 4
        }}>
          {/* Product Images - Sol kolon */}
          <Box sx={{ flex: { md: 1 } }}>
            {/* Main Image */}
            <Box
              sx={{
                borderRadius: 2,
                overflow: 'hidden',
                mb: 2,
                border: '1px solid #e0e0e0',
              }}
            >
              <Box
                component="img"
                src={product.images?.[selectedImage]?.image || product.primary_image}
                alt={product.name}
                sx={{
                  width: '100%',
                  height: 'auto',
                  display: 'block',
                }}
              />
            </Box>

            {/* Thumbnail Images */}
            {product.images && product.images.length > 1 && (
              <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', py: 1 }}>
                {product.images.map((image: ProductImage, index: number) => (
                  <Box
                    key={image.id}
                    onClick={() => setSelectedImage(index)}
                    sx={{
                      width: 80,
                      height: 80,
                      borderRadius: 1,
                      overflow: 'hidden',
                      cursor: 'pointer',
                      border: selectedImage === index ? '2px solid #4ECDC4' : '1px solid #e0e0e0',
                      opacity: selectedImage === index ? 1 : 0.7,
                      '&:hover': {
                        opacity: 1,
                      },
                    }}
                  >
                    <img
                      src={image.image}
                      alt={image.alt_text}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </Box>
                ))}
              </Box>
            )}
          </Box>

          {/* Product Info - Sağ kolon */}
          <Box sx={{ flex: { md: 1 } }}>
            {/* Product Badges */}
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              {product.is_featured && (
                <Chip
                  label="Öne Çıkan"
                  size="small"
                  sx={{ backgroundColor: '#FF6B6B', color: 'white' }}
                />
              )}
              {hasDiscount && (
                <Chip
                  label={`%${discountPercentage} İndirim`}
                  size="small"
                  sx={{ backgroundColor: '#4ECDC4', color: 'white' }}
                />
              )}
              {product.product_type === 'digital' && (
                <Chip
                  label="Dijital Ürün"
                  size="small"
                  sx={{ backgroundColor: '#45B7D1', color: 'white' }}
                />
              )}
            </Box>

            {/* Product Name */}
            <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2 }}>
              {product.name}
            </Typography>

            {/* Rating */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Rating value={4.5} precision={0.5} readOnly />
              <Typography variant="body2" sx={{ ml: 1, color: 'text.secondary' }}>
                ({product.view_count} görüntüleme)
              </Typography>
            </Box>

            {/* Price */}
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#2c3e50' }}>
                  {formatPrice(product.final_price)}
                </Typography>
                {hasDiscount && (
                  <>
                    <Typography
                      variant="h5"
                      sx={{
                        textDecoration: 'line-through',
                        color: 'text.secondary',
                      }}
                    >
                      {formatPrice(product.base_price)}
                    </Typography>
                  </>
                )}
              </Box>
              <Typography variant="caption" color="text.secondary">
                KDV Dahil
              </Typography>
            </Box>

            {/* Short Description */}
            <Typography variant="body1" paragraph sx={{ mb: 3 }}>
              {product.short_description}
            </Typography>

            {/* Variations */}
            {product.variations && product.variations.length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  Varyasyonlar
                </Typography>
                <FormControl fullWidth>
                  <InputLabel>Varyasyon Seçin</InputLabel>
                  <Select
                    value={selectedVariation}
                    label="Varyasyon Seçin"
                    onChange={(e) => setSelectedVariation(e.target.value as string)}
                  >
                    <MenuItem value="">Seçiniz</MenuItem>
                    {product.variations.map((variation: Variation) => (
                      <MenuItem key={variation.id} value={variation.id}>
                        {variation.name}: {variation.value} (
                        {formatPrice(
                          parseFloat(product.base_price) +
                            parseFloat(variation.price_adjustment || '0')
                        )}
                        )
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            )}

            {/* Quantity */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                Adet
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, maxWidth: 150 }}>
                <IconButton
                  onClick={() => handleQuantityChange(quantity - 1)}
                  disabled={quantity <= 1}
                  sx={{ border: '1px solid #e0e0e0' }}
                >
                  -
                </IconButton>
                <TextField
                  value={quantity}
                  onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                  sx={{
                    '& .MuiInputBase-input': {
                      textAlign: 'center',
                    },
                  }}
                />
                <IconButton
                  onClick={() => handleQuantityChange(quantity + 1)}
                  sx={{ border: '1px solid #e0e0e0' }}
                >
                  +
                </IconButton>
              </Box>
            </Box>

            {/* Stock Status */}
            <Typography
              variant="body1"
              sx={{
                mb: 3,
                color: product.in_stock ? 'success.main' : 'error.main',
                fontWeight: 600,
              }}
            >
              {product.in_stock ? '✅ Stokta var' : '❌ Stokta yok'}
            </Typography>

            {/* Action Buttons */}
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 4 }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleAddToCart}
                disabled={addToCartMutation.isPending || (!product.in_stock && product.product_type === 'physical')}
                sx={{
                  flex: 1,
                  py: 1.5,
                  background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #FF5252, #3DBDB4)',
                  },
                }}
              >
                {addToCartMutation.isPending ? 'Ekleniyor...' : 'Sepete Ekle'}
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={handleBuyNow}
                disabled={!product.in_stock && product.product_type === 'physical'}
                sx={{
                  flex: 1,
                  py: 1.5,
                  borderColor: '#4ECDC4',
                  color: '#4ECDC4',
                  '&:hover': {
                    borderColor: '#3DBDB4',
                    backgroundColor: 'rgba(78, 205, 196, 0.1)',
                  },
                }}
              >
                Hemen Al
              </Button>
            </Box>

            {/* Secondary Actions */}
            <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
              <IconButton
                onClick={handleToggleWishlist}
                sx={{
                  border: '1px solid #e0e0e0',
                  color: isInWishlist ? '#FF6B6B' : 'inherit',
                }}
              >
                {isInWishlist ? <Favorite /> : <FavoriteBorder />}
              </IconButton>
              <IconButton
                onClick={handleShare}
                sx={{ border: '1px solid #e0e0e0' }}
              >
                <Share />
              </IconButton>
              <IconButton sx={{ border: '1px solid #e0e0e0' }}>
                <CompareArrows />
              </IconButton>
            </Box>

            {/* Features */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocalShipping sx={{ color: '#4ECDC4' }} />
                <Typography variant="body2">Ücretsiz Kargo</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AssignmentReturn sx={{ color: '#4ECDC4' }} />
                <Typography variant="body2">30 Gün İade</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <VerifiedUser sx={{ color: '#4ECDC4' }} />
                <Typography variant="body2">Güvenli Ödeme</Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Tabs for Details, Reviews, etc */}
        <Box sx={{ mt: 6 }}>
          <Tabs
            value={tabValue}
            onChange={(_, newValue) => setTabValue(newValue)}
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab label="Açıklama" />
            <Tab label="Özellikler" />
            <Tab label="Yorumlar" />
            <Tab label="Soru & Cevap" />
          </Tabs>

          {/* Tab Content */}
          <Box sx={{ py: 4 }}>
            {tabValue === 0 && (
              <Box>
                <div dangerouslySetInnerHTML={{ __html: product.description }} />
              </Box>
            )}
            {tabValue === 1 && product.attributes && (
              <Box 
                sx={{ 
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 2
                }}
              >
                {product.attributes.map((attr: ProductAttribute) => (
                  <Box key={attr.id}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
                      <Typography variant="body1" color="text.secondary">
                        {attr.attribute_name}:
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {attr.value}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
            {tabValue === 2 && (
              <Typography color="text.secondary">
                Henüz yorum yapılmamış. İlk yorumu siz yapın!
              </Typography>
            )}
            {tabValue === 3 && (
              <Typography color="text.secondary">
                Henüz soru sorulmamış. İlk soruyu siz sorun!
              </Typography>
            )}
          </Box>
        </Box>
      </Container>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Footer />
    </Box>
  );
};

export default ProductDetail;