import React from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
} from '@mui/material';
import { Favorite as FavoriteIcon } from '@mui/icons-material';
import { Link } from 'react-router-dom';

const Wishlist: React.FC = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
        Favorilerim
      </Typography>
      
      <Paper
        elevation={0}
        sx={{
          p: 4,
          textAlign: 'center',
          border: '1px solid #e0e0e0',
          borderRadius: 2,
        }}
      >
        <FavoriteIcon sx={{ fontSize: 64, color: '#FF6B6B', mb: 2 }} />
        
        <Typography variant="h6" gutterBottom>
          Favori listeniz boş
        </Typography>
        
        <Typography variant="body1" color="text.secondary" paragraph>
          Beğendiğiniz ürünleri favorilerinize ekleyin, daha sonra kolayca ulaşın.
        </Typography>
        
        <Button
          component={Link}
          to="/products"
          variant="contained"
          sx={{
            background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
            borderRadius: 2,
            px: 4,
            py: 1.5,
          }}
        >
          Alışverişe Başla
        </Button>
      </Paper>
    </Container>
  );
};

export default Wishlist;