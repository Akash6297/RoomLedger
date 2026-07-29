import { FiShoppingCart, FiZap, FiHome, FiCoffee, FiKey, FiTruck, FiTag } from 'react-icons/fi';

export const CATEGORY_ICONS = {
  'shopping-cart': FiShoppingCart,
  zap: FiZap,
  home: FiHome,
  coffee: FiCoffee,
  key: FiKey,
  truck: FiTruck,
  tag: FiTag,
};

export function getCategoryIcon(iconKey) {
  return CATEGORY_ICONS[iconKey] || FiTag;
}

export const CURRENCIES = [
  { code: 'INR', label: 'Indian Rupee (₹)' },
  { code: 'USD', label: 'US Dollar ($)' },
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'GBP', label: 'British Pound (£)' },
];
