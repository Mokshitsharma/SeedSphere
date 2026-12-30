import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { motion } from 'motion/react';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const active = isInWishlist(product.id);

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col h-full"
    >
      {/* Plate */}
      <div className="relative overflow-hidden rounded-xl bg-parchment border border-linen">
        <Link to={`/product/${product.id}`} className="block aspect-[4/5]">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
        </Link>

        <span className="label-caps absolute top-3 left-3 px-2.5 py-1 bg-paper/90 backdrop-blur-sm text-ink-soft rounded-md">
          {product.category}
        </span>

        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product);
          }}
          aria-label={active ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-pressed={active}
          className={`absolute top-3 right-3 p-2 rounded-full transition-all duration-200 ${
            active
              ? 'bg-bloom text-paper'
              : 'bg-paper/90 backdrop-blur-sm text-muted hover:text-bloom md:opacity-0 md:group-hover:opacity-100'
          }`}
        >
          <Heart className={`h-4 w-4 ${active ? 'fill-current' : ''}`} />
        </button>

        {/* Quick add — slides up from the plate edge */}
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
          <button
            onClick={() => addToCart(product)}
            className="w-full py-2.5 bg-forest text-paper text-xs font-semibold tracking-[0.12em] uppercase rounded-lg hover:bg-forest-dark transition-colors flex items-center justify-center gap-2"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add to Cart
          </button>
        </div>
      </div>

      {/* Entry */}
      <div className="pt-4 flex flex-col flex-grow">
        <Link to={`/product/${product.id}`} className="group/title">
          <h3 className="font-display text-lg font-semibold leading-snug text-ink group-hover/title:text-forest transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1.5 text-sm text-muted leading-relaxed line-clamp-2 flex-grow">
          {product.description}
        </p>

        <div className="mt-3.5 pt-3.5 border-t border-linen flex items-baseline justify-between gap-3">
          <span className="font-display text-lg font-semibold text-clay">
            ₹{product.price.toFixed(2)}
          </span>
          <Link
            to={`/product/${product.id}`}
            className="label-caps text-ink-soft hover:text-forest transition-colors"
          >
            Details
          </Link>
        </div>
      </div>
    </motion.article>
  );
};

export default ProductCard;
