import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import WhatsAppButton from "../components/layout/WhatsAppButton";
import PhoneButton from "../components/layout/PhoneButton";
import { Outlet } from "react-router-dom";

const WebsiteLayout = () => (
  <div className="min-h-screen flex flex-col">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <PhoneButton />
    <WhatsAppButton />
    <Footer />
  </div>
);

export default WebsiteLayout;
