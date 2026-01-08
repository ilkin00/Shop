#!/bin/bash

echo "Kalan hatalar düzeltiliyor..."

# 1. Formatters dosyasını src içine taşı
echo "Formatters dosyası düzeltiliyor..."
rm -f src/utils/formatters.ts

# Doğru path ile yeniden oluştur
cat > src/utils/formatters.ts << 'EOF'
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
  }).format(price);
};

export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};
EOF

# 2. Import path'lerini düzelt
echo "Import path'leri düzeltiliyor..."

# Cart.tsx - relative path düzelt
sed -i "s/import { formatPrice } from '..\/..\/utils\/formatters';/import { formatPrice } from '..\/utils\/formatters';/g" src/pages/Cart.tsx

# Checkout.tsx - relative path düzelt
sed -i "s/import { formatPrice } from '..\/..\/utils\/formatters';/import { formatPrice } from '..\/utils\/formatters';/g" src/pages/Checkout.tsx

# 3. React Query import'unu doğrula
echo "React Query import'ları kontrol ediliyor..."

# Eğer @tanstack/react-query yoksa, react-query kullan
if ! npm list @tanstack/react-query > /dev/null 2>&1; then
    echo "@tanstack/react-query yüklü değil, react-query kullanılıyor..."
    
    # Tüm import'ları eski haline çevir
    sed -i "s/import { useQuery, useMutation, useQueryClient } from '@tanstack\/react-query';/import { useQuery, useMutation, useQueryClient } from 'react-query';/g" src/pages/Cart.tsx
    sed -i "s/import { useQuery, useMutation } from '@tanstack\/react-query';/import { useQuery, useMutation } from 'react-query';/g" src/pages/Checkout.tsx
    sed -i "s/import { useQuery } from '@tanstack\/react-query';/import { useQuery } from 'react-query';/g" src/pages/Dashboard.tsx
    sed -i "s/import { useQuery } from '@tanstack\/react-query';/import { useQuery } from 'react-query';/g" src/pages/Home.tsx
    sed -i "s/import { useQuery, useMutation, useQueryClient } from '@tanstack\/react-query';/import { useQuery, useMutation, useQueryClient } from 'react-query';/g" src/pages/ProductDetail.tsx
    sed -i "s/import { useQuery } from '@tanstack\/react-query';/import { useQuery } from 'react-query';/g" src/pages/ProductList.tsx
    
    # react-query paketini yükle
    npm install react-query
fi

# 4. Eksik type'lar için düzeltme
echo "Eksik type tanımlamaları ekleniyor..."

# Login.tsx için User type'ı düzelt
if grep -q "User" src/pages/Login.tsx; then
    cat > src/types/user.ts << 'EOF'
export interface User {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_vendor: boolean;
  phone?: string;
  total_spent: number;
  date_joined: string;
}
EOF
fi

# 5. ProductDetail.tsx module hatasını düzelt
echo "ProductDetail.tsx module hatası düzeltiliyor..."
if [ -f "src/components/products/ProductDetail.tsx" ]; then
    # Dosyanın sonuna export ekle
    if ! grep -q "export default" src/components/products/ProductDetail.tsx && ! grep -q "export {" src/components/products/ProductDetail.tsx; then
        echo "" >> src/components/products/ProductDetail.tsx
        echo "export {};" >> src/components/products/ProductDetail.tsx
    fi
fi

# 6. ProductDetail sayfasını kontrol et (src/pages/ProductDetail.tsx)
echo "ProductDetail sayfa component'i düzeltiliyor..."
if [ -f "src/pages/ProductDetail.tsx" ]; then
    # Component adını kontrol et ve export et
    if grep -q "const ProductDetail" src/pages/ProductDetail.tsx; then
        # Son satıra default export ekle
        if ! tail -1 src/pages/ProductDetail.tsx | grep -q "export default"; then
            echo "" >> src/pages/ProductDetail.tsx
            echo "export default ProductDetail;" >> src/pages/ProductDetail.tsx
        fi
    fi
fi

# 7. PageChange handler düzeltmesi (ProductList.tsx)
echo "Pagination handler düzeltiliyor..."
if [ -f "src/pages/ProductList.tsx" ]; then
    # handlePageChange fonksiyonunu bul ve düzelt
    if grep -q "handlePageChange.*event.*React.ChangeEvent" src/pages/ProductList.tsx; then
        # Fonksiyonu değiştir
        sed -i '/const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {/,/};/c\
const handlePageChange = (page: number) => {\n  setPage(page);\n};' src/pages/ProductList.tsx
        
        # Pagination component kullanımını düzelt
        sed -i 's/onPageChange={handlePageChange}/onPageChange={(page) => handlePageChange(page)}/g' src/pages/ProductList.tsx
    fi
fi

# 8. API call'lar için any type ekle
echo "API response type'ları düzeltiliyor..."

# Home.tsx
sed -i 's/onSuccess: (data) => {/onSuccess: (data: any) => {/g' src/pages/Home.tsx
sed -i 's/onError: (error) => {/onError: (error: any) => {/g' src/pages/Home.tsx

# Checkout.tsx
sed -i 's/onSuccess: (data) => {/onSuccess: (data: any) => {/g' src/pages/Checkout.tsx
sed -i 's/onError: (error) => {/onError: (error: any) => {/g' src/pages/Checkout.tsx

# 9. Eksik icon import'larını kontrol et
echo "Icon import'ları kontrol ediliyor..."

# PaymentForm.tsx için Paid icon kontrolü
if grep -q "Paid as PayPalIcon" src/components/checkout/PaymentForm.tsx; then
    # Paid icon'un import edildiğinden emin ol
    if ! grep -q "Paid as" src/components/checkout/PaymentForm.tsx; then
        sed -i "s/  Paid as PayPalIcon,/  Paid as PayPalIcon,/g" src/components/checkout/PaymentForm.tsx
    fi
fi

# 10. build için cache temizle
echo "Build cache temizleniyor..."
rm -rf node_modules/.cache

# 11. Package.json scripts kontrolü
echo "Package.json kontrol ediliyor..."
if [ -f "package.json" ]; then
    # Build script'i kontrol et
    if ! grep -q '"build": "react-scripts build"' package.json; then
        sed -i 's/"build":.*/"build": "react-scripts build",/g' package.json
    fi
fi

echo "Düzeltmeler tamamlandı!"
echo "Şimdi projeyi başlatmak için:"
echo "npm start"
echo ""
echo "Eğer hala hata alıyorsanız:"
echo "1. npm install --force"
echo "2. rm -rf node_modules/.cache"
echo "3. npm start"