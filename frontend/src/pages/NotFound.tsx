import React from 'react';
import { Container, Box, Typography, Button } from '@mui/material';
import { Home as HomeIcon, ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';

const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      
      <Container maxWidth="md" sx={{ flexGrow: 1, py: 8 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '8rem', md: '12rem' },
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 2,
            }}
          >
            404
          </Typography>
          
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Sayfa Bulunamadı
          </Typography>
          
          <Typography variant="body1" color="text.secondary" paragraph sx={{ maxWidth: 600, mx: 'auto', mb: 4 }}>
            Aradığınız sayfa taşınmış, silinmiş veya hiç var olmamış olabilir.
            Ana sayfaya dönerek aradığınız içeriği bulabilirsiniz.
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate(-1)}
              sx={{
                px: 4,
                py: 1.5,
                background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #FF5252, #3DBDB4)',
                },
              }}
            >
              Geri Dön
            </Button>
            
            <Button
              variant="outlined"
              size="large"
              component={Link}
              to="/"
              startIcon={<HomeIcon />}
              sx={{
                px: 4,
                py: 1.5,
                borderColor: '#4ECDC4',
                color: '#4ECDC4',
                '&:hover': {
                  borderColor: '#3DBDB4',
                  backgroundColor: 'rgba(78, 205, 196, 0.1)',
                },
              }}
            >
              Ana Sayfa
            </Button>
          </Box>
        </Box>
      </Container>

      <Footer />
    </Box>
  );
};

export default NotFound;