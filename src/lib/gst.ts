// GST split: buyer in the same state as the business => CGST + SGST, otherwise IGST.
// The business state comes from admin Settings (it must match the state code in the GSTIN).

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

/** GSTIN's first two digits → state code. */
export const GST_STATE_CODES: Record<string, string> = {
  "35": "AN", "37": "AP", "12": "AR", "18": "AS", "10": "BR", "04": "CH", "22": "CT", "07": "DL", "26": "DN",
  "30": "GA", "24": "GJ", "02": "HP", "06": "HR", "20": "JH", "01": "JK", "29": "KA", "32": "KL", "38": "LA",
  "31": "LD", "27": "MH", "17": "ML", "14": "MN", "23": "MP", "15": "MZ", "13": "NL", "21": "OR", "03": "PB",
  "34": "PY", "08": "RJ", "11": "SK", "36": "TG", "33": "TN", "16": "TR", "09": "UP", "05": "UT", "19": "WB",
};

export const DEFAULT_STORE_STATE = "WB";

export type TaxLine = { label: string; amount: number };

export function gstFor(taxable: number, ratePct: number, buyerState: string | undefined, storeState: string): TaxLine[] {
  const r = (n: number) => Math.round(n * 100) / 100;
  if (!buyerState || buyerState === storeState) {
    const half = r((taxable * ratePct) / 200);
    return [
      { label: `CGST ${ratePct / 2}%`, amount: half },
      { label: `SGST ${ratePct / 2}%`, amount: half },
    ];
  }
  return [{ label: `IGST ${ratePct}%`, amount: r((taxable * ratePct) / 100) }];
}

export const shippingFor = (subtotal: number, cfg: { freeShippingAbove: number; flatShipping: number }) =>
  subtotal === 0 || subtotal >= cfg.freeShippingAbove ? 0 : cfg.flatShipping;
