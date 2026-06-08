import { create } from 'zustand';
import { cartService } from '../services/cartService';
import { CartResponseDTO } from '../types/backend.types';

export interface ProductItem {
  id: string;
  title: string;
  price: number;
  image?: string;
  category: string;
  quantity: number;
}

interface CartState {
  items: ProductItem[];
  isLoading: boolean;
  error: string | null;
  cartId: number | null;
  
  fetchCart: (userId: number) => Promise<void>;
  addProduct: (product: any, userId?: number) => Promise<void>;
  addItem: (product: any, type?: string) => Promise<void>;
  removeProduct: (id: string, userId?: number) => Promise<void>;
  updateQuantity: (id: string, delta: number, userId?: number) => Promise<void>;
  clearCart: () => void;
  totalPrice: () => number;
  totalItemsCount: () => number;
}

const mapBackendToFrontend = (backendCart: CartResponseDTO): ProductItem[] => {
  if (!backendCart || !backendCart.items) return [];
  return backendCart.items.map(item => ({
    id: item.productId.toString(),
    title: item.productName,
    price: item.productPrice,
    quantity: item.quantity,
    category: '', 
    image: '', 
  }));
};

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isLoading: false,
  error: null,
  cartId: null,

  fetchCart: async (userId: number) => {
    set({ isLoading: true, error: null });
    try {
      const cart = await cartService.getUserCart(userId);
      set({ items: mapBackendToFrontend(cart), cartId: cart?.cartId || null });
    } catch (e: any) {
      set({ error: e.message || 'Failed to fetch cart' });
    } finally {
      set({ isLoading: false });
    }
  },

  addProduct: async (product, userId = 1) => {
    set({ isLoading: true, error: null });
    try {
      const existing = get().items.find((i) => i.id === product.id);
      let updatedCart: CartResponseDTO;
      
      if (existing) {
        updatedCart = await cartService.updateQuantity(userId, parseInt(product.id), existing.quantity + 1);
      } else {
        updatedCart = await cartService.addToCart({
          userId,
          productId: parseInt(product.id),
          quantity: 1
        });
      }
      set({ items: mapBackendToFrontend(updatedCart), cartId: updatedCart?.cartId || null });
    } catch (e: any) {
      set({ error: e.message || 'Failed to add product' });
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: async (product, type) => {
    await get().addProduct(product);
  },

  removeProduct: async (id, userId = 1) => {
    set({ isLoading: true, error: null });
    try {
      const updatedCart = await cartService.removeItem(userId, parseInt(id));
      set({ items: mapBackendToFrontend(updatedCart), cartId: updatedCart?.cartId || null });
    } catch (e: any) {
      set({ error: e.message || 'Failed to remove product' });
    } finally {
      set({ isLoading: false });
    }
  },

  updateQuantity: async (id, delta, userId = 1) => {
    set({ isLoading: true, error: null });
    try {
      const item = get().items.find(i => i.id === id);
      if (!item) return;
      
      const newQty = item.quantity + delta;
      if (newQty <= 0) {
        const updatedCart = await cartService.removeItem(userId, parseInt(id));
        set({ items: mapBackendToFrontend(updatedCart) });
      } else {
        const updatedCart = await cartService.updateQuantity(userId, parseInt(id), newQty);
        set({ items: mapBackendToFrontend(updatedCart) });
      }
    } catch (e: any) {
      set({ error: e.message || 'Failed to update quantity' });
    } finally {
      set({ isLoading: false });
    }
  },

  clearCart: () => set({ items: [] }),

  totalPrice: () => {
    return get().items.reduce((total, item) => total + item.price * item.quantity, 0);
  },

  totalItemsCount: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0);
  },
}));
