import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Link,
  Alert,
  InputAdornment,
  IconButton,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email as EmailIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAppDispatch } from '../store/hooks';
import { loginStart, loginSuccess, loginFailure } from '../store/slices/authSlice';
import { authAPI } from '../api/auth';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';

const validationSchema = yup.object({
  username: yup.string().required('Kullanıcı adı veya email gereklidir'),
  password: yup.string().required('Şifre gereklidir'),
});

const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      username: '',
      password: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        dispatch(loginStart());
        setServerError('');

        const response = await authAPI.login(values);
        const { access, refresh, user } = response.data;

        // Tokenleri ve kullanıcıyı localStorage'a kaydet
        localStorage.setItem('access_token', access);
        localStorage.setItem('refresh_token', refresh);
        localStorage.setItem('user', JSON.stringify(user));

        // Redux state'i güncelle
        dispatch(loginSuccess(user));

        // Başarı mesajı ve yönlendirme
        setTimeout(() => {
          navigate('/dashboard');
        }, 500);
      } catch (error: any) {
        const errorMessage = error.response?.data?.detail || 
                           error.response?.data?.error || 
                           'Giriş yapılırken bir hata oluştu';
        setServerError(errorMessage);
        dispatch(loginFailure(errorMessage));
      }
    },
  });

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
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
              Giriş Yap
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Hesabınıza giriş yapın ve alışverişe devam edin
            </Typography>
          </Box>

          {serverError && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {serverError}
            </Alert>
          )}

          <form onSubmit={formik.handleSubmit}>
            <TextField
              fullWidth
              id="username"
              name="username"
              label="Kullanıcı Adı veya Email"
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
                    <EmailIcon color="action" />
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

            <Box sx={{ textAlign: 'right', mb: 3 }}>
              <Link
                component={RouterLink}
                to="/forgot-password"
                variant="body2"
                sx={{ color: '#4ECDC4', textDecoration: 'none' }}
              >
                Şifremi Unuttum?
              </Link>
            </Box>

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
              {formik.isSubmitting ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
            </Button>

            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Hesabınız yok mu?{' '}
                <Link
                  component={RouterLink}
                  to="/register"
                  sx={{ color: '#FF6B6B', fontWeight: 'bold', textDecoration: 'none' }}
                >
                  Kayıt Ol
                </Link>
              </Typography>
            </Box>
          </form>

          {/* Social Login */}
          <Box sx={{ mt: 4, pt: 4, borderTop: '1px solid #e0e0e0' }}>
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 2 }}>
              Veya sosyal medya ile giriş yap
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

export default Login;