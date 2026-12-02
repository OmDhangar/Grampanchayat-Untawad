import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import React, { Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Loader from "@/components/Loader";

// Lazy loaded pages to show loader during chunk load
const About = React.lazy(() => import("./pages/About"));
// const Activities = React.lazy(() => import("./pages/Activities"));
const Services = React.lazy(() => import("./pages/Services"));
const Contact = React.lazy(() => import("./pages/Contact"));
const AdminDashboard = React.lazy(() => import("./pages/AdminDashboard"));
const ClientDashboard = React.lazy(() => import("./pages/ClientDashboard"));
const NotFound = React.lazy(() => import("./pages/NotFound"));
const Home = React.lazy(() => import("./pages/Home"));
const Navbar = React.lazy(() => import("./components/Navbar"));
const Members = React.lazy(() => import("./pages/Members"));
const Gallery = React.lazy(() => import("./pages/Gallery"));
const Login = React.lazy(() => import("./pages/Login"));
const Register = React.lazy(() => import("./pages/Register"));
const NewApplication = React.lazy(() => import("./pages/NewApplication"));
const ApplicationDetails = React.lazy(() => import("./pages/ApplicationDetails"));
const BirthCertificate = React.lazy(() => import("./pages/forms/BirthCertificate"));
const DeathCertificate = React.lazy(() => import("./pages/forms/DeathCertificate"));
const MarriageCertificate = React.lazy(() => import("./pages/forms/MarriageCertificate"));
const LandRecord8A = React.lazy(() => import("./pages/forms/LandRecord8A"));
const NoOutstandingDebts = React.lazy(() => import("./pages/forms/NoOutstandingDebts"));
const DigitalSigned712 = React.lazy(() => import("./pages/forms/DigitalSigned712"));
const Taxation = React.lazy(() => import("./pages/forms/Taxation"));
const SelfDeclarations = React.lazy(() => import("./pages/SelfDeclarations"));
const Departments = React.lazy(() => import("./pages/Departments"));
const BlogDetails = React.lazy(() => import("./pages/BlogDetails"));
const AdminBlogManagement = React.lazy(() => import("./pages/AdminBlogManagement"));
const AdminGalleryManagement = React.lazy(() => import("./pages/AdminGalleryManagement"));
import InitialLoader from "@/components/InitialLoader";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AdminRoute } from "./components/AdminRoute";
import { LanguageProvider } from "./context/LanguageContext";
import SchemeFullDetails from "./pages/SchemeFullDetails";
import SchemeDetails from "./pages/SchemeDetails";
import Schemes from "./pages/Schemes";
import AdminSchemes from "./pages/AdminSchemes";

const queryClient = new QueryClient();

const App = () => (
  <LanguageProvider>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<Loader />}>
            <Routes>
            <Route path="/" element={<InitialLoader component={Home} />} />
            <Route path="/navbar" element={<Navbar />} />
            <Route path="/about" element={<About />} />
            {/* <Route path="/about/activities" element={<Activities />} /> */}
            <Route path="/services" element={<Services />} />
            <Route path="/services/selfdeclarations" element={<SelfDeclarations />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/about/members" element={<Members />} />
            <Route path="/about/gallery" element={<Gallery />} />
            <Route path="/about/departments" element={<Departments />} />
            <Route path="/blogs/:id" element={<BlogDetails />} />

            <Route path="/schemes" element={<Schemes />} />
            <Route path="/schemes/:year" element={<SchemeDetails />} />
            <Route path="/schemes/details/:idOrSlug" element={<SchemeFullDetails />} />
            <Route path="/admin/schemes" element={<AdminSchemes />} />

            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<ClientDashboard />} />
              <Route path="/apply" element={<NewApplication />} />
              <Route path="/application/:applicationId" element={<ApplicationDetails />} />
              
              {/* Application Form Routes */}
              <Route path="/apply/birth-certificate" element={<BirthCertificate />} />
              <Route path="/apply/death-certificate" element={<DeathCertificate />} />
              <Route path="/apply/marriage-certificate" element={<MarriageCertificate />} />
              <Route path="/apply/land-record-8a" element={<LandRecord8A />} />
              <Route path="/apply/no-outstanding-debts" element={<NoOutstandingDebts />} />
              <Route path="/apply/digital-signed-712" element={<DigitalSigned712 />} />
              <Route path="/services/taxation" element={<Taxation />} />
            </Route>
            
            {/* Admin Routes */}
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/blogs" element={<AdminBlogManagement />} />
              <Route path="/admin/gallery" element={<AdminGalleryManagement />} />
            </Route>
            
            {/* Legacy route redirect */}
            <Route path="/client" element={<ClientDashboard />} />
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  </LanguageProvider>
);

export default App;
