/** 1199 becomes 1.199₺ */
export const formatPrice = (price: number) =>
  `${price.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}₺`;
