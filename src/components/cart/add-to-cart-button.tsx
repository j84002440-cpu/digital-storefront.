"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useCart, type CartItem } from "@/components/cart/cart-provider";

export function AddToCartButton({ item }: { item: CartItem }) {
  const { items, addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const inCart = items.some((cartItem) => cartItem.productId === item.productId);

  function handleAdd() {
    addItem(item);
    setJustAdded(true);
  }

  return (
    <div className="add-to-cart-control">
      <button className="storefront-button" type="button" onClick={handleAdd} disabled={inCart}>
        {inCart || justAdded ? <Check size={17} /> : <ShoppingBag size={17} />}
        {inCart || justAdded ? "Added to cart" : "Add to cart"}
      </button>
      {inCart && <span role="status">This product is in your cart.</span>}
    </div>
  );
}
