/* global module */
'use strict';

/* ==========================================================================
   MESA. Restaurant Operating System — 7-Portal Engine & Atomic Local Sync
   Pure ES6+ Vanilla JS · Zero External Libraries · Offline file:// Ready
   ========================================================================== */

const STORAGE_KEY = 'mesa_erp_state_v2';
const THEME_KEY = 'mesa_erp_theme';
const SYNC_CHANNEL_NAME = 'mesa_erp_sync';
const VALID_PORTALS = ['home', 'citizen', 'pos', 'kds', 'inventory', 'finance', 'admin'];

const PORTAL_META = {
  home: { title: 'System Hub', badge: 'System Hub' },
  citizen: { title: 'Customer QR', badge: 'Customer QR' },
  pos: { title: 'POS Terminal', badge: 'POS Terminal' },
  kds: { title: 'Kitchen & Floor', badge: 'Kitchen & Floor' },
  inventory: { title: 'Inventory & BOM', badge: 'Inventory & BOM' },
  finance: { title: 'Finance & Payroll', badge: 'Finance & Payroll' },
  admin: { title: 'Master Admin', badge: 'Master Admin' }
};

// --------------------------------------------------------------------------
// 1. Seed Data Factory
// --------------------------------------------------------------------------
function createSeedState(nowTs) {
  const now = typeof nowTs === 'number' ? nowTs : Date.now();
  const min = 60 * 1000;

  const ingredients = [
    { id: 'ing_chicken', name: 'Chicken Breast', category: 'Proteins', unit: 'kg', stock: 8.5, rop: 5.0, targetStock: 18.0, costPerUnit: 280, expiryDays: 2 },
    { id: 'ing_paneer', name: 'Malai Paneer', category: 'Dairy', unit: 'kg', stock: 2.4, rop: 3.0, targetStock: 12.0, costPerUnit: 340, expiryDays: 3 },
    { id: 'ing_tomato', name: 'Roma Tomato Puree', category: 'Produce', unit: 'L', stock: 1.8, rop: 4.0, targetStock: 16.0, costPerUnit: 95, expiryDays: 6 },
    { id: 'ing_butter', name: 'Cultured White Butter', category: 'Dairy', unit: 'kg', stock: 6.0, rop: 2.5, targetStock: 10.0, costPerUnit: 460, expiryDays: 14 },
    { id: 'ing_cream', name: 'Heavy Dairy Cream', category: 'Dairy', unit: 'L', stock: 1.2, rop: 3.0, targetStock: 10.0, costPerUnit: 220, expiryDays: 4 },
    { id: 'ing_basmati', name: 'Aged Basmati Rice', category: 'Dry Goods', unit: 'kg', stock: 22.0, rop: 8.0, targetStock: 35.0, costPerUnit: 115, expiryDays: 90 },
    { id: 'ing_flour', name: 'Refined Atta / Maida', category: 'Dry Goods', unit: 'kg', stock: 18.5, rop: 6.0, targetStock: 25.0, costPerUnit: 48, expiryDays: 45 },
    { id: 'ing_spices', name: 'Whole Garam Masala', category: 'Spices', unit: 'kg', stock: 3.6, rop: 1.2, targetStock: 5.0, costPerUnit: 620, expiryDays: 120 },
    { id: 'ing_pasta', name: 'Artisanal Penne', category: 'Dry Goods', unit: 'kg', stock: 9.0, rop: 3.0, targetStock: 15.0, costPerUnit: 190, expiryDays: 60 },
    { id: 'ing_cheese', name: 'Mozzarella & Parmesan', category: 'Dairy', unit: 'kg', stock: 5.2, rop: 2.0, targetStock: 10.0, costPerUnit: 540, expiryDays: 9 },
    { id: 'ing_mango', name: 'Alphonso Mango Pulp', category: 'Produce', unit: 'L', stock: 7.5, rop: 2.5, targetStock: 12.0, costPerUnit: 240, expiryDays: 20 },
    { id: 'ing_coffee', name: 'Arabica Espresso Roast', category: 'Beverages', unit: 'kg', stock: 4.2, rop: 1.5, targetStock: 6.0, costPerUnit: 780, expiryDays: 75 }
  ];

  const dishes = [
    {
      id: 'dish_1', name: 'Old Delhi Butter Chicken', category: 'Mains', dietary: 'Non-Veg', station: 'Curry', price: 495, prepMins: 14, badge: 'Bestseller',
      desc: 'Charcoal-grilled chicken tikka simmered in velvety tomato-fenugreek makhani.',
      active: true, soldOutManual: false,
      bom: [{ ingId: 'ing_chicken', qty: 0.25 }, { ingId: 'ing_tomato', qty: 0.12 }, { ingId: 'ing_butter', qty: 0.06 }, { ingId: 'ing_cream', qty: 0.05 }, { ingId: 'ing_spices', qty: 0.02 }]
    },
    {
      id: 'dish_2', name: 'Paneer Makhani Royale', category: 'Mains', dietary: 'Veg', station: 'Curry', price: 435, prepMins: 12, badge: "Chef's Pick",
      desc: 'Soft malai paneer cubes folded into slow-reduced heirloom tomato butter gravy.',
      active: true, soldOutManual: false,
      bom: [{ ingId: 'ing_paneer', qty: 0.22 }, { ingId: 'ing_tomato', qty: 0.12 }, { ingId: 'ing_butter', qty: 0.05 }, { ingId: 'ing_cream', qty: 0.05 }, { ingId: 'ing_spices', qty: 0.02 }]
    },
    {
      id: 'dish_3', name: 'Charred Tandoori Paneer Tikka', category: 'Starters', dietary: 'Veg', station: 'Tandoor', price: 365, prepMins: 11, badge: 'Signature',
      desc: 'Clay-oven blistered paneer medallions glazed with cultured butter and ajwain.',
      active: true, soldOutManual: false,
      bom: [{ ingId: 'ing_paneer', qty: 0.20 }, { ingId: 'ing_butter', qty: 0.03 }, { ingId: 'ing_spices', qty: 0.02 }]
    },
    {
      id: 'dish_4', name: 'Smoked Chicken Malai Kebab', category: 'Starters', dietary: 'Non-Veg', station: 'Tandoor', price: 410, prepMins: 12, badge: '',
      desc: 'Clove-smoked tender chicken morsels marinated in cream, cardamom, and white pepper.',
      active: true, soldOutManual: false,
      bom: [{ ingId: 'ing_chicken', qty: 0.22 }, { ingId: 'ing_cream', qty: 0.04 }, { ingId: 'ing_spices', qty: 0.02 }]
    },
    {
      id: 'dish_5', name: 'Awadhi Dum Chicken Biryani', category: 'Breads & Rice', dietary: 'Non-Veg', station: 'Dum', price: 460, prepMins: 15, badge: 'Bestseller',
      desc: 'Aged basmati sealed in pastry handi with saffron, browned onions, and spiced chicken.',
      active: true, soldOutManual: false,
      bom: [{ ingId: 'ing_chicken', qty: 0.22 }, { ingId: 'ing_basmati', qty: 0.22 }, { ingId: 'ing_butter', qty: 0.04 }, { ingId: 'ing_spices', qty: 0.03 }]
    },
    {
      id: 'dish_6', name: 'Truffle Butter Garlic Naan', category: 'Breads & Rice', dietary: 'Veg', station: 'Tandoor', price: 145, prepMins: 6, badge: 'Pairing Pick',
      desc: 'Hand-stretched tandoor flatbread brushed with roasted garlic and white butter.',
      active: true, soldOutManual: false,
      bom: [{ ingId: 'ing_flour', qty: 0.16 }, { ingId: 'ing_butter', qty: 0.04 }]
    },
    {
      id: 'dish_7', name: 'Arrabbiata & Burrata Penne', category: 'Continental', dietary: 'Veg', station: 'Continental', price: 440, prepMins: 11, badge: "Chef's Pick",
      desc: 'Artisanal penne tossed in chili-tomato ragu crowned with creamy burrata.',
      active: true, soldOutManual: false,
      bom: [{ ingId: 'ing_pasta', qty: 0.18 }, { ingId: 'ing_tomato', qty: 0.12 }, { ingId: 'ing_cheese', qty: 0.08 }, { ingId: 'ing_butter', qty: 0.02 }]
    },
    {
      id: 'dish_8', name: 'Grilled Chicken Alfredo', category: 'Continental', dietary: 'Non-Veg', station: 'Continental', price: 515, prepMins: 13, badge: '',
      desc: 'Seared herb chicken breast over silky parmesan cream penne and cracked pepper.',
      active: true, soldOutManual: false,
      bom: [{ ingId: 'ing_chicken', qty: 0.20 }, { ingId: 'ing_pasta', qty: 0.18 }, { ingId: 'ing_cream', qty: 0.08 }, { ingId: 'ing_cheese', qty: 0.06 }]
    },
    {
      id: 'dish_9', name: 'Alphonso Saffron Lassi', category: 'Beverages', dietary: 'Veg', station: 'Bar', price: 185, prepMins: 4, badge: 'Signature',
      desc: 'Chilled Ratnagiri Alphonso mango churned with Kashmiri saffron and rich cream.',
      active: true, soldOutManual: false,
      bom: [{ ingId: 'ing_mango', qty: 0.15 }, { ingId: 'ing_cream', qty: 0.03 }]
    },
    {
      id: 'dish_10', name: 'Masala Cold Brew Tonic', category: 'Beverages', dietary: 'Veg', station: 'Bar', price: 195, prepMins: 4, badge: '',
      desc: '18-hour single-estate Arabica cold brew over spiced tonic and citrus zest.',
      active: true, soldOutManual: false,
      bom: [{ ingId: 'ing_coffee', qty: 0.03 }, { ingId: 'ing_spices', qty: 0.005 }]
    }
  ];

  const tables = [
    { id: 'T1', capacity: 4, status: 'Occupied', occupiedSince: now - 16 * min, activeBill: 1722, guestName: 'Walk-in Party (4P)', activeTokenIds: ['TK-106'] },
    { id: 'T2', capacity: 2, status: 'Available', occupiedSince: null, activeBill: 0, guestName: '', activeTokenIds: [] },
    { id: 'T3', capacity: 6, status: 'Needs Bill', occupiedSince: now - 38 * min, activeBill: 1412.26, guestName: 'Mehta Family (5P)', activeTokenIds: ['TK-105'] },
    { id: 'T4', capacity: 4, status: 'Available', occupiedSince: null, activeBill: 0, guestName: 'QR Check-In', activeTokenIds: [] },
    { id: 'T5', capacity: 2, status: 'Occupied', occupiedSince: now - 6 * min, activeBill: 1302, guestName: 'Couple Table (2P)', activeTokenIds: ['TK-107'] },
    { id: 'T6', capacity: 4, status: 'Reserved', occupiedSince: null, activeBill: 0, guestName: '20:45 · Sharma Party', activeTokenIds: [] },
    { id: 'T7', capacity: 8, status: 'Available', occupiedSince: null, activeBill: 0, guestName: '', activeTokenIds: [] },
    { id: 'T8', capacity: 2, status: 'Available', occupiedSince: null, activeBill: 0, guestName: '', activeTokenIds: [] }
  ];

  // 8 Historical COMPLETED + 1 READY (Callboard) + 2 KDS (PREPARING, QUEUED_KDS) + 1 PENDING_PAYMENT (Citizen -> POS)
  const tokens = [
    { id: 'TK-097', tokenCode: 'TK-097', tableId: 'T2', source: 'POS', stage: 'COMPLETED', hourLabel: '12:00', createdAt: now - 540 * min, paidAt: now - 540 * min, items: [{ dishId: 'dish_1', name: 'Old Delhi Butter Chicken', qty: 2, price: 495, note: 'Regular' }, { dishId: 'dish_6', name: 'Truffle Butter Garlic Naan', qty: 3, price: 145, note: 'Regular' }], subtotal: 1425, discount: 0, cgst: 35.63, sgst: 35.63, total: 1496.26, totalCogs: 368.4, paymentMode: 'UPI' },
    { id: 'TK-098', tokenCode: 'TK-098', tableId: 'T4', source: 'CITIZEN', stage: 'COMPLETED', hourLabel: '13:00', createdAt: now - 480 * min, paidAt: now - 477 * min, items: [{ dishId: 'dish_5', name: 'Awadhi Dum Chicken Biryani', qty: 3, price: 460, note: 'Regular' }, { dishId: 'dish_9', name: 'Alphonso Saffron Lassi', qty: 2, price: 185, note: 'Regular' }], subtotal: 1750, discount: 0, cgst: 43.75, sgst: 43.75, total: 1837.50, totalCogs: 448.5, paymentMode: 'Card' },
    { id: 'TK-099', tokenCode: 'TK-099', tableId: 'T1', source: 'POS', stage: 'COMPLETED', hourLabel: '14:00', createdAt: now - 420 * min, paidAt: now - 420 * min, items: [{ dishId: 'dish_2', name: 'Paneer Makhani Royale', qty: 2, price: 435, note: 'Less Spicy' }, { dishId: 'dish_3', name: 'Charred Tandoori Paneer Tikka', qty: 1, price: 365, note: 'Regular' }, { dishId: 'dish_6', name: 'Truffle Butter Garlic Naan', qty: 4, price: 145, note: 'Regular' }], subtotal: 1815, discount: 181.5, cgst: 40.84, sgst: 40.84, total: 1715.18, totalCogs: 469.6, paymentMode: 'UPI' },
    { id: 'TK-100', tokenCode: 'TK-100', tableId: 'Takeaway', source: 'CITIZEN', stage: 'COMPLETED', hourLabel: '15:00', createdAt: now - 360 * min, paidAt: now - 358 * min, items: [{ dishId: 'dish_8', name: 'Grilled Chicken Alfredo', qty: 2, price: 515, note: 'Regular' }, { dishId: 'dish_10', name: 'Masala Cold Brew Tonic', qty: 2, price: 195, note: 'Regular' }], subtotal: 1420, discount: 0, cgst: 35.50, sgst: 35.50, total: 1491.00, totalCogs: 332.8, paymentMode: 'Card' },
    { id: 'TK-101', tokenCode: 'TK-101', tableId: 'T7', source: 'POS', stage: 'COMPLETED', hourLabel: '17:00', createdAt: now - 240 * min, paidAt: now - 240 * min, items: [{ dishId: 'dish_3', name: 'Charred Tandoori Paneer Tikka', qty: 2, price: 365, note: 'Regular' }, { dishId: 'dish_4', name: 'Smoked Chicken Malai Kebab', qty: 2, price: 410, note: 'Regular' }, { dishId: 'dish_10', name: 'Masala Cold Brew Tonic', qty: 4, price: 195, note: 'Regular' }], subtotal: 2330, discount: 0, cgst: 58.25, sgst: 58.25, total: 2446.50, totalCogs: 462.4, paymentMode: 'UPI' },
    { id: 'TK-102', tokenCode: 'TK-102', tableId: 'T3', source: 'POS', stage: 'COMPLETED', hourLabel: '18:00', createdAt: now - 180 * min, paidAt: now - 180 * min, items: [{ dishId: 'dish_1', name: 'Old Delhi Butter Chicken', qty: 3, price: 495, note: 'Regular' }, { dishId: 'dish_5', name: 'Awadhi Dum Chicken Biryani', qty: 2, price: 460, note: 'Regular' }, { dishId: 'dish_6', name: 'Truffle Butter Garlic Naan', qty: 4, price: 145, note: 'Regular' }], subtotal: 2985, discount: 0, cgst: 74.63, sgst: 74.63, total: 3134.26, totalCogs: 748.2, paymentMode: 'Cash' },
    { id: 'TK-103', tokenCode: 'TK-103', tableId: 'T5', source: 'CITIZEN', stage: 'COMPLETED', hourLabel: '19:00', createdAt: now - 120 * min, paidAt: now - 118 * min, items: [{ dishId: 'dish_7', name: 'Arrabbiata & Burrata Penne', qty: 2, price: 440, note: 'Regular' }, { dishId: 'dish_1', name: 'Old Delhi Butter Chicken', qty: 2, price: 495, note: 'Extra Butter' }, { dishId: 'dish_6', name: 'Truffle Butter Garlic Naan', qty: 2, price: 145, note: 'Regular' }], subtotal: 2160, discount: 0, cgst: 54.00, sgst: 54.00, total: 2268.00, totalCogs: 521.4, paymentMode: 'Card' },
    { id: 'TK-104', tokenCode: 'TK-104', tableId: 'T8', source: 'POS', stage: 'COMPLETED', hourLabel: '20:00', createdAt: now - 65 * min, paidAt: now - 65 * min, items: [{ dishId: 'dish_1', name: 'Old Delhi Butter Chicken', qty: 2, price: 495, note: 'Regular' }, { dishId: 'dish_8', name: 'Grilled Chicken Alfredo', qty: 2, price: 515, note: 'Regular' }, { dishId: 'dish_9', name: 'Alphonso Saffron Lassi', qty: 3, price: 185, note: 'Regular' }], subtotal: 2575, discount: 257.5, cgst: 57.94, sgst: 57.94, total: 2433.38, totalCogs: 660.2, paymentMode: 'UPI' },

    // Live READY token on Public Callboard & Waiter Console
    { id: 'TK-105', tokenCode: 'TK-105', tableId: 'T3', source: 'CITIZEN', stage: 'READY', hourLabel: '21:00', createdAt: now - 15 * min, paidAt: now - 14 * min, readyAt: now - 1 * min, items: [{ dishId: 'dish_2', name: 'Paneer Makhani Royale', qty: 2, price: 435, note: 'Less Spicy' }, { dishId: 'dish_6', name: 'Truffle Butter Garlic Naan', qty: 2, price: 145, note: 'Regular' }, { dishId: 'dish_9', name: 'Alphonso Saffron Lassi', qty: 1, price: 185, note: 'Regular' }], subtotal: 1345, discount: 0, cgst: 33.63, sgst: 33.63, total: 1412.26, totalCogs: 364.8, paymentMode: 'UPI' },

    // 2 Active KDS Tickets (PREPARING + QUEUED_KDS)
    { id: 'TK-106', tokenCode: 'TK-106', tableId: 'T1', source: 'POS', stage: 'PREPARING', hourLabel: '21:00', createdAt: now - 11 * min, paidAt: now - 11 * min, items: [{ dishId: 'dish_1', name: 'Old Delhi Butter Chicken', qty: 2, price: 495, note: 'Regular' }, { dishId: 'dish_5', name: 'Awadhi Dum Chicken Biryani', qty: 1, price: 460, note: 'Regular' }, { dishId: 'dish_6', name: 'Truffle Butter Garlic Naan', qty: 2, price: 145, note: 'Regular' }], subtotal: 1740, discount: 100, cgst: 41.00, sgst: 41.00, total: 1722.00, totalCogs: 462.1, paymentMode: 'Card' },
    { id: 'TK-107', tokenCode: 'TK-107', tableId: 'T5', source: 'CITIZEN', stage: 'QUEUED_KDS', hourLabel: '22:00', createdAt: now - 4 * min, paidAt: now - 4 * min, items: [{ dishId: 'dish_7', name: 'Arrabbiata & Burrata Penne', qty: 1, price: 440, note: 'Regular' }, { dishId: 'dish_4', name: 'Smoked Chicken Malai Kebab', qty: 1, price: 410, note: 'Regular' }, { dishId: 'dish_10', name: 'Masala Cold Brew Tonic', qty: 2, price: 195, note: 'Regular' }], subtotal: 1240, discount: 0, cgst: 31.00, sgst: 31.00, total: 1302.00, totalCogs: 294.6, paymentMode: 'UPI' },

    // 1 PENDING_PAYMENT Citizen Token waiting at Counter POS (#pos)
    { id: 'TK-108', tokenCode: 'TK-108', tableId: 'T4', source: 'CITIZEN', stage: 'PENDING_PAYMENT', hourLabel: '22:00', createdAt: now - 2 * min, paidAt: null, items: [{ dishId: 'dish_1', name: 'Old Delhi Butter Chicken', qty: 1, price: 495, note: 'Extra Butter' }, { dishId: 'dish_6', name: 'Truffle Butter Garlic Naan', qty: 2, price: 145, note: 'Regular' }, { dishId: 'dish_9', name: 'Alphonso Saffron Lassi', qty: 1, price: 185, note: 'Regular' }], subtotal: 970, discount: 0, cgst: 24.25, sgst: 24.25, total: 1018.50, totalCogs: 229.8, paymentMode: 'Pending' }
  ];

  const waiterCalls = [
    { id: 'wc_1', tableId: 'T1', reason: 'Water & Extra Napkins Requested', createdAt: now - 3 * min, resolved: false }
  ];

  const wastageLog = [];

  const staff = [
    { id: 'st_1', name: 'Vikramaditya Rao', role: 'Chef', title: 'Head Chef', shiftWage: 1800, onShift: true },
    { id: 'st_2', name: 'Meera Kulkarni', role: 'Chef', title: 'Sous Chef', shiftWage: 1350, onShift: true },
    { id: 'st_3', name: 'Arjun Nair', role: 'Waiter', title: 'Floor Captain', shiftWage: 950, onShift: true },
    { id: 'st_4', name: 'Priya Deshmukh', role: 'Cashier', title: 'Counter Cashier', shiftWage: 850, onShift: true },
    { id: 'st_5', name: 'Kabir Malhotra', role: 'Manager', title: 'Duty Manager', shiftWage: 1600, onShift: true },
    { id: 'st_6', name: 'Rohan Verma', role: 'Chef', title: 'Tandoor Line Cook', shiftWage: 1050, onShift: false }
  ];

  const purchaseOrders = [
    {
      id: 'PO-401', createdAt: now - 310 * min, receivedAt: now - 260 * min, status: 'Received',
      items: [{ ingId: 'ing_basmati', name: 'Aged Basmati Rice', unit: 'kg', qty: 10, unitCost: 115, lineCost: 1150 }, { ingId: 'ing_butter', name: 'Cultured White Butter', unit: 'kg', qty: 3, unitCost: 460, lineCost: 1380 }],
      totalCost: 2530
    }
  ];

  const auditLog = [
    { id: 'aud_1', ts: now - 260 * min, portal: 'INVENTORY', type: 'PO Received', detail: 'PO-401 received (+10kg Basmati, +3kg Butter) · Finance debited ₹2,530' },
    { id: 'aud_2', ts: now - 14 * min, portal: 'KDS', type: 'KOT Ready', detail: 'TK-105 (Table T3) marked READY for Pass / Callboard' },
    { id: 'aud_3', ts: now - 11 * min, portal: 'POS', type: 'Payment & KOT', detail: 'TK-106 (Table T1) paid ₹1,722 via Card · BOM deducted · Preparing' },
    { id: 'aud_4', ts: now - 4 * min, portal: 'POS', type: 'Payment & KOT', detail: 'TK-107 (Table T5) paid ₹1,302 via UPI · Sent to KDS Queue' },
    { id: 'aud_5', ts: now - 2 * min, portal: 'CITIZEN', type: 'Token Issued', detail: 'Citizen generated Pay-Later Token TK-108 (Table T4 · ₹1,018.50) awaiting counter payment' }
  ];

  return {
    ingredients,
    dishes,
    tables,
    tokens,
    waiterCalls,
    wastageLog,
    staff,
    purchaseOrders,
    auditLog,
    counters: { tokenSeq: 109, poSeq: 402 }
  };
}

// --------------------------------------------------------------------------
// 2. Pure ERP Domain Functions (Decoupled & Unit-Tested)
// --------------------------------------------------------------------------
function round2(n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100; }
function round3(n) { return Math.round((Number(n) + Number.EPSILON) * 1000) / 1000; }

function toMap(list, key) {
  const m = Object.create(null);
  for (let i = 0; i < list.length; i += 1) m[list[i][key]] = list[i];
  return m;
}

function getIngredientStatus(ing) {
  if (ing.stock <= 0 || ing.stock <= ing.rop * 0.55) return 'Critical';
  if (ing.stock <= ing.rop) return 'Low';
  return 'Healthy';
}

function computeDishCogs(dish, ingredientsMap) {
  let cogs = 0;
  for (let i = 0; i < dish.bom.length; i += 1) {
    const ing = ingredientsMap[dish.bom[i].ingId];
    if (ing) cogs += dish.bom[i].qty * ing.costPerUnit;
  }
  return round2(cogs);
}

function computeCartIngredientReserve(cartItems, dishesMap) {
  const reserve = Object.create(null);
  for (let i = 0; i < cartItems.length; i += 1) {
    const item = cartItems[i];
    const dish = dishesMap[item.dishId];
    if (!dish) continue;
    for (let j = 0; j < dish.bom.length; j += 1) {
      const b = dish.bom[j];
      reserve[b.ingId] = (reserve[b.ingId] || 0) + b.qty * item.qty;
    }
  }
  return reserve;
}

function computeMaxServings(dish, ingredientsMap, reserveMap) {
  if (!dish || dish.active === false || dish.soldOutManual) return 0;
  const res = reserveMap || Object.create(null);
  if (!dish.bom || dish.bom.length === 0) return 99;
  let minServings = Infinity;
  for (let i = 0; i < dish.bom.length; i += 1) {
    const line = dish.bom[i];
    const ing = ingredientsMap[line.ingId];
    if (!ing || line.qty <= 0) return 0;
    const avail = Math.max(0, ing.stock - (res[line.ingId] || 0));
    const count = Math.floor((avail + 1e-9) / line.qty);
    if (count < minServings) minServings = count;
  }
  return minServings === Infinity ? 0 : Math.max(0, minServings);
}

const ADDON_OPTIONS = [
  { id: 'addon_butter', label: 'Extra Cultured Butter', price: 35 },
  { id: 'addon_chutney', label: 'Mint Coriander Chutney', price: 20 },
  { id: 'addon_burrata', label: 'Burrata Cheese Dip', price: 45 },
  { id: 'addon_chili', label: 'Truffle Chili Oil', price: 55 }
];

function formatItemCount(count) {
  const n = Math.max(0, Number(count) || 0);
  return `${n} ${n === 1 ? 'item' : 'items'}`;
}

function getCouponRate(couponCode) {
  const code = String(couponCode || '').trim().toUpperCase();
  if (code === 'FEST10') return 0.10;
  if (code === 'STAFF15') return 0.15;
  return 0;
}

function calculateOrderTotals(cartItems, dishesMap, ingredientsMap, couponCode, splitCount) {
  let subtotal = 0;
  let totalCogs = 0;
  for (let i = 0; i < cartItems.length; i += 1) {
    const item = cartItems[i];
    const dish = dishesMap[item.dishId];
    if (!dish || item.qty <= 0) continue;
    const extra = Number(item.unitExtra) || 0;
    subtotal += (dish.price + extra) * item.qty;
    totalCogs += (computeDishCogs(dish, ingredientsMap) + round2(extra * 0.25)) * item.qty;
  }
  subtotal = round2(subtotal);
  totalCogs = round2(totalCogs);

  const normalizedCoupon = String(couponCode || '').trim().toUpperCase();
  const discountRate = getCouponRate(normalizedCoupon);
  const discount = round2(subtotal * discountRate);
  const taxable = Math.max(0, round2(subtotal - discount));
  const cgst = round2(taxable * 0.025);
  const sgst = round2(taxable * 0.025);
  const grandTotal = round2(taxable + cgst + sgst);
  const guests = Math.max(1, Math.min(20, parseInt(splitCount, 10) || 1));
  const perGuest = round2(grandTotal / guests);

  return { subtotal, discount, discountRate, taxable, cgst, sgst, grandTotal, totalCogs, guests, perGuest };
}

function issueCitizenToken(state, payload, nowTs) {
  const now = nowTs || Date.now();
  const { tableId, cartItems } = payload;
  if (!cartItems || cartItems.length === 0) {
    return { nextState: state, error: 'Add at least one dish before generating a token.' };
  }

  const dishesMap = toMap(state.dishes, 'id');
  const ingredientsMap = toMap(state.ingredients, 'id');
  const totals = calculateOrderTotals(cartItems, dishesMap, ingredientsMap, '', 1);
  const code = `TK-${state.counters.tokenSeq}`;
  const d = new Date(now);
  const hrStr = String(d.getHours()).padStart(2, '0') + ':00';

  const items = cartItems.map((c) => {
    const dish = dishesMap[c.dishId];
    const extra = Number(c.unitExtra) || 0;
    return {
      dishId: c.dishId,
      name: dish ? dish.name : c.dishId,
      qty: c.qty,
      price: (dish ? dish.price : 0) + extra,
      unitExtra: extra,
      addons: Array.isArray(c.addons) ? [...c.addons] : [],
      note: c.note || 'Medium'
    };
  });

  const token = {
    id: code,
    tokenCode: code,
    tableId: tableId || 'Takeaway',
    source: 'CITIZEN',
    stage: 'PENDING_PAYMENT',
    hourLabel: hrStr,
    createdAt: now,
    paidAt: null,
    items,
    subtotal: totals.subtotal,
    discount: 0,
    cgst: totals.cgst,
    sgst: totals.sgst,
    total: totals.grandTotal,
    totalCogs: totals.totalCogs,
    paymentMode: 'Pending'
  };

  const audit = {
    id: 'aud_' + now + '_cit',
    ts: now,
    portal: 'CITIZEN',
    type: 'Token Issued',
    detail: `Pay-Later Token ${code} generated for ${token.tableId} (₹${token.total.toFixed(2)}) · Awaiting Counter POS`
  };

  return {
    nextState: {
      ...state,
      tokens: [...state.tokens, token],
      auditLog: [audit, ...state.auditLog],
      counters: { ...state.counters, tokenSeq: state.counters.tokenSeq + 1 }
    },
    token,
    error: null
  };
}

function confirmTokenPaymentAndFireKds(state, payload, nowTs) {
  const now = nowTs || Date.now();
  const { tokenId, couponCode, paymentMode } = payload;
  const idx = state.tokens.findIndex((t) => t.id === tokenId);
  if (idx === -1) return { nextState: state, error: 'Token not found.' };
  const target = state.tokens[idx];
  if (target.stage !== 'PENDING_PAYMENT') return { nextState: state, error: 'Token already paid and sent to kitchen.' };
  if (!target.items || target.items.length === 0) return { nextState: state, error: 'Token has no items.' };

  const dishesMap = toMap(state.dishes, 'id');
  const ingredientsMap = toMap(state.ingredients, 'id');

  // Verify BOM sufficiency atomically
  const required = Object.create(null);
  for (let i = 0; i < target.items.length; i += 1) {
    const it = target.items[i];
    const dish = dishesMap[it.dishId];
    if (!dish) continue;
    for (let j = 0; j < dish.bom.length; j += 1) {
      const b = dish.bom[j];
      required[b.ingId] = (required[b.ingId] || 0) + b.qty * it.qty;
    }
  }

  const reqIds = Object.keys(required);
  for (let i = 0; i < reqIds.length; i += 1) {
    const ingId = reqIds[i];
    const ing = ingredientsMap[ingId];
    if (!ing || ing.stock + 1e-9 < required[ingId]) {
      return { nextState: state, error: `Insufficient ${ing ? ing.name : ingId} in pantry to confirm this order.` };
    }
  }

  const nextIngredients = state.ingredients.map((ing) =>
    required[ing.id] ? { ...ing, stock: round3(Math.max(0, ing.stock - required[ing.id])) } : ing
  );

  const totals = calculateOrderTotals(target.items, dishesMap, ingredientsMap, couponCode, 1);
  const d = new Date(now);
  const hrStr = String(d.getHours()).padStart(2, '0') + ':00';

  const paidToken = {
    ...target,
    stage: 'QUEUED_KDS',
    paidAt: now,
    hourLabel: target.hourLabel || hrStr,
    subtotal: totals.subtotal,
    discount: totals.discount,
    cgst: totals.cgst,
    sgst: totals.sgst,
    total: totals.grandTotal,
    totalCogs: totals.totalCogs,
    paymentMode: paymentMode || 'UPI'
  };

  const nextTokens = state.tokens.map((t, i) => (i === idx ? paidToken : t));

  const nextTables = state.tables.map((tb) => {
    if (tb.id !== paidToken.tableId) return tb;
    return {
      ...tb,
      status: 'Occupied',
      occupiedSince: tb.occupiedSince || now,
      activeBill: round2(tb.activeBill + paidToken.total),
      guestName: tb.guestName || `Citizen QR (${tb.capacity}P)`,
      activeTokenIds: [...tb.activeTokenIds, paidToken.id]
    };
  });

  const audits = [
    {
      id: 'aud_' + now + '_bom',
      ts: now,
      portal: 'INVENTORY',
      type: 'BOM Deducted',
      detail: `${reqIds.length} pantry ingredients deducted for ${paidToken.tokenCode}`
    },
    {
      id: 'aud_' + now + '_pos',
      ts: now,
      portal: 'POS',
      type: 'Payment Confirmed',
      detail: `${paidToken.tokenCode} (${paidToken.tableId}) paid ₹${paidToken.total.toFixed(2)} via ${paidToken.paymentMode} · Fired to KDS`
    }
  ];

  return {
    nextState: {
      ...state,
      ingredients: nextIngredients,
      tokens: nextTokens,
      tables: nextTables,
      auditLog: [...audits, ...state.auditLog]
    },
    token: paidToken,
    error: null
  };
}

function fireWalkInPosOrder(state, payload, nowTs) {
  const issued = issueCitizenToken(state, payload, nowTs);
  if (issued.error) return issued;
  const patchedState = {
    ...issued.nextState,
    tokens: issued.nextState.tokens.map((t) => (t.id === issued.token.id ? { ...t, source: 'POS' } : t))
  };
  const confirmed = confirmTokenPaymentAndFireKds(patchedState, {
    tokenId: issued.token.id,
    couponCode: payload.couponCode,
    paymentMode: payload.paymentMode
  }, nowTs);
  if (confirmed.error) {
    return { nextState: state, error: confirmed.error };
  }
  return confirmed;
}

function advanceTokenStage(state, tokenId, nextStage, nowTs) {
  const now = nowTs || Date.now();
  const token = state.tokens.find((t) => t.id === tokenId);
  if (!token) return { nextState: state, error: 'Ticket not found.' };

  const nextTokens = state.tokens.map((t) => {
    if (t.id !== tokenId) return t;
    const patch = { ...t, stage: nextStage };
    if (nextStage === 'READY') patch.readyAt = now;
    if (nextStage === 'COMPLETED') patch.completedAt = now;
    return patch;
  });

  let nextTables = state.tables;
  if (nextStage === 'READY' && token.tableId !== 'Takeaway') {
    nextTables = state.tables.map((tb) => (tb.id === token.tableId && tb.status === 'Occupied' ? { ...tb, status: 'Needs Bill' } : tb));
  }
  if (nextStage === 'COMPLETED' && token.tableId !== 'Takeaway') {
    const anyLeft = nextTokens.some((t) => t.tableId === token.tableId && t.stage !== 'COMPLETED' && t.stage !== 'PENDING_PAYMENT');
    if (!anyLeft) {
      nextTables = state.tables.map((tb) =>
        tb.id === token.tableId ? { ...tb, status: 'Available', occupiedSince: null, activeBill: 0, guestName: '', activeTokenIds: [] } : tb
      );
    }
  }

  const audit = {
    id: 'aud_' + now + '_kds',
    ts: now,
    portal: nextStage === 'COMPLETED' ? 'WAITER' : 'KDS',
    type: `Stage → ${nextStage}`,
    detail: `${token.tokenCode} (${token.tableId}) moved to ${nextStage}`
  };

  return {
    nextState: {
      ...state,
      tokens: nextTokens,
      tables: nextTables,
      auditLog: [audit, ...state.auditLog]
    },
    error: null
  };
}

function logIngredientWastage(state, payload, nowTs) {
  const now = nowTs || Date.now();
  const { ingId, qty, reason } = payload;
  const ing = state.ingredients.find((i) => i.id === ingId);
  if (!ing) return { nextState: state, error: 'Ingredient not found.' };
  const amount = Number(qty);
  if (isNaN(amount) || amount <= 0) return { nextState: state, error: 'Enter a positive wastage quantity.' };
  const actualDeduct = Math.min(ing.stock, round3(amount));
  const costLoss = round2(actualDeduct * ing.costPerUnit);

  const nextIngredients = state.ingredients.map((i) =>
    i.id === ingId ? { ...i, stock: round3(Math.max(0, i.stock - actualDeduct)) } : i
  );
  const wasteEntry = {
    id: 'wst_' + now,
    ingId: ing.id,
    ingName: ing.name,
    qty: actualDeduct,
    unit: ing.unit,
    costLoss,
    reason: (reason || 'Spoilage').trim(),
    ts: now
  };
  const audit = {
    id: 'aud_' + now + '_wst',
    ts: now,
    portal: 'INVENTORY',
    type: 'Wastage Logged',
    detail: `${actualDeduct}${ing.unit} ${ing.name} written off (${wasteEntry.reason}) · Loss ₹${costLoss.toFixed(2)}`
  };

  return {
    nextState: {
      ...state,
      ingredients: nextIngredients,
      wastageLog: [wasteEntry, ...state.wastageLog],
      auditLog: [audit, ...state.auditLog]
    },
    wasteEntry,
    error: null
  };
}

function buildAutoPurchaseOrder(ingredients, poId, nowTs) {
  const below = ingredients.filter((ing) => ing.stock <= ing.rop);
  if (below.length === 0) return null;
  const items = [];
  let totalCost = 0;
  for (let i = 0; i < below.length; i += 1) {
    const ing = below[i];
    const qty = round2(Math.max(1, ing.targetStock - ing.stock));
    const lineCost = round2(qty * ing.costPerUnit);
    totalCost = round2(totalCost + lineCost);
    items.push({ ingId: ing.id, name: ing.name, unit: ing.unit, qty, unitCost: ing.costPerUnit, lineCost });
  }
  return { id: poId, createdAt: nowTs || Date.now(), receivedAt: null, status: 'Pending', items, totalCost };
}

function receivePurchaseOrder(state, poId, nowTs) {
  const now = nowTs || Date.now();
  const poIdx = state.purchaseOrders.findIndex((p) => p.id === poId);
  if (poIdx === -1) return { nextState: state, error: 'Purchase order not found.' };
  const targetPo = state.purchaseOrders[poIdx];
  if (targetPo.status === 'Received') return { nextState: state, error: 'Already received.' };

  const qtyByIng = Object.create(null);
  targetPo.items.forEach((item) => { qtyByIng[item.ingId] = (qtyByIng[item.ingId] || 0) + item.qty; });

  const nextIngredients = state.ingredients.map((ing) =>
    qtyByIng[ing.id] ? { ...ing, stock: round3(ing.stock + qtyByIng[ing.id]) } : ing
  );
  const nextPOs = state.purchaseOrders.map((p, idx) => (idx === poIdx ? { ...p, status: 'Received', receivedAt: now } : p));
  const audit = {
    id: 'aud_' + now + '_po',
    ts: now,
    portal: 'INVENTORY',
    type: 'PO Received',
    detail: `${targetPo.id} delivery received · Restocked ${targetPo.items.length} items · Finance debited ₹${targetPo.totalCost.toLocaleString('en-IN')}`
  };

  return {
    nextState: {
      ...state,
      ingredients: nextIngredients,
      purchaseOrders: nextPOs,
      auditLog: [audit, ...state.auditLog]
    },
    error: null
  };
}

function computePnL(state) {
  const paidTokens = state.tokens.filter((t) => t.stage !== 'PENDING_PAYMENT');
  let grossSales = 0;
  let totalCogs = 0;
  let totalCgst = 0;
  let totalSgst = 0;

  for (let i = 0; i < paidTokens.length; i += 1) {
    grossSales += paidTokens[i].total;
    totalCogs += paidTokens[i].totalCogs;
    totalCgst += paidTokens[i].cgst || 0;
    totalSgst += paidTokens[i].sgst || 0;
  }

  let wastageLoss = 0;
  for (let i = 0; i < (state.wastageLog || []).length; i += 1) {
    wastageLoss += state.wastageLog[i].costLoss;
  }

  let poExpenses = 0;
  for (let i = 0; i < state.purchaseOrders.length; i += 1) {
    if (state.purchaseOrders[i].status === 'Received') poExpenses += state.purchaseOrders[i].totalCost;
  }

  let shiftPayroll = 0;
  for (let i = 0; i < state.staff.length; i += 1) {
    if (state.staff[i].onShift) shiftPayroll += state.staff[i].shiftWage;
  }

  grossSales = round2(grossSales);
  totalCogs = round2(totalCogs);
  totalCgst = round2(totalCgst);
  totalSgst = round2(totalSgst);
  wastageLoss = round2(wastageLoss);
  poExpenses = round2(poExpenses);
  shiftPayroll = round2(shiftPayroll);

  const netProfit = round2(grossSales - totalCogs - wastageLoss - poExpenses - shiftPayroll);
  const netMarginPct = grossSales > 0 ? round2((netProfit / grossSales) * 100) : 0;

  return {
    paidCount: paidTokens.length,
    grossSales,
    totalCogs,
    totalCgst,
    totalSgst,
    totalGst: round2(totalCgst + totalSgst),
    wastageLoss,
    poExpenses,
    shiftPayroll,
    netProfit,
    netMarginPct
  };
}

function simulateWhatIf(pnl, paidOrderCount, inflationPct, discountPct) {
  const orders = Math.max(1, paidOrderCount || 1);
  const projectedRevenue = round2(pnl.grossSales * (1 - discountPct / 100));
  const projectedCogs = round2(pnl.totalCogs * (1 + inflationPct / 100));
  const fixedCosts = round2(pnl.poExpenses + pnl.shiftPayroll + pnl.wastageLoss);
  const projectedNetProfit = round2(projectedRevenue - projectedCogs - fixedCosts);
  const projectedMarginPct = projectedRevenue > 0 ? round2((projectedNetProfit / projectedRevenue) * 100) : 0;
  const avgContrib = (projectedRevenue - projectedCogs) / orders;
  const breakEvenOrders = avgContrib > 0 ? Math.ceil(fixedCosts / avgContrib) : 999;
  return { projectedRevenue, projectedCogs, projectedNetProfit, projectedMarginPct, breakEvenOrders };
}

function median(vals) {
  if (!vals.length) return 0;
  const s = [...vals].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 !== 0 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function classifyMenuMatrix(dishes, tokens, ingredientsMap) {
  const soldByDish = Object.create(null);
  const paid = tokens.filter((t) => t.stage !== 'PENDING_PAYMENT');
  paid.forEach((o) => {
    o.items.forEach((it) => {
      soldByDish[it.dishId] = (soldByDish[it.dishId] || 0) + it.qty;
    });
  });

  const rows = dishes.map((dish) => {
    const cogs = computeDishCogs(dish, ingredientsMap);
    const marginRs = round2(dish.price - cogs);
    const marginPct = dish.price > 0 ? round2((marginRs / dish.price) * 100) : 0;
    const unitsSold = soldByDish[dish.id] || 0;
    return { dish, cogs, marginRs, marginPct, unitsSold, category: 'Dog' };
  });

  const medVol = median(rows.map((r) => r.unitsSold));
  const medMargin = median(rows.map((r) => r.marginRs));
  rows.forEach((r) => {
    const hv = r.unitsSold >= medVol;
    const hm = r.marginRs >= medMargin;
    r.category = hv && hm ? 'Star' : hv ? 'Plowhorse' : hm ? 'Puzzle' : 'Dog';
  });
  return { rows, medVol, medMargin };
}

function computeHourlySeries(tokens) {
  const baseHours = ['12:00', '13:00', '14:00', '15:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];
  const bucketMap = Object.create(null);
  baseHours.forEach((h) => { bucketMap[h] = { hour: h, revenue: 0, cogs: 0 }; });

  tokens.filter((t) => t.stage !== 'PENDING_PAYMENT').forEach((t) => {
    const h = t.hourLabel || '22:00';
    if (!bucketMap[h]) {
      bucketMap[h] = { hour: h, revenue: 0, cogs: 0 };
      baseHours.push(h);
    }
    bucketMap[h].revenue = round2(bucketMap[h].revenue + t.total);
    bucketMap[h].cogs = round2(bucketMap[h].cogs + t.totalCogs);
  });

  baseHours.sort((a, b) => {
    const ha = parseInt(a, 10);
    const hb = parseInt(b, 10);
    const oa = ha >= 12 ? ha - 12 : ha + 12;
    const ob = hb >= 12 ? hb - 12 : hb + 12;
    return oa - ob;
  });
  return baseHours.map((h) => bucketMap[h]);
}

function computeDynamicPrepEta(state, targetDishIds) {
  const dishesMap = toMap(state.dishes || [], 'id');
  const activeChefs = (state.staff || []).filter((s) => s.role === 'Chef' && s.onShift).length;
  const effectiveChefs = Math.max(0.5, activeChefs);
  const kdsTickets = (state.tokens || []).filter((t) => t.stage === 'QUEUED_KDS' || t.stage === 'PREPARING');

  let totalLoad = 0;
  kdsTickets.forEach((tok) => {
    const weight = tok.stage === 'PREPARING' ? 0.65 : 1.0;
    (tok.items || []).forEach((it) => {
      const dish = dishesMap[it.dishId];
      const prep = dish && dish.prepMins ? dish.prepMins : 10;
      totalLoad += prep * (it.qty || 1) * weight;
    });
  });

  let dishComplexity = 8;
  if (Array.isArray(targetDishIds) && targetDishIds.length > 0) {
    dishComplexity = Math.max(4, ...targetDishIds.map((id) => {
      const d = dishesMap[id];
      return d && d.prepMins ? d.prepMins : 8;
    }));
  } else if (kdsTickets.length > 0) {
    dishComplexity = 7;
  }

  const queueWait = totalLoad / (effectiveChefs * 5.2);
  const minutes = Math.max(4, Math.min(48, Math.round(dishComplexity + queueWait)));
  return {
    minutes,
    activeChefs,
    activeKots: kdsTickets.length,
    loadMinutes: round2(totalLoad)
  };
}

function computeInventoryAllocation(state) {
  const dishesMap = toMap(state.dishes || [], 'id');
  const allocation = Object.create(null);

  (state.ingredients || []).forEach((ing) => {
    allocation[ing.id] = {
      ingId: ing.id,
      available: round3(ing.stock),
      softReserved: 0,
      committed: 0,
      netFree: round3(ing.stock)
    };
  });

  (state.tokens || []).forEach((tok) => {
    const isSoft = tok.stage === 'PENDING_PAYMENT';
    const isCommit = tok.stage === 'QUEUED_KDS' || tok.stage === 'PREPARING';
    if (!isSoft && !isCommit) return;

    (tok.items || []).forEach((it) => {
      const dish = dishesMap[it.dishId];
      if (!dish || !Array.isArray(dish.bom)) return;
      dish.bom.forEach((b) => {
        if (!allocation[b.ingId]) return;
        const amt = b.qty * (it.qty || 1);
        if (isSoft) allocation[b.ingId].softReserved = round3(allocation[b.ingId].softReserved + amt);
        if (isCommit) allocation[b.ingId].committed = round3(allocation[b.ingId].committed + amt);
      });
    });
  });

  Object.keys(allocation).forEach((id) => {
    allocation[id].netFree = round3(Math.max(0, allocation[id].available - allocation[id].softReserved));
  });
  return allocation;
}

function computeMarginAwareUpsells(state, cartItems, dishesMap, ingMap) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) return [];
  const hasEntree = cartItems.some((c) => {
    const d = dishesMap[c.dishId];
    return d && (d.category === 'Mains' || d.category === 'Starters' || d.category === 'Continental');
  });
  if (!hasEntree) return [];

  const reserve = computeCartIngredientReserve(cartItems, dishesMap);
  const inCartSet = new Set(cartItems.map((c) => c.dishId));

  const candidates = (state.dishes || [])
    .filter((d) => d.active !== false && !d.soldOutManual && (d.category === 'Breads & Rice' || d.category === 'Beverages'))
    .map((d) => {
      const remaining = computeMaxServings(d, ingMap, reserve);
      const marginRs = round2(d.price - computeDishCogs(d, ingMap));
      return { dish: d, marginRs, remaining, alreadyInCart: inCartSet.has(d.id) };
    })
    .filter((x) => x.remaining > 0)
    .sort((a, b) => {
      if (a.alreadyInCart !== b.alreadyInCart) return a.alreadyInCart ? 1 : -1;
      return b.marginRs - a.marginRs;
    });

  const picked = [];
  const bread = candidates.find((c) => c.dish.category === 'Breads & Rice');
  const bev = candidates.find((c) => c.dish.category === 'Beverages');
  if (bread) picked.push(bread);
  if (bev) picked.push(bev);
  candidates.forEach((c) => {
    if (picked.length < 2 && !picked.some((p) => p.dish.id === c.dish.id)) picked.push(c);
  });
  return picked;
}

function matchesKdsStation(dish, stationFilter) {
  if (!stationFilter || stationFilter === 'All') return true;
  if (!dish) return false;
  if (stationFilter === 'Tandoor') return dish.station === 'Tandoor';
  if (stationFilter === 'Curry') return dish.station === 'Curry' || dish.station === 'Dum';
  if (stationFilter === 'Continental') return dish.station === 'Continental';
  if (stationFilter === 'Beverage') return dish.station === 'Bar' || dish.station === 'Beverage' || dish.category === 'Beverages';
  return dish.station === stationFilter;
}

function scoreAndSortKdsQueue(kdsQueue, dishesMap, stationFilter, nowTs) {
  const now = typeof nowTs === 'number' ? nowTs : Date.now();
  const filter = stationFilter || 'All';

  const scored = [];
  (kdsQueue || []).forEach((ticket) => {
    const matchingItems = (ticket.items || []).filter((it) => matchesKdsStation(dishesMap[it.dishId], filter));
    if (filter !== 'All' && matchingItems.length === 0) return;

    const startTs = ticket.paidAt || ticket.createdAt || now;
    const elapsedMins = Math.max(0, (now - startTs) / 60000);
    const urgencyWeight = ticket.stage === 'PREPARING' ? 1.35 : 1.15;
    const itemLoad = (ticket.items || []).reduce((acc, it) => acc + (it.qty || 1), 0);
    const score = round2(elapsedMins * urgencyWeight + itemLoad * 0.6 + (ticket.source === 'CITIZEN' ? 0.4 : 0));

    scored.push({
      ticket,
      elapsedMins: round2(elapsedMins),
      isDelayed: elapsedMins >= 10,
      priorityScore: score,
      matchingItems: filter === 'All' ? ticket.items : matchingItems
    });
  });

  scored.sort((a, b) => b.priorityScore - a.priorityScore);
  return scored;
}

function cancelPendingToken(state, tokenId, nowTs) {
  const now = nowTs || Date.now();
  const tok = (state.tokens || []).find((t) => t.id === tokenId);
  if (!tok) return { nextState: state, error: 'Token not found.' };
  if (tok.stage !== 'PENDING_PAYMENT') {
    return { nextState: state, error: 'Only unpaid pending tokens can be voided.' };
  }
  const nextTokens = state.tokens.filter((t) => t.id !== tokenId);
  const audit = {
    id: 'aud_' + now + '_void',
    ts: now,
    portal: 'POS',
    type: 'Token Voided',
    detail: `${tok.tokenCode} (${tok.tableId} · ₹${tok.total.toFixed(2)}) voided at Counter POS · Soft-reserve released`
  };
  return {
    nextState: {
      ...state,
      tokens: nextTokens,
      auditLog: [audit, ...(state.auditLog || [])]
    },
    error: null
  };
}

function computeProfitDiagnostics(state) {
  const pnl = computePnL(state);
  const foodCostPct = pnl.grossSales > 0 ? round2((pnl.totalCogs / pnl.grossSales) * 100) : 0;
  const statusLabel = foodCostPct > 35 ? 'HIGH COST' : foodCostPct <= 30 ? 'OPTIMAL' : 'WATCH';
  const eta = computeDynamicPrepEta(state);
  const ingMap = toMap(state.ingredients || [], 'id');
  const matrix = classifyMenuMatrix(state.dishes || [], state.tokens || [], ingMap);
  const allocation = computeInventoryAllocation(state);
  return {
    pnl,
    foodCostPct,
    isHighFoodCost: foodCostPct > 35,
    statusLabel,
    eta,
    matrix,
    allocation
  };
}

function generateSmartRecommendations(state, nowTs) {
  const now = typeof nowTs === 'number' ? nowTs : Date.now();
  const diag = computeProfitDiagnostics(state);
  const recs = [];

  const criticalIngs = (state.ingredients || []).filter((i) => getIngredientStatus(i) === 'Critical');
  const softContention = (state.ingredients || []).filter((i) => {
    const a = diag.allocation[i.id];
    return a && a.softReserved > 0 && a.netFree <= i.rop;
  });

  if (criticalIngs.length > 0) {
    recs.push({
      id: 'rec_stock',
      severity: 'alert',
      tag: 'PANTRY GUARD',
      title: `Restock ${criticalIngs[0].name} immediately`,
      detail: `${criticalIngs.length} critical stock items (${criticalIngs.map((i) => i.name).slice(0, 2).join(', ')}). Trigger Auto-PO in Inventory.`
    });
  } else if (softContention.length > 0) {
    recs.push({
      id: 'rec_soft',
      severity: 'alert',
      tag: 'SOFT-RESERVE WATCH',
      title: `${softContention[0].name} constrained by pending QR tokens`,
      detail: `${diag.allocation[softContention[0].id].softReserved}${softContention[0].unit} held in unpaid Citizen orders.`
    });
  } else {
    recs.push({
      id: 'rec_stock_ok',
      severity: 'ok',
      tag: 'PANTRY GUARD',
      title: 'All critical pantry lines above danger floor',
      detail: 'BOM allocation and safety buffers are healthy across active service.'
    });
  }

  const stars = diag.matrix.rows.filter((r) => r.category === 'Star').sort((a, b) => b.marginRs - a.marginRs);
  const puzzles = diag.matrix.rows.filter((r) => r.category === 'Puzzle').sort((a, b) => b.marginRs - a.marginRs);
  if (diag.isHighFoodCost) {
    recs.push({
      id: 'rec_foodcost',
      severity: 'alert',
      tag: 'MARGIN ALERT',
      title: `Food cost at ${diag.foodCostPct.toFixed(1)}% (>35% ceiling)`,
      detail: puzzles[0] ? `Upsell high-margin Puzzle "${puzzles[0].dish.name}" (${puzzles[0].marginPct}% GM) to pull margin up.` : 'Review dairy & poultry portion weights.'
    });
  } else if (stars[0]) {
    recs.push({
      id: 'rec_star',
      severity: 'info',
      tag: 'MENU ENGINEERING',
      title: `Star Leader: ${stars[0].dish.name}`,
      detail: `Food Cost ${diag.foodCostPct.toFixed(1)}% (${diag.statusLabel}) · ${stars[0].unitsSold} sold at ₹${stars[0].marginRs} unit margin.`
    });
  }

  const delayedKots = (state.tokens || []).filter((t) => (t.stage === 'QUEUED_KDS' || t.stage === 'PREPARING') && ((now - (t.paidAt || t.createdAt)) / 60000) >= 10);
  if (delayedKots.length > 0) {
    recs.push({
      id: 'rec_kds',
      severity: 'alert',
      tag: 'KITCHEN SLA',
      title: `${delayedKots.length} delayed KOT (>10m) · ETA ~${diag.eta.minutes}m`,
      detail: `${diag.eta.activeChefs} chef(s) on shift. Bring ${delayedKots[0].tokenCode} to pass or toggle Tandoor chef on shift.`
    });
  } else {
    recs.push({
      id: 'rec_kds_ok',
      severity: 'ok',
      tag: 'KITCHEN CAPACITY',
      title: `Live Prep ETA ~${diag.eta.minutes} min (${diag.eta.activeChefs} chefs)`,
      detail: `${diag.eta.activeKots} open KOT(s) running within 10-min SLA window.`
    });
  }

  return recs;
}

// --------------------------------------------------------------------------
// 3. Runtime App State & Cross-Tab Synchronization
// --------------------------------------------------------------------------
const app = {
  state: null,
  activePortal: 'home',
  citizenFrame: 'mobile',
  citizenScreen: 'qr',
  citizenTableId: 'T4',
  citizenCategory: 'All',
  citizenSearch: '',
  citizenVegOnly: false,
  citizenCart: [],
  citizenNotes: Object.create(null), // dishId -> spice note
  citizenSheetDishId: null,
  citizenSheetSpice: 'Medium',
  citizenSheetAddons: [],
  citizenActiveTokenId: 'TK-108',

  posTab: 'tokens',
  posSelectedTokenId: 'TK-108',
  posTokenSearch: '',
  posTokenCoupon: '',
  posTokenCouponMsg: { text: '', type: '' },
  posTokenSplit: 1,
  posTokenPayMode: 'UPI',
  posTokenCashTendered: null,

  posTableId: 'T2',
  posCategory: 'All',
  posSearch: '',
  posCart: [],
  posCouponCode: '',
  posCouponMsg: { text: '', type: '' },
  posSplitCount: 1,
  posPayMode: 'UPI',
  posWalkinCashTendered: null,
  lastPaidTokenId: 'TK-106',

  kdsTab: 'kds',
  kdsStationFilter: 'All',
  kdsChimeOn: true,
  pantryFilter: 'All',
  pantrySearch: '',
  expandedBomId: null,
  expandedMobileIngId: null,
  simInflation: 0,
  simDiscount: 0,
  adminAuditSearch: '',
  cmdOpen: false,
  cmdSelectedIdx: 0,
  syncChannel: null
};

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState(Date.now());
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.ingredients) || !Array.isArray(parsed.tokens)) {
      return createSeedState(Date.now());
    }
    return parsed;
  } catch (err) {
    return createSeedState(Date.now());
  }
}

function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(app.state));
    if (app.syncChannel) {
      app.syncChannel.postMessage({ type: 'STATE_SYNC', ts: Date.now() });
    }
  } catch (err) {
    // Graceful no-op
  }
}

function playKdsChime() {
  if (!app.kdsChimeOn) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1174, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch (err) {
    // AudioContext blocked prior to gesture
  }
}

// --------------------------------------------------------------------------
// 4. Safe DOM Helpers & SVG Utilities
// --------------------------------------------------------------------------
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function clearNode(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function svgEl(tag, attrs) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  const keys = Object.keys(attrs || {});
  for (let i = 0; i < keys.length; i += 1) node.setAttribute(keys[i], String(attrs[keys[i]]));
  return node;
}

function formatINR(val, decimals) {
  const num = Number(val) || 0;
  const d = typeof decimals === 'number' ? decimals : 0;
  const sign = num < 0 ? '-' : '';
  return sign + '₹' + Math.abs(num).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
}

function formatElapsed(ts, nowTs) {
  const diffSec = Math.max(0, Math.floor((nowTs - ts) / 1000));
  return `${String(Math.floor(diffSec / 60)).padStart(2, '0')}m ${String(diffSec % 60).padStart(2, '0')}s`;
}

function formatTimeShort(ts) {
  return new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function showToast(message, tone) {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;
  const pill = el('div', 'toast-pill');
  const dotCls = tone === 'crimson' ? 'status-crimson' : tone === 'amber' ? 'status-amber' : 'status-cobalt';
  pill.appendChild(el('span', `status-dot ${dotCls}`));
  pill.appendChild(el('span', '', message));
  stack.appendChild(pill);
  window.setTimeout(() => { if (pill.parentNode) pill.parentNode.removeChild(pill); }, 3400);
}

function positionGlider(railEl, gliderEl, activeSelector) {
  if (!railEl || !gliderEl) return;
  const activeBtn = railEl.querySelector(activeSelector || '.active');
  if (!activeBtn || activeBtn.offsetWidth === 0) {
    gliderEl.style.width = '0px';
    return;
  }
  gliderEl.style.width = `${activeBtn.offsetWidth}px`;
  gliderEl.style.transform = `translateX(${Math.max(0, activeBtn.offsetLeft - 3)}px)`;
}

function positionAllGliders() {
  positionGlider(document.getElementById('citizen-frame-rail'), document.getElementById('citizen-frame-glider'), '.rail-pill.active');
  positionGlider(document.getElementById('pos-mode-rail'), document.getElementById('pos-mode-glider'), '.rail-pill.active');
  positionGlider(document.getElementById('pos-category-rail'), document.getElementById('pos-cat-glider'), '.rail-pill.active');
  positionGlider(document.getElementById('kds-portal-rail'), document.getElementById('kds-portal-glider'), '.rail-pill.active');
  positionGlider(document.getElementById('kds-station-rail'), document.getElementById('kds-station-glider'), '.rail-pill.active');
  positionGlider(document.getElementById('pantry-filter-rail'), document.getElementById('pantry-filter-glider'), '.rail-pill.active');
}

function createFssaiBadge(dietary) {
  const isVeg = String(dietary || 'Veg').toLowerCase() === 'veg';
  const span = el('span', `fssai-badge ${isVeg ? 'fssai-veg' : 'fssai-nonveg'}`);
  span.title = isVeg ? 'Vegetarian (FSSAI)' : 'Non-Vegetarian (FSSAI)';
  span.setAttribute('aria-label', isVeg ? 'Veg' : 'Non-Veg');
  return span;
}

function createQrSvgElement(seedText, accentColor) {
  const svg = svgEl('svg', { viewBox: '0 0 21 21', width: '100%', height: '100%' });
  svg.appendChild(svgEl('rect', { x: 0, y: 0, width: 21, height: 21, fill: '#FFFFFF' }));

  function finder(x, y) {
    svg.appendChild(svgEl('rect', { x, y, width: 7, height: 7, fill: '#000000' }));
    svg.appendChild(svgEl('rect', { x: x + 1, y: y + 1, width: 5, height: 5, fill: '#FFFFFF' }));
    svg.appendChild(svgEl('rect', { x: x + 2, y: y + 2, width: 3, height: 3, fill: '#000000' }));
  }
  finder(0, 0);
  finder(14, 0);
  finder(0, 14);

  const str = String(seedText || 'MESA');
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const acc = accentColor || '#E11D48';
  for (let r = 0; r < 21; r += 1) {
    for (let c = 0; c < 21; c += 1) {
      const inFinder = (r < 8 && c < 8) || (r < 8 && c > 12) || (r > 12 && c < 8);
      if (inFinder) continue;
      hash = Math.imul(hash ^ (r * 31 + c), 16777619);
      if ((hash & 1) === 1) {
        svg.appendChild(svgEl('rect', { x: c, y: r, width: 1, height: 1, fill: (r + c) % 7 === 0 ? acc : '#000000' }));
      }
    }
  }
  return svg;
}

let artSeq = 0;
function createDishArtworkSvg(dish) {
  artSeq += 1;
  const uid = `art_${artSeq}`;
  const svg = svgEl('svg', { viewBox: '0 0 100 100', width: '100%', height: '100%', 'aria-hidden': 'true' });
  const defs = svgEl('defs');

  function radGrad(id, stops) {
    const g = svgEl('radialGradient', { id, cx: '50%', cy: '45%', r: '60%' });
    stops.forEach((s) => g.appendChild(svgEl('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] !== undefined ? s[2] : '1' })));
    defs.appendChild(g);
  }
  function linGrad(id, x1, y1, x2, y2, stops) {
    const g = svgEl('linearGradient', { id, x1, y1, x2, y2 });
    stops.forEach((s) => g.appendChild(svgEl('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] !== undefined ? s[2] : '1' })));
    defs.appendChild(g);
  }

  radGrad(`${uid}_bg`, [['0%', '#231C18'], ['100%', '#0B0B0D']]);
  radGrad(`${uid}_curry`, [['0%', '#F97316'], ['58%', '#DC2626'], ['100%', '#7F1D1D']]);
  radGrad(`${uid}_makhani`, [['0%', '#FB923C'], ['55%', '#EA580C'], ['100%', '#9A3412']]);
  radGrad(`${uid}_gold`, [['0%', '#FDE68A'], ['60%', '#D97706'], ['100%', '#78350F']]);
  linGrad(`${uid}_copper`, '0%', '0%', '100%', '100%', [['0%', '#FDBA74'], ['45%', '#B45309'], ['100%', '#451A03']]);
  linGrad(`${uid}_slate`, '0%', '0%', '100%', '100%', [['0%', '#27272A'], ['100%', '#09090B']]);
  radGrad(`${uid}_cream`, [['0%', '#FFFBEB'], ['75%', '#FDE68A'], ['100%', '#D97706']]);
  linGrad(`${uid}_mango`, '0%', '0%', '0%', '100%', [['0%', '#FCD34D'], ['65%', '#F59E0B'], ['100%', '#B45309']]);
  linGrad(`${uid}_coffee`, '0%', '0%', '0%', '100%', [['0%', '#78350F'], ['55%', '#271306'], ['100%', '#0C0704']]);

  svg.appendChild(defs);
  svg.appendChild(svgEl('rect', { x: 0, y: 0, width: 100, height: 100, rx: 12, fill: `url(#${uid}_bg)` }));
  svg.appendChild(svgEl('ellipse', { cx: 50, cy: 84, rx: 32, ry: 7, fill: 'rgba(0,0,0,0.55)' }));

  const id = dish && dish.id ? dish.id : '';
  const cat = dish && dish.category ? dish.category : 'Mains';

  function addSteam() {
    const s1 = svgEl('path', { d: 'M38 28 Q35 20 39 14', fill: 'none', stroke: 'rgba(255,255,255,0.42)', 'stroke-width': '1.6', 'stroke-linecap': 'round', class: 'steam-wisp' });
    const s2 = svgEl('path', { d: 'M51 25 Q54 17 50 10', fill: 'none', stroke: 'rgba(255,255,255,0.34)', 'stroke-width': '1.6', 'stroke-linecap': 'round', class: 'steam-wisp' });
    const s3 = svgEl('path', { d: 'M63 29 Q60 21 64 15', fill: 'none', stroke: 'rgba(255,255,255,0.38)', 'stroke-width': '1.4', 'stroke-linecap': 'round', class: 'steam-wisp' });
    svg.appendChild(s1);
    svg.appendChild(s2);
    svg.appendChild(s3);
  }

  if (id === 'dish_1' || (cat === 'Mains' && id !== 'dish_2')) {
    // Copper Handi Butter Chicken with cream swirl & cilantro
    svg.appendChild(svgEl('circle', { cx: 50, cy: 56, r: 30, fill: `url(#${uid}_copper)`, stroke: '#FDBA74', 'stroke-width': '1.2' }));
    svg.appendChild(svgEl('circle', { cx: 50, cy: 56, r: 24, fill: `url(#${uid}_curry)` }));
    svg.appendChild(svgEl('ellipse', { cx: 43, cy: 51, rx: 6, ry: 4.5, fill: '#991B1B' }));
    svg.appendChild(svgEl('ellipse', { cx: 57, cy: 61, rx: 5.5, ry: 4, fill: '#B91C1C' }));
    svg.appendChild(svgEl('path', { d: 'M39 58 C42 46, 58 46, 59 56 C59 64, 45 65, 45 55 C45 51, 52 51, 53 55', fill: 'none', stroke: '#FFFBEB', 'stroke-width': '2.4', 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('circle', { cx: 50, cy: 52, r: 3, fill: '#22C55E' }));
    svg.appendChild(svgEl('circle', { cx: 47, cy: 55, r: 2.2, fill: '#16A34A' }));
    svg.appendChild(svgEl('path', { d: 'M20 53 Q14 56 20 59 M80 53 Q86 56 80 59', fill: 'none', stroke: '#FDBA74', 'stroke-width': '2', 'stroke-linecap': 'round' }));
    addSteam();
  } else if (id === 'dish_2') {
    // Paneer Makhani Royale with golden paneer cubes & cream drizzle
    svg.appendChild(svgEl('circle', { cx: 50, cy: 56, r: 31, fill: '#1F2937', stroke: '#E5E7EB', 'stroke-width': '1.4' }));
    svg.appendChild(svgEl('circle', { cx: 50, cy: 56, r: 25, fill: `url(#${uid}_makhani)` }));
    svg.appendChild(svgEl('rect', { x: 38, y: 45, width: 10, height: 9, rx: 2, fill: '#FEF3C7', transform: 'rotate(-8 43 49)' }));
    svg.appendChild(svgEl('rect', { x: 52, y: 47, width: 10, height: 9, rx: 2, fill: '#FFFBEB', transform: 'rotate(10 57 51)' }));
    svg.appendChild(svgEl('rect', { x: 43, y: 58, width: 11, height: 9, rx: 2, fill: '#FDE68A', transform: 'rotate(5 48 62)' }));
    svg.appendChild(svgEl('path', { d: 'M34 56 Q50 42 66 56', fill: 'none', stroke: '#FFFBEB', 'stroke-width': '2', 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('circle', { cx: 51, cy: 53, r: 2.5, fill: '#22C55E' }));
    addSteam();
  } else if (id === 'dish_3' || cat === 'Starters') {
    // Charred Tandoori Paneer Tikka / Kebab skewers on dark slate
    svg.appendChild(svgEl('rect', { x: 14, y: 30, width: 72, height: 52, rx: 9, fill: `url(#${uid}_slate)`, stroke: 'rgba(255,255,255,0.18)', 'stroke-width': '1' }));
    svg.appendChild(svgEl('line', { x1: 22, y1: 68, x2: 78, y2: 38, stroke: '#9CA3AF', 'stroke-width': '2', 'stroke-linecap': 'round' }));
    if (id === 'dish_4') {
      svg.appendChild(svgEl('ellipse', { cx: 36, cy: 60, rx: 7, ry: 5.5, fill: '#FEF3C7', stroke: '#92400E', 'stroke-width': '1.2' }));
      svg.appendChild(svgEl('ellipse', { cx: 50, cy: 53, rx: 7.5, ry: 5.5, fill: '#FFFBEB', stroke: '#78350F', 'stroke-width': '1.2' }));
      svg.appendChild(svgEl('ellipse', { cx: 64, cy: 46, rx: 7, ry: 5.5, fill: '#FDE68A', stroke: '#92400E', 'stroke-width': '1.2' }));
    } else {
      svg.appendChild(svgEl('rect', { x: 29, y: 54, width: 12, height: 11, rx: 2.5, fill: '#EA580C', stroke: '#450A0A', 'stroke-width': '1.2', transform: 'rotate(-22 35 59)' }));
      svg.appendChild(svgEl('rect', { x: 44, y: 47, width: 12, height: 11, rx: 2.5, fill: '#F97316', stroke: '#450A0A', 'stroke-width': '1.2', transform: 'rotate(-22 50 52)' }));
      svg.appendChild(svgEl('rect', { x: 58, y: 39, width: 12, height: 11, rx: 2.5, fill: '#EA580C', stroke: '#450A0A', 'stroke-width': '1.2', transform: 'rotate(-22 64 44)' }));
      svg.appendChild(svgEl('circle', { cx: 42, cy: 56, r: 2.5, fill: '#22C55E' }));
      svg.appendChild(svgEl('circle', { cx: 57, cy: 48, r: 2.5, fill: '#EF4444' }));
    }
    svg.appendChild(svgEl('circle', { cx: 70, cy: 67, r: 6.5, fill: '#22C55E', stroke: '#14532D', 'stroke-width': '1' }));
    addSteam();
  } else if (id === 'dish_5') {
    // Awadhi Dum Chicken Biryani Handi with saffron rice & mint
    svg.appendChild(svgEl('ellipse', { cx: 50, cy: 63, rx: 28, ry: 18, fill: `url(#${uid}_copper)`, stroke: '#FDBA74', 'stroke-width': '1.2' }));
    svg.appendChild(svgEl('ellipse', { cx: 50, cy: 49, rx: 24, ry: 10, fill: '#FFFBEB' }));
    svg.appendChild(svgEl('ellipse', { cx: 47, cy: 49, rx: 14, ry: 6, fill: '#FBBF24' }));
    svg.appendChild(svgEl('path', { d: 'M38 48 L44 50 M52 46 L59 48 M46 52 L53 53', stroke: '#B45309', 'stroke-width': '1.5', 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('circle', { cx: 52, cy: 46, r: 3, fill: '#16A34A' }));
    addSteam();
  } else if (id === 'dish_6' || cat === 'Breads & Rice') {
    // Blistered Garlic Naan with melted butter & herbs
    svg.appendChild(svgEl('circle', { cx: 50, cy: 54, r: 33, fill: `url(#${uid}_slate)`, stroke: 'rgba(255,255,255,0.14)', 'stroke-width': '1' }));
    svg.appendChild(svgEl('path', { d: 'M24 64 C22 44, 46 30, 72 37 C80 48, 70 72, 46 76 C33 77, 25 71, 24 64 Z', fill: `url(#${uid}_cream)`, stroke: '#B45309', 'stroke-width': '1.4' }));
    svg.appendChild(svgEl('circle', { cx: 42, cy: 50, r: 3.5, fill: '#78350F', opacity: '0.65' }));
    svg.appendChild(svgEl('circle', { cx: 58, cy: 46, r: 2.8, fill: '#78350F', opacity: '0.6' }));
    svg.appendChild(svgEl('circle', { cx: 54, cy: 61, r: 4, fill: '#FDE047', opacity: '0.85' }));
    svg.appendChild(svgEl('circle', { cx: 46, cy: 57, r: 1.8, fill: '#16A34A' }));
    svg.appendChild(svgEl('circle', { cx: 59, cy: 55, r: 1.8, fill: '#16A34A' }));
    addSteam();
  } else if (id === 'dish_7' || id === 'dish_8' || cat === 'Continental') {
    // Artisanal Penne Bowl (Arrabbiata Burrata or Alfredo)
    svg.appendChild(svgEl('circle', { cx: 50, cy: 55, r: 32, fill: '#F4F4F5', stroke: '#D4D4D8', 'stroke-width': '1.5' }));
    svg.appendChild(svgEl('circle', { cx: 50, cy: 55, r: 23, fill: id === 'dish_8' ? '#FEF3C7' : `url(#${uid}_curry)` }));
    svg.appendChild(svgEl('rect', { x: 35, y: 48, width: 14, height: 5, rx: 2.5, fill: '#FDE68A', transform: 'rotate(20 42 50)' }));
    svg.appendChild(svgEl('rect', { x: 50, y: 45, width: 14, height: 5, rx: 2.5, fill: '#FCD34D', transform: 'rotate(-18 57 47)' }));
    svg.appendChild(svgEl('rect', { x: 41, y: 59, width: 15, height: 5, rx: 2.5, fill: '#FDE68A', transform: 'rotate(-10 48 61)' }));
    if (id === 'dish_7') {
      svg.appendChild(svgEl('circle', { cx: 50, cy: 54, r: 8.5, fill: '#FFFFFF', stroke: '#E4E4E7', 'stroke-width': '1' }));
      svg.appendChild(svgEl('circle', { cx: 52, cy: 51, r: 2.5, fill: '#22C55E' }));
    } else {
      svg.appendChild(svgEl('ellipse', { cx: 51, cy: 54, rx: 9, ry: 4.5, fill: '#D97706', stroke: '#78350F', 'stroke-width': '1' }));
      svg.appendChild(svgEl('circle', { cx: 47, cy: 52, r: 1.5, fill: '#16A34A' }));
    }
    addSteam();
  } else if (id === 'dish_9') {
    // Alphonso Saffron Lassi Glass
    svg.appendChild(svgEl('path', { d: 'M34 28 L66 28 L60 80 Q50 84 40 80 Z', fill: `url(#${uid}_mango)`, stroke: 'rgba(255,255,255,0.45)', 'stroke-width': '1.6' }));
    svg.appendChild(svgEl('ellipse', { cx: 50, cy: 29, rx: 15, ry: 4.5, fill: '#FEF3C7' }));
    svg.appendChild(svgEl('path', { d: 'M45 29 Q50 26 55 29', fill: 'none', stroke: '#DC2626', 'stroke-width': '1.6', 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('circle', { cx: 52, cy: 29, r: 1.6, fill: '#22C55E' }));
    svg.appendChild(svgEl('line', { x1: 57, y1: 14, x2: 52, y2: 34, stroke: '#E4E4E7', 'stroke-width': '2', 'stroke-linecap': 'round' }));
  } else {
    // Masala Cold Brew Tonic / Beverage
    svg.appendChild(svgEl('rect', { x: 35, y: 26, width: 30, height: 55, rx: 6, fill: `url(#${uid}_coffee)`, stroke: 'rgba(255,255,255,0.4)', 'stroke-width': '1.5' }));
    svg.appendChild(svgEl('rect', { x: 40, y: 34, width: 9, height: 9, rx: 2, fill: 'rgba(255,255,255,0.22)', transform: 'rotate(12 44 38)' }));
    svg.appendChild(svgEl('rect', { x: 51, y: 40, width: 9, height: 9, rx: 2, fill: 'rgba(255,255,255,0.18)', transform: 'rotate(-14 55 44)' }));
    svg.appendChild(svgEl('circle', { cx: 61, cy: 30, r: 7, fill: '#F97316', stroke: '#FEF3C7', 'stroke-width': '1.4' }));
    svg.appendChild(svgEl('line', { x1: 44, y1: 14, x2: 49, y2: 34, stroke: '#EF4444', 'stroke-width': '2.2', 'stroke-linecap': 'round' }));
  }

  return svg;
}

// --------------------------------------------------------------------------
// 5. Portal Router (Strict Portal Isolation)
// --------------------------------------------------------------------------
function triggerRevealObserver(viewEl) {
  if (!viewEl) return;
  const items = viewEl.querySelectorAll('.reveal-item');
  items.forEach((item) => {
    item.style.transitionDelay = '0ms';
    item.classList.add('is-visible');
  });
}

function updateIsolatedNavbar(portalId) {
  const isHome = portalId === 'home';
  const backBtn = document.getElementById('btn-back-hub');
  const badge = document.getElementById('nav-portal-badge');
  const badgeName = document.getElementById('nav-portal-name');
  const mobileTitle = document.getElementById('nav-mobile-title');
  const tagline = document.getElementById('nav-home-tagline');
  const newTab = document.getElementById('btn-open-new-tab');

  document.documentElement.setAttribute('data-active-portal', portalId);
  if (backBtn) backBtn.hidden = isHome;
  if (badge) badge.hidden = isHome;
  if (badgeName) badgeName.textContent = `MESA · ${PORTAL_META[portalId].badge}`;
  if (mobileTitle) mobileTitle.textContent = isHome ? 'MESA.' : PORTAL_META[portalId].badge;
  if (tagline) tagline.hidden = !isHome;
  if (newTab) newTab.setAttribute('href', `#${portalId}`);
}

function applyActivePortal(portalId, updateHash) {
  const target = VALID_PORTALS.includes(portalId) ? portalId : 'home';
  app.activePortal = target;
  closeCitizenDishSheet();

  document.querySelectorAll('.portal-view').forEach((sec) => {
    const match = sec.dataset.portal === target;
    sec.hidden = !match;
    sec.classList.toggle('active', match);
    if (match) triggerRevealObserver(sec);
  });

  updateIsolatedNavbar(target);

  if (updateHash) {
    const desired = `#${target}`;
    if (window.location.hash !== desired) window.history.replaceState(null, '', desired);
  }

  renderAll();
  window.scrollTo({ top: 0, behavior: 'auto' });
  window.requestAnimationFrame(positionAllGliders);
}

function switchPortal(portalId) {
  if (portalId === app.activePortal) return;
  closeCitizenDishSheet();
  if (typeof document.startViewTransition === 'function') {
    try {
      document.startViewTransition(() => applyActivePortal(portalId, true));
      return;
    } catch (err) {
      // Fallback
    }
  }
  applyActivePortal(portalId, true);
}

// --------------------------------------------------------------------------
// 6. Portal 0: #home Renderer
// --------------------------------------------------------------------------
function renderHomePortal() {
  const pnl = computePnL(app.state);
  const eta = computeDynamicPrepEta(app.state);
  const pendingCount = app.state.tokens.filter((t) => t.stage === 'PENDING_PAYMENT').length;
  const kdsCount = app.state.tokens.filter((t) => t.stage === 'QUEUED_KDS' || t.stage === 'PREPARING').length;
  const readyCount = app.state.tokens.filter((t) => t.stage === 'READY').length;
  const criticalCount = app.state.ingredients.filter((i) => getIngredientStatus(i) !== 'Healthy').length;
  const openCalls = app.state.waiterCalls.filter((w) => !w.resolved).length;

  document.getElementById('pulse-pending-tokens').textContent = String(pendingCount);
  document.getElementById('pulse-kitchen-kots').textContent = String(kdsCount);
  const etaSub = document.getElementById('pulse-eta-sub');
  if (etaSub) etaSub.textContent = `~${eta.minutes} min · ${eta.activeChefs} chef${eta.activeChefs === 1 ? '' : 's'} on shift`;
  document.getElementById('pulse-revenue').textContent = formatINR(pnl.grossSales);
  document.getElementById('pulse-critical-stock').textContent = String(criticalCount);

  const rippleGrid = document.getElementById('home-ripple-steps');
  if (rippleGrid) {
    clearNode(rippleGrid);
    const steps = [
      { n: '01', title: 'QR Scan', sub: 'Table check-in & menu', portal: 'citizen' },
      { n: '02', title: 'Pay-Later Token', sub: `${pendingCount} unpaid ${pendingCount === 1 ? 'token' : 'tokens'}`, portal: 'citizen' },
      { n: '03', title: 'Counter Payment', sub: 'Scan QR, GST & fire KOT', portal: 'pos' },
      { n: '04', title: 'KDS Prep', sub: `${kdsCount} cooking · ~${eta.minutes}m`, portal: 'kds' },
      { n: '05', title: 'Waiter / Pickup', sub: `${readyCount} ready · ${openCalls} ${openCalls === 1 ? 'ping' : 'pings'}`, portal: 'kds' },
      { n: '06', title: 'BOM & P&L', sub: `${formatINR(pnl.netProfit)} net profit`, portal: 'finance' }
    ];
    steps.forEach((st) => {
      const btn = el('button', 'ripple-step-btn');
      btn.type = 'button';
      btn.appendChild(el('span', 'ripple-step-num', `STEP ${st.n}`));
      btn.appendChild(el('strong', 'ripple-step-title', st.title));
      btn.appendChild(el('span', 'ripple-step-sub', st.sub));
      btn.addEventListener('click', () => switchPortal(st.portal));
      rippleGrid.appendChild(btn);
    });
  }

  const cardsGrid = document.getElementById('home-portal-cards');
  if (cardsGrid) {
    clearNode(cardsGrid);
    const portals = [
      {
        id: 'citizen', num: 'PORTAL 01', name: 'Citizen Mobile App',
        desc: 'Bespoke food art menu, dish customiser sheet, smart pairings, and scannable Token QR.',
        stat: `${pendingCount} Pending ${pendingCount === 1 ? 'Token' : 'Tokens'}`, isCrimson: true
      },
      {
        id: 'pos', num: 'PORTAL 02', name: 'Counter POS',
        desc: 'Optical Token QR scanner, dynamic UPI QR & Cash change calculator, GST & recent bills.',
        stat: `${pendingCount} Unpaid Queue`, isCrimson: true
      },
      {
        id: 'kds', num: 'PORTAL 03', name: 'Kitchen & Floor',
        desc: 'Priority-ranked KDS stations, batch prep counter, Waiter pings & Public Callboard.',
        stat: `${kdsCount} Cooking · ${readyCount} Ready`, isCrimson: false
      },
      {
        id: 'inventory', num: 'PORTAL 04', name: 'Inventory & BOM',
        desc: 'Soft-Reserved vs Committed stock ledger, red-alert ROP, wastage & Auto-PO.',
        stat: `${criticalCount} Low / Critical`, isCrimson: criticalCount > 0
      },
      {
        id: 'finance', num: 'PORTAL 05', name: 'Finance & Payroll',
        desc: 'Food Cost % monitor, live P&L, Bezier curve, What-If simulator & chef capacity payroll.',
        stat: `${pnl.netMarginPct.toFixed(1)}% Net Margin`, isCrimson: false
      },
      {
        id: 'admin', num: 'PORTAL 06', name: 'Master Admin',
        desc: 'Cross-portal KPIs, smart profit diagnostics, labeled BCG Matrix & Menu Manager CRUD.',
        stat: `${app.state.auditLog.length} Audit Events`, isCrimson: false
      }
    ];

    portals.forEach((p) => {
      const card = el('article', `portal-card ${p.isCrimson ? 'is-crimson-card' : ''}`);
      const top = el('div', 'portal-card-top');
      const left = el('div');
      left.appendChild(el('p', 'eyebrow', p.num));
      left.appendChild(el('h3', 'section-title', p.name));
      left.appendChild(el('p', 'portal-card-desc', p.desc));
      top.appendChild(left);
      top.appendChild(el('span', 'portal-card-stat', p.stat));
      card.appendChild(top);

      const act = el('div', 'portal-card-actions');
      const openBtn = el('button', p.isCrimson ? 'btn-crimson-glow btn-sm' : 'btn-solid-white', 'Open Portal ↗');
      openBtn.type = 'button';
      openBtn.style.height = '32px';
      openBtn.style.fontSize = '12px';
      openBtn.addEventListener('click', () => switchPortal(p.id));

      const splitLink = el('a', 'btn-ghost-sm', 'Split Window ↗');
      splitLink.href = `#${p.id}`;
      splitLink.target = '_blank';
      splitLink.rel = 'noopener noreferrer';

      act.appendChild(openBtn);
      act.appendChild(splitLink);
      card.appendChild(act);
      cardsGrid.appendChild(card);
    });
  }
}

// --------------------------------------------------------------------------
// 7. Portal 1: #citizen (Customer QR App & Desktop Standee)
// --------------------------------------------------------------------------
function renderDeterministicQrSvg(seedText) {
  const wrap = document.getElementById('citizen-qr-svg-wrap');
  if (!wrap) return;
  clearNode(wrap);
  wrap.appendChild(createQrSvgElement(seedText, '#E11D48'));
}

function renderCitizenStandeeCompanion() {
  const stage = document.getElementById('citizen-stage');
  if (stage) stage.classList.toggle('is-full-width-mode', app.citizenFrame === 'full');

  const titleEl = document.getElementById('standee-table-title');
  const badgeEl = document.getElementById('standee-table-badge');
  const qrWrap = document.getElementById('standee-qr-svg-wrap');
  const etaEl = document.getElementById('standee-live-eta');
  const tokEl = document.getElementById('standee-active-token');

  const isTakeaway = app.citizenTableId === 'Takeaway';
  if (titleEl) titleEl.textContent = isTakeaway ? 'Takeaway Lane · Digital Standee' : `Table ${app.citizenTableId} · Digital Standee`;
  if (badgeEl) badgeEl.textContent = isTakeaway ? 'TAKEAWAY LANE' : `TABLE ${app.citizenTableId}`;
  if (qrWrap) {
    clearNode(qrWrap);
    qrWrap.appendChild(createQrSvgElement(`MESA-STANDEE-${app.citizenTableId}`, '#E11D48'));
  }

  const eta = computeDynamicPrepEta(app.state);
  if (etaEl) etaEl.textContent = `~${eta.minutes} min (${eta.activeChefs} chefs)`;

  const activeTok = app.state.tokens.find((t) => t.id === app.citizenActiveTokenId) || app.state.tokens[app.state.tokens.length - 1];
  if (tokEl) {
    if (activeTok) {
      const stageTxt = activeTok.stage === 'PENDING_PAYMENT' ? 'PENDING' : activeTok.stage.replace('_', ' ');
      tokEl.textContent = `#${activeTok.tokenCode} · ${stageTxt}`;
      tokEl.className = activeTok.stage === 'PENDING_PAYMENT' ? 'mono text-crimson' : 'mono';
    } else {
      tokEl.textContent = 'NONE ISSUED';
    }
  }
}

function renderCitizenPortal() {
  const frame = document.getElementById('citizen-phone-frame');
  if (frame) frame.classList.toggle('is-full-width', app.citizenFrame === 'full');

  document.querySelectorAll('#citizen-frame-rail .rail-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.citizenFrame === app.citizenFrame);
  });

  const ctxPill = document.getElementById('citizen-active-context');
  if (ctxPill) {
    ctxPill.textContent = app.citizenScreen === 'qr' ? 'QR CHECK-IN'
      : app.citizenTableId === 'Takeaway' ? 'TAKEAWAY COUNTER' : `TABLE ${app.citizenTableId}`;
  }

  const activeTok = app.state.tokens.find((t) => t.id === app.citizenActiveTokenId);
  const tokBadge = document.getElementById('citizen-token-badge');
  if (tokBadge) {
    tokBadge.hidden = !activeTok;
    if (activeTok) tokBadge.textContent = activeTok.tokenCode.replace('TK-', '#');
  }

  document.querySelectorAll('.citizen-tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.citizenScreen === app.citizenScreen);
  });

  document.getElementById('citizen-screen-qr').hidden = app.citizenScreen !== 'qr';
  document.getElementById('citizen-screen-menu').hidden = app.citizenScreen !== 'menu';
  document.getElementById('citizen-screen-tracker').hidden = app.citizenScreen !== 'tracker';

  renderCitizenStandeeCompanion();

  if (app.citizenScreen === 'qr') renderCitizenQrScreen();
  else if (app.citizenScreen === 'menu') renderCitizenMenuScreen();
  else renderCitizenTrackerScreen();
}

function renderCitizenQrScreen() {
  renderDeterministicQrSvg(`MESA-${app.citizenTableId}`);
  const etaChip = document.getElementById('citizen-qr-eta');
  if (etaChip) {
    const eta = computeDynamicPrepEta(app.state);
    etaChip.textContent = `Live Kitchen ETA: ~${eta.minutes} min · ${eta.activeChefs} chef${eta.activeChefs === 1 ? '' : 's'} active`;
  }

  const grid = document.getElementById('citizen-qr-table-grid');
  if (!grid) return;
  clearNode(grid);

  const targets = [...app.state.tables.map((t) => t.id), 'Takeaway'];
  targets.forEach((id) => {
    const btn = el('button', `qr-table-btn ${app.citizenTableId === id ? 'active' : ''}`, id === 'Takeaway' ? 'Takeaway' : `Table ${id}`);
    btn.type = 'button';
    btn.addEventListener('click', () => {
      app.citizenTableId = id;
      renderCitizenQrScreen();
      renderCitizenStandeeCompanion();
    });
    grid.appendChild(btn);
  });
}

function openCitizenDishSheet(dishId) {
  const dish = app.state.dishes.find((d) => d.id === dishId);
  if (!dish) return;
  app.citizenSheetDishId = dishId;
  app.citizenSheetSpice = app.citizenNotes[dishId] || 'Medium';
  const existing = app.citizenCart.find((c) => c.dishId === dishId);
  app.citizenSheetAddons = existing && Array.isArray(existing.addons) ? [...existing.addons] : [];
  renderCitizenDishSheet();
}

function closeCitizenDishSheet() {
  app.citizenSheetDishId = null;
  const backdrop = document.getElementById('citizen-sheet-backdrop');
  if (backdrop) backdrop.hidden = true;
}

function renderCitizenDishSheet() {
  const backdrop = document.getElementById('citizen-sheet-backdrop');
  const sheet = document.getElementById('citizen-dish-sheet');
  if (!backdrop || !sheet) return;
  if (!app.citizenSheetDishId) {
    backdrop.hidden = true;
    return;
  }
  const dish = app.state.dishes.find((d) => d.id === app.citizenSheetDishId);
  if (!dish) {
    backdrop.hidden = true;
    return;
  }

  clearNode(sheet);
  const ingMap = toMap(app.state.ingredients, 'id');
  const dishesMap = toMap(app.state.dishes, 'id');
  const reserve = computeCartIngredientReserve(app.citizenCart, dishesMap);
  const remaining = computeMaxServings(dish, ingMap, reserve);

  const head = el('div', 'cart-head');
  head.appendChild(el('span', 'eyebrow', 'CUSTOMISE DISH'));
  const closeBtn = el('button', 'btn-ghost-sm', 'Close');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', closeCitizenDishSheet);
  head.appendChild(closeBtn);
  sheet.appendChild(head);

  const heroRow = el('div', 'sheet-hero-row');
  const heroArt = el('div', 'sheet-art-hero');
  heroArt.appendChild(createDishArtworkSvg(dish));
  heroRow.appendChild(heroArt);

  const heroInfo = el('div');
  const titleWrap = el('div', 'dish-title-line');
  titleWrap.appendChild(createFssaiBadge(dish.dietary));
  const h3 = el('strong', '', dish.name);
  h3.id = 'sheet-dish-title';
  titleWrap.appendChild(h3);
  heroInfo.appendChild(titleWrap);
  heroInfo.appendChild(el('p', 'dish-desc', dish.desc || `${dish.category} · ${dish.station} kitchen station.`));
  heroInfo.appendChild(el('div', 'mono', `${formatINR(dish.price)} · ~${dish.prepMins || 10} min`));
  heroRow.appendChild(heroInfo);
  sheet.appendChild(heroRow);

  const bomSummary = dish.bom.map((b) => (ingMap[b.ingId] ? ingMap[b.ingId].name : b.ingId)).join(' · ');
  sheet.appendChild(el('p', 'citizen-muted', `Chef Prep: ${bomSummary}`));

  // Spice level selector
  sheet.appendChild(el('span', 'meta-label', 'SPICE PREFERENCE'));
  const spiceRow = el('div', 'spice-row');
  ['Mild', 'Medium', 'Fiery'].forEach((sp) => {
    const btn = el('button', `spice-chip ${app.citizenSheetSpice === sp ? 'active' : ''}`, sp);
    btn.type = 'button';
    btn.addEventListener('click', () => {
      app.citizenSheetSpice = sp;
      app.citizenNotes[dish.id] = sp;
      renderCitizenDishSheet();
    });
    spiceRow.appendChild(btn);
  });
  sheet.appendChild(spiceRow);

  // Add-on Checkboxes
  sheet.appendChild(el('span', 'meta-label', 'OPTIONAL ADD-ONS'));
  const addonsList = el('div', 'sheet-addons-list');
  ADDON_OPTIONS.forEach((opt) => {
    const checked = app.citizenSheetAddons.includes(opt.id);
    const lbl = el('label', 'addon-row');
    const left = el('span');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = checked;
    cb.style.marginRight = '8px';
    cb.addEventListener('change', () => {
      if (cb.checked) {
        if (!app.citizenSheetAddons.includes(opt.id)) app.citizenSheetAddons.push(opt.id);
      } else {
        app.citizenSheetAddons = app.citizenSheetAddons.filter((x) => x !== opt.id);
      }
      renderCitizenDishSheet();
    });
    left.appendChild(cb);
    left.appendChild(document.createTextNode(opt.label));
    lbl.appendChild(left);
    lbl.appendChild(el('strong', 'mono', `+${formatINR(opt.price)}`));
    addonsList.appendChild(lbl);
  });
  sheet.appendChild(addonsList);

  const extraCost = app.citizenSheetAddons.reduce((sum, id) => {
    const found = ADDON_OPTIONS.find((o) => o.id === id);
    return sum + (found ? found.price : 0);
  }, 0);

  const addCta = el('button', 'btn-crimson-glow btn-full', remaining > 0 ? `Add to Order · ${formatINR(dish.price + extraCost)} ↗` : 'Sold Out');
  addCta.type = 'button';
  addCta.disabled = remaining <= 0;
  addCta.addEventListener('click', () => {
    const addonLabels = app.citizenSheetAddons.map((id) => {
      const f = ADDON_OPTIONS.find((o) => o.id === id);
      return f ? f.label : '';
    }).filter(Boolean);
    const noteText = addonLabels.length ? `${app.citizenSheetSpice} + ${addonLabels.join(', ')}` : app.citizenSheetSpice;

    app.citizenNotes[dish.id] = app.citizenSheetSpice;
    const idx = app.citizenCart.findIndex((c) => c.dishId === dish.id);
    if (idx >= 0) {
      app.citizenCart[idx].qty += 1;
      app.citizenCart[idx].note = noteText;
      app.citizenCart[idx].addons = [...app.citizenSheetAddons];
      app.citizenCart[idx].unitExtra = extraCost;
    } else {
      app.citizenCart.push({
        dishId: dish.id,
        qty: 1,
        note: noteText,
        addons: [...app.citizenSheetAddons],
        unitExtra: extraCost
      });
    }
    closeCitizenDishSheet();
    renderCitizenMenuScreen();
    showToast(`Added ${dish.name} (${noteText})`, 'crimson');
  });
  sheet.appendChild(addCta);
  backdrop.hidden = false;
}

function renderCitizenMenuScreen() {
  const catWrap = document.getElementById('citizen-cat-pills');
  const dishList = document.getElementById('citizen-dish-list');
  const upsellStrip = document.getElementById('citizen-upsell-strip');
  if (!catWrap || !dishList) return;
  clearNode(catWrap);
  clearNode(dishList);

  const cats = ['All', 'Mains', 'Starters', 'Breads & Rice', 'Continental', 'Beverages'];
  cats.forEach((c) => {
    const btn = el('button', `citizen-cat-chip ${app.citizenCategory === c ? 'active' : ''}`, c);
    btn.type = 'button';
    btn.addEventListener('click', () => {
      app.citizenCategory = c;
      renderCitizenMenuScreen();
    });
    catWrap.appendChild(btn);
  });

  const dishesMap = toMap(app.state.dishes, 'id');
  const ingMap = toMap(app.state.ingredients, 'id');
  const reserve = computeCartIngredientReserve(app.citizenCart, dishesMap);
  const q = app.citizenSearch.trim().toLowerCase();

  const filtered = app.state.dishes.filter((d) => {
    if (d.active === false) return false;
    const catOk = app.citizenCategory === 'All' || d.category === app.citizenCategory;
    const vegOk = !app.citizenVegOnly || d.dietary === 'Veg';
    const qOk = !q || d.name.toLowerCase().includes(q) || (d.desc || '').toLowerCase().includes(q);
    return catOk && vegOk && qOk;
  });

  if (filtered.length === 0) {
    dishList.appendChild(el('div', 'cart-empty', 'No matching dishes available. Try clearing filters.'));
  }

  filtered.forEach((dish) => {
    const pantryMax = computeMaxServings(dish, ingMap, null);
    const remaining = computeMaxServings(dish, ingMap, reserve);
    const isSoldOut = pantryMax <= 0;
    const inCart = app.citizenCart.find((c) => c.dishId === dish.id);
    const note = app.citizenNotes[dish.id] || 'Medium';

    const card = el('article', `citizen-dish-card ${isSoldOut ? 'is-sold-out' : ''}`);
    const top = el('div', 'citizen-dish-top');

    const infoCol = el('div');
    const titleLine = el('div', 'dish-title-line');
    titleLine.appendChild(createFssaiBadge(dish.dietary));
    titleLine.appendChild(el('strong', '', dish.name));
    if (dish.badge) titleLine.appendChild(el('span', 'dish-micro-tag', dish.badge));
    infoCol.appendChild(titleLine);

    if (dish.desc) infoCol.appendChild(el('p', 'dish-desc', dish.desc));

    const metaInline = el('div', 'dish-meta-inline');
    metaInline.appendChild(el('strong', 'mono', formatINR(dish.price)));
    metaInline.appendChild(el('span', 'mono', `~${dish.prepMins || 10} min`));
    const custBtn = el('button', 'dish-customise-btn', 'Customise');
    custBtn.type = 'button';
    custBtn.addEventListener('click', () => openCitizenDishSheet(dish.id));
    metaInline.appendChild(custBtn);
    infoCol.appendChild(metaInline);
    top.appendChild(infoCol);

    const artThumb = el('button', 'dish-art-thumb');
    artThumb.type = 'button';
    artThumb.setAttribute('aria-label', `Inspect ${dish.name}`);
    artThumb.appendChild(createDishArtworkSvg(dish));
    artThumb.addEventListener('click', () => openCitizenDishSheet(dish.id));
    top.appendChild(artThumb);
    card.appendChild(top);

    const spiceRow = el('div', 'spice-row');
    ['Mild', 'Medium', 'Fiery'].forEach((sp) => {
      const chip = el('button', `spice-chip ${note === sp ? 'active' : ''}`, sp);
      chip.type = 'button';
      chip.addEventListener('click', () => {
        app.citizenNotes[dish.id] = sp;
        if (inCart) inCart.note = sp;
        renderCitizenMenuScreen();
      });
      spiceRow.appendChild(chip);
    });
    card.appendChild(spiceRow);

    const foot = el('div', 'dish-footer');
    const serv = el('span', `dish-servings ${isSoldOut ? 'is-out' : remaining <= 5 ? 'is-low' : ''}`, isSoldOut ? 'SOLD OUT' : `${remaining} left`);
    foot.appendChild(serv);

    if (inCart) {
      const st = el('div', 'stepper');
      const dec = el('button', 'stepper-btn', '−');
      dec.type = 'button';
      dec.setAttribute('aria-label', `Remove one ${dish.name}`);
      dec.addEventListener('click', () => updateCitizenCart(dish.id, -1));
      const val = el('span', 'mono stepper-val', String(inCart.qty));
      const inc = el('button', 'stepper-btn', '+');
      inc.type = 'button';
      inc.disabled = remaining <= 0;
      inc.setAttribute('aria-label', `Add one more ${dish.name}`);
      inc.addEventListener('click', () => updateCitizenCart(dish.id, 1));
      st.appendChild(dec);
      st.appendChild(val);
      st.appendChild(inc);
      foot.appendChild(st);
    } else {
      const addBtn = el('button', remaining > 0 ? 'btn-crimson-glow btn-sm' : 'btn-ghost-sm', isSoldOut ? 'Sold Out' : '+ Add');
      addBtn.type = 'button';
      addBtn.disabled = remaining <= 0;
      addBtn.setAttribute('aria-label', `Add ${dish.name}`);
      addBtn.addEventListener('click', () => updateCitizenCart(dish.id, 1));
      foot.appendChild(addBtn);
    }

    card.appendChild(foot);
    dishList.appendChild(card);
  });

  // Smart Margin-Aware Upsell Engine
  if (upsellStrip) {
    clearNode(upsellStrip);
    const upsells = computeMarginAwareUpsells(app.state, app.citizenCart, dishesMap, ingMap);
    upsellStrip.hidden = upsells.length === 0;
    if (upsells.length > 0) {
      upsellStrip.appendChild(el('span', 'eyebrow', 'PAIRS GREAT WITH'));
      const row = el('div', 'upsell-items');
      upsells.forEach((u) => {
        const chip = el('button', 'upsell-chip', `+ ${u.dish.name} ${formatINR(u.dish.price)}`);
        chip.type = 'button';
        chip.addEventListener('click', () => updateCitizenCart(u.dish.id, 1));
        row.appendChild(chip);
      });
      upsellStrip.appendChild(row);
    }
  }

  const totals = calculateOrderTotals(app.citizenCart, dishesMap, ingMap, '', 1);
  const totalQty = app.citizenCart.reduce((acc, c) => acc + c.qty, 0);
  document.getElementById('citizen-cart-count').textContent = formatItemCount(totalQty);
  document.getElementById('citizen-cart-total').textContent = formatINR(totals.grandTotal, 2);
  document.getElementById('btn-citizen-checkout').disabled = totalQty === 0;
}

function updateCitizenCart(dishId, delta) {
  const idx = app.citizenCart.findIndex((c) => c.dishId === dishId);
  if (delta > 0) {
    const dishesMap = toMap(app.state.dishes, 'id');
    const ingMap = toMap(app.state.ingredients, 'id');
    const res = computeCartIngredientReserve(app.citizenCart, dishesMap);
    if (computeMaxServings(dishesMap[dishId], ingMap, res) <= 0) {
      showToast('Max stock reached for this dish', 'amber');
      return;
    }
    if (idx >= 0) app.citizenCart[idx].qty += 1;
    else app.citizenCart.push({ dishId, qty: 1, note: app.citizenNotes[dishId] || 'Medium', addons: [], unitExtra: 0 });
  } else if (idx >= 0) {
    app.citizenCart[idx].qty -= 1;
    if (app.citizenCart[idx].qty <= 0) app.citizenCart.splice(idx, 1);
  }
  renderCitizenMenuScreen();
}

function handleCitizenCheckout() {
  const res = issueCitizenToken(app.state, {
    tableId: app.citizenTableId,
    cartItems: app.citizenCart
  }, Date.now());
  if (res.error) {
    showToast(res.error, 'crimson');
    return;
  }
  app.state = res.nextState;
  app.citizenActiveTokenId = res.token.id;
  app.posSelectedTokenId = res.token.id;
  app.citizenCart = [];
  app.citizenScreen = 'tracker';
  saveState();
  renderAll();
  showToast(`Token ${res.token.tokenCode} issued! Show at Counter POS to pay.`, 'crimson');
}

function renderCitizenTrackerScreen() {
  const wrap = document.getElementById('citizen-tracker-content');
  if (!wrap) return;
  clearNode(wrap);

  const token = app.state.tokens.find((t) => t.id === app.citizenActiveTokenId) || app.state.tokens[app.state.tokens.length - 1];
  if (!token) {
    wrap.appendChild(el('div', 'cart-empty', 'No active token yet. Scan a table QR to place your order.'));
    return;
  }

  const isPending = token.stage === 'PENDING_PAYMENT';
  const eta = computeDynamicPrepEta(app.state, token.items.map((i) => i.dishId));
  const pass = el('div', `token-pass-card ${isPending ? '' : 'is-paid'}`);

  const qrRow = el('div', 'token-qr-row');
  const left = el('div');
  left.appendChild(el('p', 'eyebrow', `${token.tableId === 'Takeaway' ? 'TAKEAWAY' : 'TABLE ' + token.tableId} · PAY-LATER PASS`));
  left.appendChild(el('div', 'token-big-code', `#${token.tokenCode}`));
  const sub = el('div', 'mono', `${formatINR(token.total, 2)} · Est. ~${eta.minutes} min`);
  sub.style.fontSize = '12px';
  sub.style.marginTop = '5px';
  left.appendChild(sub);
  qrRow.appendChild(left);

  const miniQr = el('div', 'token-qr-mini');
  miniQr.setAttribute('aria-label', `Scannable token QR for ${token.tokenCode}`);
  miniQr.appendChild(createQrSvgElement(`MESA-TOK-${token.tokenCode}-${token.total.toFixed(2)}`, '#E11D48'));
  qrRow.appendChild(miniQr);
  pass.appendChild(qrRow);

  const statusPill = el('div', `token-status-pill ${isPending ? '' : 'is-paid'}`);
  statusPill.appendChild(el('span', `status-dot ${isPending ? 'status-crimson pulse-dot' : 'status-cobalt'}`));
  statusPill.appendChild(el('span', '', isPending
    ? `PENDING COUNTER PAYMENT — Present QR Pass #${token.tokenCode}`
    : `PAID (${token.paymentMode}) — ${token.stage.replace('_', ' ')}`));
  pass.appendChild(statusPill);

  if (isPending) {
    const simPosBtn = el('button', 'btn-crimson-glow btn-sm btn-full', 'Simulate Scan at Counter POS ↗');
    simPosBtn.type = 'button';
    simPosBtn.addEventListener('click', () => {
      app.posTab = 'tokens';
      app.posSelectedTokenId = token.id;
      switchPortal('pos');
      showToast(`Token #${token.tokenCode} scanned at Counter POS`, 'crimson');
    });
    pass.appendChild(simPosBtn);
  }

  // 5-Step Live Animated Stepper
  const stages = [
    { key: 'PENDING_PAYMENT', label: 'Token Issued (Pay at Counter)' },
    { key: 'QUEUED_KDS', label: 'Paid & Queued in Kitchen' },
    { key: 'PREPARING', label: 'Chef Preparing Order' },
    { key: 'READY', label: 'Ready at Pass / Collect' },
    { key: 'COMPLETED', label: 'Served & Completed' }
  ];
  const curIdx = Math.max(0, stages.findIndex((s) => s.key === token.stage));
  const stepper = el('div', 'tracker-stepper');
  stages.forEach((st, idx) => {
    const row = el('div', `tracker-step ${idx < curIdx ? 'is-done' : idx === curIdx ? 'is-current' : ''}`);
    const dotCls = idx < curIdx ? 'status-healthy' : idx === curIdx ? (isPending ? 'status-crimson pulse-dot' : 'status-cobalt') : 'status-muted';
    row.appendChild(el('span', `status-dot ${dotCls}`));
    row.appendChild(el('span', '', st.label));
    stepper.appendChild(row);
  });
  pass.appendChild(stepper);

  const itemsList = el('div', 'bom-ing-list');
  token.items.forEach((it) => {
    const line = el('div', 'bom-ing-line');
    line.appendChild(el('span', '', `${it.qty}× ${it.name} (${it.note || 'Medium'})`));
    line.appendChild(el('span', 'mono', formatINR(it.price * it.qty)));
    itemsList.appendChild(line);
  });
  pass.appendChild(itemsList);

  const actRow = el('div', 'form-grid-2');
  if (token.tableId !== 'Takeaway') {
    const hasOpenCall = app.state.waiterCalls.some((w) => !w.resolved && w.tableId === token.tableId);
    const callBtn = el('button', 'btn-ghost-sm', hasOpenCall ? 'Waiter Notified ✓' : 'Call Waiter');
    callBtn.type = 'button';
    callBtn.disabled = hasOpenCall;
    callBtn.addEventListener('click', () => handleCitizenCallWaiter(token.tableId));
    actRow.appendChild(callBtn);
  }
  const newOrdBtn = el('button', 'btn-solid-white', 'Order More +');
  newOrdBtn.type = 'button';
  newOrdBtn.style.height = '32px';
  newOrdBtn.style.fontSize = '12px';
  newOrdBtn.addEventListener('click', () => {
    app.citizenScreen = 'menu';
    renderCitizenPortal();
  });
  actRow.appendChild(newOrdBtn);
  pass.appendChild(actRow);

  wrap.appendChild(pass);
}

function handleCitizenCallWaiter(tableId) {
  const now = Date.now();
  const call = { id: 'wc_' + now, tableId, reason: 'Guest Requested Assistance via QR App', createdAt: now, resolved: false };
  app.state.waiterCalls = [call, ...app.state.waiterCalls];
  app.state.auditLog = [
    { id: 'aud_' + now + '_wc', ts: now, portal: 'CITIZEN', type: 'Waiter Called', detail: `Guest at Table ${tableId} pinged waiter console` },
    ...app.state.auditLog
  ];
  saveState();
  renderAll();
  showToast(`Waiter notified for Table ${tableId}`, 'crimson');
}

// --------------------------------------------------------------------------
// 8. Portal 2: #pos (Dedicated Cashier Counter POS)
// --------------------------------------------------------------------------
function renderTenderDetailPanel(container, payMode, grandTotal, cashTendered, seedCode, onCashChange) {
  if (!container) return;
  clearNode(container);

  if (payMode === 'UPI') {
    const row = el('div', 'upi-qr-row');
    const qrBox = el('div', 'upi-qr-box');
    const upiUri = `upi://pay?pa=mesa@icici&pn=MESA&am=${grandTotal.toFixed(2)}&tn=${seedCode}`;
    qrBox.appendChild(createQrSvgElement(upiUri, '#2563EB'));
    row.appendChild(qrBox);

    const info = el('div');
    info.appendChild(el('p', 'eyebrow', 'DYNAMIC UPI QR · INSTANT SETTLE'));
    info.appendChild(el('strong', 'mono', formatINR(grandTotal, 2)));
    const st = el('div', 'status-badge');
    st.style.marginTop = '4px';
    st.appendChild(el('span', 'status-dot status-healthy'));
    st.appendChild(el('span', '', 'VPA mesa@icici · Ready to scan'));
    info.appendChild(st);
    row.appendChild(info);
    container.appendChild(row);
  } else if (payMode === 'Cash') {
    const tendered = cashTendered !== null && cashTendered !== undefined ? Number(cashTendered) : grandTotal;
    const change = round2(tendered - grandTotal);

    const denoms = el('div', 'cash-denoms');
    [
      { label: 'Exact', val: grandTotal },
      { label: '₹500', val: 500 },
      { label: '₹1,000', val: 1000 },
      { label: '₹2,000', val: 2000 }
    ].forEach((d) => {
      const b = el('button', 'btn-ghost-sm', d.label);
      b.type = 'button';
      b.addEventListener('click', () => onCashChange(round2(d.val)));
      denoms.appendChild(b);
    });
    container.appendChild(denoms);

    const inpRow = el('div', 'cart-coupon-row');
    const cashInp = el('input', 'text-input');
    cashInp.type = 'number';
    cashInp.step = '1';
    cashInp.placeholder = 'Cash received ₹';
    cashInp.value = String(Math.round(tendered * 100) / 100);
    cashInp.setAttribute('aria-label', 'Cash received amount');
    cashInp.addEventListener('change', () => onCashChange(Math.max(0, parseFloat(cashInp.value) || 0)));
    inpRow.appendChild(cashInp);
    inpRow.appendChild(el('span', 'mono meta-label', 'TENDERED ₹'));
    container.appendChild(inpRow);

    const chgBox = el('div', 'cash-change-box');
    chgBox.appendChild(el('span', '', change >= 0 ? 'Change to Return' : 'Shortfall Due'));
    const chgAmt = el('strong', `mono ${change < 0 ? 'text-crimson' : ''}`, formatINR(Math.abs(change), 2));
    chgBox.appendChild(chgAmt);
    container.appendChild(chgBox);
  } else {
    container.appendChild(el('p', 'eyebrow', 'CARD TERMINAL · EDC'));
    const st = el('div', 'status-badge');
    st.appendChild(el('span', 'status-dot status-cobalt'));
    st.appendChild(el('span', '', `Tap / Chip ready for ${formatINR(grandTotal, 2)} · Visa / Mastercard / RuPay`));
    container.appendChild(st);
  }
}

function renderPosRecentBills() {
  const wrap = document.getElementById('pos-recent-bills');
  if (!wrap) return;
  clearNode(wrap);

  const settled = [...app.state.tokens]
    .filter((t) => t.stage !== 'PENDING_PAYMENT')
    .sort((a, b) => (b.paidAt || b.createdAt) - (a.paidAt || a.createdAt))
    .slice(0, 5);

  if (settled.length === 0) {
    wrap.appendChild(el('div', 'cart-empty', 'No settled bills yet.'));
    return;
  }

  settled.forEach((tok) => {
    const row = el('div', 'recent-bill-row');
    const left = el('div');
    left.appendChild(el('strong', 'mono', `#${tok.tokenCode} · ${tok.tableId === 'Takeaway' ? 'Takeaway' : 'Table ' + tok.tableId}`));
    left.appendChild(el('div', 'meta-label', `${tok.paymentMode} · ${formatTimeShort(tok.paidAt || tok.createdAt)} · ${formatItemCount(tok.items.reduce((a, i) => a + i.qty, 0))}`));
    row.appendChild(left);

    const right = el('div', 'row-actions');
    right.appendChild(el('strong', 'mono', formatINR(tok.total, 2)));
    const repBtn = el('button', 'btn-ghost-sm', 'Reprint');
    repBtn.type = 'button';
    repBtn.addEventListener('click', () => openReceiptModal(tok, 1));
    right.appendChild(repBtn);
    row.appendChild(right);
    wrap.appendChild(row);
  });
}

function openPosQrScannerModal() {
  const pending = app.state.tokens.filter((t) => t.stage === 'PENDING_PAYMENT');
  const wrap = el('div', 'drawer-form');

  const vf = el('div', 'qr-viewfinder');
  vf.style.margin = '0 auto';
  vf.appendChild(el('div', 'hud-bracket hud-tl'));
  vf.appendChild(el('div', 'hud-bracket hud-tr'));
  vf.appendChild(el('div', 'hud-bracket hud-bl'));
  vf.appendChild(el('div', 'hud-bracket hud-br'));
  vf.appendChild(el('div', 'qr-laser-line'));
  const box = el('div', 'qr-svg-box');
  box.appendChild(createQrSvgElement(pending[0] ? `MESA-TOK-${pending[0].tokenCode}` : 'MESA-POS-SCAN', '#E11D48'));
  vf.appendChild(box);
  wrap.appendChild(vf);

  if (pending.length === 0) {
    wrap.appendChild(el('div', 'cart-empty', 'No pending Customer QR tokens to scan right now.'));
  } else {
    wrap.appendChild(el('span', 'meta-label', 'DETECTED CUSTOMER PASSES — TAP TO SCAN & LOAD'));
    pending.forEach((tok) => {
      const row = el('button', 'pending-token-row');
      row.type = 'button';
      const l = el('div');
      l.style.textAlign = 'left';
      l.appendChild(el('strong', 'mono', `#${tok.tokenCode} · ${tok.tableId}`));
      l.appendChild(el('div', 'meta-label', formatItemCount(tok.items.reduce((a, i) => a + i.qty, 0))));
      row.appendChild(l);
      row.appendChild(el('strong', 'mono text-crimson', `${formatINR(tok.total, 2)} · Scan ↗`));
      row.addEventListener('click', () => {
        app.posTab = 'tokens';
        app.posSelectedTokenId = tok.id;
        app.posTokenCashTendered = null;
        playKdsChime();
        closeModal();
        renderPosPortal();
        showToast(`Optical scan loaded #${tok.tokenCode}`, 'crimson');
      });
      wrap.appendChild(row);
    });
  }
  openModal('OPTICAL POS SCANNER', 'Scan Customer Token QR', wrap);
}

function renderPosPortal() {
  const pendingTokens = app.state.tokens.filter((t) => t.stage === 'PENDING_PAYMENT');
  const badge = document.getElementById('pos-pending-badge');
  if (badge) badge.textContent = String(pendingTokens.length);

  document.querySelectorAll('#pos-mode-rail .rail-pill').forEach((btn) => {
    const active = btn.dataset.posTab === app.posTab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  document.getElementById('pos-panel-tokens').hidden = app.posTab !== 'tokens';
  document.getElementById('pos-panel-walkin').hidden = app.posTab !== 'walkin';

  if (app.posTab === 'tokens') {
    renderPosPendingTokensDesk(pendingTokens);
    renderPosRecentBills();
  } else {
    renderPosWalkinTablePills();
    renderPosTableDropdown();
    renderPosDishGrid();
    renderPosWalkinCart();
  }
}

function renderPosPendingTokensDesk(pendingTokens) {
  const list = document.getElementById('pos-token-queue-list');
  const inspector = document.getElementById('pos-token-inspector');
  if (!list || !inspector) return;
  clearNode(list);
  clearNode(inspector);

  const q = app.posTokenSearch.trim().toLowerCase();
  const filtered = pendingTokens.filter((t) => !q || t.tokenCode.toLowerCase().includes(q) || t.tableId.toLowerCase().includes(q));

  if (filtered.length === 0) {
    list.appendChild(el('div', 'cart-empty', 'No unpaid Citizen tokens in queue. Customers generating QR tokens appear here live.'));
    inspector.appendChild(el('div', 'cart-empty', 'Select or scan a pending token to verify items, apply GST/discount, and confirm payment.'));
    return;
  }

  if (!filtered.some((t) => t.id === app.posSelectedTokenId)) {
    app.posSelectedTokenId = filtered[0].id;
  }

  filtered.forEach((tok) => {
    const row = el('div', `pending-token-row ${tok.id === app.posSelectedTokenId ? 'is-selected' : ''}`);
    row.setAttribute('role', 'button');
    row.tabIndex = 0;
    const itemSum = tok.items.reduce((a, i) => a + i.qty, 0);
    const left = el('div');
    left.appendChild(el('p', 'eyebrow', `${tok.tableId === 'Takeaway' ? 'TAKEAWAY' : 'TABLE ' + tok.tableId} · ${formatTimeShort(tok.createdAt)}`));
    left.appendChild(el('strong', 'mono', `#${tok.tokenCode} (${formatItemCount(itemSum)})`));
    row.appendChild(left);

    const right = el('div');
    right.style.textAlign = 'right';
    right.appendChild(el('div', 'mono', formatINR(tok.total, 2)));
    right.appendChild(el('span', 'meta-label text-crimson', 'UNPAID'));
    row.appendChild(right);

    row.addEventListener('click', () => {
      app.posSelectedTokenId = tok.id;
      app.posTokenCashTendered = null;
      renderPosPendingTokensDesk(pendingTokens);
    });
    list.appendChild(row);
  });

  const sel = filtered.find((t) => t.id === app.posSelectedTokenId) || filtered[0];
  const dishesMap = toMap(app.state.dishes, 'id');
  const ingMap = toMap(app.state.ingredients, 'id');
  const totals = calculateOrderTotals(sel.items, dishesMap, ingMap, app.posTokenCoupon, app.posTokenSplit);

  const head = el('div', 'cart-head');
  const hLeft = el('div');
  hLeft.appendChild(el('p', 'eyebrow', 'VERIFY & SETTLE CITIZEN TOKEN'));
  hLeft.appendChild(el('h2', 'section-title', `#${sel.tokenCode} · ${sel.tableId}`));
  head.appendChild(hLeft);
  head.appendChild(el('span', 'status-dot status-crimson pulse-dot'));
  inspector.appendChild(head);

  const itemsBox = el('div', 'cart-items-list');
  sel.items.forEach((it) => {
    const row = el('div', 'cart-item-row');
    const info = el('div', 'cart-item-info');
    info.appendChild(el('span', 'cart-item-name', `${it.name} (${it.note || 'Medium'})`));
    info.appendChild(el('span', 'cart-item-price', `${formatINR(it.price)} × ${it.qty}`));
    row.appendChild(info);

    const st = el('div', 'stepper');
    const dec = el('button', 'stepper-btn', '−');
    dec.type = 'button';
    dec.setAttribute('aria-label', `Decrease ${it.name}`);
    dec.addEventListener('click', () => adjustPendingTokenItem(sel.id, it.dishId, -1));
    const val = el('span', 'mono stepper-val', String(it.qty));
    const inc = el('button', 'stepper-btn', '+');
    inc.type = 'button';
    inc.setAttribute('aria-label', `Increase ${it.name}`);
    inc.addEventListener('click', () => adjustPendingTokenItem(sel.id, it.dishId, 1));
    st.appendChild(dec);
    st.appendChild(val);
    st.appendChild(inc);
    row.appendChild(st);
    itemsBox.appendChild(row);
  });
  inspector.appendChild(itemsBox);

  // + Add Extra Item to Token
  const addExtraWrap = el('div', 'custom-dropdown');
  const addExtraBtn = el('button', 'dropdown-trigger', '+ Add Extra Item to Token');
  addExtraBtn.type = 'button';
  const addExtraPop = el('div', 'dropdown-popover');
  addExtraPop.hidden = true;
  app.state.dishes.filter((d) => d.active !== false && computeMaxServings(d, ingMap, null) > 0).forEach((d) => {
    const opt = el('button', 'dropdown-option', `${d.name} (${formatINR(d.price)})`);
    opt.type = 'button';
    opt.addEventListener('click', () => {
      addExtraPop.hidden = true;
      adjustPendingTokenItem(sel.id, d.id, 1);
    });
    addExtraPop.appendChild(opt);
  });
  addExtraBtn.addEventListener('click', () => { addExtraPop.hidden = !addExtraPop.hidden; });
  addExtraWrap.appendChild(addExtraBtn);
  addExtraWrap.appendChild(addExtraPop);
  inspector.appendChild(addExtraWrap);

  // Coupon row (FEST10 & STAFF15)
  const coupRow = el('div', 'cart-coupon-row');
  const coupInp = el('input', 'text-input');
  coupInp.placeholder = 'Coupon (FEST10 / STAFF15)';
  coupInp.value = app.posTokenCoupon;
  coupInp.setAttribute('aria-label', 'Token Coupon Code');
  const coupBtn = el('button', 'btn-ghost-sm', 'Apply');
  coupBtn.type = 'button';
  coupBtn.addEventListener('click', () => {
    const code = coupInp.value.trim().toUpperCase();
    if (!code) { app.posTokenCoupon = ''; app.posTokenCouponMsg = { text: '', type: '' }; }
    else if (code === 'FEST10') { app.posTokenCoupon = 'FEST10'; app.posTokenCouponMsg = { text: 'FEST10 applied (10% off)', type: 'ok' }; }
    else if (code === 'STAFF15') { app.posTokenCoupon = 'STAFF15'; app.posTokenCouponMsg = { text: 'STAFF15 applied (15% off)', type: 'ok' }; }
    else { app.posTokenCoupon = ''; app.posTokenCouponMsg = { text: 'Try FEST10 or STAFF15.', type: 'err' }; }
    renderPosPendingTokensDesk(pendingTokens);
  });
  coupRow.appendChild(coupInp);
  coupRow.appendChild(coupBtn);
  inspector.appendChild(coupRow);
  if (app.posTokenCouponMsg.text) {
    inspector.appendChild(el('p', `inline-msg ${app.posTokenCouponMsg.type === 'err' ? 'is-error' : 'is-ok'}`, app.posTokenCouponMsg.text));
  }

  // Breakdown
  const bd = el('div', 'cart-breakdown');
  function line(l, r, cls) {
    const row = el('div', `bill-line ${cls || ''}`);
    row.appendChild(el('span', '', l));
    row.appendChild(el('span', 'mono', r));
    bd.appendChild(row);
  }
  line('Subtotal', formatINR(totals.subtotal, 2));
  line('Discount', `-${formatINR(totals.discount, 2)}`);
  line('CGST (2.5%)', formatINR(totals.cgst, 2));
  line('SGST (2.5%)', formatINR(totals.sgst, 2));
  line('Grand Total', formatINR(totals.grandTotal, 2), 'bill-total');
  inspector.appendChild(bd);

  // Split Bill
  const splitBox = el('div', 'split-bill-box');
  const sTop = el('div', 'split-top');
  sTop.appendChild(el('span', 'meta-label', 'SPLIT BILL BY GUESTS'));
  const sStep = el('div', 'stepper');
  const sDec = el('button', 'stepper-btn', '−');
  sDec.type = 'button';
  sDec.addEventListener('click', () => { app.posTokenSplit = Math.max(1, app.posTokenSplit - 1); renderPosPendingTokensDesk(pendingTokens); });
  const sVal = el('span', 'mono stepper-val', String(totals.guests));
  const sInc = el('button', 'stepper-btn', '+');
  sInc.type = 'button';
  sInc.addEventListener('click', () => { app.posTokenSplit = Math.min(20, app.posTokenSplit + 1); renderPosPendingTokensDesk(pendingTokens); });
  sStep.appendChild(sDec);
  sStep.appendChild(sVal);
  sStep.appendChild(sInc);
  sTop.appendChild(sStep);
  splitBox.appendChild(sTop);
  const sRes = el('div', 'split-result');
  sRes.appendChild(el('span', '', 'Per-Guest Share'));
  sRes.appendChild(el('strong', 'mono', formatINR(totals.perGuest, 2)));
  splitBox.appendChild(sRes);
  inspector.appendChild(splitBox);

  // Tender Selector + Dynamic Tender Panel
  const payBox = el('div', 'payment-mode-box');
  payBox.appendChild(el('span', 'meta-label', 'PAYMENT TENDER'));
  const payPills = el('div', 'payment-pills');
  ['UPI', 'Card', 'Cash'].forEach((pm) => {
    const pb = el('button', `pay-pill ${app.posTokenPayMode === pm ? 'active' : ''}`, pm);
    pb.type = 'button';
    pb.addEventListener('click', () => {
      app.posTokenPayMode = pm;
      renderPosPendingTokensDesk(pendingTokens);
    });
    payPills.appendChild(pb);
  });
  payBox.appendChild(payPills);
  const tenderDetail = el('div', 'tender-detail-panel');
  renderTenderDetailPanel(tenderDetail, app.posTokenPayMode, totals.grandTotal, app.posTokenCashTendered, sel.tokenCode, (val) => {
    app.posTokenCashTendered = val;
    renderPosPendingTokensDesk(pendingTokens);
  });
  payBox.appendChild(tenderDetail);
  inspector.appendChild(payBox);

  const ctaStack = el('div', 'cart-cta-stack');
  const confirmBtn = el('button', 'btn-crimson-glow btn-full', 'Confirm Payment & Fire to Kitchen ↗');
  confirmBtn.type = 'button';
  confirmBtn.addEventListener('click', () => handleConfirmTokenPayment(sel.id));
  ctaStack.appendChild(confirmBtn);

  const voidBtn = el('button', 'btn-danger-ghost btn-full', 'Void Unpaid Token');
  voidBtn.type = 'button';
  voidBtn.addEventListener('click', () => {
    const res = cancelPendingToken(app.state, sel.id, Date.now());
    if (res.error) { showToast(res.error, 'crimson'); return; }
    app.state = res.nextState;
    app.posTokenCashTendered = null;
    saveState();
    renderAll();
    showToast(`Voided token #${sel.tokenCode}`, 'amber');
  });
  ctaStack.appendChild(voidBtn);
  inspector.appendChild(ctaStack);
}

function adjustPendingTokenItem(tokenId, dishId, delta) {
  const tok = app.state.tokens.find((t) => t.id === tokenId);
  if (!tok) return;
  const dishesMap = toMap(app.state.dishes, 'id');
  const ingMap = toMap(app.state.ingredients, 'id');

  const existingIdx = tok.items.findIndex((it) => it.dishId === dishId);
  let nextItems;
  if (existingIdx >= 0) {
    nextItems = tok.items
      .map((it) => (it.dishId === dishId ? { ...it, qty: it.qty + delta } : it))
      .filter((it) => it.qty > 0);
  } else if (delta > 0) {
    const dish = dishesMap[dishId];
    if (!dish) return;
    nextItems = [...tok.items, { dishId: dish.id, name: dish.name, qty: delta, price: dish.price, unitExtra: 0, addons: [], note: 'Counter Add' }];
  } else {
    return;
  }

  if (nextItems.length === 0) {
    showToast('Token must retain at least 1 item (or Void Token).', 'amber');
    return;
  }
  const totals = calculateOrderTotals(nextItems, dishesMap, ingMap, '', 1);
  app.state.tokens = app.state.tokens.map((t) =>
    t.id === tokenId ? { ...t, items: nextItems, subtotal: totals.subtotal, cgst: totals.cgst, sgst: totals.sgst, total: totals.grandTotal, totalCogs: totals.totalCogs } : t
  );
  saveState();
  renderAll();
}

function handleConfirmTokenPayment(tokenId) {
  const res = confirmTokenPaymentAndFireKds(app.state, {
    tokenId,
    couponCode: app.posTokenCoupon,
    paymentMode: app.posTokenPayMode
  }, Date.now());
  if (res.error) {
    showToast(res.error, 'crimson');
    return;
  }
  app.state = res.nextState;
  app.lastPaidTokenId = res.token.id;
  app.posTokenCoupon = '';
  app.posTokenCouponMsg = { text: '', type: '' };
  app.posTokenCashTendered = null;
  saveState();
  renderAll();
  showToast(`Paid ${res.token.tokenCode} · Fired to KDS & BOM deducted`, 'crimson');
  openReceiptModal(res.token, app.posTokenSplit);
}

function renderPosWalkinTablePills() {
  const wrap = document.getElementById('pos-walkin-table-pills');
  if (!wrap) return;
  clearNode(wrap);

  const items = [
    ...app.state.tables.map((t) => ({
      id: t.id,
      label: t.activeBill > 0 ? `${t.id} · ${formatINR(t.activeBill)}` : t.id,
      busy: t.status === 'Occupied' || t.status === 'Needs Bill'
    })),
    { id: 'Takeaway', label: 'Takeaway', busy: false }
  ];

  items.forEach((it) => {
    const btn = el('button', `pos-table-pill ${app.posTableId === it.id ? 'active' : ''}`);
    btn.type = 'button';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', app.posTableId === it.id ? 'true' : 'false');
    if (it.busy) btn.appendChild(el('span', 'status-dot status-cobalt'));
    btn.appendChild(el('span', '', it.label));
    btn.addEventListener('click', () => {
      app.posTableId = it.id;
      renderPosWalkinTablePills();
      renderPosTableDropdown();
      renderPosWalkinCart();
    });
    wrap.appendChild(btn);
  });
}

function renderPosTableDropdown() {
  const labelEl = document.getElementById('pos-table-label');
  const popover = document.getElementById('pos-table-popover');
  if (!labelEl || !popover) return;
  clearNode(popover);

  const options = [
    ...app.state.tables.map((t) => ({ value: t.id, text: `${t.id} · ${t.status} (${t.capacity}P)` })),
    { value: 'Takeaway', text: 'Takeaway · Direct Counter' }
  ];
  const cur = options.find((o) => o.value === app.posTableId) || options[0];
  labelEl.textContent = cur.text;

  options.forEach((opt) => {
    const btn = el('button', `dropdown-option ${opt.value === app.posTableId ? 'selected' : ''}`, opt.text);
    btn.type = 'button';
    btn.addEventListener('click', () => {
      app.posTableId = opt.value;
      popover.hidden = true;
      document.getElementById('pos-table-trigger').setAttribute('aria-expanded', 'false');
      renderPosWalkinTablePills();
      renderPosTableDropdown();
      renderPosWalkinCart();
    });
    popover.appendChild(btn);
  });
}

function renderPosDishGrid() {
  const grid = document.getElementById('pos-dish-grid');
  if (!grid) return;
  clearNode(grid);

  const dishesMap = toMap(app.state.dishes, 'id');
  const ingMap = toMap(app.state.ingredients, 'id');
  const reserve = computeCartIngredientReserve(app.posCart, dishesMap);
  const q = app.posSearch.trim().toLowerCase();

  const filtered = app.state.dishes.filter((d) => {
    if (d.active === false) return false;
    const catOk = app.posCategory === 'All' || d.category === app.posCategory;
    const qOk = !q || d.name.toLowerCase().includes(q);
    return catOk && qOk;
  });

  filtered.forEach((dish) => {
    const pantryMax = computeMaxServings(dish, ingMap, null);
    const remaining = computeMaxServings(dish, ingMap, reserve);
    const isSoldOut = pantryMax <= 0;

    const card = el('article', `dish-card ${isSoldOut ? 'is-sold-out' : ''}`);
    const head = el('div', 'dish-head');
    const left = el('div');
    const ey = el('p', 'eyebrow');
    ey.appendChild(createFssaiBadge(dish.dietary));
    ey.appendChild(document.createTextNode(` ${dish.category}`));
    left.appendChild(ey);
    left.appendChild(el('h3', 'dish-name', dish.name));
    left.appendChild(el('span', 'dish-price', formatINR(dish.price)));
    head.appendChild(left);

    const art = el('div', 'dish-art-thumb dish-art-thumb-sm');
    art.appendChild(createDishArtworkSvg(dish));
    head.appendChild(art);
    card.appendChild(head);

    const meta = el('div', 'dish-meta-row');
    meta.appendChild(el('span', 'mono', `COGS ${formatINR(computeDishCogs(dish, ingMap))}`));
    meta.appendChild(el('span', `dish-servings ${isSoldOut ? 'is-out' : remaining <= 5 ? 'is-low' : ''}`, isSoldOut ? 'SOLD OUT' : `${remaining} left`));
    card.appendChild(meta);

    const foot = el('div', 'dish-footer');
    const inCart = app.posCart.find((c) => c.dishId === dish.id);
    foot.appendChild(el('span', 'meta-label', inCart ? `IN CART: ${inCart.qty}` : dish.station.toUpperCase()));

    const addBtn = el('button', remaining > 0 ? 'btn-crimson-glow btn-sm' : 'btn-ghost-sm', isSoldOut ? 'Sold Out' : '+ Add Order');
    addBtn.type = 'button';
    addBtn.disabled = remaining <= 0;
    addBtn.setAttribute('aria-label', `Add ${dish.name} to counter order`);
    addBtn.addEventListener('click', () => {
      const idx = app.posCart.findIndex((c) => c.dishId === dish.id);
      if (idx >= 0) app.posCart[idx].qty += 1;
      else app.posCart.push({ dishId: dish.id, qty: 1, note: 'Regular' });
      renderPosDishGrid();
      renderPosWalkinCart();
    });
    foot.appendChild(addBtn);
    card.appendChild(foot);
    grid.appendChild(card);
  });
}

function renderPosWalkinCart() {
  document.getElementById('cart-target-title').textContent = app.posTableId === 'Takeaway' ? 'Takeaway Counter' : `Table ${app.posTableId}`;
  const list = document.getElementById('pos-cart-items');
  clearNode(list);
  const dishesMap = toMap(app.state.dishes, 'id');
  const ingMap = toMap(app.state.ingredients, 'id');

  if (app.posCart.length === 0) {
    list.appendChild(el('div', 'cart-empty', 'Tap any dish to build a counter order.'));
  } else {
    app.posCart.forEach((cItem) => {
      const dish = dishesMap[cItem.dishId];
      if (!dish) return;
      const row = el('div', 'cart-item-row');
      const info = el('div', 'cart-item-info');
      info.appendChild(el('span', 'cart-item-name', dish.name));
      info.appendChild(el('span', 'cart-item-price', `${formatINR(dish.price)} × ${cItem.qty}`));
      row.appendChild(info);

      const st = el('div', 'stepper');
      const dec = el('button', 'stepper-btn', '−');
      dec.type = 'button';
      dec.addEventListener('click', () => {
        cItem.qty -= 1;
        if (cItem.qty <= 0) app.posCart = app.posCart.filter((x) => x.dishId !== cItem.dishId);
        renderPosDishGrid();
        renderPosWalkinCart();
      });
      const val = el('span', 'mono stepper-val', String(cItem.qty));
      const inc = el('button', 'stepper-btn', '+');
      inc.type = 'button';
      inc.addEventListener('click', () => {
        const res = computeCartIngredientReserve(app.posCart, dishesMap);
        if (computeMaxServings(dish, ingMap, res) <= 0) { showToast('Max pantry stock in cart', 'amber'); return; }
        cItem.qty += 1;
        renderPosDishGrid();
        renderPosWalkinCart();
      });
      st.appendChild(dec);
      st.appendChild(val);
      st.appendChild(inc);
      row.appendChild(st);
      list.appendChild(row);
    });
  }

  const totals = calculateOrderTotals(app.posCart, dishesMap, ingMap, app.posCouponCode, app.posSplitCount);
  document.getElementById('bill-subtotal').textContent = formatINR(totals.subtotal, 2);
  document.getElementById('bill-discount-label').textContent = totals.discountRate > 0 ? `(${app.posCouponCode} ${Math.round(totals.discountRate * 100)}%)` : '';
  document.getElementById('bill-discount').textContent = `-${formatINR(totals.discount, 2)}`;
  document.getElementById('bill-cgst').textContent = formatINR(totals.cgst, 2);
  document.getElementById('bill-sgst').textContent = formatINR(totals.sgst, 2);
  document.getElementById('bill-total').textContent = formatINR(totals.grandTotal, 2);
  document.getElementById('split-guest-count').textContent = String(totals.guests);
  document.getElementById('bill-per-guest').textContent = formatINR(totals.perGuest, 2);
  document.getElementById('btn-fire-kot').disabled = app.posCart.length === 0;

  renderTenderDetailPanel(
    document.getElementById('pos-walkin-tender-detail'),
    app.posPayMode,
    totals.grandTotal,
    app.posWalkinCashTendered,
    `WALKIN-${app.posTableId}`,
    (val) => {
      app.posWalkinCashTendered = val;
      renderPosWalkinCart();
    }
  );

  const fb = document.getElementById('pos-coupon-feedback');
  fb.textContent = app.posCouponMsg.text;
  fb.className = `inline-msg ${app.posCouponMsg.type === 'err' ? 'is-error' : app.posCouponMsg.type === 'ok' ? 'is-ok' : ''}`;
}

function handleFireWalkInKot() {
  const res = fireWalkInPosOrder(app.state, {
    tableId: app.posTableId,
    cartItems: app.posCart,
    couponCode: app.posCouponCode,
    paymentMode: app.posPayMode
  }, Date.now());
  if (res.error) { showToast(res.error, 'crimson'); return; }

  app.state = res.nextState;
  app.lastPaidTokenId = res.token.id;
  app.posCart = [];
  app.posCouponCode = '';
  app.posCouponMsg = { text: '', type: '' };
  app.posWalkinCashTendered = null;
  document.getElementById('pos-coupon-input').value = '';
  saveState();
  renderAll();
  showToast(`Confirmed ${res.token.tokenCode} · Sent to KDS`, 'crimson');
  openReceiptModal(res.token, app.posSplitCount);
}

// --------------------------------------------------------------------------
// 9. Portal 3: #kds (Kitchen Display, Waiter Console & Public Callboard)
// --------------------------------------------------------------------------
function renderKdsPortal() {
  const kdsQueue = app.state.tokens.filter((t) => t.stage === 'QUEUED_KDS' || t.stage === 'PREPARING');
  const readyCount = app.state.tokens.filter((t) => t.stage === 'READY').length;
  const openCalls = app.state.waiterCalls.filter((w) => !w.resolved).length;

  document.getElementById('kds-tab-badge').textContent = String(kdsQueue.length);
  document.getElementById('waiter-tab-badge').textContent = String(readyCount + openCalls);

  document.querySelectorAll('#kds-portal-rail .rail-pill').forEach((b) => b.classList.toggle('active', b.dataset.kdsTab === app.kdsTab));
  document.querySelectorAll('#kds-station-rail .rail-pill').forEach((b) => b.classList.toggle('active', b.dataset.kdsStation === app.kdsStationFilter));
  document.getElementById('kds-panel-kds').hidden = app.kdsTab !== 'kds';
  document.getElementById('kds-panel-waiter').hidden = app.kdsTab !== 'waiter';
  document.getElementById('kds-panel-board').hidden = app.kdsTab !== 'board';

  if (app.kdsTab === 'kds') renderKdsTicketsView(kdsQueue);
  else if (app.kdsTab === 'waiter') renderWaiterConsoleView();
  else renderPublicCallboardView();
}

function renderKdsTicketsView(kdsQueue) {
  const batchWrap = document.getElementById('kds-batch-chips');
  const grid = document.getElementById('kds-tickets-grid');
  const etaLbl = document.getElementById('kds-live-eta-label');
  if (!batchWrap || !grid) return;
  clearNode(batchWrap);
  clearNode(grid);

  const eta = computeDynamicPrepEta(app.state);
  if (etaLbl) {
    etaLbl.textContent = `ETA ~${eta.minutes} MIN · ${eta.activeChefs} CHEF${eta.activeChefs === 1 ? '' : 'S'}`;
  }

  const dishesMap = toMap(app.state.dishes, 'id');
  const now = Date.now();
  const scored = scoreAndSortKdsQueue(kdsQueue, dishesMap, app.kdsStationFilter, now);

  const counts = Object.create(null);
  scored.forEach((entry) => {
    entry.matchingItems.forEach((it) => { counts[it.name] = (counts[it.name] || 0) + it.qty; });
  });
  const batchNames = Object.keys(counts);
  if (batchNames.length === 0) {
    batchWrap.appendChild(el('span', 'meta-label', app.kdsStationFilter === 'All' ? 'NO OPEN ITEMS IN BATCH' : `NO ${app.kdsStationFilter.toUpperCase()} ITEMS IN BATCH`));
  } else {
    batchNames.forEach((nm) => batchWrap.appendChild(el('span', 'batch-chip', `${counts[nm]}× ${nm}`)));
  }

  if (kdsQueue.length === 0) {
    grid.appendChild(el('div', 'cart-empty', 'Kitchen queue is clear. Paid tokens from Counter POS appear here automatically.'));
    return;
  }

  if (scored.length === 0) {
    grid.appendChild(el('div', 'cart-empty', `No active tickets for ${app.kdsStationFilter} station. Switch filter to All to see all KOTs.`));
    return;
  }

  scored.forEach((entry) => {
    const ticket = entry.ticket;
    const startTs = ticket.paidAt || ticket.createdAt;
    const isDelayed = entry.isDelayed;
    const card = el('article', `kds-card ${isDelayed ? 'sla-delayed' : ''}`);

    const head = el('div', 'kds-card-head');
    const left = el('div');
    left.appendChild(el('p', 'eyebrow', `${ticket.tokenCode} · ${ticket.source} · PRI ${entry.priorityScore}`));
    left.appendChild(el('h3', 'section-title', ticket.tableId === 'Takeaway' ? 'Takeaway' : `Table ${ticket.tableId}`));
    head.appendChild(left);

    const right = el('div');
    right.style.textAlign = 'right';
    const sb = el('div', 'status-badge');
    sb.appendChild(el('span', `status-dot ${isDelayed ? 'status-crimson pulse-dot' : 'status-healthy'}`));
    sb.appendChild(el('span', '', isDelayed ? 'RUSH / SLA' : 'ON TIME'));
    right.appendChild(sb);
    const timer = el('div', 'mono', formatElapsed(startTs, now));
    timer.style.fontSize = '12px';
    timer.style.marginTop = '4px';
    right.appendChild(timer);
    head.appendChild(right);
    card.appendChild(head);

    const ul = el('ul', 'kds-items');
    entry.matchingItems.forEach((it) => {
      const dish = dishesMap[it.dishId];
      const stTag = dish && dish.station ? `[${dish.station}] ` : '';
      const li = el('li');
      li.appendChild(el('span', '', `${stTag}${it.name}${it.note && it.note !== 'Regular' ? ` (${it.note})` : ''}`));
      li.appendChild(el('strong', 'mono', `×${it.qty}`));
      ul.appendChild(li);
    });
    card.appendChild(ul);

    const foot = el('div', 'kds-foot');
    foot.appendChild(el('span', 'mono meta-label', ticket.stage === 'QUEUED_KDS' ? 'QUEUED' : 'PREPARING'));

    const nextStage = ticket.stage === 'QUEUED_KDS' ? 'PREPARING' : 'READY';
    const nextLabel = ticket.stage === 'QUEUED_KDS' ? 'Start Preparing ↗' : 'Mark Ready ↗';
    const btn = el('button', ticket.stage === 'QUEUED_KDS' ? 'btn-cobalt btn-sm' : 'btn-crimson-glow btn-sm', nextLabel);
    btn.type = 'button';
    btn.addEventListener('click', () => {
      const res = advanceTokenStage(app.state, ticket.id, nextStage, Date.now());
      app.state = res.nextState;
      saveState();
      if (nextStage === 'READY') playKdsChime();
      renderAll();
      showToast(`${ticket.tokenCode} → ${nextStage}`, nextStage === 'READY' ? 'crimson' : 'cobalt');
    });
    foot.appendChild(btn);
    card.appendChild(foot);
    grid.appendChild(card);
  });
}

function renderWaiterConsoleView() {
  const readyList = document.getElementById('waiter-ready-list');
  const callsList = document.getElementById('waiter-calls-list');
  const floorGrid = document.getElementById('waiter-floor-grid');
  if (!readyList || !callsList || !floorGrid) return;
  clearNode(readyList);
  clearNode(callsList);
  clearNode(floorGrid);

  const readyTokens = app.state.tokens.filter((t) => t.stage === 'READY');
  document.getElementById('waiter-ready-count').textContent = `${readyTokens.length} READY`;

  if (readyTokens.length === 0) {
    readyList.appendChild(el('div', 'cart-empty', 'No completed dishes waiting at pass.'));
  } else {
    readyTokens.forEach((tok) => {
      const row = el('div', 'waiter-alert-row is-urgent');
      const left = el('div');
      left.appendChild(el('strong', 'mono', `#${tok.tokenCode} · ${tok.tableId === 'Takeaway' ? 'Takeaway' : 'Table ' + tok.tableId}`));
      left.appendChild(el('div', 'meta-label', tok.items.map((i) => `${i.qty}× ${i.name}`).join(', ')));
      row.appendChild(left);

      const btn = el('button', 'btn-crimson-glow btn-sm', 'Serve & Complete ↗');
      btn.type = 'button';
      btn.addEventListener('click', () => {
        const res = advanceTokenStage(app.state, tok.id, 'COMPLETED', Date.now());
        app.state = res.nextState;
        saveState();
        renderAll();
        showToast(`${tok.tokenCode} served & completed`, 'cobalt');
      });
      row.appendChild(btn);
      readyList.appendChild(row);
    });
  }

  const openCalls = app.state.waiterCalls.filter((w) => !w.resolved);
  document.getElementById('waiter-calls-count').textContent = `${openCalls.length} ACTIVE`;
  if (openCalls.length === 0) {
    callsList.appendChild(el('div', 'cart-empty', 'No active customer table pings.'));
  } else {
    openCalls.forEach((wc) => {
      const row = el('div', 'waiter-alert-row is-urgent');
      const left = el('div');
      left.appendChild(el('strong', 'mono', `Table ${wc.tableId}`));
      left.appendChild(el('div', 'meta-label', `${wc.reason} · ${formatTimeShort(wc.createdAt)}`));
      row.appendChild(left);

      const btn = el('button', 'btn-solid-white', 'Acknowledge');
      btn.type = 'button';
      btn.style.height = '30px';
      btn.style.fontSize = '12px';
      btn.addEventListener('click', () => {
        app.state.waiterCalls = app.state.waiterCalls.map((c) => (c.id === wc.id ? { ...c, resolved: true } : c));
        saveState();
        renderAll();
        showToast(`Resolved ping for Table ${wc.tableId}`, 'cobalt');
      });
      row.appendChild(btn);
      callsList.appendChild(row);
    });
  }

  renderFloorCardsInto(floorGrid, true);
}

function renderFloorCardsInto(container, interactive) {
  const now = Date.now();
  clearNode(container);
  app.state.tables.forEach((t) => {
    const card = el('article', `table-card ${t.status === 'Occupied' ? 'is-occupied' : t.status === 'Needs Bill' ? 'is-needs-bill' : ''}`);
    const top = el('div', 'table-card-top');
    top.appendChild(el('span', 'table-id', t.id));
    top.appendChild(el('span', 'table-cap', `${t.capacity}P CAP`));
    card.appendChild(top);

    const dotCls = t.status === 'Available' ? 'status-healthy' : t.status === 'Occupied' ? 'status-cobalt' : t.status === 'Needs Bill' ? 'status-crimson' : 'status-muted';
    const st = el('div', 'table-status-row');
    st.appendChild(el('span', `status-dot ${dotCls}`));
    st.appendChild(el('span', '', t.status));
    card.appendChild(st);

    const meta = el('div', 'table-meta');
    meta.textContent = (t.status === 'Occupied' || t.status === 'Needs Bill')
      ? `${formatElapsed(t.occupiedSince || now, now)} · ${formatINR(t.activeBill)}`
      : t.guestName || 'Ready for guests';
    card.appendChild(meta);

    if (interactive) {
      const act = el('div', 'table-card-actions');
      if (t.status === 'Occupied' || t.status === 'Needs Bill') {
        const clr = el('button', 'btn-ghost-sm', 'Clear Table');
        clr.type = 'button';
        clr.addEventListener('click', () => {
          app.state.tables = app.state.tables.map((tb) =>
            tb.id === t.id ? { ...tb, status: 'Available', occupiedSince: null, activeBill: 0, guestName: '', activeTokenIds: [] } : tb
          );
          saveState();
          renderAll();
          showToast(`Table ${t.id} cleared`, 'cobalt');
        });
        act.appendChild(clr);
      } else {
        const tog = el('button', 'btn-ghost-sm', t.status === 'Reserved' ? 'Release' : 'Reserve');
        tog.type = 'button';
        tog.addEventListener('click', () => {
          app.state.tables = app.state.tables.map((tb) =>
            tb.id === t.id ? { ...tb, status: tb.status === 'Reserved' ? 'Available' : 'Reserved', guestName: tb.status === 'Reserved' ? '' : 'VIP Hold' } : tb
          );
          saveState();
          renderAll();
        });
        act.appendChild(tog);
      }
      card.appendChild(act);
    }
    container.appendChild(card);
  });
}

function renderPublicCallboardView() {
  const prepBox = document.getElementById('board-preparing-list');
  const readyBox = document.getElementById('board-ready-list');
  if (!prepBox || !readyBox) return;
  clearNode(prepBox);
  clearNode(readyBox);

  const prep = app.state.tokens.filter((t) => t.stage === 'QUEUED_KDS' || t.stage === 'PREPARING');
  const ready = app.state.tokens.filter((t) => t.stage === 'READY');

  if (prep.length === 0) prepBox.appendChild(el('div', 'cart-empty', 'No tokens currently cooking.'));
  prep.forEach((t) => {
    const tile = el('div', 'callboard-tile');
    tile.appendChild(el('strong', 'callboard-tile-num', t.tokenCode));
    tile.appendChild(el('span', 'meta-label', t.tableId === 'Takeaway' ? 'TAKEAWAY' : `TABLE ${t.tableId}`));
    prepBox.appendChild(tile);
  });

  if (ready.length === 0) readyBox.appendChild(el('div', 'cart-empty', 'No tokens waiting at collection counter.'));
  ready.forEach((t) => {
    const tile = el('div', 'callboard-tile');
    tile.appendChild(el('strong', 'callboard-tile-num text-crimson', t.tokenCode));
    tile.appendChild(el('span', 'meta-label', t.tableId === 'Takeaway' ? 'COLLECT AT PASS' : `SERVING TABLE ${t.tableId}`));
    readyBox.appendChild(tile);
  });
}

// --------------------------------------------------------------------------
// 10. Portal 4: #inventory Renderer
// --------------------------------------------------------------------------
function renderInventoryPortal() {
  const below = app.state.ingredients.filter((i) => i.stock <= i.rop);
  document.getElementById('auto-po-eligible-count').textContent = String(below.length);
  document.getElementById('btn-auto-po').disabled = below.length === 0;

  const poList = document.getElementById('po-list');
  const poLbl = document.getElementById('po-total-pending-label');
  clearNode(poList);
  const pos = [...app.state.purchaseOrders].reverse();
  poLbl.textContent = `${pos.filter((p) => p.status === 'Pending').length} PENDING · ${pos.length} TOTAL`;

  pos.forEach((po) => {
    const card = el('article', 'po-card');
    const head = el('div', 'po-head');
    head.appendChild(el('strong', 'mono', `${po.id} · ${formatTimeShort(po.createdAt)}`));
    const sb = el('span', 'status-badge');
    sb.appendChild(el('span', `status-dot ${po.status === 'Received' ? 'status-healthy' : 'status-crimson'}`));
    sb.appendChild(el('span', '', po.status));
    head.appendChild(sb);
    card.appendChild(head);
    card.appendChild(el('div', 'po-items-summary', po.items.map((x) => `${x.name} (+${x.qty}${x.unit})`).join(' · ')));
    const foot = el('div', 'po-foot');
    foot.appendChild(el('strong', 'mono', `Total: ${formatINR(po.totalCost)}`));
    if (po.status === 'Pending') {
      const btn = el('button', 'btn-crimson-glow btn-sm', 'Receive Delivery ↗');
      btn.type = 'button';
      btn.addEventListener('click', () => {
        const res = receivePurchaseOrder(app.state, po.id, Date.now());
        if (res.error) { showToast(res.error, 'crimson'); return; }
        app.state = res.nextState;
        saveState();
        renderAll();
        showToast(`${po.id} received · Pantry & Finance synced`, 'cobalt');
      });
      foot.appendChild(btn);
    } else {
      foot.appendChild(el('span', 'meta-label', `RECEIVED ${formatTimeShort(po.receivedAt || po.createdAt)}`));
    }
    card.appendChild(foot);
    poList.appendChild(card);
  });

  renderPantryTableAndCards();
  renderBomInspectorList();
}

function renderPantryTableAndCards() {
  const tbody = document.getElementById('pantry-table-body');
  const mob = document.getElementById('pantry-mobile-cards');
  clearNode(tbody);
  clearNode(mob);

  const allocation = computeInventoryAllocation(app.state);
  const q = app.pantrySearch.trim().toLowerCase();
  const list = app.state.ingredients.filter((ing) => {
    const st = getIngredientStatus(ing);
    return (app.pantryFilter === 'All' || st === app.pantryFilter) && (!q || ing.name.toLowerCase().includes(q) || ing.category.toLowerCase().includes(q));
  });

  list.forEach((ing, idx) => {
    const st = getIngredientStatus(ing);
    const isCrit = st !== 'Healthy';
    const dotCls = st === 'Critical' ? 'status-crimson' : st === 'Low' ? 'status-amber' : 'status-healthy';
    const num = String(idx + 1).padStart(2, '0');
    const alloc = allocation[ing.id] || { available: ing.stock, softReserved: 0, committed: 0, netFree: ing.stock };

    const tr = el('tr', isCrit ? 'row-critical' : '');
    tr.appendChild(el('td', 'mono', num));
    const nameTd = el('td', '', ing.name);
    nameTd.title = `${ing.name} · ${ing.category} · Exp ${ing.expiryDays}d`;
    tr.appendChild(nameTd);
    tr.appendChild(el('td', 'mono', `${ing.stock} ${ing.unit}`));

    const softTd = el('td', `mono ${alloc.softReserved > 0 ? 'text-crimson' : ''}`, `${alloc.softReserved} ${ing.unit}`);
    softTd.title = 'Held in unpaid Citizen QR tokens';
    tr.appendChild(softTd);

    const commTd = el('td', 'mono', `${alloc.committed} ${ing.unit}`);
    commTd.title = 'Committed to open Kitchen KOTs';
    tr.appendChild(commTd);

    tr.appendChild(el('td', 'mono', `${ing.rop} ${ing.unit}`));
    tr.appendChild(el('td', 'mono', `${formatINR(ing.costPerUnit)}/${ing.unit}`));

    const stTd = el('td');
    const sb = el('span', 'status-badge');
    sb.appendChild(el('span', `status-dot ${dotCls}`));
    sb.appendChild(el('span', '', st));
    stTd.appendChild(sb);
    tr.appendChild(stTd);

    const actTd = el('td', 'td-right');
    const acts = el('div', 'row-actions');
    const plusBtn = el('button', 'btn-ghost-sm', '+1');
    plusBtn.type = 'button';
    plusBtn.setAttribute('aria-label', `Add 1 ${ing.unit} of ${ing.name}`);
    plusBtn.addEventListener('click', () => {
      ing.stock = round3(ing.stock + 1);
      saveState();
      renderAll();
    });
    const editBtn = el('button', 'btn-ghost-sm', 'Edit');
    editBtn.type = 'button';
    editBtn.setAttribute('aria-label', `Edit ${ing.name}`);
    editBtn.addEventListener('click', () => openIngredientDrawer(ing.id));
    acts.appendChild(plusBtn);
    acts.appendChild(editBtn);
    actTd.appendChild(acts);
    tr.appendChild(actTd);
    tbody.appendChild(tr);

    // Mobile card (<860px)
    const isOpen = app.expandedMobileIngId === ing.id;
    const mc = el('article', `mobile-num-card ${isCrit ? 'is-critical' : ''}`);
    const mh = el('button', 'mobile-num-head');
    mh.type = 'button';
    mh.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    mh.addEventListener('click', () => { app.expandedMobileIngId = isOpen ? null : ing.id; renderPantryTableAndCards(); });
    const ml = el('div', 'mobile-num-left');
    ml.appendChild(el('span', 'num-idx', num));
    ml.appendChild(el('span', `status-dot ${dotCls}`));
    ml.appendChild(el('strong', '', ing.name));
    mh.appendChild(ml);
    mh.appendChild(el('span', 'mono', `${ing.stock} ${ing.unit}`));
    mc.appendChild(mh);

    const acc = el('div', `accordion-body ${isOpen ? 'is-open' : ''}`);
    const accIn = el('div', 'accordion-inner');
    const pad = el('div', 'accordion-pad');
    const l1 = el('div', 'bill-line');
    l1.appendChild(el('span', '', `ROP: ${ing.rop}${ing.unit} · Cost: ${formatINR(ing.costPerUnit)}/${ing.unit}`));
    l1.appendChild(el('span', 'mono', st.toUpperCase()));
    pad.appendChild(l1);
    const l2 = el('div', 'bill-line');
    l2.appendChild(el('span', 'meta-label', `Soft-Rsv: ${alloc.softReserved}${ing.unit} · Committed: ${alloc.committed}${ing.unit}`));
    l2.appendChild(el('span', 'meta-label', ing.category));
    pad.appendChild(l2);
    const mActs = el('div', 'row-actions');
    const mP = el('button', 'btn-ghost-sm', `+1 ${ing.unit}`);
    mP.type = 'button';
    mP.addEventListener('click', () => { ing.stock = round3(ing.stock + 1); saveState(); renderAll(); });
    const mE = el('button', 'btn-crimson-glow btn-sm', 'Edit');
    mE.type = 'button';
    mE.addEventListener('click', () => openIngredientDrawer(ing.id));
    mActs.appendChild(mP);
    mActs.appendChild(mE);
    pad.appendChild(mActs);
    accIn.appendChild(pad);
    acc.appendChild(accIn);
    mc.appendChild(acc);
    mob.appendChild(mc);
  });
}

function renderBomInspectorList() {
  const list = document.getElementById('inv-bom-list');
  if (!list) return;
  clearNode(list);
  const ingMap = toMap(app.state.ingredients, 'id');

  app.state.dishes.forEach((dish) => {
    const isOpen = app.expandedBomId === dish.id;
    const cogs = computeDishCogs(dish, ingMap);
    const maxServ = computeMaxServings(dish, ingMap, null);
    const gm = dish.price > 0 ? round2(((dish.price - cogs) / dish.price) * 100) : 0;

    const row = el('div', 'bom-row');
    const trig = el('button', 'bom-trigger');
    trig.type = 'button';
    trig.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    trig.addEventListener('click', () => { app.expandedBomId = isOpen ? null : dish.id; renderBomInspectorList(); });

    const left = el('div', 'bom-title-group');
    left.appendChild(el('span', 'bom-dish-name', dish.name));
    left.appendChild(el('span', 'meta-label', `${maxServ} max servings`));
    trig.appendChild(left);

    const met = el('div', 'bom-metrics');
    met.appendChild(el('span', '', `COGS ${formatINR(cogs, 2)}`));
    met.appendChild(el('span', '', `${gm}% GM`));
    trig.appendChild(met);
    row.appendChild(trig);

    const acc = el('div', `accordion-body ${isOpen ? 'is-open' : ''}`);
    const accIn = el('div', 'accordion-inner');
    const pad = el('div', 'accordion-pad');
    const bList = el('div', 'bom-ing-list');
    dish.bom.forEach((b) => {
      const ing = ingMap[b.ingId];
      const line = el('div', 'bom-ing-line');
      line.appendChild(el('span', '', `${ing ? ing.name : b.ingId} (${b.qty} ${ing ? ing.unit : ''})`));
      line.appendChild(el('span', 'mono', formatINR(ing ? b.qty * ing.costPerUnit : 0, 2)));
      bList.appendChild(line);
    });
    pad.appendChild(bList);
    accIn.appendChild(pad);
    acc.appendChild(accIn);
    row.appendChild(acc);
    list.appendChild(row);
  });
}

// --------------------------------------------------------------------------
// 11. Portal 5 & 6: #finance & #admin Renderers + SVG Charts
// --------------------------------------------------------------------------
function buildCatmullRomPath(pts) {
  if (!pts.length) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i === 0 ? 0 : i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

function renderRevenueBezierChart() {
  const svg = document.getElementById('revenue-bezier-svg');
  const tooltip = document.getElementById('revenue-chart-tooltip');
  if (!svg) return;
  clearNode(svg);

  const series = computeHourlySeries(app.state.tokens);
  const W = 720;
  const H = 250;
  const pad = { top: 18, right: 20, bottom: 32, left: 54 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const maxVal = Math.max(1000, ...series.map((s) => s.revenue)) * 1.15;

  const defs = svgEl('defs');
  const grad = svgEl('linearGradient', { id: 'cobalt-area-grad', x1: '0', y1: '0', x2: '0', y2: '1' });
  grad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#2563EB', 'stop-opacity': '0.35' }));
  grad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#2563EB', 'stop-opacity': '0.0' }));
  defs.appendChild(grad);
  svg.appendChild(defs);

  for (let g = 0; g <= 4; g += 1) {
    const r = g / 4;
    const y = pad.top + plotH * (1 - r);
    svg.appendChild(svgEl('line', { x1: pad.left, y1: y, x2: W - pad.right, y2: y, stroke: 'var(--chart-grid)', 'stroke-width': '1' }));
    const lbl = svgEl('text', { x: pad.left - 8, y: y + 4, 'text-anchor': 'end', fill: 'var(--ink-muted)', 'font-family': 'var(--font-mono)', 'font-size': '10' });
    lbl.textContent = formatINR(Math.round(maxVal * r));
    svg.appendChild(lbl);
  }

  const revPts = [];
  const cogsPts = [];
  const stepX = series.length > 1 ? plotW / (series.length - 1) : plotW;
  series.forEach((s, i) => {
    const x = pad.left + i * stepX;
    revPts.push({ x, y: pad.top + plotH * (1 - s.revenue / maxVal), data: s });
    cogsPts.push({ x, y: pad.top + plotH * (1 - s.cogs / maxVal), data: s });
    const xl = svgEl('text', { x, y: H - 10, 'text-anchor': 'middle', fill: 'var(--ink-muted)', 'font-family': 'var(--font-mono)', 'font-size': '10' });
    xl.textContent = s.hour;
    svg.appendChild(xl);
  });

  const revPath = buildCatmullRomPath(revPts);
  const cogsPath = buildCatmullRomPath(cogsPts);
  if (revPts.length > 1) {
    svg.appendChild(svgEl('path', { d: `${revPath} L ${revPts[revPts.length - 1].x} ${pad.top + plotH} L ${revPts[0].x} ${pad.top + plotH} Z`, fill: 'url(#cobalt-area-grad)' }));
  }
  svg.appendChild(svgEl('path', { d: cogsPath, fill: 'none', stroke: 'var(--chart-muted)', 'stroke-width': '1.75', 'stroke-dasharray': '5 4' }));
  svg.appendChild(svgEl('path', { d: revPath, fill: 'none', stroke: '#2563EB', 'stroke-width': '2.5', class: 'svg-path-animate' }));

  const crosshair = svgEl('line', { x1: 0, y1: pad.top, x2: 0, y2: pad.top + plotH, stroke: 'var(--ink-secondary)', 'stroke-dasharray': '3 3', visibility: 'hidden' });
  const fDot = svgEl('circle', { r: '5', fill: '#FFFFFF', stroke: '#2563EB', 'stroke-width': '2.5', visibility: 'hidden' });
  svg.appendChild(crosshair);
  svg.appendChild(fDot);

  const overlay = svgEl('rect', { x: pad.left, y: pad.top, width: plotW, height: plotH, fill: 'transparent', style: 'cursor: crosshair;' });
  overlay.addEventListener('pointermove', (evt) => {
    const rect = svg.getBoundingClientRect();
    const svgX = (evt.clientX - rect.left) * (W / rect.width);
    let best = revPts[0];
    let dist = Infinity;
    revPts.forEach((p) => { const d = Math.abs(p.x - svgX); if (d < dist) { dist = d; best = p; } });
    crosshair.setAttribute('x1', best.x);
    crosshair.setAttribute('x2', best.x);
    crosshair.setAttribute('visibility', 'visible');
    fDot.setAttribute('cx', best.x);
    fDot.setAttribute('cy', best.y);
    fDot.setAttribute('visibility', 'visible');
    if (tooltip) {
      clearNode(tooltip);
      tooltip.appendChild(el('div', 'eyebrow', `HOUR ${best.data.hour}`));
      tooltip.appendChild(el('div', 'mono', `Rev: ${formatINR(best.data.revenue)}`));
      tooltip.appendChild(el('div', 'mono', `COGS: ${formatINR(best.data.cogs)}`));
      tooltip.hidden = false;
      const px = (best.x / W) * rect.width;
      tooltip.style.left = `${Math.max(8, px > rect.width * 0.65 ? px - 165 : px + 14)}px`;
    }
  });
  overlay.addEventListener('pointerleave', () => {
    crosshair.setAttribute('visibility', 'hidden');
    fDot.setAttribute('visibility', 'hidden');
    if (tooltip) tooltip.hidden = true;
  });
  svg.appendChild(overlay);
}

function renderSmartRecsInto(container, recs, limit) {
  if (!container) return;
  clearNode(container);
  (recs || []).slice(0, limit || recs.length).forEach((rec) => {
    const card = el('div', `smart-rec-card ${rec.severity === 'alert' ? 'is-alert' : ''}`);
    const tag = el('span', 'eyebrow', rec.tag);
    tag.style.marginBottom = '2px';
    card.appendChild(tag);
    card.appendChild(el('strong', '', rec.title));
    card.appendChild(el('span', 'meta-label', rec.detail));
    container.appendChild(card);
  });
}

function renderFinancePortal() {
  const now = Date.now();
  const diag = computeProfitDiagnostics(app.state);
  const pnl = diag.pnl;

  const fcPill = document.getElementById('fin-food-cost-pill');
  if (fcPill) {
    fcPill.textContent = `FOOD COST: ${diag.foodCostPct.toFixed(1)}% · ${diag.statusLabel}`;
    fcPill.classList.toggle('is-high', diag.isHighFoodCost);
  }

  document.getElementById('fin-cgst-total').textContent = formatINR(pnl.totalCgst, 2);
  document.getElementById('fin-sgst-total').textContent = formatINR(pnl.totalSgst, 2);
  document.getElementById('fin-gst-total').textContent = formatINR(pnl.totalGst, 2);

  document.getElementById('pnl-gross-sales').textContent = formatINR(pnl.grossSales, 2);
  document.getElementById('pnl-cogs').textContent = `-${formatINR(pnl.totalCogs, 2)}`;
  document.getElementById('pnl-wastage').textContent = `-${formatINR(pnl.wastageLoss, 2)}`;
  document.getElementById('pnl-po-expenses').textContent = `-${formatINR(pnl.poExpenses, 2)}`;
  document.getElementById('pnl-payroll').textContent = `-${formatINR(pnl.shiftPayroll, 2)}`;
  document.getElementById('pnl-net-profit').textContent = formatINR(pnl.netProfit, 2);
  document.getElementById('pnl-margin-badge').textContent = `${pnl.netMarginPct.toFixed(1)}% NET`;

  renderSmartRecsInto(document.getElementById('fin-smart-recs'), generateSmartRecommendations(app.state, now), 2);
  renderRevenueBezierChart();

  const sim = simulateWhatIf(pnl, pnl.paidCount, app.simInflation, app.simDiscount);
  document.getElementById('sim-inflation-val').textContent = `${app.simInflation > 0 ? '+' : ''}${app.simInflation}%`;
  document.getElementById('sim-discount-val').textContent = `${app.simDiscount}%`;
  document.getElementById('sim-proj-margin').textContent = `${sim.projectedMarginPct.toFixed(1)}%`;
  document.getElementById('sim-proj-profit').textContent = formatINR(sim.projectedNetProfit);
  document.getElementById('sim-breakeven').textContent = String(sim.breakEvenOrders);

  const staffList = document.getElementById('staff-roster-list');
  clearNode(staffList);
  app.state.staff.forEach((m) => {
    const row = el('div', 'staff-row');
    const left = el('div');
    left.appendChild(el('div', 'staff-name', m.name));
    left.appendChild(el('div', 'staff-role', `${m.title} (${m.role}) · ${formatINR(m.shiftWage)}/shift`));
    row.appendChild(left);

    const right = el('div', 'staff-right');
    right.appendChild(el('span', 'mono meta-label', m.onShift ? 'ON SHIFT' : 'OFF'));
    const sw = el('button', `shift-switch ${m.onShift ? 'is-on' : ''}`);
    sw.type = 'button';
    sw.setAttribute('role', 'switch');
    sw.setAttribute('aria-checked', m.onShift ? 'true' : 'false');
    sw.setAttribute('aria-label', `Toggle shift for ${m.name}`);
    sw.appendChild(el('span', 'shift-knob'));
    sw.addEventListener('click', () => {
      m.onShift = !m.onShift;
      const tNow = Date.now();
      app.state.auditLog = [{ id: 'aud_' + tNow, ts: tNow, portal: 'FINANCE', type: 'Payroll Shift', detail: `${m.name} set ${m.onShift ? 'ON SHIFT' : 'OFF'}` }, ...app.state.auditLog];
      saveState();
      renderAll();
    });
    right.appendChild(sw);
    row.appendChild(right);
    staffList.appendChild(row);
  });
}

function renderMatrixScatterChart(matrixData) {
  const svg = document.getElementById('matrix-scatter-svg');
  const tooltip = document.getElementById('matrix-chart-tooltip');
  if (!svg) return;
  clearNode(svg);

  const W = 560;
  const H = 290;
  const pad = { top: 22, right: 28, bottom: 36, left: 50 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const { rows, medVol, medMargin } = matrixData;
  const maxVol = Math.max(8, ...rows.map((r) => r.unitsSold)) + 2;
  const maxMargin = Math.max(300, ...rows.map((r) => r.marginRs)) + 65;

  svg.appendChild(svgEl('rect', { x: pad.left, y: pad.top, width: plotW, height: plotH, fill: 'none', stroke: 'var(--border)' }));
  const mx = pad.left + (medVol / maxVol) * plotW;
  const my = pad.top + plotH * (1 - medMargin / maxMargin);
  svg.appendChild(svgEl('line', { x1: mx, y1: pad.top, x2: mx, y2: pad.top + plotH, stroke: 'var(--chart-muted)', 'stroke-dasharray': '4 4' }));
  svg.appendChild(svgEl('line', { x1: pad.left, y1: my, x2: pad.left + plotW, y2: my, stroke: 'var(--chart-muted)', 'stroke-dasharray': '4 4' }));

  const qLabels = [
    { x: pad.left + 8, y: pad.top + 14, anchor: 'start', text: 'PUZZLE', color: 'var(--ink-muted)' },
    { x: pad.left + plotW - 8, y: pad.top + 14, anchor: 'end', text: 'STAR', color: 'var(--cobalt-ink)' },
    { x: pad.left + 8, y: pad.top + plotH - 8, anchor: 'start', text: 'DOG', color: 'var(--ink-muted)' },
    { x: pad.left + plotW - 8, y: pad.top + plotH - 8, anchor: 'end', text: 'PLOWHORSE', color: 'var(--ink-secondary)' }
  ];
  qLabels.forEach((ql) => {
    const t = svgEl('text', { x: ql.x, y: ql.y, 'text-anchor': ql.anchor, fill: ql.color, 'font-size': '9.5', 'font-family': 'var(--font-mono)', 'letter-spacing': '0.08em' });
    t.textContent = ql.text;
    svg.appendChild(t);
  });

  const xAxisLbl = svgEl('text', { x: pad.left + plotW / 2, y: H - 10, 'text-anchor': 'middle', fill: 'var(--ink-muted)', 'font-size': '9.5', 'font-family': 'var(--font-mono)', 'letter-spacing': '0.08em' });
  xAxisLbl.textContent = 'UNITS SOLD →';
  svg.appendChild(xAxisLbl);

  const yAxisLbl = svgEl('text', { x: 16, y: pad.top + plotH / 2, 'text-anchor': 'middle', fill: 'var(--ink-muted)', 'font-size': '9.5', 'font-family': 'var(--font-mono)', 'letter-spacing': '0.08em', transform: `rotate(-90 16 ${pad.top + plotH / 2})` });
  yAxisLbl.textContent = 'MARGIN ₹ →';
  svg.appendChild(yAxisLbl);

  const points = rows.map((r) => ({
    r,
    cx: pad.left + (r.unitsSold / maxVol) * plotW,
    cy: pad.top + plotH * (1 - r.marginRs / maxMargin)
  })).sort((a, b) => a.cy - b.cy || a.cx - b.cx);

  const placedBoxes = points.map((p) => ({
    x1: p.cx - 9,
    y1: p.cy - 9,
    x2: p.cx + 9,
    y2: p.cy + 9
  }));

  function overlaps(boxA, boxB) {
    return !(boxA.x2 < boxB.x1 || boxA.x1 > boxB.x2 || boxA.y2 < boxB.y1 || boxA.y1 > boxB.y2);
  }

  points.forEach((pt) => {
    const { r, cx, cy } = pt;
    const fill = r.category === 'Star' ? '#2563EB' : r.category === 'Puzzle' ? '#60A5FA' : r.category === 'Plowhorse' ? 'var(--ink-primary)' : '#71717A';

    const shortName = r.dish.name.length > 16 ? r.dish.name.slice(0, 15) + '…' : r.dish.name;
    const textW = Math.max(54, shortName.length * 6.4);
    const textH = 13;

    const candidates = [
      { dx: 11, dy: 3, anchor: 'start' },
      { dx: -11, dy: 3, anchor: 'end' },
      { dx: 0, dy: -13, anchor: 'middle' },
      { dx: 0, dy: 17, anchor: 'middle' },
      { dx: 12, dy: -14, anchor: 'start' },
      { dx: -12, dy: -14, anchor: 'end' },
      { dx: 12, dy: 18, anchor: 'start' },
      { dx: -12, dy: 18, anchor: 'end' },
      { dx: 16, dy: -26, anchor: 'start' },
      { dx: -16, dy: -26, anchor: 'end' },
      { dx: 16, dy: 30, anchor: 'start' },
      { dx: -16, dy: 30, anchor: 'end' },
      { dx: 20, dy: -38, anchor: 'start' },
      { dx: -20, dy: 40, anchor: 'end' },
      { dx: 24, dy: 46, anchor: 'start' },
      { dx: -24, dy: -46, anchor: 'end' }
    ];

    let bestPos = null;
    let minScore = Infinity;

    candidates.forEach((cand) => {
      const lx = cx + cand.dx;
      const ly = Math.max(pad.top + 25, Math.min(pad.top + plotH - 12, cy + cand.dy));
      const x1 = cand.anchor === 'end' ? lx - textW : cand.anchor === 'middle' ? lx - textW / 2 : lx;
      const x2 = x1 + textW;
      if (x1 < pad.left + 4 || x2 > pad.left + plotW - 4) return;
      const box = { x1: x1 - 3, y1: ly - textH, x2: x2 + 3, y2: ly + 3 };

      let penalty = 0;
      placedBoxes.forEach((pb) => {
        if (overlaps(box, pb)) penalty += 1000;
      });
      penalty += Math.abs(cand.dx) + Math.abs(cand.dy);
      if (penalty < minScore) {
        minScore = penalty;
        bestPos = { lx, ly, anchor: cand.anchor, box, dist: Math.hypot(lx - cx, ly - cy) };
      }
    });

    if (!bestPos) {
      const nearRight = cx > pad.left + plotW * 0.68;
      const lx = nearRight ? cx - 10 : cx + 10;
      const ly = Math.max(pad.top + 25, Math.min(pad.top + plotH - 12, cy + 3));
      const x1 = nearRight ? lx - textW : lx;
      bestPos = { lx, ly, anchor: nearRight ? 'end' : 'start', box: { x1, y1: ly - textH, x2: x1 + textW, y2: ly + 3 }, dist: 10 };
    }
    placedBoxes.push(bestPos.box);

    if (bestPos.dist > 16) {
      svg.appendChild(svgEl('line', {
        x1: cx,
        y1: cy,
        x2: bestPos.lx,
        y2: bestPos.ly - 3,
        stroke: 'var(--border-hover)',
        'stroke-width': '0.9',
        'stroke-dasharray': '2 2',
        style: 'pointer-events:none;'
      }));
    }

    const lbl = svgEl('text', {
      x: bestPos.lx,
      y: bestPos.ly,
      'text-anchor': bestPos.anchor,
      fill: 'var(--ink-secondary)',
      'font-size': '9',
      'font-family': 'var(--font-mono)',
      style: 'pointer-events:none;'
    });
    lbl.textContent = shortName;
    svg.appendChild(lbl);

    const dot = svgEl('circle', { cx, cy, r: r.category === 'Star' ? '7' : '5.5', fill, stroke: 'var(--bg-canvas)', 'stroke-width': '1.5', style: 'cursor:pointer;' });
    dot.addEventListener('pointerenter', () => {
      if (!tooltip) return;
      clearNode(tooltip);
      tooltip.appendChild(el('div', 'eyebrow', r.category.toUpperCase()));
      tooltip.appendChild(el('div', '', r.dish.name));
      tooltip.appendChild(el('div', 'mono', `Sold: ${r.unitsSold} · Margin: ${formatINR(r.marginRs)}`));
      tooltip.hidden = false;
    });
    dot.addEventListener('pointerleave', () => { if (tooltip) tooltip.hidden = true; });
    svg.appendChild(dot);
  });
}

function renderAdminPortal() {
  const now = Date.now();
  const diag = computeProfitDiagnostics(app.state);
  const pnl = diag.pnl;
  const activeToks = app.state.tokens.filter((t) => t.stage !== 'COMPLETED').length;
  const activeTables = app.state.tables.filter((t) => t.status === 'Occupied' || t.status === 'Needs Bill').length;
  const critCount = app.state.ingredients.filter((i) => getIngredientStatus(i) !== 'Healthy').length;

  document.getElementById('adm-kpi-tokens').textContent = String(activeToks);
  document.getElementById('adm-kpi-tables').textContent = `${activeTables} / ${app.state.tables.length}`;
  document.getElementById('adm-kpi-prep').textContent = `~${diag.eta.minutes} min`;
  const chefCap = document.getElementById('adm-kpi-chef-cap');
  if (chefCap) chefCap.textContent = `${diag.eta.activeChefs} chef${diag.eta.activeChefs === 1 ? '' : 's'} on shift · ${diag.eta.activeKots} KOTs`;
  const fcEl = document.getElementById('adm-kpi-foodcost');
  if (fcEl) fcEl.textContent = `${diag.foodCostPct.toFixed(1)}%`;
  document.getElementById('adm-kpi-stock').textContent = `${critCount} Critical stock items`;
  document.getElementById('adm-kpi-profit').textContent = formatINR(pnl.netProfit);
  document.getElementById('adm-kpi-margin').textContent = `${pnl.netMarginPct.toFixed(1)}% operating margin`;

  const healthTag = document.getElementById('adm-health-tag');
  if (healthTag) {
    healthTag.textContent = (diag.isHighFoodCost || critCount > 0) ? 'ACTION ADVISED' : 'SYSTEM OPTIMAL';
    healthTag.className = `mono meta-label ${(diag.isHighFoodCost || critCount > 0) ? 'text-crimson' : ''}`;
  }

  renderSmartRecsInto(document.getElementById('adm-smart-recs'), generateSmartRecommendations(app.state, now), 3);
  renderMatrixScatterChart(diag.matrix);

  // Admin Menu Manager CRUD
  const menuList = document.getElementById('admin-menu-list');
  clearNode(menuList);
  app.state.dishes.forEach((dish) => {
    const row = el('div', 'admin-dish-row');
    const left = el('div');
    left.appendChild(el('strong', '', dish.name));
    left.appendChild(el('div', 'meta-label', `${dish.category} · ${formatINR(dish.price)} · ${dish.active === false ? 'HIDDEN' : 'LIVE'}`));
    row.appendChild(left);

    const acts = el('div', 'row-actions');
    const tog = el('button', 'btn-ghost-sm', dish.active === false ? 'Enable' : 'Disable');
    tog.type = 'button';
    tog.addEventListener('click', () => {
      dish.active = dish.active === false;
      saveState();
      renderAll();
    });
    const edit = el('button', 'btn-ghost-sm', 'Edit');
    edit.type = 'button';
    edit.addEventListener('click', () => openAdminDishDrawer(dish.id));
    acts.appendChild(tog);
    acts.appendChild(edit);
    row.appendChild(acts);
    menuList.appendChild(row);
  });

  // Audit Trail
  const stream = document.getElementById('audit-stream');
  clearNode(stream);
  const q = app.adminAuditSearch.trim().toLowerCase();
  app.state.auditLog
    .filter((a) => !q || a.detail.toLowerCase().includes(q) || a.type.toLowerCase().includes(q) || (a.portal || '').toLowerCase().includes(q))
    .slice(0, 45)
    .forEach((entry) => {
      const row = el('div', 'audit-entry');
      const left = el('div');
      const tag = el('span', 'eyebrow', `${entry.portal || 'ERP'} · ${entry.type}`);
      tag.style.marginBottom = '2px';
      left.appendChild(tag);
      left.appendChild(el('div', '', entry.detail));
      row.appendChild(left);
      row.appendChild(el('span', 'audit-time', formatTimeShort(entry.ts)));
      stream.appendChild(row);
    });

  renderFloorCardsInto(document.getElementById('admin-floor-grid'), false);
}

function renderAll() {
  if (app.activePortal === 'home') renderHomePortal();
  else if (app.activePortal === 'citizen') renderCitizenPortal();
  else if (app.activePortal === 'pos') renderPosPortal();
  else if (app.activePortal === 'kds') renderKdsPortal();
  else if (app.activePortal === 'inventory') renderInventoryPortal();
  else if (app.activePortal === 'finance') renderFinancePortal();
  else if (app.activePortal === 'admin') renderAdminPortal();
}

// --------------------------------------------------------------------------
// 12. Drawers, Modals, Receipt & Export
// --------------------------------------------------------------------------
function openDrawer(eyebrow, title, bodyNode) {
  document.getElementById('drawer-eyebrow').textContent = eyebrow;
  document.getElementById('drawer-title').textContent = title;
  const body = document.getElementById('drawer-body');
  clearNode(body);
  body.appendChild(bodyNode);
  document.getElementById('drawer-backdrop').hidden = false;
  document.getElementById('erp-drawer').hidden = false;
}

function closeDrawer() {
  document.getElementById('drawer-backdrop').hidden = true;
  document.getElementById('erp-drawer').hidden = true;
}

function openModal(eyebrow, title, bodyNode) {
  document.getElementById('modal-eyebrow').textContent = eyebrow;
  document.getElementById('modal-title').textContent = title;
  const body = document.getElementById('modal-body');
  clearNode(body);
  body.appendChild(bodyNode);
  document.getElementById('modal-backdrop').hidden = false;
}

function closeModal() {
  document.getElementById('modal-backdrop').hidden = true;
}

function openIngredientDrawer(ingId) {
  const existing = ingId ? app.state.ingredients.find((i) => i.id === ingId) : null;
  const form = el('form', 'drawer-form');
  function mf(lbl, id, type, val, step) {
    const f = el('div', 'form-field');
    const l = el('label', '', lbl);
    l.setAttribute('for', id);
    const i = el('input', 'text-input');
    i.id = id;
    i.type = type;
    i.value = val !== undefined ? String(val) : '';
    if (step) i.step = step;
    i.required = true;
    f.appendChild(l);
    f.appendChild(i);
    return { f, i };
  }
  const nF = mf('Ingredient Name', 'ing-n', 'text', existing ? existing.name : '');
  const cF = mf('Category', 'ing-c', 'text', existing ? existing.category : 'Produce');
  const uF = mf('Unit (kg/L/pcs)', 'ing-u', 'text', existing ? existing.unit : 'kg');
  const sF = mf('Current Stock', 'ing-s', 'number', existing ? existing.stock : 5, '0.1');
  const rF = mf('Reorder Point (ROP)', 'ing-r', 'number', existing ? existing.rop : 2, '0.1');
  const coF = mf('Unit Cost (₹)', 'ing-co', 'number', existing ? existing.costPerUnit : 150, '1');
  const exF = mf('Expiry Days', 'ing-ex', 'number', existing ? existing.expiryDays : 7, '1');

  form.appendChild(nF.f);
  const g1 = el('div', 'form-grid-2'); g1.appendChild(cF.f); g1.appendChild(uF.f); form.appendChild(g1);
  const g2 = el('div', 'form-grid-2'); g2.appendChild(sF.f); g2.appendChild(rF.f); form.appendChild(g2);
  const g3 = el('div', 'form-grid-2'); g3.appendChild(coF.f); g3.appendChild(exF.f); form.appendChild(g3);

  const btn = el('button', 'btn-crimson-glow btn-full', existing ? 'Save Ingredient ↗' : 'Add Ingredient ↗');
  btn.type = 'submit';
  form.appendChild(btn);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nF.i.value.trim();
    const stock = parseFloat(sF.i.value);
    const rop = parseFloat(rF.i.value);
    const cost = parseFloat(coF.i.value);
    if (!name || isNaN(stock) || stock < 0 || isNaN(cost) || cost <= 0) return;

    const now = Date.now();
    if (existing) {
      Object.assign(existing, { name, category: cF.i.value.trim() || 'Produce', unit: uF.i.value.trim() || 'kg', stock: round3(stock), rop: round3(rop), costPerUnit: round2(cost), expiryDays: Math.max(1, parseInt(exF.i.value, 10) || 7) });
    } else {
      app.state.ingredients.push({ id: 'ing_' + now, name, category: cF.i.value.trim() || 'Produce', unit: uF.i.value.trim() || 'kg', stock: round3(stock), rop: round3(rop), targetStock: round3(Math.max(4, rop * 3)), costPerUnit: round2(cost), expiryDays: Math.max(1, parseInt(exF.i.value, 10) || 7) });
    }
    app.state.auditLog.unshift({ id: 'aud_' + now, ts: now, portal: 'INVENTORY', type: 'Pantry Saved', detail: `${name} set to ${stock} ${uF.i.value}` });
    saveState();
    closeDrawer();
    renderAll();
    showToast(`Saved ${name}`, 'cobalt');
  });
  openDrawer('PANTRY LEDGER', existing ? existing.name : 'New Ingredient', form);
}

function openWastageModal() {
  const form = el('form', 'drawer-form');
  const f1 = el('div', 'form-field');
  f1.appendChild(el('label', '', 'Select Ingredient'));
  const selBtnWrap = el('div', 'custom-dropdown');
  let selectedIngId = app.state.ingredients[0].id;
  const trig = el('button', 'dropdown-trigger', app.state.ingredients[0].name);
  trig.type = 'button';
  const pop = el('div', 'dropdown-popover');
  pop.hidden = true;
  app.state.ingredients.forEach((ing) => {
    const opt = el('button', 'dropdown-option', `${ing.name} (${ing.stock} ${ing.unit})`);
    opt.type = 'button';
    opt.addEventListener('click', () => {
      selectedIngId = ing.id;
      trig.textContent = ing.name;
      pop.hidden = true;
    });
    pop.appendChild(opt);
  });
  trig.addEventListener('click', () => { pop.hidden = !pop.hidden; });
  selBtnWrap.appendChild(trig);
  selBtnWrap.appendChild(pop);
  f1.appendChild(selBtnWrap);
  form.appendChild(f1);

  const f2 = el('div', 'form-field');
  f2.appendChild(el('label', '', 'Wastage Quantity'));
  const qtyInp = el('input', 'text-input');
  qtyInp.type = 'number';
  qtyInp.step = '0.1';
  qtyInp.value = '0.5';
  qtyInp.required = true;
  f2.appendChild(qtyInp);
  form.appendChild(f2);

  const f3 = el('div', 'form-field');
  f3.appendChild(el('label', '', 'Reason'));
  const rsnInp = el('input', 'text-input');
  rsnInp.value = 'Prep Spillage / Spoilage';
  f3.appendChild(rsnInp);
  form.appendChild(f3);

  const btn = el('button', 'btn-crimson-glow btn-full', 'Deduct Stock & Log Loss ↗');
  btn.type = 'submit';
  form.appendChild(btn);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = logIngredientWastage(app.state, { ingId: selectedIngId, qty: qtyInp.value, reason: rsnInp.value }, Date.now());
    if (res.error) { showToast(res.error, 'crimson'); return; }
    app.state = res.nextState;
    saveState();
    closeModal();
    renderAll();
    showToast(`Logged wastage loss of ${formatINR(res.wasteEntry.costLoss, 2)}`, 'crimson');
  });

  openModal('INVENTORY WRITE-OFF', 'Log Wastage / Spoilage', form);
}

function openKds86Modal() {
  const wrap = el('div', 'drawer-form');
  app.state.dishes.forEach((d) => {
    const row = el('div', 'staff-row');
    row.appendChild(el('span', '', d.name));
    const btn = el('button', d.soldOutManual ? 'btn-crimson-glow btn-sm' : 'btn-ghost-sm', d.soldOutManual ? '86d (Sold Out)' : 'Available');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      d.soldOutManual = !d.soldOutManual;
      const now = Date.now();
      app.state.auditLog.unshift({ id: 'aud_' + now, ts: now, portal: 'KDS', type: '86 Toggle', detail: `${d.name} marked ${d.soldOutManual ? 'SOLD OUT (86)' : 'AVAILABLE'}` });
      saveState();
      renderAll();
      openKds86Modal();
    });
    row.appendChild(btn);
    wrap.appendChild(row);
  });
  openModal('CHEF STATION CONTROL', '86 / Mark Dish Sold Out', wrap);
}

function openAdminDishDrawer(dishId) {
  const existing = dishId ? app.state.dishes.find((d) => d.id === dishId) : null;
  const form = el('form', 'drawer-form');
  function mf(lbl, id, type, val, required) {
    const f = el('div', 'form-field');
    const l = el('label', '', lbl);
    l.setAttribute('for', id);
    const i = el('input', 'text-input');
    i.id = id;
    i.type = type;
    i.value = val !== undefined ? String(val) : '';
    if (required !== false) i.required = true;
    f.appendChild(l);
    f.appendChild(i);
    return { f, i };
  }
  const nF = mf('Dish Name', 'adm-dn', 'text', existing ? existing.name : '');
  const cF = mf('Category (Mains, Starters, Breads & Rice, Continental, Beverages)', 'adm-dc', 'text', existing ? existing.category : 'Mains');
  const dF = mf('Dietary (Veg / Non-Veg)', 'adm-dd', 'text', existing ? existing.dietary : 'Veg');
  const pF = mf('Selling Price (₹)', 'adm-dp', 'number', existing ? existing.price : 395);
  const sF = mf('Kitchen Station (Tandoor, Curry, Continental, Beverage)', 'adm-ds', 'text', existing ? existing.station : 'Curry');
  const pmF = mf('Prep Minutes', 'adm-dpm', 'number', existing && existing.prepMins ? existing.prepMins : 10);
  const bF = mf('Chef Badge (optional)', 'adm-db', 'text', existing && existing.badge ? existing.badge : '', false);
  const descF = mf('Menu Description', 'adm-ddesc', 'text', existing && existing.desc ? existing.desc : 'House specialty prepared fresh to order.', false);

  form.appendChild(nF.f);
  form.appendChild(cF.f);
  const g1 = el('div', 'form-grid-2'); g1.appendChild(dF.f); g1.appendChild(pF.f); form.appendChild(g1);
  const g2 = el('div', 'form-grid-2'); g2.appendChild(sF.f); g2.appendChild(pmF.f); form.appendChild(g2);
  form.appendChild(bF.f);
  form.appendChild(descF.f);

  const btn = el('button', 'btn-crimson-glow btn-full', existing ? 'Save Dish to Citizen & POS ↗' : 'Publish New Dish ↗');
  btn.type = 'submit';
  form.appendChild(btn);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nF.i.value.trim();
    const price = parseFloat(pF.i.value);
    const prepMins = Math.max(2, parseInt(pmF.i.value, 10) || 10);
    if (!name || isNaN(price) || price <= 0) return;
    const now = Date.now();
    const patch = {
      name,
      category: cF.i.value.trim() || 'Mains',
      dietary: dF.i.value.trim() || 'Veg',
      station: sF.i.value.trim() || 'Curry',
      price: round2(price),
      prepMins,
      badge: bF.i.value.trim() || null,
      desc: descF.i.value.trim() || 'Prepared fresh with house pantry ingredients.'
    };
    if (existing) {
      Object.assign(existing, patch);
    } else {
      app.state.dishes.push({
        id: 'dish_' + now,
        ...patch,
        active: true,
        soldOutManual: false,
        bom: [{ ingId: 'ing_spices', qty: 0.02 }, { ingId: 'ing_butter', qty: 0.04 }]
      });
    }
    app.state.auditLog.unshift({ id: 'aud_' + now, ts: now, portal: 'ADMIN', type: 'Menu Updated', detail: `${name} published at ${formatINR(price)}` });
    saveState();
    closeDrawer();
    renderAll();
    showToast(`Menu synced across Citizen & POS: ${name}`, 'cobalt');
  });
  openDrawer('MENU MANAGER CRUD', existing ? existing.name : 'Add Menu Dish', form);
}

function openStaffDrawer() {
  const form = el('form', 'drawer-form');
  function mf(lbl, id, type, val) {
    const f = el('div', 'form-field');
    const l = el('label', '', lbl); l.setAttribute('for', id);
    const i = el('input', 'text-input'); i.id = id; i.type = type; if (val) i.value = val; i.required = true;
    f.appendChild(l); f.appendChild(i); return { f, i };
  }
  const nF = mf('Full Name', 'st-n', 'text', '');
  const rF = mf('Role', 'st-r', 'text', 'Waiter');
  const wF = mf('Shift Wage (₹)', 'st-w', 'number', '900');
  form.appendChild(nF.f); form.appendChild(rF.f); form.appendChild(wF.f);
  const btn = el('button', 'btn-cobalt btn-full', 'Add Staff Member');
  btn.type = 'submit';
  form.appendChild(btn);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nF.i.value.trim();
    const wage = parseFloat(wF.i.value);
    if (!name || isNaN(wage) || wage <= 0) return;
    const now = Date.now();
    app.state.staff.push({ id: 'st_' + now, name, role: rF.i.value.trim() || 'Waiter', title: rF.i.value.trim() || 'Staff', shiftWage: round2(wage), onShift: true });
    saveState();
    closeDrawer();
    renderAll();
  });
  openDrawer('PAYROLL ENGINE', 'Add Staff Member', form);
}

function formatReceiptText(token, splitCount) {
  const lines = [
    '          MESA. HOSPITALITY OS',
    '   14, Khan Market, New Delhi · GSTIN 07AAACM9210L1Z2',
    '--------------------------------------------------',
    `TOKEN    : #${token.tokenCode}      TABLE: ${token.tableId}`,
    `CASHIER  : Priya Deshmukh`,
    `TIME     : ${new Date(token.paidAt || token.createdAt).toLocaleString('en-IN')}`,
    `TENDER   : ${token.paymentMode}           SOURCE: ${token.source}`,
    '--------------------------------------------------',
    'ITEM                             QTY       AMOUNT'
  ];
  token.items.forEach((it) => {
    const lineTotal = ((it.price || 0) + (it.unitExtra || 0)) * it.qty;
    lines.push(`${it.name.slice(0, 30).padEnd(31, ' ')}${String(it.qty).padStart(3, ' ')}${formatINR(lineTotal, 2).padStart(12, ' ')}`);
  });
  lines.push('--------------------------------------------------');
  lines.push(`SUBTOTAL                         ${formatINR(token.subtotal, 2).padStart(16, ' ')}`);
  if (token.discount > 0) lines.push(`DISCOUNT                         -${formatINR(token.discount, 2).padStart(15, ' ')}`);
  lines.push(`CGST (2.5%)                      ${formatINR(token.cgst, 2).padStart(16, ' ')}`);
  lines.push(`SGST (2.5%)                      ${formatINR(token.sgst, 2).padStart(16, ' ')}`);
  lines.push('==================================================');
  lines.push(`GRAND TOTAL                      ${formatINR(token.total, 2).padStart(16, ' ')}`);
  if (splitCount > 1) lines.push(`SPLIT (${splitCount} GUESTS)                 ${formatINR(token.total / splitCount, 2).padStart(16, ' ')}`);
  lines.push('--------------------------------------------------');
  lines.push('         Thank you for dining with MESA.');
  return lines.join('\n');
}

function openReceiptModal(token, splitCount) {
  const wrap = el('div', 'drawer-form');
  const txt = formatReceiptText(token, splitCount || 1);
  wrap.appendChild(el('pre', 'receipt-paper', txt));
  const row = el('div', 'form-grid-2');
  const pBtn = el('button', 'btn-crimson-glow', 'Print Receipt ↗');
  pBtn.type = 'button';
  pBtn.addEventListener('click', () => triggerPrint(txt));
  const cBtn = el('button', 'btn-ghost-sm', 'Close');
  cBtn.type = 'button';
  cBtn.addEventListener('click', closeModal);
  row.appendChild(pBtn);
  row.appendChild(cBtn);
  wrap.appendChild(row);
  openModal('GST TAX INVOICE', `#${token.tokenCode} · ${token.tableId}`, wrap);
}

function triggerPrint(textContent) {
  const sheet = document.getElementById('print-sheet');
  if (!sheet) return;
  clearNode(sheet);
  const pre = el('pre', '', textContent);
  pre.style.whiteSpace = 'pre-wrap';
  sheet.appendChild(pre);
  window.print();
}

function exportFullCsv() {
  const pnl = computePnL(app.state);
  const rows = [
    ['Section', 'ID', 'Label', 'Detail', 'Amount_INR'],
    ['P&L', 'GROSS', 'Gross Sales', `${pnl.paidCount} paid orders`, pnl.grossSales],
    ['P&L', 'COGS', 'Recipe COGS', 'BOM deducted', -pnl.totalCogs],
    ['P&L', 'WASTAGE', 'Wastage Loss', 'Logged spoilage', -pnl.wastageLoss],
    ['P&L', 'PO', 'Restock POs', 'Received deliveries', -pnl.poExpenses],
    ['P&L', 'PAYROLL', 'Shift Payroll', 'Active staff', -pnl.shiftPayroll],
    ['P&L', 'NET', 'Net Operating Profit', `${pnl.netMarginPct}%`, pnl.netProfit]
  ];
  app.state.tokens.forEach((t) => rows.push(['Token', t.tokenCode, t.tableId, `${t.source} · ${t.stage}`, t.total]));
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mesa-erp-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Exported MESA. CSV ledger', 'cobalt');
}

function openResetConfirmModal() {
  const wrap = el('div', 'drawer-form');
  wrap.appendChild(el('p', '', 'Clear active tokens, wastage logs, and table sessions to a clean baseline?'));
  const row = el('div', 'form-grid-2');
  const cBtn = el('button', 'btn-ghost-sm', 'Cancel');
  cBtn.type = 'button';
  cBtn.addEventListener('click', closeModal);
  const okBtn = el('button', 'btn-danger-ghost', 'Confirm Reset');
  okBtn.type = 'button';
  okBtn.addEventListener('click', () => {
    const base = createSeedState(Date.now());
    app.state = {
      ...base,
      tokens: [],
      waiterCalls: [],
      wastageLog: [],
      purchaseOrders: [],
      tables: base.tables.map((t) => ({ ...t, status: 'Available', occupiedSince: null, activeBill: 0, guestName: '', activeTokenIds: [] })),
      auditLog: [{ id: 'aud_rst', ts: Date.now(), portal: 'ADMIN', type: 'Workspace Reset', detail: 'Workspace cleared to baseline' }]
    };
    saveState();
    closeModal();
    renderAll();
    showToast('Workspace reset to clean baseline', 'amber');
  });
  row.appendChild(cBtn);
  row.appendChild(okBtn);
  wrap.appendChild(row);
  openModal('CONFIRMATION', 'Reset Workspace', wrap);
}

// --------------------------------------------------------------------------
// 13. Command Palette (Ctrl+K Portal Switcher)
// --------------------------------------------------------------------------
function getCommandItems(query) {
  const q = (query || '').trim().toLowerCase();
  const items = [
    { label: 'MESA. System Hub (#home)', cat: 'PORTAL', run: () => switchPortal('home') },
    { label: 'Portal 01: Citizen Mobile QR App (#citizen)', cat: 'PORTAL', run: () => switchPortal('citizen') },
    { label: 'Portal 02: Counter POS (#pos)', cat: 'PORTAL', run: () => switchPortal('pos') },
    { label: 'Portal 03: Kitchen Display, Waiter & Callboard (#kds)', cat: 'PORTAL', run: () => switchPortal('kds') },
    { label: 'Portal 04: Inventory, BOM & Auto-PO (#inventory)', cat: 'PORTAL', run: () => switchPortal('inventory') },
    { label: 'Portal 05: Finance, GST & Payroll (#finance)', cat: 'PORTAL', run: () => switchPortal('finance') },
    { label: 'Portal 06: Master Admin Command (#admin)', cat: 'PORTAL', run: () => switchPortal('admin') },
    { label: 'Toggle Light / Dark Theme', cat: 'ACTION', run: () => toggleTheme() },
    { label: 'Load Rich Demo Dataset', cat: 'ACTION', run: () => loadRichDemoData() }
  ];
  if (!q) return items;
  return items.filter((it) => it.label.toLowerCase().includes(q) || it.cat.toLowerCase().includes(q));
}

function renderCmdResults() {
  const box = document.getElementById('cmd-results');
  const inp = document.getElementById('cmd-input');
  clearNode(box);
  const matches = getCommandItems(inp.value);
  if (app.cmdSelectedIdx >= matches.length) app.cmdSelectedIdx = 0;
  matches.forEach((m, idx) => {
    const btn = el('button', `cmd-item ${idx === app.cmdSelectedIdx ? 'is-selected' : ''}`);
    btn.type = 'button';
    btn.appendChild(el('span', '', m.label));
    btn.appendChild(el('span', 'cmd-cat', m.cat));
    btn.addEventListener('click', () => { closeCommandPalette(); m.run(); });
    box.appendChild(btn);
  });
}

function openCommandPalette() {
  app.cmdOpen = true;
  app.cmdSelectedIdx = 0;
  document.getElementById('cmd-input').value = '';
  document.getElementById('cmd-backdrop').hidden = false;
  renderCmdResults();
  document.getElementById('cmd-input').focus();
}

function closeCommandPalette() {
  document.getElementById('cmd-backdrop').hidden = true;
  app.cmdOpen = false;
}

function toggleTheme() {
  const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  try { window.localStorage.setItem(THEME_KEY, next); } catch (err) { /* ignore */ }
}

function loadRichDemoData() {
  app.state = createSeedState(Date.now());
  app.citizenActiveTokenId = 'TK-108';
  app.posSelectedTokenId = 'TK-108';
  saveState();
  renderAll();
  showToast('Loaded full MESA. realistic demo dataset', 'cobalt');
}

// --------------------------------------------------------------------------
// 14. Initialization & Event Listeners
// --------------------------------------------------------------------------
function initApp() {
  try {
    const savedTheme = window.localStorage.getItem(THEME_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark') document.documentElement.setAttribute('data-theme', savedTheme);
  } catch (err) { /* keep dark */ }

  app.state = loadState();
  saveState();

  // Cross-tab Local Sync
  window.addEventListener('storage', (evt) => {
    if (evt.key === STORAGE_KEY) {
      app.state = loadState();
      renderAll();
    }
  });
  if (typeof window.BroadcastChannel === 'function') {
    try {
      app.syncChannel = new window.BroadcastChannel(SYNC_CHANNEL_NAME);
      app.syncChannel.onmessage = () => {
        app.state = loadState();
        renderAll();
      };
    } catch (err) { /* ignore */ }
  }

  // Isolated Top Bar
  document.getElementById('nav-home-link').addEventListener('click', (e) => { e.preventDefault(); switchPortal('home'); });
  document.getElementById('btn-back-hub').addEventListener('click', () => switchPortal('home'));
  document.getElementById('btn-theme-toggle').addEventListener('click', toggleTheme);
  document.getElementById('btn-command-palette').addEventListener('click', openCommandPalette);

  // Home CTAs
  document.getElementById('home-cta-citizen').addEventListener('click', () => switchPortal('citizen'));
  document.getElementById('home-cta-admin').addEventListener('click', () => switchPortal('admin'));

  // Citizen Portal Controls
  document.querySelectorAll('#citizen-frame-rail .rail-pill').forEach((b) => {
    b.addEventListener('click', () => {
      app.citizenFrame = b.dataset.citizenFrame;
      renderCitizenPortal();
      window.requestAnimationFrame(positionAllGliders);
    });
  });
  document.querySelectorAll('.citizen-tab-btn').forEach((b) => {
    b.addEventListener('click', () => {
      app.citizenScreen = b.dataset.citizenScreen;
      renderCitizenPortal();
    });
  });
  document.getElementById('btn-citizen-scan').addEventListener('click', () => {
    app.citizenScreen = 'menu';
    renderCitizenPortal();
    showToast(`Checked in at ${app.citizenTableId === 'Takeaway' ? 'Takeaway' : 'Table ' + app.citizenTableId}`, 'crimson');
  });
  document.getElementById('citizen-search').addEventListener('input', (e) => { app.citizenSearch = e.target.value; renderCitizenMenuScreen(); });
  document.getElementById('btn-citizen-veg').addEventListener('click', (e) => {
    app.citizenVegOnly = !app.citizenVegOnly;
    e.currentTarget.setAttribute('aria-pressed', app.citizenVegOnly ? 'true' : 'false');
    renderCitizenMenuScreen();
  });
  document.getElementById('btn-citizen-checkout').addEventListener('click', handleCitizenCheckout);
  const sheetBackdrop = document.getElementById('citizen-sheet-backdrop');
  if (sheetBackdrop) {
    sheetBackdrop.addEventListener('click', (e) => {
      if (e.target === sheetBackdrop) closeCitizenDishSheet();
    });
  }

  // POS Portal Controls
  document.querySelectorAll('#pos-mode-rail .rail-pill').forEach((b) => {
    b.addEventListener('click', () => { app.posTab = b.dataset.posTab; renderPosPortal(); window.requestAnimationFrame(positionAllGliders); });
  });
  const scanQrBtn = document.getElementById('btn-pos-scan-qr');
  if (scanQrBtn) scanQrBtn.addEventListener('click', openPosQrScannerModal);
  document.getElementById('pos-token-search').addEventListener('input', (e) => { app.posTokenSearch = e.target.value; renderPosPortal(); });
  document.getElementById('pos-table-trigger').addEventListener('click', () => {
    const pop = document.getElementById('pos-table-popover');
    const nextH = !pop.hidden;
    pop.hidden = nextH;
    document.getElementById('pos-table-trigger').setAttribute('aria-expanded', nextH ? 'false' : 'true');
  });
  document.getElementById('pos-dish-search').addEventListener('input', (e) => { app.posSearch = e.target.value; renderPosDishGrid(); });
  document.querySelectorAll('#pos-category-rail .rail-pill').forEach((b) => {
    b.addEventListener('click', () => {
      app.posCategory = b.dataset.posCat;
      document.querySelectorAll('#pos-category-rail .rail-pill').forEach((x) => x.classList.toggle('active', x === b));
      renderPosDishGrid();
      window.requestAnimationFrame(positionAllGliders);
    });
  });
  document.getElementById('btn-clear-cart').addEventListener('click', () => { app.posCart = []; renderPosDishGrid(); renderPosWalkinCart(); });
  document.getElementById('btn-apply-coupon').addEventListener('click', () => {
    const c = document.getElementById('pos-coupon-input').value.trim().toUpperCase();
    if (!c) { app.posCouponCode = ''; app.posCouponMsg = { text: '', type: '' }; }
    else if (c === 'FEST10') { app.posCouponCode = 'FEST10'; app.posCouponMsg = { text: 'FEST10 applied (10% off)', type: 'ok' }; }
    else if (c === 'STAFF15') { app.posCouponCode = 'STAFF15'; app.posCouponMsg = { text: 'STAFF15 applied (15% off)', type: 'ok' }; }
    else { app.posCouponCode = ''; app.posCouponMsg = { text: 'Invalid code. Try FEST10 or STAFF15.', type: 'err' }; }
    renderPosWalkinCart();
  });
  document.getElementById('btn-split-dec').addEventListener('click', () => { app.posSplitCount = Math.max(1, app.posSplitCount - 1); renderPosWalkinCart(); });
  document.getElementById('btn-split-inc').addEventListener('click', () => { app.posSplitCount = Math.min(20, app.posSplitCount + 1); renderPosWalkinCart(); });
  document.querySelectorAll('#pos-panel-walkin .pay-pill').forEach((b) => {
    b.addEventListener('click', () => {
      app.posPayMode = b.dataset.payMode;
      document.querySelectorAll('#pos-panel-walkin .pay-pill').forEach((x) => {
        x.classList.toggle('active', x === b);
        x.setAttribute('aria-checked', x === b ? 'true' : 'false');
      });
      renderPosWalkinCart();
    });
  });
  document.getElementById('btn-fire-kot').addEventListener('click', handleFireWalkInKot);
  document.getElementById('btn-preview-last-receipt').addEventListener('click', () => {
    const tok = app.state.tokens.find((t) => t.id === app.lastPaidTokenId) || app.state.tokens.find((t) => t.stage !== 'PENDING_PAYMENT');
    if (tok) openReceiptModal(tok, app.posSplitCount);
  });

  // KDS & Floor Portal Controls
  document.querySelectorAll('#kds-portal-rail .rail-pill').forEach((b) => {
    b.addEventListener('click', () => { app.kdsTab = b.dataset.kdsTab; renderKdsPortal(); window.requestAnimationFrame(positionAllGliders); });
  });
  document.querySelectorAll('#kds-station-rail .rail-pill').forEach((b) => {
    b.addEventListener('click', () => {
      app.kdsStationFilter = b.dataset.kdsStation;
      renderKdsPortal();
      window.requestAnimationFrame(positionAllGliders);
    });
  });
  document.getElementById('btn-kds-chime').addEventListener('click', (e) => {
    app.kdsChimeOn = !app.kdsChimeOn;
    e.currentTarget.textContent = `Audio Chime: ${app.kdsChimeOn ? 'ON' : 'OFF'}`;
    e.currentTarget.setAttribute('aria-pressed', app.kdsChimeOn ? 'true' : 'false');
    if (app.kdsChimeOn) playKdsChime();
  });
  document.getElementById('btn-kds-86').addEventListener('click', openKds86Modal);

  // Inventory Controls
  document.getElementById('btn-log-wastage').addEventListener('click', openWastageModal);
  document.getElementById('btn-auto-po').addEventListener('click', () => {
    const now = Date.now();
    const po = buildAutoPurchaseOrder(app.state.ingredients, `PO-${app.state.counters.poSeq}`, now);
    if (!po) return;
    app.state.purchaseOrders.push(po);
    app.state.counters.poSeq += 1;
    app.state.auditLog.unshift({ id: 'aud_' + now, ts: now, portal: 'INVENTORY', type: 'PO Generated', detail: `${po.id} created (${formatINR(po.totalCost)})` });
    saveState();
    renderAll();
    showToast(`Generated ${po.id}`, 'crimson');
  });
  document.getElementById('btn-add-ingredient').addEventListener('click', () => openIngredientDrawer(null));
  document.getElementById('pantry-search').addEventListener('input', (e) => { app.pantrySearch = e.target.value; renderPantryTableAndCards(); });
  document.querySelectorAll('#pantry-filter-rail .rail-pill').forEach((b) => {
    b.addEventListener('click', () => {
      app.pantryFilter = b.dataset.pantryFilter;
      document.querySelectorAll('#pantry-filter-rail .rail-pill').forEach((x) => x.classList.toggle('active', x === b));
      renderPantryTableAndCards();
      window.requestAnimationFrame(positionAllGliders);
    });
  });

  // Finance Controls
  document.getElementById('btn-finance-export').addEventListener('click', exportFullCsv);
  document.getElementById('sim-inflation').addEventListener('input', (e) => { app.simInflation = parseInt(e.target.value, 10) || 0; renderFinancePortal(); });
  document.getElementById('sim-discount').addEventListener('input', (e) => { app.simDiscount = parseInt(e.target.value, 10) || 0; renderFinancePortal(); });
  document.getElementById('btn-reset-whatif').addEventListener('click', () => {
    app.simInflation = 0; app.simDiscount = 0;
    document.getElementById('sim-inflation').value = '0';
    document.getElementById('sim-discount').value = '0';
    renderFinancePortal();
  });
  document.getElementById('btn-add-staff').addEventListener('click', openStaffDrawer);

  // Admin Controls
  document.getElementById('btn-admin-add-dish').addEventListener('click', () => openAdminDishDrawer(null));
  document.getElementById('admin-audit-search').addEventListener('input', (e) => { app.adminAuditSearch = e.target.value; renderAdminPortal(); });
  document.getElementById('btn-export-csv').addEventListener('click', exportFullCsv);
  document.getElementById('btn-print-master').addEventListener('click', () => {
    const pnl = computePnL(app.state);
    triggerPrint(`MESA. MASTER EXECUTIVE REPORT\n==============================\nGross Sales: ${formatINR(pnl.grossSales, 2)}\nRecipe COGS: -${formatINR(pnl.totalCogs, 2)}\nWastage Loss: -${formatINR(pnl.wastageLoss, 2)}\nPO Restocks: -${formatINR(pnl.poExpenses, 2)}\nPayroll: -${formatINR(pnl.shiftPayroll, 2)}\nNet Profit: ${formatINR(pnl.netProfit, 2)} (${pnl.netMarginPct}%)`);
  });
  document.getElementById('btn-load-demo').addEventListener('click', loadRichDemoData);
  document.getElementById('btn-reset-workspace').addEventListener('click', openResetConfirmModal);

  // Drawers, Modals & Keyboard
  document.getElementById('btn-close-drawer').addEventListener('click', closeDrawer);
  document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);
  document.getElementById('btn-close-modal').addEventListener('click', closeModal);
  document.getElementById('modal-backdrop').addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') closeModal(); });
  document.getElementById('cmd-backdrop').addEventListener('click', (e) => { if (e.target.id === 'cmd-backdrop') closeCommandPalette(); });
  document.getElementById('cmd-input').addEventListener('input', () => { app.cmdSelectedIdx = 0; renderCmdResults(); });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (app.cmdOpen) closeCommandPalette();
      else openCommandPalette();
    } else if (e.key === 'Escape') {
      closeCommandPalette(); closeDrawer(); closeModal(); closeCitizenDishSheet();
    } else if (app.cmdOpen) {
      const matches = getCommandItems(document.getElementById('cmd-input').value);
      if (e.key === 'ArrowDown') { e.preventDefault(); app.cmdSelectedIdx = (app.cmdSelectedIdx + 1) % Math.max(1, matches.length); renderCmdResults(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); app.cmdSelectedIdx = (app.cmdSelectedIdx - 1 + Math.max(1, matches.length)) % Math.max(1, matches.length); renderCmdResults(); }
      else if (e.key === 'Enter' && matches[app.cmdSelectedIdx]) { e.preventDefault(); closeCommandPalette(); matches[app.cmdSelectedIdx].run(); }
    }
  });

  window.addEventListener('hashchange', () => {
    const h = (window.location.hash || '').replace('#', '').trim();
    if (VALID_PORTALS.includes(h) && h !== app.activePortal) applyActivePortal(h, false);
  });

  window.setInterval(() => {
    if (app.activePortal === 'kds') renderKdsPortal();
  }, 1000);

  window.addEventListener('resize', () => window.requestAnimationFrame(positionAllGliders));

  const initHash = (window.location.hash || '').replace('#', '').trim();
  applyActivePortal(VALID_PORTALS.includes(initHash) ? initHash : 'home', true);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
  else initApp();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    createSeedState,
    getIngredientStatus,
    computeDishCogs,
    computeCartIngredientReserve,
    computeMaxServings,
    calculateOrderTotals,
    issueCitizenToken,
    confirmTokenPaymentAndFireKds,
    fireWalkInPosOrder,
    advanceTokenStage,
    logIngredientWastage,
    buildAutoPurchaseOrder,
    receivePurchaseOrder,
    computePnL,
    simulateWhatIf,
    classifyMenuMatrix,
    computeHourlySeries,
    computeDynamicPrepEta,
    computeInventoryAllocation,
    computeMarginAwareUpsells,
    matchesKdsStation,
    scoreAndSortKdsQueue,
    cancelPendingToken,
    computeProfitDiagnostics,
    generateSmartRecommendations,
    formatItemCount
  };
}
