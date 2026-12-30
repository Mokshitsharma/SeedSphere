import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts } from '../data/products';
import { CATEGORIES, Product } from '../types';
import ProductCard from '../components/ProductCard';
import { Search, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await fetchProducts();
        setProducts(data);
      } catch (err) {
        console.error('Error loading products:', err);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  const categoryFilter = searchParams.get('category') || 'All';
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const categories = ['All', ...CATEGORIES.filter((c) => products.some((p) => p.category === c))];

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
        const matchesSearch =
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        return 0; // Default newest (no change)
      });
  }, [products, categoryFilter, searchQuery, sortBy]);

  const countFor = (cat: string) =>
    cat === 'All' ? products.length : products.filter((p) => p.category === cat).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      {/* Masthead */}
      <header className="mb-12">
        <div className="flex items-center gap-4 mb-6">
          <span className="label-caps text-muted">The catalogue</span>
          <div className="rule-hair flex-grow" />
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-semibold text-ink mb-3">
          {categoryFilter === 'All' ? 'Every variety' : categoryFilter}
        </h1>
        <p className="text-ink-soft">
          {loading
            ? 'Loading varieties…'
            : `${filteredProducts.length} ${
                filteredProducts.length === 1 ? 'variety' : 'varieties'
              } available.`}
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-10 lg:gap-14">
        {/* ── Sidebar ─────────────────────────────────────── */}
        <aside className="lg:w-56 flex-shrink-0">
          <div className="lg:sticky lg:top-28 space-y-10">
            <div>
              <h2 className="label-caps text-muted pb-3 mb-4 border-b border-linen">
                Categories
              </h2>
              <ul className="space-y-0.5">
                {categories.map((cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <li key={cat}>
                      <button
                        onClick={() => setSearchParams(cat === 'All' ? {} : { category: cat })}
                        className={`w-full flex items-baseline justify-between gap-3 py-2.5 text-sm transition-colors ${
                          active
                            ? 'text-forest font-semibold'
                            : 'text-ink-soft hover:text-forest'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={`h-px transition-all duration-300 ${
                              active ? 'w-5 bg-forest' : 'w-0 bg-transparent'
                            }`}
                          />
                          {cat}
                        </span>
                        <span className="text-xs text-muted tabular-nums">
                          {countFor(cat)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="p-5 bg-forest-tint border border-linen rounded-xl">
              <h3 className="font-display text-base font-semibold text-forest-dark mb-2">
                Not sure what suits your soil?
              </h3>
              <p className="text-xs text-ink-soft leading-relaxed mb-4">
                Tell us your region and season — we'll suggest varieties that
                reliably take.
              </p>
              <button className="label-caps text-forest hover:text-forest-dark transition-colors">
                Ask an expert →
              </button>
            </div>
          </div>
        </aside>

        {/* ── Grid ────────────────────────────────────────── */}
        <div className="flex-grow min-w-0">
          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-3 mb-10 pb-6 border-b border-linen">
            <div className="relative flex-grow">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
              <input
                type="search"
                placeholder="Search varieties…"
                aria-label="Search varieties"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-paper border border-linen rounded-lg text-sm placeholder:text-muted focus:outline-none focus:border-forest transition-colors"
              />
            </div>
            <div className="relative sm:w-56">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort varieties"
                className="w-full appearance-none pl-4 pr-10 py-3 bg-paper border border-linen rounded-lg text-sm text-ink-soft focus:outline-none focus:border-forest transition-colors cursor-pointer"
              >
                <option value="newest">Sort: Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-parchment rounded-xl aspect-[4/5]" />
                  <div className="h-4 bg-parchment rounded mt-4 w-3/4" />
                  <div className="h-3 bg-parchment rounded mt-2.5 w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-28 text-center border border-dashed border-linen-deep rounded-2xl">
              <Search className="h-8 w-8 text-linen-deep mb-5" />
              <h3 className="font-display text-xl font-semibold text-ink mb-2">
                Nothing matches that
              </h3>
              <p className="text-sm text-ink-soft max-w-xs leading-relaxed">
                Try a different search term, or widen the category filter.
              </p>
              <button
                onClick={() => {
                  setSearchParams({});
                  setSearchQuery('');
                }}
                className="label-caps mt-7 text-forest hover:text-forest-dark transition-colors"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
