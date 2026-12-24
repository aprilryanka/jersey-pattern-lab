// Promo Natal & Tahun Baru. Setelah `until` lewat, harga normal dan tampilan tanpa promo kembali sendiri.
import { DEMO } from './demo.js';

export const PROMO = { price: 99000, until: Date.parse('2027-01-10T23:59:59+07:00') };
export const promoOn = () => !DEMO && Date.now() <= PROMO.until;
