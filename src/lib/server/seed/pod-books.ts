import type { Product } from "@/lib/types";

/** Print on Demand Books — rates from the onlineprintingz pricing sheet (Page Slabs, Binding, Lamination). */
export const POD_BOOKS: Product = {
  "slug": "print-on-demand-books",
  "name": "Print on Demand Books",
  "category": "books",
  "tagline": "Self-publish your book in any binding — from a single copy",
  "description": "",
  "hsn": "4901",
  "gstRate": 18,
  "moq": 1,
  "qtyPresets": [
    1,
    5,
    10,
    25,
    50,
    100
  ],
  "dispatchDays": "4–6 working days",
  "weightPerUnitG": 350,
  "art": "book",
  "featured": true,
  "notePrompt": "Anything we should know? e.g. which pages are colour, cover file name",
  "options": [
    {
      "id": "size",
      "label": "Book size",
      "choices": [
        {
          "id": "a5",
          "label": "A5",
          "hint": "5.5 × 8.5 in"
        },
        {
          "id": "a4",
          "label": "A4",
          "hint": "8.5 × 11 in"
        },
        {
          "id": "b5",
          "label": "B5",
          "hint": "6.93 × 9.64 in"
        },
        {
          "id": "6x9",
          "label": "US Trade",
          "hint": "6 × 9 in"
        },
        {
          "id": "b6",
          "label": "B6",
          "hint": "4.82 × 6.93 in"
        }
      ]
    },
    {
      "id": "paper",
      "label": "Inner paper",
      "choices": [
        {
          "id": "natural70",
          "label": "70 GSM Natural Shade"
        },
        {
          "id": "white70",
          "label": "70 GSM White"
        }
      ]
    },
    {
      "id": "binding",
      "label": "Binding",
      "choices": [
        {
          "id": "perfect",
          "label": "Perfect binding (paperback)"
        },
        {
          "id": "soft",
          "label": "Soft binding"
        },
        {
          "id": "spiral",
          "label": "Spiral binding"
        },
        {
          "id": "wireo",
          "label": "Wire-O binding"
        },
        {
          "id": "hardcase",
          "label": "Hard case binding"
        },
        {
          "id": "rexin",
          "label": "Rexin binding"
        }
      ]
    },
    {
      "id": "lamination",
      "label": "Cover finish",
      "choices": [
        {
          "id": "gloss",
          "label": "300 GSM, gloss lamination"
        },
        {
          "id": "matt",
          "label": "300 GSM, matt lamination"
        }
      ]
    }
  ],
  "defaults": {
    "size": "a5",
    "paper": "natural70",
    "binding": "perfect",
    "lamination": "matt"
  },
  "pricing": {
    "model": "book",
    "minPages": 1,
    "maxPages": 2000,
    "mixedColor": true,
    "bwRates": {
      "a5": [
        {
          "minPages": 1,
          "maxPages": 500,
          "rate": 0.35
        },
        {
          "minPages": 501,
          "maxPages": 1000,
          "rate": 0.42
        },
        {
          "minPages": 1001,
          "maxPages": 2000,
          "rate": 0.4
        }
      ],
      "a4": [
        {
          "minPages": 1,
          "maxPages": 500,
          "rate": 0.7
        },
        {
          "minPages": 501,
          "maxPages": 1000,
          "rate": 0.76
        },
        {
          "minPages": 1001,
          "maxPages": 2000,
          "rate": 0.75
        }
      ],
      "b5": [
        {
          "minPages": 1,
          "maxPages": 500,
          "rate": 0.45
        },
        {
          "minPages": 501,
          "maxPages": 1000,
          "rate": 0.52
        },
        {
          "minPages": 1001,
          "maxPages": 2000,
          "rate": 0.5
        }
      ],
      "6x9": [
        {
          "minPages": 1,
          "maxPages": 500,
          "rate": 0.45
        },
        {
          "minPages": 501,
          "maxPages": 1000,
          "rate": 0.52
        },
        {
          "minPages": 1001,
          "maxPages": 2000,
          "rate": 0.5
        }
      ],
      "b6": [
        {
          "minPages": 1,
          "maxPages": 500,
          "rate": 0.25
        },
        {
          "minPages": 501,
          "maxPages": 1000,
          "rate": 0.32
        },
        {
          "minPages": 1001,
          "maxPages": 2000,
          "rate": 0.3
        }
      ]
    },
    "colorAddon": {
      "a5": 5.0,
      "a4": 10.0,
      "b5": 10.0,
      "6x9": 10.0,
      "b6": 5.0
    },
    "paperAddon": {
      "natural70": 0,
      "white70": 0
    },
    "binding": {
      "a5": {
        "perfect": 0,
        "spiral": 20,
        "wireo": 50,
        "soft": 20,
        "hardcase": 225,
        "rexin": 275
      },
      "a4": {
        "perfect": 0,
        "spiral": 35,
        "wireo": 70,
        "soft": 25,
        "hardcase": 250,
        "rexin": 300
      },
      "b5": {
        "perfect": 0,
        "spiral": 35,
        "wireo": 70,
        "soft": 25,
        "hardcase": 250,
        "rexin": 300
      },
      "6x9": {
        "perfect": 0,
        "spiral": 35,
        "wireo": 70,
        "soft": 25,
        "hardcase": 250,
        "rexin": 300
      },
      "b6": {
        "perfect": 0,
        "spiral": 20,
        "wireo": 50,
        "soft": 20,
        "hardcase": 225,
        "rexin": 275
      }
    },
    "bindingTiers": {
      "a5": {
        "perfect": [
          {
            "minQty": 1,
            "price": 0
          }
        ],
        "spiral": [
          {
            "minQty": 1,
            "price": 20
          }
        ],
        "wireo": [
          {
            "minQty": 1,
            "price": 50
          }
        ],
        "soft": [
          {
            "minQty": 1,
            "price": 20
          },
          {
            "minQty": 11,
            "price": 20
          }
        ],
        "hardcase": [
          {
            "minQty": 1,
            "price": 225
          },
          {
            "minQty": 11,
            "price": 175
          }
        ],
        "rexin": [
          {
            "minQty": 1,
            "price": 275
          },
          {
            "minQty": 11,
            "price": 225
          }
        ]
      },
      "a4": {
        "perfect": [
          {
            "minQty": 1,
            "price": 0
          }
        ],
        "spiral": [
          {
            "minQty": 1,
            "price": 35
          }
        ],
        "wireo": [
          {
            "minQty": 1,
            "price": 70
          }
        ],
        "soft": [
          {
            "minQty": 1,
            "price": 25
          },
          {
            "minQty": 11,
            "price": 25
          }
        ],
        "hardcase": [
          {
            "minQty": 1,
            "price": 250
          },
          {
            "minQty": 11,
            "price": 200
          }
        ],
        "rexin": [
          {
            "minQty": 1,
            "price": 300
          },
          {
            "minQty": 11,
            "price": 250
          }
        ]
      },
      "b5": {
        "perfect": [
          {
            "minQty": 1,
            "price": 0
          }
        ],
        "spiral": [
          {
            "minQty": 1,
            "price": 35
          }
        ],
        "wireo": [
          {
            "minQty": 1,
            "price": 70
          }
        ],
        "soft": [
          {
            "minQty": 1,
            "price": 25
          },
          {
            "minQty": 11,
            "price": 25
          }
        ],
        "hardcase": [
          {
            "minQty": 1,
            "price": 250
          },
          {
            "minQty": 11,
            "price": 200
          }
        ],
        "rexin": [
          {
            "minQty": 1,
            "price": 300
          },
          {
            "minQty": 11,
            "price": 250
          }
        ]
      },
      "6x9": {
        "perfect": [
          {
            "minQty": 1,
            "price": 0
          }
        ],
        "spiral": [
          {
            "minQty": 1,
            "price": 35
          }
        ],
        "wireo": [
          {
            "minQty": 1,
            "price": 70
          }
        ],
        "soft": [
          {
            "minQty": 1,
            "price": 25
          },
          {
            "minQty": 11,
            "price": 25
          }
        ],
        "hardcase": [
          {
            "minQty": 1,
            "price": 250
          },
          {
            "minQty": 11,
            "price": 200
          }
        ],
        "rexin": [
          {
            "minQty": 1,
            "price": 300
          },
          {
            "minQty": 11,
            "price": 250
          }
        ]
      },
      "b6": {
        "perfect": [
          {
            "minQty": 1,
            "price": 0
          }
        ],
        "spiral": [
          {
            "minQty": 1,
            "price": 20
          }
        ],
        "wireo": [
          {
            "minQty": 1,
            "price": 50
          }
        ],
        "soft": [
          {
            "minQty": 1,
            "price": 20
          },
          {
            "minQty": 11,
            "price": 20
          }
        ],
        "hardcase": [
          {
            "minQty": 1,
            "price": 225
          },
          {
            "minQty": 11,
            "price": 175
          }
        ],
        "rexin": [
          {
            "minQty": 1,
            "price": 275
          },
          {
            "minQty": 11,
            "price": 225
          }
        ]
      }
    },
    "lamination": {
      "a5": {
        "gloss": [
          {
            "minQty": 1,
            "price": 40
          },
          {
            "minQty": 2,
            "price": 28
          },
          {
            "minQty": 3,
            "price": 34
          },
          {
            "minQty": 4,
            "price": 28
          },
          {
            "minQty": 5,
            "price": 30
          },
          {
            "minQty": 6,
            "price": 25
          }
        ],
        "matt": [
          {
            "minQty": 1,
            "price": 40
          },
          {
            "minQty": 2,
            "price": 28
          },
          {
            "minQty": 3,
            "price": 34
          },
          {
            "minQty": 4,
            "price": 28
          },
          {
            "minQty": 5,
            "price": 30
          },
          {
            "minQty": 6,
            "price": 25
          }
        ]
      },
      "a4": {
        "gloss": [
          {
            "minQty": 1,
            "price": 42
          },
          {
            "minQty": 10,
            "price": 40
          },
          {
            "minQty": 100,
            "price": 34
          }
        ],
        "matt": [
          {
            "minQty": 1,
            "price": 42
          },
          {
            "minQty": 10,
            "price": 40
          },
          {
            "minQty": 100,
            "price": 34
          }
        ]
      },
      "b5": {
        "gloss": [
          {
            "minQty": 1,
            "price": 42
          },
          {
            "minQty": 10,
            "price": 40
          },
          {
            "minQty": 100,
            "price": 34
          }
        ],
        "matt": [
          {
            "minQty": 1,
            "price": 42
          },
          {
            "minQty": 10,
            "price": 40
          },
          {
            "minQty": 100,
            "price": 34
          }
        ]
      },
      "6x9": {
        "gloss": [
          {
            "minQty": 1,
            "price": 42
          },
          {
            "minQty": 10,
            "price": 40
          },
          {
            "minQty": 100,
            "price": 34
          }
        ],
        "matt": [
          {
            "minQty": 1,
            "price": 42
          },
          {
            "minQty": 10,
            "price": 40
          },
          {
            "minQty": 100,
            "price": 34
          }
        ]
      },
      "b6": {
        "gloss": [
          {
            "minQty": 1,
            "price": 40
          },
          {
            "minQty": 2,
            "price": 28
          },
          {
            "minQty": 3,
            "price": 34
          },
          {
            "minQty": 4,
            "price": 28
          },
          {
            "minQty": 5,
            "price": 30
          },
          {
            "minQty": 6,
            "price": 25
          }
        ],
        "matt": [
          {
            "minQty": 1,
            "price": 40
          },
          {
            "minQty": 2,
            "price": 28
          },
          {
            "minQty": 3,
            "price": 34
          },
          {
            "minQty": 4,
            "price": 28
          },
          {
            "minQty": 5,
            "price": 30
          },
          {
            "minQty": 6,
            "price": 25
          }
        ]
      }
    },
    "copyTiers": [
      {
        "minQty": 1,
        "multiplier": 1
      }
    ]
  }
} as Product;
