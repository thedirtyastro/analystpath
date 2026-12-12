/* sample-data.js - the tiny dataset every lab runs on, so the numbers
   stay familiar as you move between them. */
export const ORDERS = [
  { order_id: "A1", customer_id: 1, city: "Pune",  amount: 300,  status: "paid",     month: "Apr" },
  { order_id: "A2", customer_id: 2, city: "Pune",  amount: 250,  status: "paid",     month: "Apr" },
  { order_id: "A3", customer_id: 2, city: "Pune",  amount: 900,  status: "returned", month: "May" },
  { order_id: "A4", customer_id: 3, city: "Delhi", amount: 400,  status: "paid",     month: "Apr" },
  { order_id: "A5", customer_id: 3, city: "Delhi", amount: 1200, status: "paid",     month: "May" },
  { order_id: "A6", customer_id: 4, city: "Goa",   amount: 90,   status: "cancelled", month: "May" },
  { order_id: "A7", customer_id: 1, city: "Pune",  amount: 150,  status: "paid",     month: "Jun" },
  { order_id: "A8", customer_id: 5, city: "Delhi", amount: 700,  status: "paid",     month: "Jun" }
];

export const CUSTOMERS = [
  { customer_id: 1, name: "Asha",  city: "Pune" },
  { customer_id: 2, name: "Ravi",  city: "Pune" },
  { customer_id: 3, name: "Neel",  city: "Delhi" },
  { customer_id: 4, name: "Divya", city: "Goa" },
  { customer_id: 6, name: "Imran", city: "Kochi" }   /* no orders */
];

export const RATINGS = [
  { order_id: "A1", rating: 5 }, { order_id: "A2", rating: null }, { order_id: "A3", rating: 2 },
  { order_id: "A4", rating: 4 }, { order_id: "A5", rating: null }, { order_id: "A6", rating: 3 }
];

export const fmt = (n) => (n === null || n === undefined ? "NULL" : typeof n === "number" ? n.toLocaleString("en-IN") : String(n));
