// Sample order history for the My Orders demo page.
export const SAMPLE_ORDERS = [
  {
    id: "VY1024",
    date: "2026-08-21",
    items: [
      { productId: "ear-001", name: "VYBE Air 01", qty: 1, price: 1499 },
    ],
    payment: "Paid",
    status: "Shipped",
    total: 1499,
    trackingSteps: ["Pending", "Confirmed", "Packed", "Shipped", "Delivered"],
    currentStep: 3,
  },
  {
    id: "VY1017",
    date: "2026-08-12",
    items: [
      { productId: "sw-001", name: "VYBE Watch S1", qty: 1, price: 2999 },
      { productId: "cb-001", name: "VYBE Braid Cable USB-C", qty: 2, price: 349 },
    ],
    payment: "Paid",
    status: "Delivered",
    total: 3697,
    trackingSteps: ["Pending", "Confirmed", "Packed", "Shipped", "Delivered"],
    currentStep: 4,
  },
  {
    id: "VY1005",
    date: "2026-07-30",
    items: [
      { productId: "pb-001", name: "VYBE Power 10K", qty: 1, price: 1299 },
    ],
    payment: "Paid",
    status: "Confirmed",
    total: 1299,
    trackingSteps: ["Pending", "Confirmed", "Packed", "Shipped", "Delivered"],
    currentStep: 1,
  },
];
