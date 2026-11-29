import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import StorefrontLayout from './storefront/components/StorefrontLayout';
import StoreHome from './storefront/pages/StoreHome';
import VendorsPage from './storefront/pages/VendorsPage';
import VendorProductsPage from './storefront/pages/VendorProductsPage';
import ProductPage from './storefront/pages/ProductPage';
import CartPage from './storefront/pages/CartPage';
import CheckoutPage from './storefront/pages/CheckoutPage';
import ThankYouPage from './storefront/pages/ThankYouPage';
import LoginPage from './storefront/pages/LoginPage';
import ProfilePage from './storefront/pages/ProfilePage';
import OrdersPage from './storefront/pages/OrdersPage';
import TrackingPage from './storefront/pages/TrackingPage';
import VendorSignupPage from './storefront/pages/VendorSignupPage';

export default function App() {
  return <BrowserRouter><Routes><Route element={<StorefrontLayout />}><Route path="/" element={<StoreHome />} /><Route path="/store/vendors" element={<VendorsPage />} /><Route path="/store/vendors/:vendorId" element={<VendorProductsPage />} /><Route path="/store/products/:productId" element={<ProductPage />} /><Route path="/store/cart" element={<CartPage />} /><Route path="/store/checkout" element={<CheckoutPage />} /><Route path="/store/thank-you/:orderId" element={<ThankYouPage />} /><Route path="/store/login" element={<LoginPage />} /><Route path="/store/vendor-signup" element={<VendorSignupPage />} /><Route path="/store/profile" element={<ProfilePage />} /><Route path="/store/orders" element={<OrdersPage />} /><Route path="/store/orders/:orderId/tracking" element={<TrackingPage />} /></Route><Route path="*" element={<Navigate to="/" replace />} /></Routes></BrowserRouter>;
}
