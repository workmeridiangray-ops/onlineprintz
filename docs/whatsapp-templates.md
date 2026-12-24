# WhatsApp order update templates

In Meta Business Manager, open **WhatsApp Manager > Message templates** and create these seven.
Category: **Utility**. Language: **English** (`en`). The names must match exactly.

Every template also has one button: **Visit website**, text `Track order`, URL type **Dynamic**,
URL `https://onlineprintz.com/track/{{1}}`. Sample value: `OPZ-A1B2C3XYZ?t=sample`.

| Name | Body |
| --- | --- |
| `opz_order_confirmed` | Hi {{1}}, we've received your payment for order {{2}}. We'll check your artwork before printing. |
| `opz_artwork_needed` | Hi {{1}}, order {{2}} needs a new file for {{3}}. What to fix: {{4}}. Please upload it from your order page. |
| `opz_order_printing` | Hi {{1}}, your artwork is approved and order {{2}} is now being printed. |
| `opz_order_dispatched` | Hi {{1}}, order {{2}} has shipped with {{3}}. Tracking number: {{4}}. Follow it from your order page. |
| `opz_order_delivered` | Hi {{1}}, order {{2}} has been delivered. If anything isn't right with the print, reply here within 7 days. |
| `opz_order_cancelled` | Hi {{1}}, order {{2}} has been cancelled. Open your order page for details. |
| `opz_order_refunded` | Hi {{1}}, we've refunded {{3}} for order {{2}}. It usually reaches your account in 5 to 7 working days. |

Once they're approved, set `WHATSAPP_TOKEN` (a permanent system-user token) and `WHATSAPP_PHONE_NUMBER_ID`, then restart the app.
Messages go only to customers who tick "Send me order updates on WhatsApp". If one fails, it is noted on the order for staff.
