import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  Button,
  Paper,
} from '@mui/material';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import ProductGrid from '../components/products/ProductGrid';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { productAPI, Product, PaginatedResponse } from '../api/products';

const Home: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);

  // Featured products query - DÜZELTİLDİ: React Query v4 syntax
  const { 
    data: featuredData, 
    isLoading: featuredLoading 
  } = useQuery({
    queryKey: ['featuredProducts'],
    queryFn: () => productAPI.getFeaturedProducts().then(res => res.data),
  });

  // New products query - DÜZELTİLDİ: React Query v4 syntax
  const { 
    data: newProductsData, 
    isLoading: newProductsLoading 
  } = useQuery({
    queryKey: ['newProducts'],
    queryFn: () => productAPI.getAllProducts({ ordering: '-created_at', limit: 8 }).then(res => res.data),
  });

  useEffect(() => {
    if (featuredData) {
      setFeaturedProducts(Array.isArray(featuredData) ? featuredData : []);
    }
  }, [featuredData]);

  useEffect(() => {
    if (newProductsData) {
      const data = newProductsData as PaginatedResponse<Product>;
      setNewProducts(data.results || []);
    }
  }, [newProductsData]);

  const isLoading = featuredLoading || newProductsLoading;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      
      <Box component="main" sx={{ flexGrow: 1 }}>
        {/* Hero Section */}
        <Box
          sx={{
            background: 'linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url(/hero-bg.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            color: 'white',
            py: { xs: 8, md: 12 },
            mb: 6,
          }}
        >
          <Container maxWidth="lg">
            <Box sx={{ maxWidth: 600 }}>
              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: '2.5rem', md: '3.5rem' },
                  fontWeight: 'bold',
                  mb: 3,
                  lineHeight: 1.2,
                }}
              >
                Kaliteli Ürünler, <br />
                <Box component="span" sx={{ color: '#4ECDC4' }}>
                  En Uygun Fiyatlarla
                </Box>
              </Typography>
              <Typography variant="h6" paragraph sx={{ mb: 4, opacity: 0.9 }}>
                Binlerce ürün çeşidi, güvenli alışveriş ve hızlı teslimat ile
                alışverişin keyfini çıkarın.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  component={Link}
                  to="/products"
                  variant="contained"
                  size="large"
                  sx={{
                    px: 4,
                    py: 1.5,
                    background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #FF5252, #3DBDB4)',
                    },
                  }}
                >
                  Alışverişe Başla
                </Button>
                <Button
                  component={Link}
                  to="/categories"
                  variant="outlined"
                  size="large"
                  sx={{
                    px: 4,
                    py: 1.5,
                    borderColor: 'white',
                    color: 'white',
                    '&:hover': {
                      borderColor: '#4ECDC4',
                      backgroundColor: 'rgba(78, 205, 196, 0.1)',
                    },
                  }}
                >
                  Kategorileri Keşfet
                </Button>
              </Box>
            </Box>
          </Container>
        </Box>

        <Container maxWidth="lg">
          {/* Featured Products */}
          <Box sx={{ mb: 8 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                Öne Çıkan Ürünler
              </Typography>
              <Button
                component={Link}
                to="/products?is_featured=true"
                variant="text"
                sx={{ color: '#4ECDC4', fontWeight: 'bold' }}
              >
                Tümünü Gör →
              </Button>
            </Box>

            {isLoading ? (
              <LoadingSpinner />
            ) : (
              <ProductGrid products={featuredProducts.slice(0, 4)} />
            )}
          </Box>

          {/* New Products */}
          <Box sx={{ mb: 8 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                Yeni Ürünler
              </Typography>
              <Button
                component={Link}
                to="/products?ordering=-created_at"
                variant="text"
                sx={{ color: '#4ECDC4', fontWeight: 'bold' }}
              >
                Tümünü Gör →
              </Button>
            </Box>

            {isLoading ? (
              <LoadingSpinner />
            ) : (
              <ProductGrid products={newProducts} />
            )}
          </Box>

          {/* Features - CSS Grid ile */}
          <Box 
            sx={{ 
              display: 'grid',
              gridTemplateColumns: { 
                xs: '1fr',
                sm: '1fr 1fr',
                md: '1fr 1fr 1fr 1fr'
              },
              gap: 4,
              mb: 8
            }}
          >
            {/* Ücretsiz Kargo */}
            <Box>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  textAlign: 'center',
                  border: '1px solid #e0e0e0',
                  borderRadius: 2,
                  height: '100%',
                }}
              >
                <Box sx={{ fontSize: 40, color: '#4ECDC4', mb: 2 }}>🚚</Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Ücretsiz Kargo
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  150 TL ve üzeri alışverişlerde
                </Typography>
              </Paper>
            </Box>
            
            {/* Kolay İade */}
            <Box>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  textAlign: 'center',
                  border: '1px solid #e0e0e0',
                  borderRadius: 2,
                  height: '100%',
                }}
              >
                <Box sx={{ fontSize: 40, color: '#4ECDC4', mb: 2 }}>↩</Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Kolay İade
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  30 gün içinde ücretsiz iade
                </Typography>
              </Paper>
            </Box>
            
            {/* Güvenli Ödeme */}
            <Box>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  textAlign: 'center',
                  border: '1px solid #e0e0e0',
                  borderRadius: 2,
                  height: '100%',
                }}
              >
                <Box sx={{ fontSize: 40, color: '#4ECDC4', mb: 2 }}>🔒</Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Güvenli Ödeme
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  256-bit SSL şifreleme
                </Typography>
              </Paper>
            </Box>
            
            {/* 7/24 Destek */}
            <Box>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  textAlign: 'center',
                  border: '1px solid #e0e0e0',
                  borderRadius: 2,
                  height: '100%',
                }}
              >
                <Box sx={{ fontSize: 40, color: '#4ECDC4', mb: 2 }}>📞</Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                  7/24 Destek
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Canlı destek ve telefon
                </Typography>
              </Paper>
            </Box>
          </Box>
        </Container>
      </Box>

      <Footer />
    </Box>
  );
};

export default Home;