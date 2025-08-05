import { useStore } from 'effector-react';
import {
  createEvent,
  createStore,
  createEffect,
  sample,
  split,
} from 'effector';

// events
const addItem = createEvent(); // payload: { name, price }
const checkoutClicked = createEvent();

// stores
const $cart = createStore([]).on(addItem, (s, i) => [...s, i]);
const $total = $cart.map((c) => c.reduce((s, i) => s + i.price, 0));

// effect gets full cart
const checkoutFx = createEffect(async (cart) => {
  await new Promise((r) => setTimeout(r, 400));
  const total = cart.reduce((s, i) => s + i.price, 0);
  if (total < 100) throw new Error('Need $100+ for free shipping');
  return 'Free shipping! 🎉';
});

// trigger effect with cart sample
sample({ clock: checkoutClicked, source: $cart, target: checkoutFx });

// branch result without if
const { success, error } = split({
  source: checkoutFx.finally,
  match: {
    success: (p) => p.status === 'done',
    error: (p) => p.status === 'fail',
  },
});
success.watch(() => alert('Free shipping! 🎉'));
error.watch(() => alert('Need $100+ for free shipping'));

// log each add
sample({ clock: addItem, fn: () => 'Item added!' }).watch(console.log);

export default function App() {
  const cart = useStore($cart);
  const total = useStore($total);

  return (
    <div>
      <button
        onClick={() => addItem({ name: 'Apple', price: 60 })}
        type="button"
      >
        Add Apple
      </button>
      <button
        onClick={() => addItem({ name: 'Banana', price: 40 })}
        type="button"
      >
        Add Banana
      </button>

      <ul>
        {cart.map((i, idx) => (
          <li key={idx}>
            {i.name} — ${i.price}
          </li>
        ))}
      </ul>

      <div>Items: {cart.length}</div>
      <div>Total: ${total}</div>

      <button onClick={checkoutClicked} type="button">
        Checkout
      </button>
    </div>
  );
}
