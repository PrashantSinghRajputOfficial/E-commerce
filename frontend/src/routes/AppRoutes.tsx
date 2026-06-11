import { Routes, Route, Outlet } from "react-router-dom";
import { lazy, Suspense } from "react";

import WebsiteLayout from "@/layouts/WebsiteLayout";
import AdminLayout from "@/layouts/AdminLayout";
import ProfileLayout from "@/layouts/ProfileLayout";

import ProtectedRoute from "./ProtectedRoutes";
import { Loader2 } from "lucide-react";

/* LOADER */
const PageLoader = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
    <Loader2 className="w-10 h-10 text-primary animate-spin" />
    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gold">Manifesting Experience...</p>
  </div>
);

/* WEBSITE PAGES (Critical - Direct Import) */
import Index from "@/pages/Index";
import Shop from "@/pages/Shop";
import ProductDetail from "@/pages/ProductDetail";
import Cart from "@/pages/Cart";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Blocked from "@/pages/Blocked";
import ForgotPassword from "@/pages/ForgotPassword";

/* WEBSITE PAGES (Lazy) */
const Story = lazy(() => import("@/pages/Story"));
const Craft = lazy(() => import("@/pages/Craft"));
const Boutiques = lazy(() => import("@/pages/Boutiques"));
const Checkout = lazy(() => import("@/pages/Checkout"));
const OrderConfirmation = lazy(() => import("@/pages/OrderConfirmation"));
const NotFound = lazy(() => import("@/pages/NotFound"));

/* PROFILE PAGES (Lazy) */
const ProfileDashboard = lazy(() => import("@/pages/profile/Dashboard"));
import MyProfile from "@/pages/profile/MyProfile";
const ProfileOrders = lazy(() => import("@/pages/profile/Orders"));
const ProfileOrderDetail = lazy(() => import("@/pages/profile/OrderDetail"));
const ProfileWishlist = lazy(() => import("@/pages/profile/Wishlist"));
const ProfileAddresses = lazy(() => import("@/pages/profile/Addresses"));
const ProfilePayments = lazy(() => import("@/pages/profile/PaymentMethods"));
const ProfileCoupons = lazy(() => import("@/pages/profile/Coupons"));
const ProfileNotifications = lazy(() => import("@/pages/profile/Notifications"));
const ProfileReviews = lazy(() => import("@/pages/profile/Reviews"));
const ProfileSettings = lazy(() => import("@/pages/profile/Settings"));

/* ADMIN PAGES (Lazy) */
const Dashboard = lazy(() => import("@/pages/admin/index"));
const Analytics = lazy(() => import("@/pages/admin/analytics"));
const Products = lazy(() => import("@/pages/admin/products"));
const ProductsNew = lazy(() => import("@/pages/admin/products.new"));
const ProductsEdit = lazy(() => import("@/pages/admin/products.edit"));
const Categories = lazy(() => import("@/pages/admin/categories"));
const CategoriesNew = lazy(() => import("@/pages/admin/categories.new"));
const CategoriesEdit = lazy(() => import("@/pages/admin/categories.edit"));
const Inventory = lazy(() => import("@/pages/admin/inventory"));
const Warehouse = lazy(() => import("@/pages/admin/warehouse"));
const WarehouseNew = lazy(() => import("@/pages/admin/warehouse.new"));
const WarehouseEdit = lazy(() => import("@/pages/admin/warehouse.edit"));
const Orders = lazy(() => import("@/pages/admin/orders"));
const Customers = lazy(() => import("@/pages/admin/customers"));
const Coupons = lazy(() => import("@/pages/admin/coupons"));
const CouponsNew = lazy(() => import("@/pages/admin/coupons.new"));
const Shipping = lazy(() => import("@/pages/admin/shipping"));
const Returns = lazy(() => import("@/pages/admin/returns"));
const Reviews = lazy(() => import("@/pages/admin/reviews"));
const Notifications = lazy(() => import("@/pages/admin/notifications"));
const Admins = lazy(() => import("@/pages/admin/admins"));
const AdminsEdit = lazy(() => import("@/pages/admin/admins.edit"));
const Settings = lazy(() => import("@/pages/admin/settings"));
const AdminProfile = lazy(() => import("@/pages/admin/Profile"));

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* WEBSITE ROUTES */}
        <Route element={<WebsiteLayout />}>
          <Route path="/" element={<Index />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />

          {/* PUBLIC PAGES */}
          <Route path="/story" element={<Story />} />
          <Route path="/craft" element={<Craft />} />
          <Route path="/boutiques" element={<Boutiques />} />

          {/* PUBLIC WISHLIST */}
          <Route path="/wishlist" element={<ProfileWishlist />} />

          {/* PROTECTED WEBSITE ROUTES */}
          <Route
            element={
              <ProtectedRoute adminOnly={false}>
                <Outlet />
              </ProtectedRoute>
            }
          >
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-confirmation" element={<OrderConfirmation />} />

            {/* REDESIGNED PROFILE SECTION */}
            <Route path="/profile" element={<ProfileLayout />}>
              <Route index element={<ProfileDashboard />} />
              <Route path="my-profile" element={<MyProfile />} />
              <Route path="orders" element={<ProfileOrders />} />
              <Route path="orders/:id" element={<ProfileOrderDetail />} />
              <Route path="wishlist" element={<ProfileWishlist />} />
              <Route path="addresses" element={<ProfileAddresses />} />
              <Route path="payments" element={<ProfilePayments />} />
              <Route path="coupons" element={<ProfileCoupons />} />
              <Route path="notifications" element={<ProfileNotifications />} />
              <Route path="reviews" element={<ProfileReviews />} />
              {/* <Route path="settings" element={<ProfileSettings />} /> */}
            </Route>
          </Route>
        </Route>

        {/* AUTH */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/blocked" element={<Blocked />} />

        {/* ADMIN ROUTES */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly={true}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="analytics" element={<Analytics />} />

          <Route path="products">
            <Route index element={<Products />} />
            <Route path="new" element={<ProductsNew />} />
            <Route path=":id/edit" element={<ProductsEdit />} />
          </Route>

          <Route path="categories">
            <Route index element={<Categories />} />
            <Route path="new" element={<CategoriesNew />} />
            <Route path=":id/edit" element={<CategoriesEdit />} />
          </Route>

          <Route path="inventory" element={<Inventory />} />

          <Route path="warehouse">
            <Route index element={<Warehouse />} />
            <Route path="new" element={<WarehouseNew />} />
            <Route path=":id/edit" element={<WarehouseEdit />} />
          </Route>

          <Route path="orders" element={<Orders />} />
          <Route path="customers" element={<Customers />} />

          <Route path="coupons">
            <Route index element={<Coupons />} />
            <Route path="new" element={<CouponsNew />} />
          </Route>

          <Route path="shipping" element={<Shipping />} />
          <Route path="returns" element={<Returns />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="admins" element={<Admins />} />
          <Route path="admins/:email/edit" element={<AdminsEdit />} />
          {/* <Route path="settings" element={<Settings />} /> */}
          <Route path="profile" element={<AdminProfile />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
