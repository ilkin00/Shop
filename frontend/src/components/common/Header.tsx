import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Badge,
  Box,
  InputBase,
  alpha,
  styled,
  Button,
  Menu,
  MenuItem,
  Avatar,
  Container,
} from '@mui/material';
import {
  Search as SearchIcon,
  ShoppingCart as CartIcon,
  Person as PersonIcon,
  Favorite as FavoriteIcon,
  Menu as MenuIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleCart, toggleSearch } from '../../store/slices/uiSlice';
import { authAPI } from '../../api/auth';

const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.white, 0.15),
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.white, 0.25),
  },
  marginRight: theme.spacing(2),
  marginLeft: 0,
  width: '100%',
  [theme.breakpoints.up('sm')]: {
    marginLeft: theme.spacing(3),
    width: 'auto',
  },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: 'inherit',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1, 1, 1, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create('width'),
    width: '100%',
    [theme.breakpoints.up('md')]: {
      width: '20ch',
      '&:focus': {
        width: '30ch',
      },
    },
  },
}));

const Header: React.FC = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const { itemCount } = useAppSelector((state) => state.cart);
  const { isSearchOpen } = useAppSelector((state) => state.ui);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    authAPI.logout();
    dispatch({ type: 'auth/logout' });
    handleMenuClose();
    navigate('/login');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  return (
    <AppBar position="sticky" sx={{ backgroundColor: 'white', color: 'black', boxShadow: 1 }}>
      <Container maxWidth="xl">
        <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
          {/* Logo */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="menu"
              sx={{ display: { xs: 'block', md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
            
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  component="img"
                  src="/logo.png"
                  alt="Logo"
                  sx={{ height: 40, width: 'auto' }}
                />
                <Box
                  component="span"
                  sx={{
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  E-Ticaret
                </Box>
              </Box>
            </Link>

            {/* Navigation Links - Desktop */}
            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 3 }}>
              <Button component={Link} to="/products" color="inherit">
                Ürünler
              </Button>
              <Button component={Link} to="/categories" color="inherit">
                Kategoriler
              </Button>
              <Button component={Link} to="/about" color="inherit">
                Hakkımızda
              </Button>
              <Button component={Link} to="/contact" color="inherit">
                İletişim
              </Button>
            </Box>
          </Box>

          {/* Search Bar */}
          <Box sx={{ flexGrow: 1, maxWidth: 600, mx: 3 }}>
            <form onSubmit={handleSearchSubmit}>
              <Search>
                <SearchIconWrapper>
                  <SearchIcon />
                </SearchIconWrapper>
                <StyledInputBase
                  placeholder="Ürün ara..."
                  inputProps={{ 'aria-label': 'search' }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </Search>
            </form>
          </Box>

          {/* Icons */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton color="inherit" onClick={() => dispatch(toggleSearch())}>
              {isSearchOpen ? <CloseIcon /> : <SearchIcon />}
            </IconButton>
            
            <IconButton color="inherit" component={Link} to="/wishlist">
              <Badge badgeContent={0} color="error">
                <FavoriteIcon />
              </Badge>
            </IconButton>
            
            <IconButton color="inherit" onClick={() => dispatch(toggleCart())}>
              <Badge badgeContent={itemCount} color="error">
                <CartIcon />
              </Badge>
            </IconButton>

            {isAuthenticated ? (
              <>
                <IconButton onClick={handleMenuOpen} color="inherit">
                  <Avatar sx={{ width: 32, height: 32, bgcolor: '#FF6B6B' }}>
                    {user?.first_name?.charAt(0) || user?.username?.charAt(0) || <PersonIcon />}
                  </Avatar>
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleMenuClose}
                >
                  <MenuItem component={Link} to="/dashboard" onClick={handleMenuClose}>
                    Profilim
                  </MenuItem>
                  <MenuItem component={Link} to="/orders" onClick={handleMenuClose}>
                    Siparişlerim
                  </MenuItem>
                  <MenuItem component={Link} to="/addresses" onClick={handleMenuClose}>
                    Adreslerim
                  </MenuItem>
                  <MenuItem onClick={handleLogout}>
                    Çıkış Yap
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  component={Link}
                  to="/login"
                  variant="outlined"
                  size="small"
                  sx={{ borderRadius: 2 }}
                >
                  Giriş Yap
                </Button>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  size="small"
                  sx={{
                    borderRadius: 2,
                    background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                  }}
                >
                  Kayıt Ol
                </Button>
              </Box>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Header;