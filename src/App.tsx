import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import StorefrontLayout from './storefront/components/StorefrontLayout';
import StoreHome from './storefront/pages/StoreHome';
import CategoriesPage from './storefront/pages/CategoriesPage';
import BrandsPage from './storefront/pages/BrandsPage';
import VendorsPage from './storefront/pages/VendorsPage';
import VendorProductsPage from './storefront/pages/VendorProductsPage';
import ProductPage from './storefront/pages/ProductPage';
import CartPage from './storefront/pages/CartPage';
import CheckoutPage from './storefront/pages/CheckoutPage';
import ThankYouPage from './storefront/pages/ThankYouPage';
import LoginPage from './storefront/pages/LoginPage';
import ProfilePage from './storefront/pages/ProfilePage';
import OrdersPage from './storefront/pages/OrdersPage';
import ResetPasswordPage from './storefront/pages/ResetPasswordPage';
import AccountPage from './storefront/pages/AccountPage';
import TrackingPage from './storefront/pages/TrackingPage';
import VendorSignupPage from './storefront/pages/VendorSignupPage';
import DriverSignupPage from './storefront/pages/DriverSignupPage';
import CustomerSignupPage from './storefront/pages/CustomerSignupPage';
import AddressesPage from './storefront/pages/AddressesPage';
import SupportPage from './storefront/pages/SupportPage';
import SupportTicketDetailPage from './storefront/pages/SupportTicketDetailPage';
import ProductSearchPage from './storefront/pages/ProductSearchPage';
import HelpSupportPage from './storefront/pages/HelpSupportPage';

export default function App() {
  return <BrowserRouter><Routes><Route element={<StorefrontLayout />}><Route path="/" element={<StoreHome />} /><Route path="/store/search" element={<ProductSearchPage />} /><Route path="/store/categories" element={<CategoriesPage />} /><Route path="/categories/:categorySlug" element={<VendorsPage />} /><Route path="/categories/:categorySlug/vendors" element={<VendorsPage />} /><Route path="/store/brands" element={<BrandsPage />} /><Route path="/store/vendors" element={<VendorsPage />} /><Route path="/store/vendors/:vendorId" element={<VendorProductsPage />} /><Route path="/vendors/:vendorSlug" element={<VendorProductsPage />} /><Route path="/store/products/:productId" element={<ProductPage />} /><Route path="/store/cart" element={<CartPage />} /><Route path="/store/checkout" element={<CheckoutPage />} /><Route path="/store/thank-you/:orderId" element={<ThankYouPage />} /><Route path="/store/login" element={<LoginPage />} /><Route path="/store/signup" element={<CustomerSignupPage />} /><Route path="/store/vendor-signup" element={<VendorSignupPage />} /><Route path="/store/driver-signup" element={<DriverSignupPage />} /><Route path="/store/account" element={<AccountPage />} /><Route path="/store/profile" element={<ProfilePage />} /><Route path="/store/addresses" element={<AddressesPage />} /><Route path="/store/orders" element={<OrdersPage />} /><Route path="/store/reset-password" element={<ResetPasswordPage />} /><Route path="/store/orders/:orderId/tracking" element={<TrackingPage />} /><Route path="/store/help-support" element={<HelpSupportPage />} /><Route path="/store/support" element={<SupportPage />} /><Route path="/store/support/:publicId" element={<SupportTicketDetailPage />} /></Route><Route path="*" element={<Navigate to="/" replace />} /></Routes></BrowserRouter>;
}
