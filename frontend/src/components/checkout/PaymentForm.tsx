import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  Card,
  CardContent,
} from '@mui/material';
import {
  CreditCard as CreditCardIcon,
  AccountBalance as BankIcon,
  Paid as PayPalIcon,
} from '@mui/icons-material';

interface PaymentFormProps {
  paymentMethod: string;
  onPaymentMethodChange: (method: string) => void;
  onCardDetailsChange?: (details: any) => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({
  paymentMethod,
  onPaymentMethodChange,
  onCardDetailsChange,
}) => {
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
  });

  const handleCardDetailChange = (field: string, value: string) => {
    const newDetails = { ...cardDetails, [field]: value };
    setCardDetails(newDetails);
    if (onCardDetailsChange) {
      onCardDetailsChange(newDetails);
    }
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
        Ödeme Yöntemi
      </Typography>

      <FormControl component="fieldset" sx={{ mb: 3, width: '100%' }}>
        <RadioGroup
          value={paymentMethod}
          onChange={(e) => onPaymentMethodChange(e.target.value)}
        >
          {/* Ödeme yöntemleri için CSS Grid */}
          <Box 
            sx={{ 
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' },
              gap: 2
            }}
          >
            {/* Kredi Kartı */}
            <Box>
              <Card
                variant="outlined"
                sx={{
                  cursor: 'pointer',
                  borderColor: paymentMethod === 'credit_card' ? '#4ECDC4' : '#e0e0e0',
                  backgroundColor: paymentMethod === 'credit_card' ? 'rgba(78, 205, 196, 0.1)' : 'white',
                  height: '100%'
                }}
                onClick={() => onPaymentMethodChange('credit_card')}
              >
                <CardContent>
                  <FormControlLabel
                    value="credit_card"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CreditCardIcon />
                        <Typography>Kredi Kartı</Typography>
                      </Box>
                    }
                    sx={{ width: '100%', m: 0 }}
                  />
                </CardContent>
              </Card>
            </Box>

            {/* PayPal */}
            <Box>
              <Card
                variant="outlined"
                sx={{
                  cursor: 'pointer',
                  borderColor: paymentMethod === 'paypal' ? '#4ECDC4' : '#e0e0e0',
                  backgroundColor: paymentMethod === 'paypal' ? 'rgba(78, 205, 196, 0.1)' : 'white',
                  height: '100%'
                }}
                onClick={() => onPaymentMethodChange('paypal')}
              >
                <CardContent>
                  <FormControlLabel
                    value="paypal"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PayPalIcon />
                        <Typography>PayPal</Typography>
                      </Box>
                    }
                    sx={{ width: '100%', m: 0 }}
                  />
                </CardContent>
              </Card>
            </Box>

            {/* Banka Havalesi */}
            <Box>
              <Card
                variant="outlined"
                sx={{
                  cursor: 'pointer',
                  borderColor: paymentMethod === 'bank_transfer' ? '#4ECDC4' : '#e0e0e0',
                  backgroundColor: paymentMethod === 'bank_transfer' ? 'rgba(78, 205, 196, 0.1)' : 'white',
                  height: '100%'
                }}
                onClick={() => onPaymentMethodChange('bank_transfer')}
              >
                <CardContent>
                  <FormControlLabel
                    value="bank_transfer"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <BankIcon />
                        <Typography>Banka Havalesi</Typography>
                      </Box>
                    }
                    sx={{ width: '100%', m: 0 }}
                  />
                </CardContent>
              </Card>
            </Box>
          </Box>
        </RadioGroup>
      </FormControl>

      {/* Credit Card Form */}
      {paymentMethod === 'credit_card' && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
            Kart Bilgileri
          </Typography>
          
          {/* Kart bilgileri için CSS Grid */}
          <Box 
            sx={{ 
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2
            }}
          >
            {/* Kart Numarası - Tam genişlik */}
            <Box sx={{ gridColumn: '1 / -1' }}>
              <TextField
                fullWidth
                label="Kart Numarası"
                placeholder="0000 0000 0000 0000"
                value={cardDetails.cardNumber}
                onChange={(e) => handleCardDetailChange('cardNumber', e.target.value)}
                inputProps={{ maxLength: 19 }}
              />
            </Box>
            
            {/* Kart Üzerindeki İsim - Tam genişlik */}
            <Box sx={{ gridColumn: '1 / -1' }}>
              <TextField
                fullWidth
                label="Kart Üzerindeki İsim"
                placeholder="Ad Soyad"
                value={cardDetails.cardName}
                onChange={(e) => handleCardDetailChange('cardName', e.target.value)}
              />
            </Box>
            
            {/* Son Kullanma Tarihi */}
            <Box>
              <TextField
                fullWidth
                label="Son Kullanma Tarihi"
                placeholder="MM/YY"
                value={cardDetails.expiryDate}
                onChange={(e) => handleCardDetailChange('expiryDate', e.target.value)}
                inputProps={{ maxLength: 5 }}
              />
            </Box>
            
            {/* CVV */}
            <Box>
              <TextField
                fullWidth
                label="CVV"
                placeholder="123"
                type="password"
                value={cardDetails.cvv}
                onChange={(e) => handleCardDetailChange('cvv', e.target.value)}
                inputProps={{ maxLength: 3 }}
              />
            </Box>
          </Box>
        </Box>
      )}

      {/* PayPal Info */}
      {paymentMethod === 'paypal' && (
        <Box sx={{ mt: 3, p: 2, bgcolor: 'rgba(255, 255, 255, 0.5)', borderRadius: 1 }}>
          <Typography variant="body2" color="text.secondary">
            PayPal ile ödemeye geçtiğinizde PayPal sitesine yönlendirileceksiniz.
          </Typography>
        </Box>
      )}

      {/* Bank Transfer Info */}
      {paymentMethod === 'bank_transfer' && (
        <Box sx={{ mt: 3, p: 3, bgcolor: 'rgba(0, 0, 0, 0.02)', borderRadius: 2 }}>
          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
            Banka Hesap Bilgileri
          </Typography>
          <Typography variant="body2" paragraph>
            <strong>Banka:</strong> Örnek Bankası
            <br />
            <strong>Hesap Adı:</strong> E-Ticaret Şirketi
            <br />
            <strong>IBAN:</strong> TR00 0000 0000 0000 0000 0000 00
            <br />
            <strong>Açıklama:</strong> Sipariş numaranızı açıklamaya yazınız.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Havale/EFT yaptıktan sonra siparişiniz onaylanacaktır.
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default PaymentForm;