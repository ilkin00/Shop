import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Drawer,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Slider,
  TextField,
  Button,
  IconButton,
  Breadcrumbs,
  Link as MuiLink,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  FilterList as FilterIcon,
  Close as CloseIcon,
  GridView as GridViewIcon,
  ViewList as ViewListViewIcon,
} from '@mui/icons-material';
import { useSearchParams, useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import ProductGrid from '../components/products/ProductGrid';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { productAPI, Category, Product, PaginatedResponse } from '../api/products';

const ProductList: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { slug } = useParams<{ slug: string }>();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('created_at');
  const [page, setPage] = useState(1);

  const searchQuery = searchParams.get('q') || '';
  const categorySlug = slug || '';

  // Fetch categories
  const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => productAPI.getAllCategories().then(res => res.data),
  });

  // Fetch products
  const {
    data: productsData,
    isLoading: productsLoading,
    error,
  } = useQuery({
    queryKey: ['products', page, searchQuery, categorySlug, sortBy],
    queryFn: () => {
      const params: any = {
        page,
        ordering: sortBy === 'created_at' ? '-created_at' : sortBy,
      };

      if (searchQuery) {
        return productAPI.searchProducts(searchQuery, params).then(res => res.data);
      }

      if (categorySlug) {
        return productAPI.getCategoryProducts(categorySlug, params).then(res => res.data);
      }

      return productAPI.getAllProducts(params).then(res => res.data);
    }
  });

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    setSearchParams({ page: newPage.toString() });
  };

  const handleFilterToggle = () => {
    setIsFilterOpen(!isFilterOpen);
  };

  const handlePriceChange = (event: Event, newValue: number | number[]) => {
    setPriceRange(newValue as [number, number]);
  };

  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleSortChange = (event: any) => {
    setSortBy(event.target.value as string);
  };

  const handleApplyFilters = () => {
    setIsFilterOpen(false);
  };

  const handleClearFilters = () => {
    setPriceRange([0, 10000]);
    setSelectedCategories([]);
    console.log('Filters cleared');
  };

  const categories: Category[] = Array.isArray(categoriesData) ? categoriesData : [];
  const productsDataTyped = productsData as PaginatedResponse<Product> | undefined;
  const products: Product[] = productsDataTyped?.results || [];
  const totalCount: number = productsDataTyped?.count || 0;
  const pageSize = 12;
  const totalPages = Math.ceil(totalCount / pageSize) || 1;

  const isLoading = categoriesLoading || productsLoading;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      
      <Container maxWidth="lg" sx={{ flexGrow: 1, py: 4 }}>
        {/* Breadcrumbs */}
        <Breadcrumbs sx={{ mb: 3 }}>
          <MuiLink component={Link} to="/" color="inherit">
            Ana Sayfa
          </MuiLink>
          <Typography color="text.primary">
            {searchQuery ? `"${searchQuery}" Araması` : categorySlug ? 'Kategori' : 'Ürünler'}
          </Typography>
        </Breadcrumbs>

        {/* Page Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
            {searchQuery
              ? `"${searchQuery}" için sonuçlar`
              : categorySlug
              ? categories.find((c: Category) => c.slug === categorySlug)?.name || 'Kategori'
              : 'Tüm Ürünler'}
          </Typography>
          <Typography color="text.secondary">
            {totalCount} ürün bulundu
          </Typography>
        </Box>

        {/* Flexbox ile iki kolonlu layout */}
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', md: 'row' },
          gap: 3
        }}>
          {/* Filters Sidebar (Desktop) */}
          <Box 
            sx={{ 
              flex: { md: 1 },
              maxWidth: { md: '300px' },
              display: { xs: 'none', md: 'block' }
            }}
          >
            <Box sx={{ position: 'sticky', top: 20 }}>
              {/* Categories Filter */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Kategoriler
                </Typography>
                <FormGroup>
                  {categories.length > 0 ? (
                    categories.map((category: Category) => (
                      <FormControlLabel
                        key={category.id}
                        control={
                          <Checkbox
                            checked={selectedCategories.includes(category.id)}
                            onChange={() => handleCategoryToggle(category.id)}
                          />
                        }
                        label={`${category.name} (${category.product_count || 0})`}
                      />
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Kategori bulunamadı
                    </Typography>
                  )}
                </FormGroup>
              </Box>

              {/* Price Filter */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Fiyat Aralığı
                </Typography>
                <Slider
                  value={priceRange}
                  onChange={handlePriceChange}
                  valueLabelDisplay="auto"
                  min={0}
                  max={10000}
                  step={100}
                  valueLabelFormat={(value) => `₺${value}`}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                  <Typography variant="body2">₺{priceRange[0]}</Typography>
                  <Typography variant="body2">₺{priceRange[1]}</Typography>
                </Box>
              </Box>

              {/* Apply Filters Button */}
              <Button
                variant="contained"
                fullWidth
                onClick={handleApplyFilters}
                sx={{
                  background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                }}
              >
                Filtreleri Uygula
              </Button>

              {/* Clear Filters Button */}
              <Button
                variant="outlined"
                fullWidth
                onClick={handleClearFilters}
                sx={{ mt: 2 }}
              >
                Filtreleri Temizle
              </Button>
            </Box>
          </Box>

          {/* Products Grid */}
          <Box sx={{ flex: { md: 3 } }}>
            <div>
              {/* Toolbar */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <IconButton
                    onClick={handleFilterToggle}
                    sx={{ display: { md: 'none' } }}
                  >
                    <FilterIcon />
                  </IconButton>
                  <Typography variant="body2" color="text.secondary">
                    {totalCount} ürün
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  {/* View Mode Toggle */}
                  <Box sx={{ display: 'flex', border: '1px solid #e0e0e0', borderRadius: 1 }}>
                    <IconButton
                      size="small"
                      onClick={() => setViewMode('grid')}
                      sx={{
                        bgcolor: viewMode === 'grid' ? '#f5f5f5' : 'transparent',
                        borderRadius: 0,
                      }}
                    >
                      <GridViewIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => setViewMode('list')}
                      sx={{
                        bgcolor: viewMode === 'list' ? '#f5f5f5' : 'transparent',
                        borderRadius: 0,
                      }}
                    >
                      <ViewListViewIcon fontSize="small" />
                    </IconButton>
                  </Box>

                  {/* Sort Dropdown */}
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Sırala</InputLabel>
                    <Select
                      value={sortBy}
                      label="Sırala"
                      onChange={handleSortChange}
                    >
                      <MenuItem value="created_at">En Yeni</MenuItem>
                      <MenuItem value="price_asc">Fiyat (Artan)</MenuItem>
                      <MenuItem value="price_desc">Fiyat (Azalan)</MenuItem>
                      <MenuItem value="name_asc">İsim (A-Z)</MenuItem>
                      <MenuItem value="name_desc">İsim (Z-A)</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              {/* Products */}
              {isLoading ? (
                <LoadingSpinner />
              ) : error ? (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <Typography color="error">
                    Ürünler yüklenirken bir hata oluştu
                  </Typography>
                </Box>
              ) : (
                <>
                  <ProductGrid
                    products={products}
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </>
              )}
            </div>
          </Box>
        </Box>
      </Container>

      {/* Mobile Filter Drawer */}
      <Drawer
        anchor="left"
        open={isFilterOpen}
        onClose={handleFilterToggle}
        PaperProps={{
          sx: { width: 300, p: 3 },
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6">Filtreler</Typography>
          <IconButton onClick={handleFilterToggle}>
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Mobile Filters Content */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Kategoriler
          </Typography>
          <FormGroup>
            {categories.length > 0 ? (
              categories.map((category: Category) => (
                <FormControlLabel
                  key={category.id}
                  control={
                    <Checkbox
                      checked={selectedCategories.includes(category.id)}
                      onChange={() => handleCategoryToggle(category.id)}
                    />
                  }
                  label={`${category.name} (${category.product_count || 0})`}
                />
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                Kategori bulunamadı
              </Typography>
            )}
          </FormGroup>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Fiyat Aralığı
          </Typography>
          <Slider
            value={priceRange}
            onChange={handlePriceChange}
            valueLabelDisplay="auto"
            min={0}
            max={10000}
            step={100}
            valueLabelFormat={(value) => `₺${value}`}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
            <Typography variant="body2">₺{priceRange[0]}</Typography>
            <Typography variant="body2">₺{priceRange[1]}</Typography>
          </Box>
        </Box>

        <Button
          variant="contained"
          fullWidth
          onClick={handleApplyFilters}
          sx={{
            background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
            mb: 2
          }}
        >
          Filtreleri Uygula
        </Button>

        <Button
          variant="outlined"
          fullWidth
          onClick={handleClearFilters}
        >
          Filtreleri Temizle
        </Button>
      </Drawer>

      <Footer />
    </Box>
  );
};

export default ProductList;