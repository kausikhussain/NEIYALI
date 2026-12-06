import { BagProvider } from "./store";
import SmoothScroll from "./SmoothScroll";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import WishlistDrawer from "./WishlistDrawer";
import SearchModal from "./SearchModal";
import CheckoutModal from "./CheckoutModal";
import VideoConciergeModal from "./VideoConciergeModal";
import FloatingConcierge from "./FloatingConcierge";
import Intro from "./Intro";

export default function StoreShell({
  children,
  withIntro = false,
}: {
  children: React.ReactNode;
  withIntro?: boolean;
}) {
  return (
    <BagProvider>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <SmoothScroll />
      {withIntro && <Intro />}
      <Navbar />
      <div id="main-content" tabIndex={-1}>
        {children}
      </div>
      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <SearchModal />
      <CheckoutModal />
      <VideoConciergeModal />
      <FloatingConcierge />
    </BagProvider>
  );
}
