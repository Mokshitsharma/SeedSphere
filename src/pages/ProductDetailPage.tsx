import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchProductById, fetchProducts } from '../data/products';
import { Product } from '../types';
import { FREE_SHIPPING_ABOVE } from '../lib/pricing';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import {
  ArrowLeft,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Sprout,
  Plus,
  Minus,
  Heart,
  Loader2,
} from 'lucide-react';
import { motion } from 'motion/react';
import ProductCard from '../components/ProductCard';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [quantity, setQuantity] = useState(1);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const p = await fetchProductById(id);
        setProduct(p);

        if (p) {
          const all = await fetchProducts();
          setRelatedProducts(
            all.filter((item) => item.category === p.category && item.id !== p.id).slice(0, 4)
          );
        }
      } catch (err) {
        console.error('Error loading product:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-32 flex flex-col items-center justify-center">
        <Loader2 className="h-7 w-7 text-forest animate-spin mb-4" />
        <p className="label-caps text-muted">Loading variety</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-32 text-center">
        <h1 className="font-display text-3xl font-semibold text-ink mb-4">
          We couldn't find that variety
        </h1>
        <p className="text-ink-soft mb-8">
          It may have been removed from the catalogue.
        </p>
        <Link
          to="/products"
          className="label-caps text-forest hover:text-forest-dark transition-colors"
        >
          ← Back to the catalogue
        </Link>
      </div>
    );
  }

  const saved = isInWishlist(product.id);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    navigate('/cart');
  };

  const specs = [
    { label: 'Category', value: product.category },
    { label: 'Delivery', value: `Free above ₹${FREE_SHIPPING_ABOVE}` },
    { label: 'Payment', value: 'UPI, card, net banking' },
    { label: 'Tracking', value: 'With your order number' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/products"
        className="label-caps inline-flex items-center gap-2 text-muted hover:text-forest mb-10 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Catalogue
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 mb-28">
        {/* ── Plate ───────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-parchment border border-linen">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </motion.div>

        {/* ── Entry ───────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
          className="flex flex-col lg:pt-4"
        >
          <span className="label-caps text-clay mb-4">{product.category}</span>

          <h1 className="font-display text-4xl md:text-5xl font-semibold leading-[1.1] text-ink mb-5">
            {product.name}
          </h1>

          <p className="font-display text-3xl font-semibold text-forest mb-8">
            ₹{product.price.toFixed(2)}
            <span className="ml-2 text-sm font-sans font-normal text-muted">
              per packet
            </span>
          </p>

          <p className="text-ink-soft leading-relaxed text-[1.0625rem] mb-10">
            {product.description}
          </p>

          {/* Specs table — the catalogue's data block */}
          <dl className="border-t border-linen mb-10">
            {specs.map((s) => (
              <div
                key={s.label}
                className="flex justify-between items-baseline py-3 border-b border-linen"
              >
                <dt className="label-caps text-muted">{s.label}</dt>
                <dd className="text-sm font-medium text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>

          {/* Quantity + actions */}
          <div className="flex flex-wrap items-center gap-4 mb-5">
            <div className="flex items-center border border-linen rounded-lg overflow-hidden">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                aria-label="Decrease quantity"
                className="p-3.5 text-ink-soft hover:bg-parchment transition-colors"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center font-semibold text-ink tabular-nums">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                aria-label="Increase quantity"
                className="p-3.5 text-ink-soft hover:bg-parchment transition-colors"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              className="flex-grow min-w-48 py-4 bg-forest hover:bg-forest-dark text-paper text-sm font-semibold tracking-[0.1em] uppercase rounded-lg transition-colors flex items-center justify-center gap-2.5"
            >
              <ShoppingBag className="h-4 w-4" /> Add to cart
            </button>

            <button
              onClick={() => toggleWishlist(product)}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-pressed={saved}
              className={`p-4 border rounded-lg transition-colors ${
                saved
                  ? 'bg-bloom-tint border-bloom text-bloom'
                  : 'border-linen text-muted hover:text-bloom hover:border-bloom'
              }`}
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Assurances */}
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 border-t border-linen">
            {[
              { icon: <Truck className="h-4 w-4" />, label: 'Free over ₹500' },
              { icon: <Sprout className="h-4 w-4" />, label: 'Germination tested' },
              { icon: <ShieldCheck className="h-4 w-4" />, label: '100% non-GMO' },
            ].map((f) => (
              <li key={f.label} className="flex items-center gap-2.5 text-ink-soft">
                <span className="text-forest">{f.icon}</span>
                <span className="text-xs font-medium">{f.label}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* ── Related ───────────────────────────────────────── */}
      {relatedProducts.length > 0 && (
        <section>
          <div className="flex items-center gap-4 mb-10">
            <span className="label-caps text-muted">More in {product.category}</span>
            <div className="rule-hair flex-grow" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailPage;
