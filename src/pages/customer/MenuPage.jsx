import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { menuApi } from '../../api'

const MENU_BANNER_IMAGE = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=80'
const CATEGORIES = ['All', 'Starters', 'Main Course', 'Pizzas', 'Desserts', 'Beverages']

export default function MenuPage() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [availableOnly, setAvailableOnly] = useState(false)
  const [sortBy, setSortBy] = useState('default')
  const [menuItems, setMenuItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true); setError('')
    menuApi.getAll(selectedCategory === 'All' ? {} : { category: selectedCategory })
      .then((response) => { if (active) setMenuItems((response?.data?.menu_items || []).map((item) => ({ ...item, id: item._id, name: item.item_name, available: item.is_available !== false }))) })
      .catch((err) => { if (active) { setMenuItems([]); setError(err?.response?.data?.message || 'Unable to load menu. Please try again.') } })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [selectedCategory])

  const visibleItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const rows = menuItems.filter((item) => (!query || item.name?.toLowerCase().includes(query) || item.category?.toLowerCase().includes(query)) && (!availableOnly || item.available))
    if (sortBy === 'price-asc') return [...rows].sort((a,b) => Number(a.price)-Number(b.price))
    if (sortBy === 'price-desc') return [...rows].sort((a,b) => Number(b.price)-Number(a.price))
    return rows
  }, [menuItems, searchQuery, availableOnly, sortBy])

  return <>
    <section className="dr-menu-banner" style={{ backgroundImage: `url(${MENU_BANNER_IMAGE})` }}><div className="dr-menu-banner__overlay" /><div className="dr-menu-banner__content"><h1>Our Menu</h1><p>A culinary journey of delightful flavors</p></div></section>
    <div className="dr-menu-container">
      <div className="dr-category-pills" role="tablist" aria-label="Menu Categories">{CATEGORIES.map((category) => <button key={category} type="button" role="tab" aria-selected={selectedCategory === category} className={`dr-pill-btn ${selectedCategory === category ? 'active' : ''}`} onClick={() => setSelectedCategory(category)}>{category}</button>)}</div>
      <div className="dr-menu-toolbar"><div className="dr-search-box"><input type="search" placeholder="Search menu items..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} aria-label="Search menu items" /></div><div className="d-flex flex-wrap align-items-center gap-3"><label className="small d-flex gap-2 align-items-center"><input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} /> Available only</label><select className="form-select form-select-sm" style={{ width: 'auto' }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}><option value="default">Recommended</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option></select></div></div>
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? <p className="py-4 text-muted">Loading menu...</p> : visibleItems.length === 0 ? <div className="p-4 text-center text-muted">{error ? 'Menu is unavailable until the server responds.' : 'No dishes match your current filters.'}</div> :
        <div className="dr-menu-page-grid">{visibleItems.map((dish) => <article key={dish.id} className="dr-dish-card"><img src={dish.image_url || MENU_BANNER_IMAGE} alt={dish.name} className="dr-dish-card__img" /><div className="dr-dish-card__body"><div><div className="dr-dish-card__meta">{dish.category}</div><h2 className="dr-dish-card__title">{dish.name}</h2>{dish.description && <p className="small text-muted">{dish.description}</p>}</div><div className="dr-dish-card__footer"><span className="dr-dish-card__price">{Number(dish.price).toFixed(2)}</span>{dish.available ? <span className="small text-success">Available</span> : <span className="small text-danger">Unavailable</span>}</div></div></article>)}</div>}
      <div className="text-center mt-4"><Link className="btn btn-outline-primary" to="/reservations">Reserve a table to order</Link></div>
    </div>
  </>
}
