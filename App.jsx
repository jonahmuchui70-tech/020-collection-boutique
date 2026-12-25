
import AdminDashboard from "./admin/AdminDashboard";
import AdminLogin from "./admin/AdminLogin";
import { useState, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Home from "./pages/home";
import Cart from "./components/Cart";
import ShopInfo from "./components/ShopInfo"
import Auth from "./components/Auth";
import Checkout from "./components/Checkout";
function App() {
  const [adminToken, setAdminToken] = useState(
    () =>
      localStorage.getItem("adminToken")
  );
  const [showAdminLogin,
    setShowAdminLogin] = useState(false);
  const [cart, setCart] = useState([]);
  const [customerAuth,
     setCustomerAuth] = useState(() => {
      const savedAuth = 
      localStorage.getItem("customerAuth");
      return savedAuth ? JSON.parse(savedAuth) : null;
    });
    useEffect(() => {
      if (customerAuth) {
        localStorage.setItem(
          "customerAuth",
          JSON.stringify(customerAuth)
        );
      } else {
        localStorage.removeItem("customerAuth");
      }
    }, [customerAuth]);
  const [showAuth, setShowAuth] = useState(false);
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

// Add products to cart
const addToCart = (product) => {

  if (product.stock <= 0) {
    toast.error("This product is out of stock!");
    return;
  }

  const existingItem = cart.find(
    item => item.id === product.id
  );

  if (
    existingItem &&
    existingItem.quantity >= product.stock
  ) {
    toast.error("Sorry, available stock limit reached!");
    return;
  }

  setCart(previousCart => {

    const existing = previousCart.find(
      item => item.id === product.id
    );

    if (existing) {
      return previousCart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }

    return [
      ...previousCart,
      { ...product, quantity: 1 }
    ];

  });

  toast.success(`${product.name} added to cart!`);
};

// Count total quantities
const cartCount = cart.reduce(
(total, item) => total + item.quantity,
0
);

return (
<div className="min-h-screen bg-gray-100">

  <Toaster
    position="top-right"
    reverseOrder={false}
    toastOptions={{
      duration: 3000,
      style: {
        background: "#282828",
        color: "#ffffff",
        borderRadius: "10px",
        padding: "14px",
      },
      success: {
        iconTheme: {
          primary: "#F68B1E",
          secondary: "#ffffff",
        },
      },
    }}
  />

  {adminToken ? (
    <AdminDashboard
     onBack={() => {
      localStorage.removeItem("adminToken");
     
      setAdminToken(null);
    }}
    />
  ): showAdminLogin ?(
    <AdminLogin
    onLogin={(token) => {
      localStorage.setItem("adminToken", token);
      setAdminToken(token);
      setShowAdminLogin(false);
    }}
    />
  ):(
  <>

  <Navbar
    cartCount={cartCount}
    onCartClick={() => setShowCart(!showCart)}
    onLoginClick={() => {
      setPendingCheckout(false);
      setShowAuth(true);
    }}
    searchTerm={searchTerm}
    onSearchChange={setSearchTerm}
  />
  {!adminToken && (
    <button
    onClick={() =>
      setShowAdminLogin(true)}
      className="bg-orange-500
      text-white px-5 py-2 rounded-lg m-4"
      >
        Admin login
      </button>
   ) }
  

  {!searchTerm.trim() && !showCart
  && !showCheckout && <Hero />}  

 {showAuth ? (
   <Auth
     onAuthSuccess={(authData) => {
      localStorage.setItem(
        "customerAuth",
         JSON.stringify(authData));
       setCustomerAuth(authData);
       setShowAuth(false);
       if (pendingCheckout) {
         setShowCheckout(true);
       }
       setPendingCheckout(false);
     }}
     onCancel={() => setShowAuth(false)}
   />
 ) : showCheckout ? (
  
   <Checkout
     cart={cart}
     token={customerAuth?.token}
     customer={customerAuth?.customer}
     onBack={() => 
      setShowCheckout(false)}
   />
 ) : showCart ? (
   <Cart
     cart={cart}
     setCart={setCart}
     onClose={() => setShowCart(false)}
     onCheckout={() => {
       setShowCart(false);
       if (customerAuth) {
         setShowCheckout(true);
       } else {
         setPendingCheckout(true);
         setShowAuth(true);
         toast("Please log in to proceed to checkout.");
       }
     }}
   />
 ) : (
   <Home
   
     onAddToCart={addToCart}
     searchTerm={searchTerm}
   />
 )}
{!showCart && <ShopInfo/>}
</>
  )}
  </div>




);
}
export default App ;



