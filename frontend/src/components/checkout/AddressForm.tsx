import React from 'react';
import {
  Box,
  TextField,
  FormControlLabel,
  Checkbox,
  Typography,
} from '@mui/material';
import { useFormik } from 'formik';
import * as yup from 'yup';

const validationSchema = yup.object({
  first_name: yup.string().required('Ad gereklidir'),
  last_name: yup.string().required('Soyad gereklidir'),
  company: yup.string(),
  address_line1: yup.string().required('Adres satırı gereklidir'),
  address_line2: yup.string(),
  city: yup.string().required('Şehir gereklidir'),
  state: yup.string().required('İlçe gereklidir'),
  postal_code: yup.string().required('Posta kodu gereklidir'),
  country: yup.string().required('Ülke gereklidir'),
  phone: yup.string().required('Telefon gereklidir'),
  is_default: yup.boolean(),
});

interface AddressFormProps {
  initialValues?: any;
  onSubmit: (values: any) => void;
  isEditing?: boolean;
}

const AddressForm: React.FC<AddressFormProps> = ({
  initialValues,
  onSubmit,
  isEditing = false,
}) => {
  const formik = useFormik({
    initialValues: initialValues || {
      first_name: '',
      last_name: '',
      company: '',
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      postal_code: '',
      country: 'Türkiye',
      phone: '',
      is_default: false,
    },
    validationSchema,
    onSubmit,
  });

  return (
    <Box component="form" onSubmit={formik.handleSubmit}>
      <Typography variant="h6" gutterBottom>
        {isEditing ? 'Adresi Düzenle' : 'Yeni Adres Ekle'}
      </Typography>

      {/* CSS Grid ile layout */}
      <Box 
        sx={{ 
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 2
        }}
      >
        {/* Ad */}
        <Box sx={{ gridColumn: { xs: '1 / -1', sm: '1 / 2' } }}>
          <TextField
            fullWidth
            name="first_name"
            label="Ad"
            value={formik.values.first_name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.first_name && Boolean(formik.errors.first_name)}
            helperText={
              formik.touched.first_name && formik.errors.first_name 
                ? String(formik.errors.first_name) 
                : undefined
            }
          />
        </Box>

        {/* Soyad */}
        <Box sx={{ gridColumn: { xs: '1 / -1', sm: '2 / 3' } }}>
          <TextField
            fullWidth
            name="last_name"
            label="Soyad"
            value={formik.values.last_name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.last_name && Boolean(formik.errors.last_name)}
            helperText={
              formik.touched.last_name && formik.errors.last_name 
                ? String(formik.errors.last_name) 
                : undefined
            }
          />
        </Box>

        {/* Firma Adı - Tam genişlik */}
        <Box sx={{ gridColumn: '1 / -1' }}>
          <TextField
            fullWidth
            name="company"
            label="Firma Adı (Opsiyonel)"
            value={formik.values.company}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.company && Boolean(formik.errors.company)}
            helperText={
              formik.touched.company && formik.errors.company 
                ? String(formik.errors.company) 
                : undefined
            }
          />
        </Box>

        {/* Adres Satırı 1 - Tam genişlik */}
        <Box sx={{ gridColumn: '1 / -1' }}>
          <TextField
            fullWidth
            name="address_line1"
            label="Adres Satırı 1"
            value={formik.values.address_line1}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.address_line1 && Boolean(formik.errors.address_line1)}
            helperText={
              formik.touched.address_line1 && formik.errors.address_line1 
                ? String(formik.errors.address_line1) 
                : undefined
            }
          />
        </Box>

        {/* Adres Satırı 2 - Tam genişlik */}
        <Box sx={{ gridColumn: '1 / -1' }}>
          <TextField
            fullWidth
            name="address_line2"
            label="Adres Satırı 2 (Opsiyonel)"
            value={formik.values.address_line2}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.address_line2 && Boolean(formik.errors.address_line2)}
            helperText={
              formik.touched.address_line2 && formik.errors.address_line2 
                ? String(formik.errors.address_line2) 
                : undefined
            }
          />
        </Box>

        {/* Şehir */}
        <Box sx={{ gridColumn: { xs: '1 / -1', sm: '1 / 2' } }}>
          <TextField
            fullWidth
            name="city"
            label="Şehir"
            value={formik.values.city}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.city && Boolean(formik.errors.city)}
            helperText={
              formik.touched.city && formik.errors.city 
                ? String(formik.errors.city) 
                : undefined
            }
          />
        </Box>

        {/* İlçe */}
        <Box sx={{ gridColumn: { xs: '1 / -1', sm: '2 / 3' } }}>
          <TextField
            fullWidth
            name="state"
            label="İlçe"
            value={formik.values.state}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.state && Boolean(formik.errors.state)}
            helperText={
              formik.touched.state && formik.errors.state 
                ? String(formik.errors.state) 
                : undefined
            }
          />
        </Box>

        {/* Posta Kodu */}
        <Box sx={{ gridColumn: { xs: '1 / -1', sm: '1 / 2' } }}>
          <TextField
            fullWidth
            name="postal_code"
            label="Posta Kodu"
            value={formik.values.postal_code}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.postal_code && Boolean(formik.errors.postal_code)}
            helperText={
              formik.touched.postal_code && formik.errors.postal_code 
                ? String(formik.errors.postal_code) 
                : undefined
            }
          />
        </Box>

        {/* Ülke */}
        <Box sx={{ gridColumn: { xs: '1 / -1', sm: '2 / 3' } }}>
          <TextField
            fullWidth
            name="country"
            label="Ülke"
            value={formik.values.country}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.country && Boolean(formik.errors.country)}
            helperText={
              formik.touched.country && formik.errors.country 
                ? String(formik.errors.country) 
                : undefined
            }
          />
        </Box>

        {/* Telefon - Tam genişlik */}
        <Box sx={{ gridColumn: '1 / -1' }}>
          <TextField
            fullWidth
            name="phone"
            label="Telefon"
            value={formik.values.phone}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.phone && Boolean(formik.errors.phone)}
            helperText={
              formik.touched.phone && formik.errors.phone 
                ? String(formik.errors.phone) 
                : undefined
            }
          />
        </Box>

        {/* Varsayılan adres checkbox - Tam genişlik */}
        <Box sx={{ gridColumn: '1 / -1' }}>
          <FormControlLabel
            control={
              <Checkbox
                name="is_default"
                checked={formik.values.is_default}
                onChange={formik.handleChange}
                color="primary"
              />
            }
            label="Varsayılan adres olarak ayarla"
          />
        </Box>
      </Box>
    </Box>
  );
};

export default AddressForm;