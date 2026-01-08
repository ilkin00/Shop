import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Link as MuiLink,
  Alert,
  InputAdornment,
  IconButton,
  Checkbox,
  FormControlLabel,
  Divider,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Person as PersonIcon,
  Email as EmailIcon,
  Lock as LockIcon,
  Phone as PhoneIcon,
} from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { authAPI } from '../api/auth';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';

const validationSchema = yup.object({
  username: yup.string().required('Kullanıcı adı gereklidir').min(3, 'En az 3 karakter olmalıdır'),
  email: yup.string().email('Geçerli bir email adresi girin').required('Email gereklidir'),
  password: yup.string().required('Şifre gereklidir').min(8, 'En az 8 karakter olmalıdır'),
  password_confirm: yup.string()
    .oneOf([yup.ref('password')], 'Şifreler eşleşmiyor')
    .required('Şifre tekrarı gereklidir'),
  first_name: yup.string(),
  last_name: yup.string(),
  phone: yup.string(),
  agree_terms: yup.boolean().oneOf([true], 'Kullanım koşullarını kabul etmelisiniz'),
});

const Register: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      username: '',
      email: '',
      password: '',
      password_confirm: '',
      first_name: '',
      last_name: '',
      phone: '',
      agree_terms: false,
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setServerError('');
        setSuccessMessage('');

        const { agree_terms, ...registerData } = values;
        
        const response = await authAPI.register(registerData);
        const { access, refresh, user } = response.data;

        // Save tokens and user to localStorage
        localStorage.setItem('access_token', access);
        localStorage.setItem('refresh_token', refresh);
        localStorage.setItem('user', JSON.stringify(user));

        setSuccessMessage('Başarıyla kayıt oldunuz! Yönlendiriliyorsunuz...');

        // Redirect after 1 second
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || 
                           error.response?.data?.username?.[0] ||
                           error.response?.data?.email?.[0] ||
                           'Kayıt olunurken bir hata oluştu';
        setServerError(errorMessage);
      }
    },
  });

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleToggleConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      
      <Container component="main" maxWidth="sm" sx={{ flexGrow: 1, py: 8 }}>
        <Paper
          elevation={3}
          sx={{
            p: { xs: 3, md: 6 },
            borderRadius: 3,
            backgroundColor: 'white',
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontWeight: 'bold',
                mb: 1,
                background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Kayıt Ol
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Yeni bir hesap oluşturun ve alışverişe başlayın
            </Typography>
          </Box>

          {serverError && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {serverError}
            </Alert>
          )}

          {successMessage && (
            <Alert severity="success" sx={{ mb: 3 }}>
              {successMessage}
            </Alert>
          )}

          <form onSubmit={formik.handleSubmit}>
            {/* Ad ve Soyad için CSS Grid */}
            <Box 
              sx={{ 
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 2,
                mb: 2
              }}
            >
              {/* Ad */}
              <Box>
                <TextField
                  fullWidth
                  id="first_name"
                  name="first_name"
                  label="Ad"
                  variant="outlined"
                  value={formik.values.first_name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.first_name && Boolean(formik.errors.first_name)}
                  helperText={formik.touched.first_name && formik.errors.first_name}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              {/* Soyad */}
              <Box>
                <TextField
                  fullWidth
                  id="last_name"
                  name="last_name"
                  label="Soyad"
                  variant="outlined"
                  value={formik.values.last_name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.last_name && Boolean(formik.errors.last_name)}
                  helperText={formik.touched.last_name && formik.errors.last_name}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
            </Box>

            <TextField
              fullWidth
              id="username"
              name="username"
              label="Kullanıcı Adı"
              variant="outlined"
              value={formik.values.username}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.username && Boolean(formik.errors.username)}
              helperText={formik.touched.username && formik.errors.username}
              margin="normal"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              id="email"
              name="email"
              label="Email"
              type="email"
              variant="outlined"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
              margin="normal"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              id="phone"
              name="phone"
              label="Telefon (Opsiyonel)"
              variant="outlined"
              value={formik.values.phone}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.phone && Boolean(formik.errors.phone)}
              helperText={formik.touched.phone && formik.errors.phone}
              margin="normal"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              id="password"
              name="password"
              label="Şifre"
              type={showPassword ? 'text' : 'password'}
              variant="outlined"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.password && Boolean(formik.errors.password)}
              helperText={formik.touched.password && formik.errors.password}
              margin="normal"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={handleTogglePassword} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              id="password_confirm"
              name="password_confirm"
              label="Şifre Tekrar"
              type={showConfirmPassword ? 'text' : 'password'}
              variant="outlined"
              value={formik.values.password_confirm}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.password_confirm && Boolean(formik.errors.password_confirm)}
              helperText={formik.touched.password_confirm && formik.errors.password_confirm}
              margin="normal"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={handleToggleConfirmPassword} edge="end">
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <FormControlLabel
              control={
                <Checkbox
                  id="agree_terms"
                  name="agree_terms"
                  checked={formik.values.agree_terms}
                  onChange={formik.handleChange}
                  color="primary"
                />
              }
              label={
                <Typography variant="body2">
                  <MuiLink component={RouterLink} to="/terms" sx={{ color: '#4ECDC4' }}>
                    Kullanım koşullarını
                  </MuiLink>
                  {' '}okudum ve kabul ediyorum
                </Typography>
              }
              sx={{ mt: 2, mb: 3 }}
            />

            {formik.touched.agree_terms && formik.errors.agree_terms && (
              <Typography color="error" variant="caption" sx={{ display: 'block', mb: 2 }}>
                {formik.errors.agree_terms}
              </Typography>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={formik.isSubmitting}
              sx={{
                py: 1.5,
                mb: 3,
                borderRadius: 2,
                background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #FF5252, #3DBDB4)',
                },
                '&:disabled': {
                  background: '#e0e0e0',
                },
              }}
            >
              {formik.isSubmitting ? 'Kayıt Yapılıyor...' : 'Kayıt Ol'}
            </Button>

            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Zaten hesabınız var mı?{' '}
                <MuiLink
                  component={RouterLink}
                  to="/login"
                  sx={{ color: '#FF6B6B', fontWeight: 'bold', textDecoration: 'none' }}
                >
                  Giriş Yap
                </MuiLink>
              </Typography>
            </Box>
          </form>

          <Divider sx={{ my: 4 }}>
            <Typography variant="body2" color="text.secondary">
              Veya
            </Typography>
          </Divider>

          {/* Social Register */}
          <Box>
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 2 }}>
              Sosyal medya ile kayıt ol
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
              <Button
                variant="outlined"
                startIcon={<Box>🔵</Box>}
                sx={{ borderRadius: 2, textTransform: 'none' }}
              >
                Facebook
              </Button>
              <Button
                variant="outlined"
                startIcon={<Box>🔴</Box>}
                sx={{ borderRadius: 2, textTransform: 'none' }}
              >
                Google
              </Button>
            </Box>
          </Box>
        </Paper>
      </Container>

      <Footer />
    </Box>
  );
};

export default Register;