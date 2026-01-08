import React from 'react';

// Pages
import Home from './pages/Home';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';

export interface RouteConfig {
  path: string;
  component: React.ComponentType;
  protected?: boolean;
  exact?: boolean;
}

const routes: RouteConfig[] = [
  {
    path: '/',
    component: Home,
    exact: true,
  },
  {
    path: '/products',
    component: ProductList,
  },
  {
    path: '/product/:slug',
    component: ProductDetail,
  },
  {
    path: '/cart',
    component: Cart,
  },
  {
    path: '/checkout',
    component: Checkout,
    protected: true,
  },
  {
    path: '/login',
    component: Login,
  },
  {
    path: '/register',
    component: Register,
  },
  {
    path: '/dashboard',
    component: Dashboard,
    protected: true,
  },
  {
    path: '/dashboard/orders',
    component: Dashboard,
    protected: true,
  },
  {
    path: '/dashboard/addresses',
    component: Dashboard,
    protected: true,
  },
  {
    path: '/dashboard/wishlist',
    component: Dashboard,
    protected: true,
  },
  {
    path: '/dashboard/settings',
    component: Dashboard,
    protected: true,
  },
  {
    path: '/categories',
    component: ProductList,
  },
  {
    path: '/category/:slug',
    component: ProductList,
  },
  {
    path: '/search',
    component: ProductList,
  },
  {
    path: '*',
    component: NotFound,
  },
];

export default routes;