export const kpis = [
  { label: "Total Revenue", value: "₹18,42,500", delta: "+12.4%", trend: "up", icon: "revenue" },
  { label: "Orders", value: "2,841", delta: "+8.1%", trend: "up", icon: "orders" },
  { label: "Customers", value: "12,394", delta: "+4.6%", trend: "up", icon: "customers" },
  { label: "Conversion", value: "3.82%", delta: "-0.4%", trend: "down", icon: "conversion" },
];

export const revenueData = [
  { month: "Jan", revenue: 120000, orders: 240 },
  { month: "Feb", revenue: 138000, orders: 280 },
  { month: "Mar", revenue: 152000, orders: 310 },
  { month: "Apr", revenue: 175000, orders: 360 },
  { month: "May", revenue: 168000, orders: 340 },
  { month: "Jun", revenue: 192000, orders: 410 },
  { month: "Jul", revenue: 215000, orders: 460 },
  { month: "Aug", revenue: 248000, orders: 520 },
  { month: "Sep", revenue: 232000, orders: 495 },
  { month: "Oct", revenue: 278000, orders: 588 },
  { month: "Nov", revenue: 312000, orders: 642 },
  { month: "Dec", revenue: 358000, orders: 712 },
];

export const categoryData = [
  { name: "Bridal", value: 32 },
  { name: "Traditional", value: 24 },
  { name: "Gold Plated", value: 18 },
  { name: "Glass", value: 12 },
  { name: "Stone", value: 9 },
  { name: "Combo Sets", value: 5 },
];

export const products = [
  { id: "BNG-1024", name: "Royal Kundan Bridal Set", category: "Bridal", price: 12499, stock: 24, status: "Active", img: "💎" },
  { id: "BNG-1025", name: "Antique Gold Polki Bangles", category: "Traditional", price: 8999, stock: 56, status: "Active", img: "🟡" },
  { id: "BNG-1026", name: "Crystal Glass Wedding Set", category: "Glass", price: 1499, stock: 142, status: "Active", img: "🔮" },
  { id: "BNG-1027", name: "Meenakari Gold Plated Pair", category: "Gold Plated", price: 3299, stock: 8, status: "Low Stock", img: "✨" },
  { id: "BNG-1028", name: "Temple Ruby Stone Bangles", category: "Stone", price: 6750, stock: 32, status: "Active", img: "🔴" },
  { id: "BNG-1029", name: "Festive Combo of 12", category: "Combo Sets", price: 2199, stock: 0, status: "Out of Stock", img: "🎁" },
  { id: "BNG-1030", name: "Heritage Pearl Bangles", category: "Luxury", price: 18500, stock: 12, status: "Active", img: "🤍" },
  { id: "BNG-1031", name: "Lac Studded Festival Set", category: "Festival", price: 1899, stock: 78, status: "Active", img: "🌸" },
];

export const orders = [
  { id: "#ORD-58291", customer: "Priya Sharma", date: "2026-05-08", total: 12499, status: "Delivered", payment: "UPI", items: 2 },
  { id: "#ORD-58290", customer: "Anjali Mehta", date: "2026-05-08", total: 3299, status: "Shipped", payment: "Razorpay", items: 1 },
  { id: "#ORD-58289", customer: "Riya Kapoor", date: "2026-05-07", total: 18500, status: "Packed", payment: "Credit Card", items: 1 },
  { id: "#ORD-58288", customer: "Sneha Iyer", date: "2026-05-07", total: 1499, status: "Pending", payment: "COD", items: 3 },
  { id: "#ORD-58287", customer: "Kavya Nair", date: "2026-05-06", total: 8999, status: "Out for Delivery", payment: "UPI", items: 1 },
  { id: "#ORD-58286", customer: "Meera Reddy", date: "2026-05-06", total: 2199, status: "Returned", payment: "Wallet", items: 4 },
  { id: "#ORD-58285", customer: "Divya Singh", date: "2026-05-05", total: 6750, status: "Delivered", payment: "Razorpay", items: 2 },
];

export const customers = [
  { id: "C-1042", name: "Priya Sharma", email: "priya@example.com", orders: 14, spent: 84500, tier: "VIP", joined: "2024-03-12" },
  { id: "C-1043", name: "Anjali Mehta", email: "anjali@example.com", orders: 8, spent: 32400, tier: "Gold", joined: "2024-07-22" },
  { id: "C-1044", name: "Riya Kapoor", email: "riya@example.com", orders: 22, spent: 142800, tier: "VIP", joined: "2023-11-04" },
  { id: "C-1045", name: "Sneha Iyer", email: "sneha@example.com", orders: 3, spent: 6200, tier: "Silver", joined: "2025-09-18" },
  { id: "C-1046", name: "Kavya Nair", email: "kavya@example.com", orders: 11, spent: 48900, tier: "Gold", joined: "2024-05-30" },
];

export const lowStock = products.filter((p) => p.stock < 30);
