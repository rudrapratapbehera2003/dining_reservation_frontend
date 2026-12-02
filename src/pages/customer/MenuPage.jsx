import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { menuApi, ordersApi } from '../../api';

const MENU_BANNER_IMAGE =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=80';

const CATEGORIES = ['All', 'Starters', 'Main Course', 'Pizzas', 'Desserts', 'Beverages'];

const SAMPLE_MENU_ITEMS = [
  {
    id: 'm-1',
    name: 'Truffle Pasta',
    category: 'Main Course',
    price: 18.99,
    available: true,
    image_url:
      'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'm-2',
    name: 'Grilled Steak',
    category: 'Main Course',
    price: 24.99,
    available: true,
    image_url:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'm-3',
    name: 'Caesar Salad',
    category: 'Starters',
    price: 14.99,
    available: true,
    image_url:
      'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'm-4',
    name: 'Margherita Pizza',
    category: 'Pizzas',
    price: 16.99,
    available: true,
    image_url:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'm-5',
    name: 'Chocolate Lava Cake',
    category: 'Desserts',
    price: 12.99,
    available: true,
    image_url:
      'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'm-6',
    name: 'Fresh Fruit Bowl',
    category: 'Desserts',
    price: 11.99,
    available: true,
    image_url:
      'https://images.unsplash.com/photo-1519996529931-28324d5a630e?auto=format&fit=crop&w=800&q=80',
  },
];

// API Adapter: Normalizes MongoDB/Flask menu documents so UI stays decoupled from raw backend field names
function normalizeMenuItem(item, index = 0) {
  const numericPrice = Number(item?.price);
  return {
    id: item?._id || item?.id || `item-${index}`,
    name: item?.name || item?.title || 'Chef Special',
    category: item?.category || 'Main Course',
    price: Number.isFinite(numericPrice) ? numericPrice : 14.99,
    available: item?.available !== undefined ? Boolean(item.available) : item?.is_available !== false,
    image_url:
      item?.image_url ||
      item?.image ||
      SAMPLE_MENU_ITEMS[index % SAMPLE_MENU_ITEMS.length].image_url,
  };
}

// API Service Hook/Helper: Ready for /api/menu integration
async function fetchMenuItemsFromApi({ category, search }) {
  const params = {};
  if (category && category !== 'All') params.category = category;
  if (search && search.trim()) params.search = search.trim();

  if (typeof menuApi?.getAll === 'function') {
    const res = await menuApi.getAll(params);
    const list = Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.data?.items)
      ? res.data.items
      : Array.isArray(res?.data?.menu)
      ? res.data.menu
      : Array.isArray(res?.data?.data)
      ? res.data.data
      : [];
    return list.map(normalizeMenuItem);
  }
  return [];
}

// API Service Hook/Helper: Ready for /api/orders integration
async function placeFoodOrderApi(cartItems) {
  const payload = {
    items: cartItems.map((entry) => ({
      menu_item_id: entry.item.id,
      name: entry.item.name,
      price: entry.item.price,
      quantity: entry.quantity,
    })),
  };

  if (typeof ordersApi?.create === 'function') {
    return ordersApi.create(payload);
  }
  if (typeof ordersApi?.createOrder === 'function') {
    return ordersApi.createOrder(payload);
  }
  throw new Error('Order API method not wired yet');
}

export default function MenuPage() {
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState('default');

  const [menuItems, setMenuItems] = useState(SAMPLE_MENU_ITEMS);
  const [loading, setLoading] = useState(false);
  const [apiNotice, setApiNotice] = useState('');

  const [cart, setCart] = useState({});
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderFeedback, setOrderFeedback] = useState('');

  useEffect(() => {
    let active = true;

    async function loadMenu() {
      setLoading(true);
      setApiNotice('');
      try {
        const items = await fetchMenuItemsFromApi({
          category: selectedCategory,
          search: searchQuery,
        });
        if (!active) return;

        if (items.length > 0) {
          setMenuItems(items);
        } else {
          setMenuItems(SAMPLE_MENU_ITEMS);
        }
      } catch (err) {
        if (!active) return;
        // Seamless UI fallback while backend /api/menu is being connected
        setMenuItems(SAMPLE_MENU_ITEMS);
        setApiNotice('Showing preview menu items until /api/menu responds.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMenu();
    return () => {
      active = false;
    };
  }, [selectedCategory, searchQuery]);

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase();

      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);

      const matchesAvailability = !availableOnly || item.available;

      return matchesCategory && matchesSearch && matchesAvailability;
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    return filtered;
  }, [menuItems, selectedCategory, searchQuery, availableOnly, sortBy]);

  const handleAddItem = (item) => {
    setOrderFeedback('');
    setCart((prev) => {
      const currentQty = prev[item.id]?.quantity || 0;
      return {
        ...prev,
        [item.id]: {
          item,
          quantity: currentQty + 1,
        },
      };
    });
  };

  const cartList = Object.values(cart);
  const totalCount = cartList.reduce((acc, entry) => acc + entry.quantity, 0);
  const totalAmount = cartList.reduce(
    (acc, entry) => acc + entry.item.price * entry.quantity,
    0
  );

  const handleCheckoutOrder = async () => {
    if (cartList.length === 0) return;
    setSubmittingOrder(true);
    setOrderFeedback('');

    try {
      await placeFoodOrderApi(cartList);
      setCart({});
      setOrderFeedback('Order placed successfully! Redirecting to My Orders...');
      setTimeout(() => navigate('/orders'), 900);
    } catch (err) {
      // Friendly preview confirmation if backend order endpoint isn't connected yet
      setOrderFeedback(
        `Prepared order for ${totalCount} item(s) ($${totalAmount.toFixed(
          2
        )}). Connect ordersApi to persist to /api/orders.`
      );
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <>
      <section
        className="dr-menu-banner"
        style={{ backgroundImage: `url(${MENU_BANNER_IMAGE})` }}
      >
        <div className="dr-menu-banner__overlay" />
        <div className="dr-menu-banner__content">
          <h1>Our Menu</h1>
          <p>A culinary journey of delightful flavors</p>
        </div>
      </section>

      <div className="dr-menu-container">
        <div className="dr-category-pills" role="tablist" aria-label="Menu Categories">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`dr-pill-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="dr-menu-toolbar">
          <div className="dr-search-box">
            <input
              type="text"
              placeholder="Search menu items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search menu items"
            />
          </div>

          <button
            type="button"
            className={`dr-filter-btn ${filterOpen ? 'active' : ''}`}
            onClick={() => setFilterOpen((prev) => !prev)}
          >
            Filter ▾
          </button>
        </div>

        {filterOpen && (
          <div className="dr-filter-panel">
            <label className="d-flex align-items-center gap-2 mb-0 small fw-semibold">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
              />
              <span>Available items only</span>
            </label>

            <div className="d-flex align-items-center gap-2">
              <label htmlFor="menu-sort" className="small fw-semibold mb-0">
                Sort:
              </label>
              <select
                id="menu-sort"
                className="form-select form-select-sm"
                style={{ width: 'auto' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="default">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        )}

        {apiNotice && (
          <div className="small text-muted mb-3">{apiNotice}</div>
        )}

        {orderFeedback && (
          <div className="alert alert-success py-2 px-3 small mb-3" role="status">
            {orderFeedback}
          </div>
        )}

        {loading ? (
          <div className="py-4 text-muted">Loading menu items...</div>
        ) : visibleItems.length === 0 ? (
          <div className="p-4 rounded-3 text-center" style={{ backgroundColor: 'var(--dr-cream-card)', border: '1px solid var(--dr-cream-border)' }}>
            <p className="mb-2 fw-semibold">No dishes match your current filter.</p>
            <button
              type="button"
              className="dr-pill-btn active"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
                setAvailableOnly(false);
                setSortBy('default');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="dr-menu-page-grid">
            {visibleItems.map((dish) => {
              const qtyInCart = cart[dish.id]?.quantity || 0;
              return (
                <article key={dish.id} className="dr-dish-card">
                  <img
                    src={dish.image_url}
                    alt={dish.name}
                    className="dr-dish-card__img"
                  />
                  <div className="dr-dish-card__body">
                    <div>
                      <div className="dr-dish-card__meta">
                        {dish.category}
                        {qtyInCart > 0 ? ` • In cart: ${qtyInCart}` : ''}
                      </div>
                      <h2 className="dr-dish-card__title">{dish.name}</h2>
                    </div>

                    <div className="dr-dish-card__footer">
                      <span className="dr-dish-card__price">${dish.price.toFixed(2)}</span>
                      <button
                        type="button"
                        className="dr-dish-card__add-btn"
                        aria-label={`Add ${dish.name} to order`}
                        onClick={() => handleAddItem(dish)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {totalCount > 0 && (
        <div className="dr-cart-bar" role="region" aria-label="Selected Order Summary">
          <div>
            <strong>{totalCount}</strong> item(s) selected •{' '}
            <strong>${totalAmount.toFixed(2)}</strong>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-light"
              onClick={() => setCart({})}
            >
              Clear
            </button>
            <button
              type="button"
              className="dr-find-btn py-2 px-3"
              style={{ backgroundColor: 'var(--dr-gold)', color: 'var(--dr-forest-dark)' }}
              disabled={submittingOrder}
              onClick={handleCheckoutOrder}
            >
              {submittingOrder ? 'Submitting...' : 'Place Order →'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}