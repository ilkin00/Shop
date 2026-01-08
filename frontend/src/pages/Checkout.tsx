import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Button,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import PaymentForm from '../components/checkout/PaymentForm';
import { cartAPI, Cart } from '../api/cart';
import { orderAPI, Address } from '../api/orders';
import { formatPrice } from '../utils/formatters';

const steps = ['Adres Bilgileri', 'Ödeme Yöntemi', 'Sipariş Onayı'];

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [selectedAddress, setSelectedAddress] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [orderNotes, setOrderNotes] = useState('');

  // Fetch cart - DÜZELTİLDİ: React Query v4 syntax
  const { data: cartData } = useQuery({
    queryKey: ['cart'],
    queryFn: () => cartAPI.getCart(),
  });

  // Fetch addresses - DÜZELTİLDİ: React Query v4 syntax
  const { data: addressesData } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => orderAPI.getAllAddresses(),
  });

  // Create order mutation - DÜZELTİLDİ: React Query v4 syntax
  const createOrderMutation = useMutation({
    mutationFn: (data: any) => orderAPI.createOrder(data),
    onSuccess: (data: any) => {
      // Redirect to order confirmation
      navigate(`/order/${data.data.id}/confirmation`);
    },
    onError: (error: any) => {
      console.error('Order creation error:', error);
    },
  });

  const cart = cartData?.data;
  const addresses = addressesData?.data || [];

  const handleNext = () => {
    if (activeStep === steps.length - 1) {
      // Submit order
      handleSubmitOrder();
    } else {
      setActiveStep(activeStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep(activeStep - 1);
  };

  const handleSubmitOrder = () => {
    if (!selectedAddress) {
      alert('Lütfen bir adres seçin');
      return;
    }

    const orderData = {
      billing_address_id: selectedAddress,
      shipping_address_id: selectedAddress,
      payment_method: paymentMethod,
      notes: orderNotes,
    };

    createOrderMutation.mutate(orderData);
  };

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Teslimat Adresi
            </Typography>
            {addresses.length === 0 ? (
              <Alert severity="info" sx={{ mb: 3 }}>
                Henüz adres eklenmemiş. Lütfen yeni adres ekleyin.
              </Alert>
            ) : (
              <Box 
                sx={{ 
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                  gap: 2
                }}
              >
                {addresses.map((address: Address) => (
                  <Box key={address.id}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        cursor: 'pointer',
                        borderColor: selectedAddress === address.id ? '#4ECDC4' : '#e0e0e0',
                        backgroundColor: selectedAddress === address.id ? 'rgba(78, 205, 196, 0.1)' : 'white',
                        height: '100%'
                      }}
                      onClick={() => setSelectedAddress(address.id)}
                    >
                      {address.is_default && (
                        <Typography variant="caption" color="primary" sx={{ mb: 1, display: 'block' }}>
                          ✓ Varsayılan Adres
                        </Typography>
                      )}
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {address.first_name} {address.last_name}
                      </Typography>
                      <Typography variant="body2">
                        {address.address_line1}
                        {address.address_line2 && <br />}
                        {address.address_line2}
                        <br />
                        {address.city}/{address.state}
                        <br />
                        {address.country} {address.postal_code}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        📞 {address.phone}
                      </Typography>
                    </Paper>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        );
      case 1:
        return (
          <PaymentForm
            paymentMethod={paymentMethod}
            onPaymentMethodChange={setPaymentMethod}
          />
        );
      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Sipariş Özeti
            </Typography>
            <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
              {cart?.items.map((item: any) => (
                <Box key={item.id} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>
                      {item.product.name} x {item.quantity}
                    </Typography>
                    <Typography>{formatPrice(item.total_price)}</Typography>
                  </Box>
                  {item.variation && (
                    <Typography variant="body2" color="text.secondary">
                      {item.variation.name}: {item.variation.value}
                    </Typography>
                  )}
                </Box>
              ))}
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography>Ara Toplam</Typography>
                <Typography>{formatPrice(cart?.total_price || '0')}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography>Kargo</Typography>
                <Typography color="success.main">Ücretsiz</Typography>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6">Toplam</Typography>
                <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#2c3e50' }}>
                  {formatPrice(cart?.total_price || '0')}
                </Typography>
              </Box>
            </Paper>

            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Sipariş Notu (Opsiyonel)
            </Typography>
            <textarea
              style={{
                width: '100%',
                minHeight: '100px',
                padding: '12px',
                border: '1px solid #e0e0e0',
                borderRadius: '4px',
                fontSize: '14px',
                fontFamily: 'inherit',
                resize: 'vertical',
              }}
              placeholder="Siparişiniz hakkında eklemek istediğiniz bir not varsa yazabilirsiniz..."
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
            />
          </Box>
        );
      default:
        return 'Bilinmeyen adım';
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <Box sx={{ minHeight: '100vh' }}>
        <Header />
        <Container sx={{ py: 8, textAlign: 'center' }}>
          <Typography variant="h5" gutterBottom>
            Sepetiniz boş
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Ödeme yapmak için sepete ürün ekleyin
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/products')}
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
          Ödeme
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* Flexbox ile iki kolonlu layout */}
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', md: 'row' },
          gap: 4 
        }}>
          {/* Ana içerik - Sol kolon (daha geniş) */}
          <Box sx={{ flex: { md: 2 } }}>
            <Paper elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2, p: 3 }}>
              {getStepContent(activeStep)}

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button
                  onClick={handleBack}
                  disabled={activeStep === 0}
                >
                  Geri
                </Button>
                <Button
                  variant="contained"
                  onClick={handleNext}
                  disabled={createOrderMutation.isPending || (activeStep === 0 && !selectedAddress)}
                  sx={{
                    background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                    minWidth: '120px',
                  }}
                >
                  {createOrderMutation.isPending ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : activeStep === steps.length - 1 ? (
                    'Siparişi Tamamla'
                  ) : (
                    'İleri'
                  )}
                </Button>
              </Box>
            </Paper>
          </Box>

          {/* Sipariş özeti - Sağ kolon (daha dar) */}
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
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  {cart.items.length} ürün
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ mb: 1 }}>
                <Typography>Ara Toplam</Typography>
                <Typography align="right">{formatPrice(cart.total_price)}</Typography>
              </Box>

              <Box sx={{ mb: 1 }}>
                <Typography>Kargo</Typography>
                <Typography align="right" color="success.main">Ücretsiz</Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box>
                <Typography variant="h6">Toplam</Typography>
                <Typography variant="h5" align="right" sx={{ fontWeight: 'bold', color: '#2c3e50' }}>
                  {formatPrice(cart.total_price)}
                </Typography>
              </Box>

              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                KDV dahil
              </Typography>
            </Paper>
          </Box>
        </Box>
      </Container>

      <Footer />
    </Box>
  );
};

export default Checkout;