// What each ring in the catalogue looks like, in the Ring Style Finder's own
// terms, so the result page can suggest the closest pieces. The catalogue has
// no structured setting data, so these were read from the product photos
// (2026-12-02). A product that is not listed here is simply not suggested:
// add new rings by their product slug. Values match the option ids in
// app/lib/ring-guide.js; the ring type comes from the product's collection.
export const RING_GUIDE_PRODUCT_TAGS = {
  "sr-0102-sg": { shape: "pear", prong: "four-round", shank: "plain" }, // SR 0102 SG
  "sr-0103-sg": { shape: "marquise", style: "solitaire", prong: "v-prong", shank: "pave" }, // SR 0103 SG
  "sr-0116": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0116 WS
  "sr-0100-mwb": { shape: "marquise", setting: "bezel", coverage: "full" }, // SR 0100 MWB
  "sr-0092-ws": { shape: "marquise", style: "solitaire", prong: "v-prong", shank: "pave" }, // SR 0092 WS
  "sr-0088-sg": { shape: "round", setting: "pave", coverage: "half" }, // SR 0088 SG
  "sr-0049-ws": { shape: "marquise", style: "solitaire", prong: "v-prong", shank: "pave" }, // SR 0049 WS
  "sr-0040": { shape: "round", style: "three-stone", prong: "four-round", shank: "pave" }, // SR 0040 WS
  "sr-0034-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0034 WB
  "sr-0034-ws": { shape: "pear", style: "solitaire", prong: "v-prong", shank: "pave" }, // SR 0034 WS
  "sr-0034": { shape: "pear", style: "solitaire", prong: "v-prong", shank: "pave" }, // SR 0034
  "sr-0031-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0031 ER
  "sr0033wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0033 WB
  "sr0033er": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR0033ER
  "sr0033ws": { shape: "round", style: "halo", prong: "four-round", shank: "pave" }, // SR0033WS
  "sr-0031": { shape: "round", setting: "pave", coverage: "half" }, // SR 0031 WB
  "sr-0031-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0031 WS
  "sr-0109-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0109 WS
  "sr-0040-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0040 ER
  "sr-0048-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0048 WS
  "sr-0104-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0104 WS
  "sr-0087-ws": { shape: "round", style: "halo", prong: "four-round", shank: "pave" }, // SR 0087 WS
  "sr-0050-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0050 ER
  "sr-0087-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0087 WB
  "sr-0082-er": { shape: "round", style: "cluster", shank: "split" }, // SR 0082 ER
  "sr-0051-ws": { shape: "pear", style: "halo", shank: "pave" }, // SR 0051 WS
  "sr-0119": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0119
  "sr-0112-sg": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0112 SG
  "sr-0113-er": { shape: "marquise", style: "solitaire", prong: "v-prong", shank: "plain" }, // SR 0113 ER
  "sr-0085-sg": { shape: "round", style: "three-stone", prong: "four-round", shank: "twist" }, // SR 0085 SG
  "sr-0097-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0097 WB
  "sr-0087-er": { shape: "round", style: "halo", shank: "pave" }, // SR 0087 ER
  "sr-0017": { shape: "round", style: "solitaire", prong: "six-round", shank: "plain" }, // SR 0017
  "sr-0113-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0113 WB
  "sr-0015-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0015 ER
  "sr-0107-wb": { shape: "marquise", setting: "shared-prong", coverage: "half" }, // SR 0107 WB
  "sr-0064-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0064 WB
  "sr-0099-wb": { shape: "marquise", setting: "bezel", coverage: "full" }, // SR 0099 WB
  "sr-0096-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0096 WB
  "sr-0061-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0061 WB
  "sr-0104-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0104 ER
  "sr-0104-wb": { shape: "round", setting: "bezel", coverage: "full" }, // SR 0104 WB
  "sr-0015-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0015 WB
  "sr-0066-wb": { shape: "round", setting: "shared-prong", coverage: "half" }, // SR 0066 WB
  "sr-0051-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0051 WB
  "sr-0084-er": { shape: "pear", style: "solitaire", prong: "v-prong", shank: "plain" }, // SR 0084 ER
  "sr-0113-ws": { shape: "marquise", style: "solitaire", prong: "v-prong", shank: "plain" }, // SR 0113 WS
  "sr-0061-er": { shape: "round", style: "halo", prong: "four-round", shank: "pave" }, // SR 0061 ER
  "sr-0049-wb": { shape: "round", setting: "channel", coverage: "half" }, // SR 0049 WB
  "sr-0098-er": { shape: "marquise", style: "solitaire", prong: "v-prong", shank: "split" }, // SR 0098 ER
  "sr-0108-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0108 WS
  "sr-0049-er": { shape: "marquise", style: "solitaire", prong: "v-prong", shank: "pave" }, // SR 0049 ER
  "sr-0055-sg": { shape: "pear", style: "cluster", shank: "plain" }, // SR 0055 SG
  "sr0028": { shape: "cushion", style: "cluster", shank: "plain" }, // SR0028
  "sr-0001-sg": { shape: "oval", style: "cluster", shank: "plain" }, // SR 0001 SG
  "sr-0092-wb": { shape: "round", setting: "shared-prong", coverage: "half" }, // SR 0092 WB
  "sr-0101-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0101 ER
  "sr-0108-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0108 ER
  "sr-0101-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0101 WS
  "sr-0073": { shape: "round", style: "solitaire", prong: "double", shank: "plain" }, // SR 0073
  "sr-0101-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0101 WB
  "sr-0086-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0086 WB
  "sr-0071": { shape: "round", style: "solitaire", prong: "six-round", shank: "plain" }, // SR 0071
  "sr-0072": { shape: "round", style: "solitaire", prong: "six-round", shank: "plain" }, // SR 0072
  "sr-0095": { shape: "emerald", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0095
  "sr-0058": { shape: "oval", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0058 ER
  "sr-0068-wb": { shape: "round", setting: "shared-prong", coverage: "half" }, // SR 0068 WB
  "sr-0083-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0083 WB
  "sr-0124-mwb": { shape: "round", setting: "channel", coverage: "half" }, // SR 0124 MWB
  "sr-0065-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0065 WB
  "sr-0105-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0105 WB
  "sr-0108-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0108 WB
  "sr-0074": { shape: "round", style: "solitaire", prong: "four-round", shank: "plain" }, // SR 0074
  "sr-0122-sg": { shape: "pear", prong: "four-round", shank: "pave" }, // SR 0122 SG
  "sr-0125-wb": { shape: "round", setting: "channel", coverage: "half" }, // SR 0125 WB
  "sr-0083-ws": { shape: "oval", style: "halo", shank: "pave" }, // SR 0083 WS
  "sr-0121-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0121 WS
  "sr-0093-wb": { shape: "marquise", setting: "shared-prong", coverage: "half" }, // SR 0093 WB
  "sr-0092-er": { shape: "marquise", style: "solitaire", prong: "v-prong", shank: "pave" }, // SR 0092 ER
  "sr-0081-er": { shape: "emerald", style: "solitaire", prong: "four-round", shank: "plain" }, // SR 0081 ER
  "sr-0052-ws": { shape: "cushion", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0052 WS
  "sr-0083-er": { shape: "oval", style: "halo", shank: "pave" }, // SR 0083 ER
  "sr-0106-er": { shape: "oval", style: "three-stone", prong: "four-round", shank: "pave" }, // SR 0106 ER
  "sr-0014": { shape: "oval", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0014 ER
  "sr-0121-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0121 ER
  "sr-0045-sg": { shape: "heart", style: "cluster", shank: "plain" }, // SR 0045 SG
  "sr-0078-sg": { shape: "round", style: "cluster", shank: "split" }, // SR 0078 SG
  "sr-0051-er": { shape: "pear", style: "halo", shank: "pave" }, // SR 0051 ER
  "sr-0070": { shape: "round", style: "solitaire", prong: "four-round", shank: "plain" }, // SR 0070
  "sr-0063-wb": { shape: "round", setting: "pave", coverage: "full" }, // SR 0063 WB
  "sr-0106-wb": { shape: "round", setting: "bezel", coverage: "half" }, // SR 0106 WB
  "sr-0050-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0050 WS
  "sr-0120-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0120 ER
  "sr-0053-wb": { shape: "round", setting: "shared-prong", coverage: "half" }, // SR 0053 WB
  "sr-0093-er": { shape: "round", style: "three-stone", prong: "four-round", shank: "plain" }, // SR 0093 ER
  "sr-0053-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0053 WS
  "sr-0114-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0114 WS
  "sr-0093-ws": { shape: "round", style: "three-stone", prong: "four-round", shank: "plain" }, // SR 0093 WS
  "sr-0086-ws": { shape: "oval", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0086 WS
  "sr-0120-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0120 WB
  "sr-0060-er": { shape: "oval", style: "halo", shank: "pave" }, // SR 0060 ER
  "sr-0060-ws": { shape: "oval", style: "halo", shank: "pave" }, // SR 0060 WS
  "sr-0053-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0053 ER
  "sr-0062-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0062 ER
  "sr-0062-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0062 WS
  "sr-0061-ws": { shape: "round", style: "halo", shank: "pave" }, // SR 0061 WS
  "sr-0015-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0015 WS
  "sr-0080-er": { shape: "emerald", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0080 ER
  "sr-0019-sg": { shape: "round", style: "cluster", shank: "split" }, // SR 0019 SG
  "sr-0062-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0062 WB
  "sr-0042-sg": { shape: "princess", style: "cluster", shank: "plain" }, // SR 0042 SG
  "sr-00114-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 00114 WB
  "sr-0040-wb": { shape: "round", setting: "shared-prong", coverage: "half" }, // SR 0040 WB
  "sr-0039-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0039 ER
  "sr-0038-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0038 WB
  "sr-0038-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0038 ER
  "sr-0114-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0114 ER
  "sr-0060-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0060 WB
  "sr-0109wb": { shape: "round", setting: "shared-prong", coverage: "half" }, // SR 0109WB
  "sr-0048-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0048 ER
  "sr-0039-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0039 WB
  "sr-0109": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0109 ER
  "sr-0050-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0050 WB
  "sr-0048-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0048 WB
  "sr-0023-wb": { shape: "round", setting: "bezel", coverage: "half" }, // SR 0023 WB
  "sr-0039-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0039 WS
  "sr-0086-er": { shape: "oval", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0086 ER
  "sr-0052-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0052 WB
  "sr-0069-wb": { shape: "round", setting: "shared-prong", coverage: "half" }, // SR 0069 WB
  "sr-0111-wb": { shape: "oval", setting: "shared-prong", coverage: "half" }, // SR 0111 WB
  "sr-0116-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "plain" }, // SR 0116 ER
  "sr-0024": { shape: "marquise", setting: "shared-prong", coverage: "half" }, // SR 0024
  "sr-0038-ws": { shape: "round", style: "three-stone", prong: "four-round", shank: "pave" }, // SR 0038 WS
  "sr-0041-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0041 WB
  "sr-0067-wb": { shape: "round", setting: "shared-prong", coverage: "half" }, // SR 0067 WB
  "sr-0079-er": { shape: "emerald", style: "solitaire", prong: "four-round", shank: "plain" }, // SR 0079 ER
  "sr-0095-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0095 WB
  "sr-0106-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0106 WS
  "sr-0058-wb": { shape: "round", setting: "bezel", coverage: "half" }, // SR 0058 WB
  "sr-0121-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0121 WB
  "sr-0120-ws": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" }, // SR 0120 WS
  "sr-0110-er": { shape: "cushion", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0110 ER
  "sr-0052-er": { shape: "princess", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0052 ER
  "sr-0095-er": { shape: "emerald", style: "solitaire", prong: "four-round", shank: "pave" }, // SR 0095 ER
  "sr-0118-er": { shape: "pear", style: "solitaire", prong: "v-prong", shank: "pave" }, // SR 0118 ER
  "sr-0004-wb": { shape: "oval", setting: "bezel", coverage: "half" }, // SR 0004 WB
  "sr-0116-wb": { shape: "round", setting: "channel", coverage: "half" }, // SR 0116 WB
  "sr-0025-wb": { shape: "round", setting: "pave", coverage: "half" }, // SR 0025 WB
  "sr-0115-er": { shape: "round", style: "solitaire", prong: "four-round", shank: "twist" } // SR 0115 ER
};
