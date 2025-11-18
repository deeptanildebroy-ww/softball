export const Data = Object.freeze({
    MenuItemType: {
        Veg: "veg",
        Non_Veg: "non-veg"
    },
});

export const UserRole = Object.freeze({
    kitchen_staff : "Kitchen",
    staff : "Waiter",
})

// StatusColors.ts
export const StatusWithColor = {
  "pending": { color: "#EF8915" },
  "completed": { color: "#0DC028" },
  "cancelled": { color: "#E90000" },
  "order-received": { color: "#15AE99" },
  "preparing": { color: "#EF8915" },
  "ready": { color: "#F18A14" },
  "served": { color: "#0DC028" },
  "reserved": { color: "#FC3454" },
  "delayed": { color: "#FD3454" },
  "payment-done": { color: "#0DC028" },
  "pending-payment": { color: "#AAAAAA" },
} as const;