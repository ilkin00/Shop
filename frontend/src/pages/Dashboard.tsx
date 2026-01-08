import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Button,
  Card,
  CardContent,
  Avatar,
  Divider,
  Chip,
  ListItemButton,
} from '@mui/material';
import {
  Person as PersonIcon,
  ShoppingBag as OrdersIcon,
  LocationOn as AddressIcon,
  Favorite as WishlistIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  ArrowForward as ArrowIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import { orderAPI, Order, Address, WishlistItem } from '../api/orders';
import { formatPrice, formatDate } from '../utils/formatters';
import { authAPI } from '../api/auth';

// User interface'ini API'ye uygun hale getir
interface User {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_vendor: boolean;
  phone?: string;
  total_spent?: number;
  date_joined?: string;
  last_login?: string;
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const currentUser = authAPI.getCurrentUser();
    if (currentUser) {
      setUser(currentUser as User);
    } else {
      navigate('/login');
    }
  }, [navigate]);

  // DÜZELTİLDİ: React Query v4 syntax
  const { data: ordersData } = useQuery({
    queryKey: ['orders'],
    queryFn: () => orderAPI.getAllOrders().then(res => res.data),
  });

  const { data: addressesData } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => orderAPI.getAllAddresses().then(res => res.data),
  });

  const { data: wishlistData } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => orderAPI.getWishlist().then(res => res.data),
  });

  const orders = ordersData || [];
  const addresses = addressesData || [];
  const wishlist = wishlistData || [];

  const handleLogout = () => {
    authAPI.logout();
    navigate('/login');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'processing':
        return 'info';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  if (!user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Typography>Yükleniyor...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      
      <Container maxWidth="lg" sx={{ flexGrow: 1, py: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 4 }}>
          Hesabım
        </Typography>

        {/* Flexbox ile iki kolonlu layout */}
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', md: 'row' },
          gap: 3
        }}>
          {/* Sidebar - Sol kolon */}
          <Box sx={{ 
            flex: { md: 1 },
            maxWidth: { md: '300px' }
          }}>
            <Paper elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2, overflow: 'hidden' }}>
              {/* User Info */}
              <Box sx={{ p: 3, textAlign: 'center', borderBottom: '1px solid #e0e0e0' }}>
                <Avatar
                  sx={{
                    width: 80,
                    height: 80,
                    mx: 'auto',
                    mb: 2,
                    bgcolor: '#4ECDC4',
                    fontSize: '2rem',
                  }}
                >
                  {user.first_name?.charAt(0) || user.username?.charAt(0)}
                </Avatar>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {user.first_name} {user.last_name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {user.email}
                </Typography>
                {user.is_vendor && (
                  <Chip
                    label="Satıcı"
                    size="small"
                    sx={{ mt: 1, bgcolor: '#FF6B6B', color: 'white' }}
                  />
                )}
              </Box>

              {/* Navigation */}
              <List sx={{ p: 0 }}>
                <ListItemButton 
                  selected={activeTab === 0}
                  onClick={() => setActiveTab(0)}
                  sx={{
                    borderLeft: activeTab === 0 ? '4px solid #4ECDC4' : 'none',
                    '&.Mui-selected': {
                      backgroundColor: 'rgba(78, 205, 196, 0.1)',
                    },
                  }}
                >
                  <ListItemIcon>
                    <PersonIcon />
                  </ListItemIcon>
                  <ListItemText primary="Profil Bilgileri" />
                </ListItemButton>

                <ListItemButton 
                  selected={activeTab === 1}
                  onClick={() => setActiveTab(1)}
                  sx={{
                    borderLeft: activeTab === 1 ? '4px solid #4ECDC4' : 'none',
                    '&.Mui-selected': {
                      backgroundColor: 'rgba(78, 205, 196, 0.1)',
                    },
                  }}
                >
                  <ListItemIcon>
                    <OrdersIcon />
                  </ListItemIcon>
                  <ListItemText primary="Siparişlerim" />
                </ListItemButton>

                <ListItemButton 
                  selected={activeTab === 2}
                  onClick={() => setActiveTab(2)}
                  sx={{
                    borderLeft: activeTab === 2 ? '4px solid #4ECDC4' : 'none',
                    '&.Mui-selected': {
                      backgroundColor: 'rgba(78, 205, 196, 0.1)',
                    },
                  }}
                >
                  <ListItemIcon>
                    <AddressIcon />
                  </ListItemIcon>
                  <ListItemText primary="Adreslerim" />
                </ListItemButton>

                <ListItemButton 
                  selected={activeTab === 3}
                  onClick={() => setActiveTab(3)}
                  sx={{
                    borderLeft: activeTab === 3 ? '4px solid #4ECDC4' : 'none',
                    '&.Mui-selected': {
                      backgroundColor: 'rgba(78, 205, 196, 0.1)',
                    },
                  }}
                >
                  <ListItemIcon>
                    <WishlistIcon />
                  </ListItemIcon>
                  <ListItemText primary="Favorilerim" />
                </ListItemButton>

                <ListItemButton 
                  selected={activeTab === 4}
                  onClick={() => setActiveTab(4)}
                  sx={{
                    borderLeft: activeTab === 4 ? '4px solid #4ECDC4' : 'none',
                    '&.Mui-selected': {
                      backgroundColor: 'rgba(78, 205, 196, 0.1)',
                    },
                  }}
                >
                  <ListItemIcon>
                    <SettingsIcon />
                  </ListItemIcon>
                  <ListItemText primary="Hesap Ayarları" />
                </ListItemButton>

                <Divider sx={{ my: 1 }} />

                <ListItemButton onClick={handleLogout}>
                  <ListItemIcon>
                    <LogoutIcon />
                  </ListItemIcon>
                  <ListItemText primary="Çıkış Yap" />
                </ListItemButton>
              </List>
            </Paper>
          </Box>

          {/* Main Content - Sağ kolon */}
          <Box sx={{ flex: { md: 3 } }}>
            <Paper elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2, p: 3, minHeight: 500 }}>
              {/* Profile Tab */}
              {activeTab === 0 && (
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                    Profil Bilgileri
                  </Typography>
                  
                  {/* CSS Grid ile kart layout */}
                  <Box 
                    sx={{ 
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                      gap: 3
                    }}
                  >
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                          Kişisel Bilgiler
                        </Typography>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            Ad Soyad
                          </Typography>
                          <Typography>
                            {user.first_name} {user.last_name}
                          </Typography>
                        </Box>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            Email
                          </Typography>
                          <Typography>{user.email}</Typography>
                        </Box>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            Telefon
                          </Typography>
                          <Typography>{user.phone || 'Belirtilmemiş'}</Typography>
                        </Box>
                        <Button variant="outlined" size="small">
                          Bilgileri Güncelle
                        </Button>
                      </CardContent>
                    </Card>

                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                          Hesap İstatistikleri
                        </Typography>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            Toplam Harcama
                          </Typography>
                          <Typography variant="h5" sx={{ fontWeight: 600 }}>
                            {formatPrice(user.total_spent || 0)}
                          </Typography>
                        </Box>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            Üyelik Tarihi
                          </Typography>
                          <Typography>
                            {formatDate(user.date_joined || '')}
                          </Typography>
                        </Box>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            Son Giriş
                          </Typography>
                          <Typography>
                            {user.last_login ? formatDate(user.last_login) : 'Hiç giriş yapılmamış'}
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Box>
                </Box>
              )}

              {/* Orders Tab */}
              {activeTab === 1 && (
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                    Siparişlerim ({orders.length})
                  </Typography>

                  {orders.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <OrdersIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
                      <Typography variant="h6" gutterBottom>
                        Henüz siparişiniz yok
                      </Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        İlk siparişinizi vermek için alışverişe başlayın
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
                    </Box>
                  ) : (
                    <List sx={{ p: 0 }}>
                      {(orders as Order[]).map((order: Order) => (
                        <Paper key={order.id} sx={{ mb: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Box>
                              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                Sipariş #{order.order_number}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {formatDate(order.created_at)}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                              <Chip
                                label={order.status}
                                size="small"
                                color={getStatusColor(order.status) as any}
                              />
                              <Typography variant="h6">
                                {formatPrice(order.total)}
                              </Typography>
                              <Button
                                size="small"
                                endIcon={<ArrowIcon />}
                                onClick={() => navigate(`/order/${order.id}`)}
                              >
                                Detaylar
                              </Button>
                            </Box>
                          </Box>
                          <Divider sx={{ my: 1 }} />
                          <Typography variant="body2">
                            {order.items?.length || 0} ürün • {order.payment_method}
                          </Typography>
                        </Paper>
                      ))}
                    </List>
                  )}
                </Box>
              )}

              {/* Addresses Tab */}
              {activeTab === 2 && (
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h5" sx={{ fontWeight: 600 }}>
                      Adreslerim ({addresses.length})
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => navigate('/dashboard/addresses/new')}
                      sx={{
                        background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                      }}
                    >
                      Yeni Adres Ekle
                    </Button>
                  </Box>

                  {addresses.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <AddressIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
                      <Typography variant="h6" gutterBottom>
                        Henüz adres eklenmemiş
                      </Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        Sipariş vermek için adres ekleyin
                      </Typography>
                    </Box>
                  ) : (
                    <Box 
                      sx={{ 
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                        gap: 2
                      }}
                    >
                      {(addresses as Address[]).map((address: Address) => (
                        <Card key={address.id} variant="outlined">
                          <CardContent>
                            {address.is_default && (
                              <Chip
                                label="Varsayılan"
                                size="small"
                                sx={{ mb: 2, bgcolor: '#4ECDC4', color: 'white' }}
                              />
                            )}
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                              {address.first_name} {address.last_name}
                            </Typography>
                            <Typography variant="body2" paragraph>
                              {address.address_line1}
                              {address.address_line2 && <br />}
                              {address.address_line2}
                              <br />
                              {address.postal_code} {address.city}/{address.state}
                              <br />
                              {address.country}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              📞 {address.phone}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                              <Button size="small" variant="outlined">
                                Düzenle
                              </Button>
                              <Button size="small" color="error" variant="text">
                                Sil
                              </Button>
                            </Box>
                          </CardContent>
                        </Card>
                      ))}
                    </Box>
                  )}
                </Box>
              )}

              {/* Wishlist Tab */}
              {activeTab === 3 && (
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                    Favorilerim ({wishlist.length})
                  </Typography>
                  {/* Wishlist content */}
                </Box>
              )}

              {/* Settings Tab */}
              {activeTab === 4 && (
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                    Hesap Ayarları
                  </Typography>
                  {/* Settings content */}
                </Box>
              )}
            </Paper>
          </Box>
        </Box>
      </Container>

      <Footer />
    </Box>
  );
};

export default Dashboard;