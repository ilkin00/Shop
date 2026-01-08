import React from 'react';
import {
  Box,
  Container,
  Typography,
  Link,
  IconButton,
  Divider,
} from '@mui/material';
import {
  Facebook,
  Twitter,
  Instagram,
  LinkedIn,
  Email,
  Phone,
  LocationOn,
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: '#2c3e50',
        color: 'white',
        py: 6,
        mt: 'auto',
      }}
    >
      <Container maxWidth="lg">
        {/* CSS Grid ile footer layout */}
        <Box 
          sx={{ 
            display: 'grid',
            gridTemplateColumns: { 
              xs: '1fr',
              sm: '1fr 1fr',
              md: '2fr 1fr 1.5fr 1fr' 
            },
            gap: 4,
            mb: 4
          }}
        >
          {/* Company Info - 1. kolon */}
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#4ECDC4' }}>
              E-Ticaret
            </Typography>
            <Typography variant="body2" paragraph>
              En kaliteli ürünleri en uygun fiyatlarla sizlere ulaştırıyoruz.
              Müşteri memnuniyeti bizim için en önemli önceliktir.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <IconButton sx={{ color: 'white', '&:hover': { color: '#4ECDC4' } }}>
                <Facebook />
              </IconButton>
              <IconButton sx={{ color: 'white', '&:hover': { color: '#4ECDC4' } }}>
                <Twitter />
              </IconButton>
              <IconButton sx={{ color: 'white', '&:hover': { color: '#4ECDC4' } }}>
                <Instagram />
              </IconButton>
              <IconButton sx={{ color: 'white', '&:hover': { color: '#4ECDC4' } }}>
                <LinkedIn />
              </IconButton>
            </Box>
          </Box>

          {/* Quick Links - 2. kolon */}
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#4ECDC4' }}>
              Hızlı Erişim
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Link component={RouterLink} to="/" color="inherit" sx={{ textDecoration: 'none', '&:hover': { color: '#FF6B6B' } }}>
                Ana Sayfa
              </Link>
              <Link component={RouterLink} to="/products" color="inherit" sx={{ textDecoration: 'none', '&:hover': { color: '#FF6B6B' } }}>
                Ürünler
              </Link>
              <Link component={RouterLink} to="/categories" color="inherit" sx={{ textDecoration: 'none', '&:hover': { color: '#FF6B6B' } }}>
                Kategoriler
              </Link>
              <Link component={RouterLink} to="/about" color="inherit" sx={{ textDecoration: 'none', '&:hover': { color: '#FF6B6B' } }}>
                Hakkımızda
              </Link>
              <Link component={RouterLink} to="/contact" color="inherit" sx={{ textDecoration: 'none', '&:hover': { color: '#FF6B6B' } }}>
                İletişim
              </Link>
            </Box>
          </Box>

          {/* Customer Service - 3. kolon */}
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#4ECDC4' }}>
              Müşteri Hizmetleri
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Link component={RouterLink} to="/faq" color="inherit" sx={{ textDecoration: 'none', '&:hover': { color: '#FF6B6B' } }}>
                Sıkça Sorulan Sorular
              </Link>
              <Link component={RouterLink} to="/shipping" color="inherit" sx={{ textDecoration: 'none', '&:hover': { color: '#FF6B6B' } }}>
                Kargo ve Teslimat
              </Link>
              <Link component={RouterLink} to="/returns" color="inherit" sx={{ textDecoration: 'none', '&:hover': { color: '#FF6B6B' } }}>
                İade ve Değişim
              </Link>
              <Link component={RouterLink} to="/terms" color="inherit" sx={{ textDecoration: 'none', '&:hover': { color: '#FF6B6B' } }}>
                Kullanım Koşulları
              </Link>
              <Link component={RouterLink} to="/privacy" color="inherit" sx={{ textDecoration: 'none', '&:hover': { color: '#FF6B6B' } }}>
                Gizlilik Politikası
              </Link>
            </Box>
          </Box>

          {/* Contact Info - 4. kolon */}
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#4ECDC4' }}>
              İletişim
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationOn sx={{ color: '#FF6B6B' }} />
                <Typography variant="body2">
                  İstanbul, Türkiye
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Phone sx={{ color: '#FF6B6B' }} />
                <Typography variant="body2">
                  +90 (555) 123 4567
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Email sx={{ color: '#FF6B6B' }} />
                <Typography variant="body2">
                  info@eticaret.com
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ my: 4, backgroundColor: 'rgba(255,255,255,0.1)' }} />

        {/* Copyright */}
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="body2">
            © {currentYear} E-Ticaret. Tüm hakları saklıdır.
          </Typography>
          <Typography variant="caption" sx={{ display: 'block', mt: 1, opacity: 0.7 }}>
            Bu site en iyi deneyim için modern tarayıcılarda çalışmaktadır.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;