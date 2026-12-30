import React from 'react';
import { checkAdmin } from '../lib/api';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Menu, X, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { motion, AnimatePresence } from 'motion/react';

/** Seed-head mark: a sprout drawn as a single stem with two cotyledons. */
const SeedMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 21V9.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M12 11.5C12 8.2 9.6 5.6 6.2 5.2c-.5 3.5 1.9 6.5 5.8 6.3Z"
      fill="currentColor"
    />
    <path
      d="M12 10.2c0-3.6 2.5-6.4 6-6.9.6 3.8-2 7-6 6.9Z"
      fill="currentColor"
      opacity="0.55"
    />
  </svg>
);

const Navbar: React.FC = () => {
  const { totalItems } = useCart();
  const { wishlist } = useWishlist();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isAdmin, setIsAdmin] = React.useState(false);
  const location = useLocation();

  React.useEffect(() => void checkAdmin().then(setIsAdmin), []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products' },
    { name: 'Track order', path: '/track' },
    ...(isAdmin ? [{ name: 'Admin', path: '/admin' }] : []),
  ];

  return (
    <nav className="sticky top-0 z-50 bg-paper/85 backdrop-blur-md border-b border-linen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <Link to="/" className="flex items-center gap-2.5 group">
            <SeedMark className="h-7 w-7 text-forest transition-transform duration-300 group-hover:-rotate-6" />
            <span className="font-display text-[1.6rem] font-semibold tracking-tight text-ink leading-none">
              SeedSphere
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-9">
            {navLinks.map((link) => {
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`label-caps relative py-1 transition-colors ${
                    active ? 'text-forest' : 'text-ink-soft hover:text-forest'
                  }`}
                >
                  {link.name}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute -bottom-0.5 left-0 right-0 h-px bg-forest"
                    />
                  )}
                </Link>
              );
            })}

            <div className="flex items-center gap-1 border-l border-linen pl-8">
              <Link
                to="/wishlist"
                aria-label={`Wishlist, ${wishlist.length} items`}
                className="relative p-2 text-ink-soft hover:text-bloom transition-colors"
              >
                <Heart className="h-5 w-5" />
                {wishlist.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 bg-bloom text-paper text-[10px] font-semibold h-4 min-w-4 px-1 flex items-center justify-center rounded-full">
                    {wishlist.length}
                  </span>
                )}
              </Link>
              <Link
                to="/cart"
                aria-label={`Cart, ${totalItems} items`}
                className="relative p-2 text-ink-soft hover:text-forest transition-colors"
              >
                <ShoppingBag className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute top-0.5 right-0.5 bg-forest text-paper text-[10px] font-semibold h-4 min-w-4 px-1 flex items-center justify-center rounded-full">
                    {totalItems}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-1">
            <Link
              to="/wishlist"
              aria-label={`Wishlist, ${wishlist.length} items`}
              className="relative p-2 text-ink-soft"
            >
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-bloom text-paper text-[10px] font-semibold h-4 min-w-4 px-1 flex items-center justify-center rounded-full">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link
              to="/cart"
              aria-label={`Cart, ${totalItems} items`}
              className="relative p-2 text-ink-soft"
            >
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-forest text-paper text-[10px] font-semibold h-4 min-w-4 px-1 flex items-center justify-center rounded-full">
                  {totalItems}
                </span>
              )}
            </Link>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              className="p-2 text-ink-soft hover:text-forest transition-colors"
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden bg-paper border-b border-linen overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`label-caps block px-2 py-4 border-b border-linen transition-colors ${
                    location.pathname === link.path
                      ? 'text-forest'
                      : 'text-ink-soft hover:text-forest'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/wishlist"
                onClick={() => setIsMenuOpen(false)}
                className={`label-caps block px-2 py-4 transition-colors ${
                  location.pathname === '/wishlist'
                    ? 'text-bloom'
                    : 'text-ink-soft hover:text-bloom'
                }`}
              >
                Wishlist ({wishlist.length})
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
