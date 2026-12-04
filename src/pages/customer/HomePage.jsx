import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { menuApi } from "../../api";
import SmartImage from "../../components/SmartImage";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80";
const BANNER_IMAGE =
  "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1600&q=80";

export default function HomePage() {
  const navigate = useNavigate();
  const [date, setDate] = useState(
    new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10),
  );
  const [time, setTime] = useState("19:00");
  const [guests, setGuests] = useState("2");
  const [featuredDishes, setFeaturedDishes] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [menuError, setMenuError] = useState("");

  useEffect(() => {
    let active = true;
    menuApi
      .getAll()
      .then((response) => {
        if (active)
          setFeaturedDishes(
            (response?.data?.menu_items || [])
              .filter((item) => item.is_available !== false)
              .slice(0, 4),
          );
      })
      .catch(() => {
        if (active)
          setMenuError("Featured dishes are temporarily unavailable.");
      })
      .finally(() => {
        if (active) setLoadingMenu(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleFindTable = (event) => {
    event.preventDefault();
    navigate(`/reservations?${new URLSearchParams({ date, time, guests })}`);
  };

  return (
    <>
      <section
        className="dr-hero"
        style={{ backgroundImage: `url(${HERO_IMAGE})` }}
      >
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
              min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                .toISOString()
                .slice(0, 10)}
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
              {["12:30", "13:30", "18:30", "19:00", "20:00", "21:00"].map(
                (v) => (
                  <option key={v} value={v}>
                    {new Date(`2000-01-01T${v}:00`).toLocaleTimeString(
                      "en-US",
                      { hour: "numeric", minute: "2-digit" },
                    )}
                  </option>
                ),
              )}
            </select>
          </div>
          <div className="dr-field-box">
            <label htmlFor="home-guests">Guests</label>
            <select
              id="home-guests"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
            >
              {Array.from({ length: 20 }, (_, index) => index + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Person" : "People"}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="dr-find-btn">
            Find a Table →
          </button>
        </form>
      </div>
      <section
        className="dr-section"
        aria-labelledby="culinary-journey-heading"
      >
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
        {loadingMenu ? (
          <p className="text-muted">Loading featured dishes...</p>
        ) : menuError ? (
          <p className="text-muted">{menuError}</p>
        ) : featuredDishes.length === 0 ? (
          <p className="text-muted">Our featured menu will appear here soon.</p>
        ) : (
          <div className="dr-menu-grid">
            {featuredDishes.map((dish) => (
              <article key={dish._id} className="dr-dish-card">
                <SmartImage
                  src={dish.image_url}
                  fallback={BANNER_IMAGE}
                  alt={dish.item_name}
                  className="dr-dish-card__img"
                />
                <div className="dr-dish-card__body">
                  <h3 className="dr-dish-card__title">{dish.item_name}</h3>
                  <div className="dr-dish-card__price">
                    {Number(dish.price).toFixed(2)}
                  </div>
                </div>
              </article>
            ))}
          </div>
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
            <p>
              A perfect blend of great food, elegant ambiance, and warm
              hospitality.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
