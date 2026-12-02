import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { menuApi } from '../../api';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80';

const BANNER_IMAGE =
  'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1600&q=80';

const FALLBACK_DISHES = [
  {
    _id: 'sample-1',
    name: 'Truffle Pasta',
    price: 18.99,
    image_url:
      'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80',
  },
  {
    _id: 'sample-2',
    name: 'Grilled Steak',
    price: 24.99,
    image_url:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
  },
  {
    _id: 'sample-3',
    name: 'Caesar Salad',
    price: 14.99,
    image_url:
      'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=800&q=80',
  },
  {
    _id: 'sample-4',
    name: 'Chocolate Lava Cake',
    price: 12.99,
    image_url:
      'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=800&q=80',
  },
];

export default function HomePage() {
  const navigate = useNavigate();

  const [date, setDate] = useState('2026-11-20');
  const [time, setTime] = useState('19:00');
  const [guests, setGuests] = useState('2');
  const [featuredDishes, setFeaturedDishes] = useState(FALLBACK_DISHES);
  const [loadingMenu, setLoadingMenu] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadFeaturedMenu() {
      setLoadingMenu(true);
      try {
        const res = await menuApi.getAll?.();
        const rawItems = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.items)
          ? res.data.items
          : Array.isArray(res?.data?.menu)
          ? res.data.menu
          : [];

        if (isMounted && rawItems.length > 0) {
          setFeaturedDishes(rawItems.slice(0, 4));
        }
      } catch (err) {
        console.warn('Using preview menu items on HomePage:', err?.message || err);
      } finally {
        if (isMounted) setLoadingMenu(false);
      }
    }

    loadFeaturedMenu();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleFindTable = (e) => {
    e.preventDefault();
    const params = new URLSearchParams({ date, time, guests });
    navigate(`/reservations?${params.toString()}`);
  };

  return (
    <>
      <section className="dr-hero" style={{ backgroundImage: `url(${HERO_IMAGE})` }}>
        <div className="dr-hero__overlay" />
        <div className="dr-hero__content">
          <h1 className="dr-hero__title">
            A table worth <span>gathering around</span>
          </h1>
          <p className="dr-hero__subtitle">
            Exceptional dining, great ambiance, and unforgettable moments.
          </p>
          <Link to="/reservations" className="dr-hero__cta">
            <span>Reserve a Table</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <div className="dr-quick-search-wrap">
        <form className="dr-quick-search" onSubmit={handleFindTable}>
          <div className="dr-field-box">
            <label htmlFor="home-date">Select Date</label>
            <input
              id="home-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="dr-field-box">
            <label htmlFor="home-time">Select Time</label>
            <select
              id="home-time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            >
              <option value="12:30">12:30 PM</option>
              <option value="13:30">1:30 PM</option>
              <option value="19:00">7:00 PM</option>
              <option value="20:00">8:00 PM</option>
              <option value="21:00">9:00 PM</option>
            </select>
          </div>

          <div className="dr-field-box">
            <label htmlFor="home-guests">Guests</label>
            <select
              id="home-guests"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
            >
              <option value="1">1 Person</option>
              <option value="2">2 People</option>
              <option value="4">4 People</option>
              <option value="6">6 People</option>
              <option value="8">8 People</option>
            </select>
          </div>

          <button type="submit" className="dr-find-btn">
            Find a Table →
          </button>
        </form>
      </div>

      <section className="dr-section" aria-labelledby="culinary-journey-heading">
        <div className="dr-section__header">
          <div>
            <div className="dr-section__eyebrow">Our Menu</div>
            <h2 id="culinary-journey-heading" className="dr-section__heading">
              A Culinary Journey
            </h2>
          </div>

          <Link to="/menu" className="dr-section__link-btn">
            View Full Menu →
          </Link>
        </div>

        <div className="dr-menu-grid">
          {featuredDishes.map((dish, idx) => {
            const dishId = dish._id || dish.id || idx;
            const dishName = dish.name || dish.title || 'Chef Special';
            const dishPrice =
              typeof dish.price === 'number' ? dish.price.toFixed(2) : dish.price || '14.99';
            const dishImg =
              dish.image_url ||
              dish.image ||
              FALLBACK_DISHES[idx % FALLBACK_DISHES.length].image_url;

            return (
              <article key={dishId} className="dr-dish-card">
                <img src={dishImg} alt={dishName} className="dr-dish-card__img" />
                <div className="dr-dish-card__body">
                  <h3 className="dr-dish-card__title">{dishName}</h3>
                  <div className="dr-dish-card__price">${dishPrice}</div>
                </div>
              </article>
            );
          })}
        </div>

        {loadingMenu && (
          <p className="small text-muted mt-2 mb-0">Refreshing featured dishes...</p>
        )}
      </section>

      <section className="dr-experience-banner">
        <div
          className="dr-experience-banner__box"
          style={{ backgroundImage: `url(${BANNER_IMAGE})` }}
        >
          <div className="dr-experience-banner__overlay" />
          <div className="dr-experience-banner__content">
            <div className="eyebrow">The DineReserve Experience</div>
            <h3>More than just a meal</h3>
            <p>A perfect blend of great food, elegant ambiance, and warm hospitality.</p>
          </div>
        </div>
      </section>
    </>
  );
}