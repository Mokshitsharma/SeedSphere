import React from 'react';
import { Link } from 'react-router-dom';

const SeedMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M12 21V9.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M12 11.5C12 8.2 9.6 5.6 6.2 5.2c-.5 3.5 1.9 6.5 5.8 6.3Z" fill="currentColor" />
    <path
      d="M12 10.2c0-3.6 2.5-6.4 6-6.9.6 3.8-2 7-6 6.9Z"
      fill="currentColor"
      opacity="0.55"
    />
  </svg>
);

const Footer: React.FC = () => {
  const columns = [
    {
      title: 'Shop',
      links: [
        { label: 'Home', href: '/' },
        { label: 'All Seeds', href: '/products' },
        { label: 'Cart', href: '/cart' },
        { label: 'Wishlist', href: '/wishlist' },
        { label: 'Track order', href: '/track' },
      ],
    },
    {
      title: 'Categories',
      links: [
        { label: 'Vegetables', href: '/products?category=Vegetables' },
        { label: 'Fruits', href: '/products?category=Fruits' },
        { label: 'Pulses', href: '/products?category=Pulses' },
        { label: 'Grains', href: '/products?category=Grains' },
      ],
    },
  ];

  return (
    <footer className="mt-24 bg-forest-dark text-parchment">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-14 mb-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1 max-w-xs">
            <div className="flex items-center gap-2.5 mb-6">
              <SeedMark className="h-7 w-7 text-parchment" />
              <span className="font-display text-2xl font-semibold tracking-tight">
                SeedSphere
              </span>
            </div>
            <p className="text-sm leading-relaxed text-parchment/60">
              Seeds for growers of every scale, from balcony pots to field rows.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="label-caps text-parchment/45 mb-6">{col.title}</h3>
              <ul className="space-y-3.5 text-sm">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="text-parchment/80 hover:text-paper transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-parchment/15 pt-8 flex flex-col sm:flex-row justify-between items-center gap-5">
          <p className="text-xs text-parchment/45 order-2 sm:order-1">
            © {new Date().getFullYear()} SeedSphere. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
