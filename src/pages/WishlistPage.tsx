import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { Heart, ArrowRight, Trash2, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../context/CartContext';

const WishlistPage: React.FC = () => {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (wishlist.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-32 text-center">
        <Heart className="h-8 w-8 text-linen-deep mx-auto mb-6" />
        <h1 className="font-display text-3xl md:text-4xl font-semibold text-ink mb-4">
          Nothing saved yet
        </h1>
        <p className="text-ink-soft mb-10 max-w-sm mx-auto leading-relaxed">
          Tap the heart on any variety and it will be kept here for later.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-8 py-4 bg-forest text-paper text-sm font-semibold tracking-[0.1em] uppercase rounded-lg hover:bg-forest-dark transition-colors"
        >
          Browse the catalogue <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <header className="mb-12">
        <div className="flex items-center gap-4 mb-6">
          <span className="label-caps text-muted">Saved</span>
          <div className="rule-hair flex-grow" />
          <span className="label-caps text-muted">
            {wishlist.length} {wishlist.length === 1 ? 'variety' : 'varieties'}
          </span>
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-semibold text-ink">
          Wishlist
        </h1>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        <AnimatePresence mode="popLayout">
          {wishlist.map((product) => (
            <motion.article
              key={product.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="group flex flex-col bg-parchment border border-linen rounded-2xl overflow-hidden"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Link to={`/product/${product.id}`} className="block h-full">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                </Link>
                <button
                  onClick={() => removeFromWishlist(product.id)}
                  aria-label={`Remove ${product.name} from wishlist`}
                  className="absolute top-3 right-3 p-2 bg-paper/90 backdrop-blur-sm rounded-full text-muted hover:text-bloom transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <span className="label-caps absolute top-3 left-3 px-2.5 py-1 bg-paper/90 backdrop-blur-sm text-ink-soft rounded-md">
                  {product.category}
                </span>
              </div>

              <div className="p-6 flex flex-col flex-grow">
                <div className="flex items-baseline justify-between gap-3 mb-2">
                  <Link to={`/product/${product.id}`}>
                    <h2 className="font-display text-xl font-semibold text-ink hover:text-forest transition-colors line-clamp-1">
                      {product.name}
                    </h2>
                  </Link>
                  <span className="font-display text-lg font-semibold text-clay shrink-0 tabular-nums">
                    ₹{product.price.toFixed(2)}
                  </span>
                </div>

                <p className="text-sm text-muted leading-relaxed line-clamp-2 flex-grow mb-6">
                  {product.description}
                </p>

                <div className="flex gap-3">
                  <Link
                    to={`/product/${product.id}`}
                    className="flex-grow py-3 border border-linen-deep text-ink text-xs font-semibold tracking-[0.12em] uppercase rounded-lg hover:border-forest hover:text-forest transition-colors text-center"
                  >
                    Details
                  </Link>
                  <button
                    onClick={() => addToCart(product)}
                    aria-label={`Add ${product.name} to cart`}
                    className="px-5 py-3 bg-forest hover:bg-forest-dark text-paper rounded-lg transition-colors"
                  >
                    <ShoppingBag className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default WishlistPage;
