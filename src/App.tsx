import { lazy, Suspense } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SettingsProvider } from "@/context/SettingsContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const Home = lazy(() => import("@/pages/Home"));
const Shop = lazy(() => import("@/pages/Shop"));
const ProductDetail = lazy(() => import("@/pages/ProductDetail"));

// Admin pages
const AdminLogin = lazy(() => import("@/pages/admin/Login"));
const AdminSetup = lazy(() => import("@/pages/admin/Setup"));
const AdminDashboard = lazy(() => import("@/pages/admin/Dashboard"));
const AdminProducts = lazy(() => import("@/pages/admin/Products"));
const AdminProductForm = lazy(() => import("@/pages/admin/ProductForm"));
const AdminCategories = lazy(() => import("@/pages/admin/Categories"));
const AdminReviews = lazy(() => import("@/pages/admin/Reviews"));
const AdminHomepage = lazy(() => import("@/pages/admin/Homepage"));
const AdminSettings = lazy(() => import("@/pages/admin/Settings"));

const queryClient = new QueryClient();

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function StoreRouter() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <Suspense fallback={<PageLoader />}>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/shop" component={Shop} />
            <Route path="/product/:id" component={ProductDetail} />
            <Route component={NotFound} />
          </Switch>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}


function App() {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <SettingsProvider>
          <TooltipProvider>
            <WouterRouter base={base}>
              <ErrorBoundary>
                <Suspense fallback={<PageLoader />}>
                  <Switch>
                    {/* Admin routes — no Navbar/Footer */}
                    <Route path="/admin/setup" component={AdminSetup} />
                    <Route path="/admin" component={AdminLogin} />
                    <Route path="/admin/login" component={AdminLogin} />
                    <Route path="/admin/dashboard" component={AdminDashboard} />
                    <Route path="/admin/products/new" component={AdminProductForm} />
                    <Route path="/admin/products/:id/edit" component={AdminProductForm} />
                    <Route path="/admin/products" component={AdminProducts} />
                    <Route path="/admin/categories" component={AdminCategories} />
                    <Route path="/admin/reviews" component={AdminReviews} />
                    <Route path="/admin/homepage" component={AdminHomepage} />
                    <Route path="/admin/settings" component={AdminSettings} />
                    {/* Store routes */}
                    <Route component={StoreRouter} />
                  </Switch>
                </Suspense>
              </ErrorBoundary>
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </SettingsProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
