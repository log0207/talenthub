'use client';

/**
 * @feature core:cart-context
 * @aiNote Shopping cart state management.
 */
import { createContext, useContext, useReducer, type ReactNode } from 'react';

interface CartItem {
    id: string;
    serviceId: string;
    name: string;
    price: number;
    quantity: number;
}

interface CartState {
    items: CartItem[];
    total: number;
}

type CartAction =
    | { type: 'ADD_ITEM'; payload: Omit<CartItem, 'id' | 'quantity'> }
    | { type: 'REMOVE_ITEM'; payload: string }
    | { type: 'UPDATE_QUANTITY'; payload: { serviceId: string; quantity: number } }
    | { type: 'CLEAR_CART' };

interface CartContextValue extends CartState {
    addItem: (item: Omit<CartItem, 'id' | 'quantity'>) => void;
    removeItem: (serviceId: string) => void;
    updateQuantity: (serviceId: string, quantity: number) => void;
    clearCart: () => void;
    itemCount: number;
}

const CartContext = createContext<CartContextValue | null>(null);

function cartReducer(state: CartState, action: CartAction): CartState {
    switch (action.type) {
        case 'ADD_ITEM': {
            const existingItem = state.items.find(
                (item) => item.serviceId === action.payload.serviceId
            );

            if (existingItem) {
                const updatedItems = state.items.map((item) =>
                    item.serviceId === action.payload.serviceId
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
                return {
                    items: updatedItems,
                    total: updatedItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
                };
            }

            const newItem: CartItem = {
                id: crypto.randomUUID(),
                ...action.payload,
                quantity: 1,
            };
            const newItems = [...state.items, newItem];
            return {
                items: newItems,
                total: newItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
            };
        }

        case 'REMOVE_ITEM': {
            const newItems = state.items.filter(
                (item) => item.serviceId !== action.payload
            );
            return {
                items: newItems,
                total: newItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
            };
        }

        case 'UPDATE_QUANTITY': {
            if (action.payload.quantity <= 0) {
                return cartReducer(state, { type: 'REMOVE_ITEM', payload: action.payload.serviceId });
            }
            const updatedItems = state.items.map((item) =>
                item.serviceId === action.payload.serviceId
                    ? { ...item, quantity: action.payload.quantity }
                    : item
            );
            return {
                items: updatedItems,
                total: updatedItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
            };
        }

        case 'CLEAR_CART':
            return { items: [], total: 0 };

        default:
            return state;
    }
}

export function CartProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(cartReducer, { items: [], total: 0 });

    const addItem = (item: Omit<CartItem, 'id' | 'quantity'>) => {
        dispatch({ type: 'ADD_ITEM', payload: item });
    };

    const removeItem = (serviceId: string) => {
        dispatch({ type: 'REMOVE_ITEM', payload: serviceId });
    };

    const updateQuantity = (serviceId: string, quantity: number) => {
        dispatch({ type: 'UPDATE_QUANTITY', payload: { serviceId, quantity } });
    };

    const clearCart = () => {
        dispatch({ type: 'CLEAR_CART' });
    };

    const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <CartContext.Provider
            value={{
                ...state,
                addItem,
                removeItem,
                updateQuantity,
                clearCart,
                itemCount,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}
