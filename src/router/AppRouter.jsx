import { createBrowserRouter } from "react-router";

import CommonLayout from "../layout/CommonLayout";
import DashboardLayout from "../layout/DashboardLayout";

import Home from "../pages/Home";
import RegisterPage from "../pages/RegisterPage";
import LoginPage from "../pages/LoginPage";
import NotFound from "../pages/NotFound";

import DashboardHome from "../pages/DashboardPages/DashboardHome";
import ProductUpload from "../pages/DashboardPages/ProductUpload";
import ManageProducts from "../pages/DashboardPages/ManageProduct";
import ManageCategories from "../pages/DashboardPages/ManageCategories";
import ManageOrders from "../pages/DashboardPages/ManageOrders";
import ManageCustomers from "../pages/DashboardPages/ManageCustomers";
import ManageReviews from "../pages/DashboardPages/ManageReviews";
import SalesAnalytics from "../pages/DashboardPages/SalesAnalytics";
import CartPage from "../pages/CartPage";
import ProductDetailsPage from "../pages/ProductDetails";
import AllProductsPage from "../pages/AllProducts";
import CategoryProducts from "../pages/CategoryProducts";
import PublicRoute from "../pages/PublicRoute";
import ProtectedRoute from "../pages/ProtectedRoute";
import ProfileLayout from "../pages/UserProfile/ProfileLayout";
import Shop from "../pages/Shop";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <CommonLayout />,
    errorElement: <NotFound />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "shop",
        element: <Shop />,
        children: [
          { index: true, element: <AllProductsPage /> },
          { path: ":categoryId/:categoryName", element: <CategoryProducts /> },
        ],
      },
      {
        path: "cart",
        element: (
          <ProtectedRoute>
            <CartPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "products/:productId",
        element: <ProductDetailsPage />,
      },
    ],
  },
  {
    path: "/register",
    element: (
      <PublicRoute>
        <RegisterPage />
      </PublicRoute>
    ),
  },
  {
    path: "/login",
    element: (
      <PublicRoute>
        <LoginPage />
      </PublicRoute>
    ),
  },
    {
      path: "/profile",
      element: <ProtectedRoute >
          <ProfileLayout />
      </ProtectedRoute>,
      errorElement: <NotFound/>
    },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    errorElement: <NotFound />,
    children: [
      {
        index: true,
        element: <DashboardHome />,
      },
      {
        path: "upload",
        element: <ProductUpload />,
      },
      {
        path: "products",
        element: <ManageProducts />,
      },
      {
        path: "categories",
        element: <ManageCategories />,
      },
      {
        path: "orders",
        element: <ManageOrders />,
      },
      {
        path: "customers",
        element: <ManageCustomers />,
      },
      {
        path: "reviews",
        element: <ManageReviews />,
      },
      {
        path: "analytics",
        element: <SalesAnalytics />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);