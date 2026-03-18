import { createContext, useContext, useState, type ReactNode, useEffect } from 'react';

export interface CartItem {
  serviceId?: string;
  productId?: string;
  name?: string;
  productName?: string;
  basePrice?: number;
  price?: number;
  quantity: number;
  subtotal?: number;
  unit?: string;
  fabricType?: string;
  material?: string;
  colorDetails?: string;
  urgency?: string;
  notes?: string;
  [key: string]: any;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotalAmount: () => number;
  getTotalQuantity: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  // Load cart from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('cart');
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (err) {
        console.error('Error loading cart:', err);
      }
    }
  }, []);

  // Save cart to localStorage whenever items change
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (item: CartItem) => {
    const itemId = item.serviceId || item.productId || '';
    setItems(prevItems => {
      const existingItem = prevItems.find(i => (i.serviceId || i.productId) === itemId);
      if (existingItem) {
        return prevItems.map(i =>
          (i.serviceId || i.productId) === itemId
            ? {
              ...i,
              quantity: i.quantity + item.quantity
            }
            : i
        );
      }
      return [...prevItems, item];
    });
  };

  const removeFromCart = (id: string) => {
    setItems(prevItems => prevItems.filter(i => (i.serviceId || i.productId) !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }

    setItems(prevItems =>
      prevItems.map(i =>
        (i.serviceId || i.productId) === id
          ? {
            ...i,
            quantity
          }
          : i
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const getTotalAmount = () => {
    return items.reduce((total, item) => {
      const price = item.price || item.basePrice || 0;
      return total + (price * item.quantity);
    }, 0);
  };

  const getTotalQuantity = () => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <CartContext.Provider value={{
      items,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getTotalAmount,
      getTotalQuantity
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
