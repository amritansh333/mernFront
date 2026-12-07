export type ProductOptionType = "category" | "subcategory" | "brand" | "product";

export interface ProductOption {
  name: string;
  type: ProductOptionType;
  children?: ProductOption[];
}

export const PRODUCT_OPTIONS: ProductOption[] = [
  {
    name: "Thermoplastics Semi-Finished Products",
    type: "category",
    children: [
      {
        name: "Sheets & Blocks",
        type: "subcategory",
        children: [
          {
            name: "Polyrib V",
            type: "brand",
            children: [
              {
                name: "POLYRIB-V005",
                type: "product",
              },
              {
                name: "POLYRIB-V030",
                type: "product",
              },
              {
                name: "POLYRIB-L-V",
                type: "product",
              },
              {
                name: "POLYRIB-V SUPERSLIDE",
                type: "product",
              },
              {
                name: "POLYRIB-V-AS",
                type: "product",
              },
              {
                name: "POLYRIB-V-FR",
                type: "product",
              },
              {
                name: "POLYRIB-V FG",
                type: "product",
              },
              {
                name: "POLYRIB-C",
                type: "product",
              },
            ],
          },
          {
            name: "PCClear",
            type: "brand",
            children: [
              {
                name: "PCClear Light",
                type: "product",
              },
              {
                name: "PCClear UV Light",
                type: "product",
              },
              {
                name: "PCClear Glaze",
                type: "product",
              },
              {
                name: "PCClear Glaze UV",
                type: "product",
              },
              {
                name: "PCClear Glaze Diamond",
                type: "product",
              },
              {
                name: "PCClear RIB",
                type: "product",
              },
              {
                name: "PCClear OPAL",
                type: "product",
              },
            ],
          },
          {
            name: "Polyrib P",
            type: "brand",
            children: [
              {
                name: "Polyrib PPX-260",
                type: "product",
              },
              {
                name: "Polyrib PPX-259",
                type: "product",
              },
              {
                name: "Polyrib HGX",
                type: "product",
              },
              {
                name: "Polyrib P Hitech",
                type: "product",
              },
              {
                name: "Polyrib Hitech GL",
                type: "product",
              },
              {
                name: "Polyrib PGX-266 GL",
                type: "product",
              },
              {
                name: "Polyrib Ripla HIH",
                type: "product",
              },
              {
                name: "Polyrib Ripla HIK",
                type: "product",
              },
              {
                name: "Polyrib Ripla Hitech",
                type: "product",
              },
              {
                name: "Polyrib P PPH CED",
                type: "product",
              },
              {
                name: "Polyrib PPX AS",
                type: "product",
              },
              {
                name: "Polyrib PPC CED",
                type: "product",
              },
            ],
          },
          {
            name: "Polyrib H",
            type: "brand",
            children: [
              {
                name: "POLYRIB H EXT",
                type: "product",
              },
              {
                name: "POLYRIB L-V001",
                type: "product",
              },
              {
                name: "POLYRIB H Play EMB UV",
                type: "product",
              },
              {
                name: "POLYRIB LD",
                type: "product",
              },
              {
                name: "POLYRIB HGX-267 EXT",
                type: "product",
              },
              {
                name: "POLYRIB H Cutrite EMB",
                type: "product",
              },
              {
                name: "POLYRIB H CED",
                type: "product",
              },
            ],
          },
          {
            name: "Hitech",
            type: "brand",
            children: [
              {
                name: "Polyrib P Hitech",
                type: "product",
              },
              {
                name: "Polyrib Ripla Hitech",
                type: "product",
              },
              {
                name: "Polyrib Hitech GL",
                type: "product",
              },
            ],
          },
          {
            name: "Arete",
            type: "brand",
            children: [
              {
                name: "Arete L-V Superslide",
                type: "product",
              },
              {
                name: "Arete L-V",
                type: "product",
              },
              {
                name: "Arete L-V030",
                type: "product",
              },
              {
                name: "Arete L-V005",
                type: "product",
              },
              {
                name: "Arete L-V001",
                type: "product",
              },
            ],
          },
          {
            name: "Polylimb",
            type: "brand",
            children: [
              {
                name: "Polylimb Ortho AL",
                type: "product",
              },
              {
                name: "Polylimb Ortho Reflex",
                type: "product",
              },
              {
                name: "Polylimb Ortho Flex",
                type: "product",
              },
              {
                name: "Polylimb Ortho Ultra Flex",
                type: "product",
              },
              {
                name: "Polylimb Ortho Flex 001",
                type: "product",
              },
            ],
          },
          {
            name: "Cutrite",
            type: "brand",
            children: [
              {
                name: "Polyrib Cutrite EMB",
                type: "product",
              },
              {
                name: "Cutrite L-CED",
                type: "product",
              },
            ],
          },
          {
            name: "Plascon V",
            type: "brand",
            children: [
              {
                name: "PLASCON V",
                type: "product",
              },
              {
                name: "PLASCON V PIGMENTED",
                type: "product",
              },
              {
                name: "PLASCON GB",
                type: "product",
              },
              {
                name: "POLYRIB MOS2",
                type: "product",
              },
            ],
          },
          {
            name: "Pakaylon",
            type: "brand",
            children: [
              {
                name: "Pakaylon Sheets",
                type: "product",
              },
            ],
          },
          {
            name: "Paketal",
            type: "brand",
            children: [
              {
                name: "Paketal Natural",
                type: "product",
              },
              {
                name: "Paketal Black",
                type: "product",
              },
            ],
          },
          {
            name: "Polyrib A",
            type: "brand",
            children: [
              {
                name: "POLYRIB A Embossed Glossy",
                type: "product",
              },
              {
                name: "POLYRIB A Embossed Matt",
                type: "product",
              },
              {
                name: "POLYRIB A / ASA Embossed & Plain",
                type: "product",
              },
              {
                name: "POLYRIB A Acrylic Embossed Asca",
                type: "product",
              },
              {
                name: "POLYRIB ASA Sheets",
                type: "product",
              },
              {
                name: "POLYRIB A Dual",
                type: "product",
              },
              {
                name: "POLYRIB A FR UV",
                type: "product",
              },
              {
                name: "POLYRIB A WR3D",
                type: "product",
              },
              {
                name: "POLYRIB A CED",
                type: "product",
              },
            ],
          },
          {
            name: "KBK PS",
            type: "product",
          },
        ],
      },
      {
        name: "Rods & Tubes",
        type: "subcategory",
        children: [
          {
            name: "Plascon V",
            type: "brand",
            children: [
              {
                name: "Plascon V Rod",
                type: "product",
              },
              {
                name: "Plascon V Superslide",
                type: "product",
              },
            ],
          },
          {
            name: "Pakaylon Rods",
            type: "brand",
            children: [
              {
                name: "Kaylon Rod",
                type: "product",
              },
              {
                name: "Kaylon Tube",
                type: "product",
              },
            ],
          },
        ],
      },
      {
        name: "Coils & Rolls",
        type: "subcategory",
        children: [
          {
            name: "Dipra Addclear Rolls",
            type: "brand",
            children: [
              {
                name: "Dipra Addclear Embossed",
                type: "product",
              },
              {
                name: "Dipra Uviofast Addclear",
                type: "product",
              },
              {
                name: "Dipra Addclear Diamond",
                type: "product",
              },
              {
                name: "Dipra Addclear Badal",
                type: "product",
              },
            ],
          },
          {
            name: "HDGL",
            type: "brand",
            children: [],
          },
          {
            name: "Hitech GL",
            type: "product",
            children: [
              {
                name: "Polyrib-HGX-266-Ext",
                type: "product",
              },
            ],
          },
          {
            name: "PCClear Rolls",
            type: "brand",
            children: [
              {
                name: "Pcclear Light",
                type: "product",
              },
              {
                name: "Pcclear UV Light",
                type: "product",
              },
              {
                name: "Pcclear Glaze",
                type: "product",
              },
              {
                name: "Pcclear Glaze UV",
                type: "product",
              },
              {
                name: "Pcclear Glaze Diamond",
                type: "product",
              },
              {
                name: "Pcclear Opal",
                type: "product",
              },
            ],
          },
          {
            name: "PPGL",
            type: "brand",
            children: [
              {
                name: "Polyrib-PGX-266",
                type: "product",
              },
            ],
          },
          {
            name: "Polyrib-H Rolls",
            type: "product",
            children: [],
          },
        ],
      },
      {
        name: "Welding Rods",
        type: "subcategory",
        children: [
          {
            name: "Polyrib-H Welding Rods",
            type: "product",
          },
          {
            name: "Polyrib-P Welding Rods",
            type: "product",
          },
        ],
      },
      {
        name: "Custom-Sized Plastic Sheets",
        type: "subcategory",
        children: [],
      },
    ],
  },
  {
    name: "Thermoplastics Engineered Products",
    type: "category",
    children: [
      {
        name: "Strips",
        type: "subcategory",
        children: [],
      },
      {
        name: "Profiles",
        type: "subcategory",
        children: [],
      },
      {
        name: "Vacuum Formed Plastic Parts",
        type: "subcategory",
        children: [
          {
            name: "PCClear Base Plate",
            type: "product",
          },
          {
            name: "PCClear Louvers",
            type: "product",
          },
        ],
      },
      {
        name: "Soft Cutting Board: Ripla",
        type: "subcategory",
        children: [
          {
            name: "Ripla",
            type: "product",
          },
          {
            name: "Ripla HIH",
            type: "product",
          },
          {
            name: "Ripla HIK",
            type: "product",
          },
          {
            name: "Ripla Hitech",
            type: "product",
          },
        ],
      },
      {
        name: "Chopping Board: Cutrite",
        type: "subcategory",
        children: [
          {
            name: "Cutrite",
            type: "product",
          },
          {
            name: "Cutrite EMB",
            type: "product",
          },
          {
            name: "Cutrite-L CED",
            type: "product",
          },
        ],
      },
      {
        name: "Application Ready Sheets",
        type: "subcategory",
        children: [
          {
            name: "Arete Liners",
            type: "product",
          },
          {
            name: "Polylimb",
            type: "product",
          },
          {
            name: "MASS (Manya Shuttering Sheets)",
            type: "product",
          },
          {
            name: "POCAPP",
            type: "product",
          },
        ],
      },
      {
        name: "Machined Plastic Parts",
        type: "subcategory",
        children: [
          {
            name: "P-LPG",
            type: "product",
          },
          {
            name: "Plascon Sealing Strips",
            type: "product",
          },
          {
            name: "Plamacon",
            type: "product",
          },
          {
            name: "Metering Bar Holders",
            type: "product",
          },
          {
            name: "Plagro",
            type: "product",
          },
          {
            name: "Solution For Headbox",
            type: "product",
          },
          {
            name: "Plasb",
            type: "product",
          },
          {
            name: "Polyrib Car Stopper",
            type: "product",
          },
          {
            name: "Spur Gears",
            type: "product",
          },
          {
            name: "P Vibrating Screen",
            type: "product",
          },
          {
            name: "Plabott",
            type: "product",
          },
          {
            name: "Placoss",
            type: "product",
          },
          {
            name: "Kaylon Gears",
            type: "product",
          },
          {
            name: "Plascon Former Bottom Lip",
            type: "product",
          },
          {
            name: "CCN",
            type: "product",
          },
        ],
      },
      {
        name: "Fascia Pads / Marine Fender Pads",
        type: "subcategory",
        children: [],
      },
      {
        name: "POP (Polyrib Outrigger Pads)",
        type: "subcategory",
        children: [],
      },
    ],
  },
];

const flattenProductOptions = (
  options: ProductOption[],
  parentPath = "",
  depth = 0,
): FlatProductOption[] => {
  return options.flatMap((option) => {
    const path = parentPath ? `${parentPath} â€º ${option.name}` : option.name;

    const currentOption: FlatProductOption = {
      name: option.name,
      type: option.type,
      path,
      depth,
    };

    return [
      currentOption,
      ...flattenProductOptions(option.children ?? [], path, depth + 1),
    ];
  });
};


