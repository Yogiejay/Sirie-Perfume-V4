import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AnnouncementBar from "./AnnouncementBar";

export default function Layout() {
  const { pathname } = useLocation();
  const isCheckout = pathname === "/checkout";
  return (
    <div className="flex flex-col min-h-screen">
      {!isCheckout && <AnnouncementBar />}
      <Navbar />
      <main className="flex-1 page-enter" key={pathname}>
        <Outlet />
      </main>
      {!isCheckout && <Footer />}
    </div>
  );
}
