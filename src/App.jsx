import { lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CookieBar from "./components/CookieBar";
import ScrollManager from "./components/ScrollManager";
import Loader from "./components/Loader";
import Home from "./pages/Home";

const ServiceDetail = lazy(() => import("./pages/ServiceDetail"));
const WorksPage = lazy(() => import("./pages/WorksPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Admin = lazy(() => import("./admin/Admin"));

export default function App() {
    const { pathname } = useLocation();
    const isAdmin = pathname.startsWith("/admin");

    if (isAdmin) {
        return (
            <Suspense fallback={<Loader full />}>
                <ScrollManager />
                <Routes>
                    <Route path="/admin/*" element={<Admin />} />
                </Routes>
            </Suspense>
        );
    }

    return (
        <div className="flex min-h-svh flex-col bg-white">
            <ScrollManager />
            <Navbar />

            <main className="flex-1">
                <Suspense fallback={<Loader full />}>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/dienst/:slug" element={<ServiceDetail />} />
                        <Route path="/projecten" element={<WorksPage />} />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="/juridisch/:doc" element={<LegalPage />} />
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </Suspense>
            </main>

            <Footer />
            <CookieBar />
        </div>
    );
}
