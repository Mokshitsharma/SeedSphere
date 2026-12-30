import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, Sprout, Sun, Flower2, Wrench, FlaskConical, ShieldAlert, Wheat, Bean, Flame } from 'lucide-react';
import { fetchProducts } from '../data/products';
import { Product } from '../types';
import { FREE_SHIPPING_ABOVE } from '../lib/pricing';
import ProductCard from '../components/ProductCard';
import { motion } from 'motion/react';

const SectionHeading: React.FC<{
  index: string;
  title: string;
  blurb: string;
  action?: { label: string; to: string };
}> = ({ index, title, blurb, action }) => (
  <div className="mb-12">
    <div className="flex items-center gap-4 mb-6">
      <span className="label-caps text-muted">{index}</span>
      <div className="rule-hair flex-grow" />
    </div>
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div>
        <h2 className="text-3xl md:text-4xl font-semibold text-ink mb-3">{title}</h2>
        <p className="text-ink-soft max-w-md leading-relaxed">{blurb}</p>
      </div>
      {action && (
        <Link
          to={action.to}
          className="label-caps text-forest inline-flex items-center gap-2 hover:gap-3 transition-all shrink-0"
        >
          {action.label} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  </div>
);

const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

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

  const marked = products.filter((p) => p.featured);
  const featuredProducts = (marked.length ? marked : products).slice(0, 4);

  const categories = [
    { name: 'Vegetables', icon: <Sprout className="h-5 w-5" />, note: 'Everyday kitchen crops' },
    { name: 'Fruits', icon: <Leaf className="h-5 w-5" />, note: 'Orchard and vine' },
    { name: 'Flowers', icon: <Flower2 className="h-5 w-5" />, note: 'Ornamental and pollinator' },
    { name: 'Grains', icon: <Wheat className="h-5 w-5" />, note: 'Cereals and millets' },
    { name: 'Herbs', icon: <Leaf className="h-5 w-5" />, note: 'For the kitchen window' },
    { name: 'Pulses', icon: <Bean className="h-5 w-5" />, note: 'Lentils and beans' },
    { name: 'Oilseeds', icon: <Sun className="h-5 w-5" />, note: 'Sunflower, mustard and more' },
    { name: 'Spices', icon: <Flame className="h-5 w-5" />, note: 'Grow your own masala' },
    { name: 'Fertilizers', icon: <FlaskConical className="h-5 w-5" />, note: 'Food for the soil' },
    { name: 'Pest Control', icon: <ShieldAlert className="h-5 w-5" />, note: 'Protect the crop' },
    { name: 'Tools', icon: <Wrench className="h-5 w-5" />, note: 'For the work itself' },
  ].filter((c) => products.some((p) => p.category === c.name));

  const marks = [
    { figure: products.length || '…', label: 'Products' },
    { figure: categories.length || '…', label: 'Categories' },
    { figure: `₹${FREE_SHIPPING_ABOVE}+`, label: 'Ships free' },
    { figure: 'Live', label: 'Order tracking' },
  ];

  return (
    <div>
      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="flex items-center gap-3 mb-8">
              <span className="h-px w-10 bg-clay" />
              <span className="label-caps text-clay">Seeds for every garden</span>
            </div>

            <h1 className="font-display text-[2.75rem] sm:text-6xl lg:text-[4.25rem] font-semibold leading-[1.05] text-ink mb-7">
              Seeds worth
              <br />
              <span className="italic font-normal text-forest">putting in</span> the
              ground.
            </h1>

            <p className="text-lg text-ink-soft leading-relaxed max-w-md mb-10">
              Vegetables, fruits, grains, pulses and spices to sow, delivered to your door.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/products"
                className="px-8 py-4 bg-forest hover:bg-forest-dark text-paper text-sm font-semibold tracking-[0.1em] uppercase rounded-lg transition-colors flex items-center gap-2.5"
              >
                Browse the catalogue <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/products?category=Vegetables"
                className="px-8 py-4 border border-linen-deep text-ink text-sm font-semibold tracking-[0.1em] uppercase rounded-lg hover:border-forest hover:text-forest transition-colors"
              >
                Shop vegetables
              </Link>
            </div>

          </motion.div>

          {/* Arched plate */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            className="lg:col-span-6 relative"
          >
            <div className="arch overflow-hidden bg-parchment border border-linen aspect-[4/5] max-w-lg mx-auto">
              <img
                src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=1400"
                alt="Seedlings in soil"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

          </motion.div>
        </div>
      </section>

      {/* ── Marks strip ────────────────────────────────────── */}
      <section className="border-y border-linen bg-parchment/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <dl className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-linen">
            {marks.map((m) => (
              <div key={m.label} className="py-8 lg:px-8 first:lg:pl-0 last:lg:pr-0">
                <dt className="font-display text-2xl font-semibold text-ink">
                  {m.figure}
                </dt>
                <dd className="label-caps text-muted mt-1.5">{m.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Categories ─────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <SectionHeading
          index="01 — Categories"
          title="Browse by what you grow"
          blurb="Pick a family and start."
          action={{ label: 'View all', to: '/products' }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.07, duration: 0.5 }}
              viewport={{ once: true, margin: '-80px' }}
            >
              <Link
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className="group flex flex-col justify-between h-44 p-6 bg-parchment border border-linen rounded-xl hover:border-forest hover:bg-forest-tint transition-colors duration-300"
              >
                <span className="text-forest">{cat.icon}</span>
                <div>
                  <h3 className="font-display text-xl font-semibold text-ink mb-1">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-muted">{cat.note}</p>
                </div>
                <span className="label-caps text-forest inline-flex items-center gap-1.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                  Explore <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Featured ───────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <SectionHeading
          index="02 — This season"
          title="Featured varieties"
          blurb="A few picks to start the season with."
          action={{ label: 'Shop all', to: '/products' }}
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {loading ? (
            [1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-parchment rounded-xl aspect-[4/5]" />
                <div className="h-4 bg-parchment rounded mt-4 w-3/4" />
                <div className="h-3 bg-parchment rounded mt-2.5 w-1/2" />
              </div>
            ))
          ) : featuredProducts.length > 0 ? (
            featuredProducts.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.07, duration: 0.5 }}
                viewport={{ once: true, margin: '-80px' }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))
          ) : (
            <p className="col-span-full text-center text-muted py-12">
              No featured varieties yet.
            </p>
          )}
        </div>
      </section>

      {/* ── Closing band ───────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="relative rounded-2xl bg-forest overflow-hidden">
          <div className="absolute inset-y-0 right-0 w-1/2 hidden md:block">
            <img
              src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&q=80&w=1200"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover opacity-25"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-forest to-transparent" />
          </div>

          <div className="relative z-10 py-20 px-8 md:px-16 max-w-xl">
            <span className="label-caps text-paper/50">Start a season</span>
            <h2 className="font-display text-3xl md:text-[2.75rem] font-semibold text-paper leading-[1.1] mt-5 mb-6">
              Everything you need to put a garden in the ground.
            </h2>
            <p className="text-paper/70 leading-relaxed mb-10">
              Free delivery on orders over ₹{FREE_SHIPPING_ABOVE}.
            </p>
            <Link
              to="/products"
              className="inline-flex px-8 py-4 bg-paper text-forest-dark text-sm font-semibold tracking-[0.1em] uppercase rounded-lg hover:bg-parchment transition-colors"
            >
              Start growing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
