/** Official pages behind the rules our guides discuss, matched by the names used in the text. */
const SOURCES: { match: RegExp; name: string; url: string }[] = [
  { match: /\bFSSAI\b/, name: "Food Safety and Standards Authority of India (FSSAI)", url: "https://www.fssai.gov.in/" },
  { match: /Legal Metrology/, name: "Legal Metrology, Department of Consumer Affairs (India)", url: "https://consumeraffairs.nic.in/organisation-and-units/division/legal-metrology/overview" },
  { match: /\bCPCB\b|\bEPR\b[^.]*India|Plastic Waste Management Rules/, name: "Central Pollution Control Board: EPR portal for plastic packaging (India)", url: "https://eprplastic.cpcb.gov.in/" },
  { match: /\bCDSCO\b/, name: "Central Drugs Standard Control Organisation (India)", url: "https://cdsco.gov.in/" },
  { match: /\bBIS\b|Bureau of Indian Standards/, name: "Bureau of Indian Standards", url: "https://www.bis.gov.in/" },
  { match: /\bDGFT\b/, name: "Directorate General of Foreign Trade (India)", url: "https://www.dgft.gov.in/" },
  { match: /\bPPWR\b|2025\/40/, name: "Regulation (EU) 2025/40 on packaging and packaging waste", url: "https://eur-lex.europa.eu/eli/reg/2025/40/oj" },
  { match: /1169\/2011/, name: "Regulation (EU) No 1169/2011 on food information to consumers", url: "https://eur-lex.europa.eu/eli/reg/2011/1169/oj" },
  { match: /1223\/2009/, name: "Regulation (EC) No 1223/2009 on cosmetic products", url: "https://eur-lex.europa.eu/eli/reg/2009/1223/oj" },
  { match: /\bGPSR\b|2023\/988/, name: "Regulation (EU) 2023/988 on general product safety", url: "https://eur-lex.europa.eu/eli/reg/2023/988/oj" },
  { match: /\bGS1\b/, name: "GS1, the barcode standards body", url: "https://www.gs1.org/" },
];

export const officialSources = (text: string) => SOURCES.filter((s) => s.match.test(text)).map(({ name, url }) => ({ name, url }));
