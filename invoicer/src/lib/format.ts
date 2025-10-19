export function formatTHB(value: number) {
  return new Intl.NumberFormat("en-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 2,
  }).format(value);
}

export function formatMMK(value: number) {
  return new Intl.NumberFormat("my", {
    style: "currency",
    currency: "MMK",
    minimumFractionDigits: 0,
  }).format(value);
}
