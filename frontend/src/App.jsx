import { useState, useEffect } from 'react';
import './App.css';
import Login from './Login';
import Register from './Register';

function App() {
  const [page, setPage] = useState('home');
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('default');
  const [myOrders, setMyOrders] = useState([]);
  const [showOrders, setShowOrders] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetails, setOrderDetails] = useState([]);
  const [showOrderSuccess, setShowOrderSuccess] = useState(false);
  const [orderSuccessId, setOrderSuccessId] = useState(null);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null;
    } catch (error) {
      return null;
    }
  });

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setPage('home');
    setShowOrders(false);
    setShowProfile(false);
    setShowCart(false);
    setShowOrderSuccess(false);
    setSelectedOrder(null);
    alert('Logged out successfully!');
  };

  useEffect(() => {
    fetch('https://econest-backend-l89g.onrender.com/api/products')
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(error => console.log('Error:', error));
  }, []);

  const addToCart = (product) => {
    setCart((oldCart) => {
      const existing = oldCart.find(item => item.id === product.id);

      if (existing) {
        return oldCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...oldCart, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const increaseQuantity = (id) => {
    setCart(cart.map(item =>
      item.id === id
        ? { ...item, quantity: item.quantity + 1 }
        : item
    ));
  };

  const decreaseQuantity = (id) => {
    setCart(cart.map(item =>
      item.id === id && item.quantity > 1
        ? { ...item, quantity: item.quantity - 1 }
        : item
    ));
  };

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity, 0
  );

  const handleCheckout = async () => {
    if (!user) {
      alert('Please Login First!');
      setPage('login');
      return;
    }

    if (cart.length === 0) {
      alert('Your Cart is Empty!');
      return;
    }

    try {
      const response = await fetch('https://econest-backend-l89g.onrender.com/api/orders/place', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: user.id,
          total_amount: total,
          items: cart
        })
      });

      const data = await response.json();

      if (response.ok) {
        setOrderSuccessId(data.orderId);
        setShowOrderSuccess(true);
        setCart([]);
        setShowCart(false);
        setShowOrders(false);
        setShowProfile(false);
      } else {
        alert('Order Failed!');
      }
    } catch (error) {
      alert('Server Connection Failed!');
    }
  };

  const handleMyOrders = async () => {
    if (!user) {
      alert('Please Login First!');
      setPage('login');
      return;
    }

    try {
      const response = await fetch(
        `https://econest-backend-l89g.onrender.com/api/orders/myorders/${user.id}`
      );

      const data = await response.json();

      if (response.ok) {
        setMyOrders(data);
        setShowOrders(true);
        setShowCart(false);
        setShowProfile(false);
        setShowOrderSuccess(false);
        setSelectedOrder(null);
      } else {
        alert('Unable to fetch orders!');
      }
    } catch (error) {
      alert('Server Connection Failed!');
    }
  };

  const handleOrderDetails = async (orderId) => {
    try {
      const response = await fetch(
        `https://econest-backend-l89g.onrender.com/api/orders/details/${user.id}/${orderId}`
      );

      const data = await response.json();

      if (response.ok) {
        setOrderDetails(data);
        setSelectedOrder(orderId);
      } else {
        alert('Unable to fetch order details!');
      }
    } catch (error) {
      alert('Server Connection Failed!');
    }
  };

  const filteredProducts = products
    .filter(product => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === 'All' || product.category === category;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sort === 'low') {
        return Number(a.price) - Number(b.price);
      }

      if (sort === 'high') {
        return Number(b.price) - Number(a.price);
      }

      return 0;
    });

  if (page === 'login') return <Login />;
  if (page === 'register') return <Register />;

  return (
    <div>
      <nav className="navbar">
        <h2>🌱 EcoNest</h2>

        <div>
          <a href="#" onClick={() => {
            setShowOrders(false);
            setShowProfile(false);
            setShowCart(false);
            setShowOrderSuccess(false);
            setPage('home');
          }}>Home</a>

          <a href="#products">Products</a>
          <a href="#about">About</a>

          {user ? (
            <>
              <button onClick={() => {
                setShowProfile(!showProfile);
                setShowOrders(false);
                setShowCart(false);
                setShowOrderSuccess(false);
              }}>
                My Profile
              </button>

              <button onClick={handleMyOrders}>My Orders</button>
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <button onClick={() => setPage('login')}>Login</button>
              <button onClick={() => setPage('register')}>Register</button>
            </>
          )}

          <button onClick={() => {
            setShowCart(!showCart);
            setShowOrders(false);
            setShowProfile(false);
            setShowOrderSuccess(false);
          }}>
            🛒 Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
          </button>
        </div>
      </nav>

      {showOrderSuccess && (
        <section className="cart">
          <h2>🎉 Order Placed Successfully!</h2>
          <p>Thank you for shopping with EcoNest.</p>
          <p><strong>Order ID:</strong> {orderSuccessId}</p>

          <button onClick={() => {
            setShowOrderSuccess(false);
            document.getElementById('products')?.scrollIntoView({
              behavior: 'smooth'
            });
          }}>
            Continue Shopping
          </button>

          <button onClick={handleMyOrders}>
            View My Orders
          </button>
        </section>
      )}

      {showProfile && user && (
        <section className="cart">
          <h2>My Profile</h2>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>User ID:</strong> {user.id}</p>

          <button onClick={() => setShowProfile(false)}>
            Close
          </button>
        </section>
      )}

      {showOrders && (
        <section className="cart">
          <h2>My Orders</h2>

          {myOrders.length === 0 ? (
            <p>No orders found!</p>
          ) : (
            myOrders.map(order => (
              <div className="cart-item" key={order.id}>
                <p>Order ID: {order.id}</p>
                <p>Total: ₹{order.total_amount}</p>
                <p>Status: {order.status}</p>
                <p>Date: {new Date(order.order_date).toLocaleString()}</p>

                <button onClick={() => handleOrderDetails(order.id)}>
                  View Details
                </button>

                {selectedOrder === order.id && (
                  <div>
                    <h3>Order Details</h3>

                    {orderDetails.length === 0 ? (
                      <p>No items found!</p>
                    ) : (
                      orderDetails.map((item, index) => (
                        <p key={index}>
                          {item.name} - Quantity: {item.quantity} - Price: ₹{item.price}
                        </p>
                      ))
                    )}

                    <button onClick={() => setSelectedOrder(null)}>
                      Close Details
                    </button>
                  </div>
                )}
              </div>
            ))
          )}

          <button onClick={() => {
            setShowOrders(false);
            setSelectedOrder(null);
          }}>
            Close
          </button>
        </section>
      )}

      {showCart && (
        <div className="cart">
          <h2>My Shopping Cart</h2>

          {cart.length === 0 ? (
            <p>Your cart is empty!</p>
          ) : (
            cart.map(item => (
              <div className="cart-item" key={item.id}>
                <span>{item.name}</span>

                <button onClick={() => decreaseQuantity(item.id)}>
                  -
                </button>

                <span>{item.quantity}</span>

                <button onClick={() => increaseQuantity(item.id)}>
                  +
                </button>

                <span>₹{item.price * item.quantity}</span>

                <button onClick={() => removeFromCart(item.id)}>
                  Remove
                </button>
              </div>
            ))
          )}

          <h3>Total: ₹{total}</h3>

          <button onClick={handleCheckout}>
            Checkout
          </button>
        </div>
      )}

      <section className="hero">
        {user && <h2>Welcome, {user.name}!</h2>}

        <h1>Shop Green, Live Clean.</h1>
        <p>Discover sustainable products for a better tomorrow.</p>
        <a href="#products" className="shop-btn">Shop Now</a>
      </section>

      <section className="products" id="products">
        <h2>Our Best Products</h2>

        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Personal Care">Personal Care</option>
          <option value="Home & Kitchen">Home & Kitchen</option>
          <option value="Shopping">Shopping</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="default">Sort By</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>

        <div className="product-list">
          {products.length === 0 ? (
            <p>Loading products...</p>
          ) : filteredProducts.length === 0 ? (
            <p>No products found!</p>
          ) : (
            filteredProducts.map(product => (
              <div className="card" key={product.id}>
                <img src={product.image} alt={product.name} />
                <h3>{product.name}</h3>
                <p>₹{product.price}</p>
                <button onClick={() => addToCart(product)}>
                  Add to Cart
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="about" id="about">
        <h2>About EcoNest</h2>
        <p>We bring eco-friendly products to make your lifestyle sustainable.</p>
      </section>

      <footer>
        <h3>EcoNest 🌱</h3>
        <p>Shop Green, Live Clean.</p>
        <p>support@econest.com</p>
      </footer>
    </div>
  );
}

export default App;