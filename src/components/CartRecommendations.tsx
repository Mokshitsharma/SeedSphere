import React, { useState, useEffect } from 'react';
import { fetchProducts } from '../data/products';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

const CartRecommendations: React.FC = () => {
  const { cart } = useCart();
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRecommendations = async () => {
      try {
        const allProducts = await fetchProducts();
        const cartItemIds = new Set(cart.map((item) => item.id));
        const filtered = allProducts
          .filter((product) => !cartItemIds.has(product.id))
          .sort(() => 0.5 - Math.random())
          .slice(0, 4);
        setRecommendations(filtered);
      } catch (err) {
        console.error('Error loading recommendations:', err);
      } finally {
        setLoading(false);
      }
    };
    loadRecommendations();
  }, [cart]);

  if (loading || recommendations.length === 0) return null;

  return (
    <section className="mt-28">
      <div className="flex items-center gap-4 mb-10">
        <span className="label-caps text-muted">Also in the catalogue</span>
        <div className="rule-hair flex-grow" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        {recommendations.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default CartRecommendations;
