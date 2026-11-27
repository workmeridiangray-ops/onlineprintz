// GST split: same state as the store => CGST + SGST, otherwise IGST.
// STORE_STATE must match the state code in the business GSTIN (first two digits map to a state).

export const INDIAN_STATES: { code: string; name: string }[] = [
  ["AN", "Andaman & Nicobar"], ["AP", "Andhra Pradesh"], ["AR", "Arunachal Pradesh"], ["AS", "Assam"],
  ["BR", "Bihar"], ["CH", "Chandigarh"], ["CT", "Chhattisgarh"], ["DL", "Delhi"], ["DN", "Dadra & Nagar Haveli and Daman & Diu"],
  ["GA", "Goa"], ["GJ", "Gujarat"], ["HP", "Himachal Pradesh"], ["HR", "Haryana"], ["JH", "Jharkhand"],
  ["JK", "Jammu & Kashmir"], ["KA", "Karnataka"], ["KL", "Kerala"], ["LA", "Ladakh"], ["LD", "Lakshadweep"],
  ["MH", "Maharashtra"], ["ML", "Meghalaya"], ["MN", "Manipur"], ["MP", "Madhya Pradesh"], ["MZ", "Mizoram"],
  ["NL", "Nagaland"], ["OR", "Odisha"], ["PB", "Punjab"], ["PY", "Puducherry"], ["RJ", "Rajasthan"],
  ["SK", "Sikkim"], ["TG", "Telangana"], ["TN", "Tamil Nadu"], ["TR", "Tripura"], ["UP", "Uttar Pradesh"],
  ["UT", "Uttarakhand"], ["WB", "West Bengal"],
].map(([code, name]) => ({ code, name }));

export const STORE_STATE = process.env.NEXT_PUBLIC_STORE_STATE || "MH";

export type TaxLine = { label: string; amount: number };

export function gstFor(taxable: number, ratePct: number, buyerState: string | undefined): TaxLine[] {
  const r = (n: number) => Math.round(n * 100) / 100;
  if (!buyerState || buyerState === STORE_STATE) {
    const half = r((taxable * ratePct) / 200);
    return [
      { label: `CGST ${ratePct / 2}%`, amount: half },
      { label: `SGST ${ratePct / 2}%`, amount: half },
    ];
  }
  return [{ label: `IGST ${ratePct}%`, amount: r((taxable * ratePct) / 100) }];
}

export const FREE_SHIPPING_ABOVE = 999;
export const FLAT_SHIPPING = 79;
export const shippingFor = (subtotal: number) => (subtotal >= FREE_SHIPPING_ABOVE || subtotal === 0 ? 0 : FLAT_SHIPPING);
