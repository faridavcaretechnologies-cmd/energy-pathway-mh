// Extracted from the MPSEC scenario explorer artifact.
export const demandGroups = [
  {
    "group": "Transport",
    "color": "#7C3AED",
    "levers": [
      {
        "id": 34,
        "name": "Passenger travel demand",
        "hidden": true,
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 4
        },
        "desc": [
          "The annual demand for mobility increases to 16,394 km per capita per year in 2050.",
          "An improved outlook, leads to distance travelled  annually per person to 15,448 km in 2050.",
          "An aggressive policy to reduce passenger demand growth. Yearly demand rises slowly and reaches 13,961 km per capita in 2050",
          "A highly ambitious transit oriented plan optimizes annual passenger transport demand growth. It grows to 13,217 km per capita per year in 2050."
        ]
      },
      {
        "id": 35,
        "name": "Passenger mode shift to rail",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 4
        },
        "desc": [
          "Share in the total passenger traffic: (Road, Rail, Air, Water) = (83.7%, 12%, 4%, 0.2%) in 2050",
          "An improved outlook, wherein there is an increase in the share of rail transport.  Share in the total passenger traffic: (Road, Rail, Air, Water) = (74.6%, 15%, 2.55%, 0.4%) in 2050",
          "A rise in the rail transport share. Share in the total passenger traffic: (Road, Rail, Air, Water) = (71.6%, 17.6%, 1.4%, 0.6) in 2050",
          "Rail transport share increases further. Share in the total passenger traffic: (Road, Rail, Air, Water) = (69.5%, 19.3%, 0.67%, 0.8%) in 2050"
        ]
      },
      {
        "id": 36,
        "name": "Shift to public transport",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 4
        },
        "desc": [
          "Share of public and private transport is 50% each in 2050.",
          "Share of public and private transport is 60% and 40% respectively in 2050.",
          "Share of public and private transport is 70% and 30% respectively in 2050.",
          "Share of public and private transport is 80% and 20% respectively in 2050."
        ]
      },
      {
        "id": 37,
        "name": "Electric and clean vehicles",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 3
        },
        "desc": [
          "Assumes a slow but rising share of EV penetration for 2W-31%, 3W-45%, taxis-40%, cars-30% and buses-59%. Share of FCVs in cars is almost zero in 2050",
          "Assumes a favourable scenario for EV penetration, share of cars-71% , 2W-47%, 3W-70%, taxis-93% and buses-82% in 2050. Share of FCV’s in cars is 2%  in 2050.",
          "A more favourable scenario, with EV penetration for cars-96%, 2W- 59%, buses-92% in 2050. 3W and  taxis 100% each by 2050 .The share of FCV’s in cars is 4% 2050.",
          "A highly optimistic scenario wherein EV shares rise to 95% for cars, 69% for 2W and 95% for buses by 2050 . 3W and  taxis reach 100% each in 2050. Share of FCVs in cars become 5% in 2050"
        ]
      },
      {
        "id": 39,
        "name": "Freight demand",
        "hidden": true,
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "Assumes a growth in freight transport with rising GDP to 1464 BTKM by 2050.",
          "Assumes that with rising GDP, freight transport demand does rise but at a moderate pace, reaches 1355 BTKM by 2050",
          "Assumes an efficient logistical planning scenario with rising GDP leading to moderate rise in freight transport to 1271 BTKM by 2050",
          "A highly optimistic scenario wherein best practices are followed in logistical planning. Rising GDP does lead to growth in freight transport but at a slow pace to 1207 BTKM by 2050"
        ]
      },
      {
        "id": 40,
        "name": "Freight mode shift to rail",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "Assumes an unplanned scenario. Share in the total freight traffic: (Road, Rail, Water, Air) = (69.5%,29.4%, 1.1%,0%) in 2050",
          "Assumes a planned scenario. Share in the total freight traffic: (Road, Rail, Water, Air) = (62.7%,35.8%,1.5%, 0%) in 2050",
          "Assumes an efficient scenario. Share in the total freight traffic: (Road, Rail, Water, Air) = (58%, 40.2%, 1.8%, 0%) in 2050",
          "Assumes a major transition in freight transport share from road to rail.  Share in the total freight traffic: (Road, Rail, Water, Air) = (53.3%, 44.6%, 2.1%,0%) in 2050"
        ]
      }
    ]
  },
  {
    "group": "Buildings",
    "color": "#0284C7",
    "levers": [
      {
        "id": 41,
        "name": "Residential urban planning",
        "hidden": true,
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 4
        },
        "desc": [
          "Assumes structure of cities (Residential Floor Space): (High Rise, Horizontal, Affordable Housing) = (19%,67%,14%) in 2050.",
          "Assumes structure of cities (Residential Floor Space): (High Rise, Horizontal, Affordable Housing) = (45%, 41%,14%) in 2050.",
          "Assumes structure of cities (Residential Floor Space): (High Rise, Horizontal, Affordable Housing) = (60%, 26%,14%) in 2050.",
          "Assumes structure of cities (Residential Floor Space): (High Rise, Horizontal, Affordable Housing) = (75%, 11%,14%) in 2050."
        ]
      },
      {
        "id": 42,
        "name": "Efficient Residential home envelopes",
        "hidden": true,
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 4
        },
        "desc": [
          "Assumes poor compliance to building efficiency standards i.e. ECBC code. In 2050, penetration of smart buildings interventions in (1) Residential buildings: (High rise, Horizontal Development, Affordable Housing)= (11%, 5%, 0%) (2) Commercial buildings: 25% compliant buildings",
          "Assumes a rising compliance of building efficiency standards i.e. ECBC code. In 2050, penetration of smart buildings interventions in (1) Residential buildings: (High rise, Horizontal Development, Affordable Housing)= (54%, 43%, 0%) (2) Commercial buildings: 50% compliant buildings",
          "Assumes aggressive adoption of building efficiency standards i.e. ECBC code. In 2050, penetration of smart buildings interventions in (1) Residential buildings: (High rise, Horizontal Development, Affordable Housing)= (81%, 60%, 0%) (2) Commercial buildings: 75% compliant buildings",
          "Assumes mandatory compliance of building efficiency standards i.e. ECBC code. In 2050, penetration of smart buildings interventions in (1) Residential buildings: (High rise, Horizontal Development, Affordable Housing)= (98%, 87%, 0%) (2) Commercial buildings: 100% compliant buildings"
        ]
      },
      {
        "id": 43,
        "name": "Residential efficiency",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 4
        },
        "desc": [
          "Assumes no improvement. (1) Residential- Configuration of Low (L), Medium (M) and High (H) efficiency devices: (78%,15%,7%) in 2050. Configuration of lighting devices: (Incandescent bulbs, Tube lights, CFL, LED): (0%, 10%, 0%, 90%) in 2050. (2) Commercial- Configuration of (L,M,H)= (50%,50%,0%) in 2050.",
          "Assumes an increased adoption of efficient devices. (1) Residential- Configuration of Low (L), Medium (M) and High (H) efficiency devices: (42%,39%,19%) in 2050. Configuration of lighting devices: (Incandescent bulbs, Tube lights, CFL, LED): (11.7%, 7.9%, 0%, 80.5%) in 2035. 100% LED from 2040 onwards. (2) Commercial- Configuration of (L,M,H)= (20%,50%,30%) in 2050.",
          "Assumes an aggressive uptake of highly efficient devices. (1) Residential- Configuration of Low (L), Medium (M) and High (H) efficiency devices: (12%,40%,48%) in 2050. Configuration of lighting devices: (Incandescent bulbs, Tube lights, CFL, LED): (14.5%, 9.8%, 0%, 75.6%) in 2030. 100% LED from 2035 onwards. (2) Commercial- Configuration of (L,M,H)= (10%,40%,50%) in 2050.",
          "Assumes a complete market transformation with no low efficient devices. (1) Residential- Configuration of Low (L), Medium (M) and High (H) efficiency devices: (2%,12%,86%) in 2050. Configuration of lighting devices: (Incandescent bulbs, Tube lights, CFL, LED): (19.4%, 13.1%, 0.05%, 67.5%) in 2025. 100% LED from 2030 onwards. (2) Commercial- Configuration of (L,M,H)=(0%,20%,80%) in 2050."
        ]
      },
      {
        "id": 44,
        "name": "Efficient commercial envelopes",
        "disabled": true,
        "hidden": true,
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "Assumes 25% of commercial buildings are ECBC compliant by 2050.",
          "Assumes 50% of commercial buildings are ECBC compliant by 2050.",
          "Assumes 75% of commercial buildings are ECBC compliant by 2050.",
          "Assumes 100% of commercial buildings are ECBC compliant by 2050."
        ]
      },
      {
        "id": 45,
        "name": "Efficient commercial lighting and appliances",
        "disabled": true,
        "hidden": true,
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "Commercial- Configuration of (L,M,H)= (50%,50%,0%) in 2050.",
          "Commercial- Configuration of (L,M,H)= (20%,50%,30%) in 2050.",
          "Commercial- Configuration of (L,M,H)= (10%,40%,50%) in 2050.",
          "Commercial- Configuration of (L,M,H)=(0%,20%,80%) in 2050."
        ]
      }
    ]
  },
  {
    "group": "Industry",
    "color": "#EA580C",
    "levers": [
      {
        "id": 46,
        "name": "Industrial energy efficiency",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "Assumes poor improvement in industrial efficiency by 5-15% up to 2050.",
          "Assumes a gradual enhancement of penetration of EE in Industry, Industrial efficiency improves by 20-30% up to 2050",
          "Assumes the implementation of best available technology in each sector improving the efficiency level by 30-40% in 2050",
          "Assumes the maximum possible improvement that can be achieved in the industry sector, the efficiency level of industries improves by 40-60% in 2050"
        ]
      },
      {
        "id": 47,
        "name": "Cement fuel switching",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "Default technology options",
          "Increased use of waste Heat Recovery",
          "Increased use of Electricity from the Grid.",
          "Increased use of Alternate Fuels and Raw Materials"
        ]
      },
      {
        "id": 48,
        "name": "Iron and steel fuel switching",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "Default- maximum use of solid fuel.",
          "Switch to Electric Furnace",
          "Switch to more Gas based Direct Reduced Iron",
          "Increased use of Grid electricity and scrap"
        ]
      }
    ]
  },
  {
    "group": "Agriculture",
    "color": "#CA8A04",
    "levers": [
      {
        "id": 60,
        "name": "Water productivity",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "Baseline water productivity. No annual increase across major crops.",
          "Water productivity improves at 0.25% annually across crops.",
          "Water productivity improves at 0.50% annually across crops.",
          "Water productivity improves at 0.75% annually across crops."
        ]
      },
      {
        "id": 61,
        "name": "Pump technology",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "Electric pumps meet 87%, solar meets 12%, and diesel meets 1% of pumping demand by 2050.",
          "Electric pumps meet 75%, solar meets 24%, and diesel meets 1% of pumping demand by 2050.",
          "Electric pumps meet 63%, solar meets 36%, and diesel meets 1% of pumping demand by 2050.",
          "Electric pumps meet 51%, solar meets 47%, and diesel meets 1% of pumping demand by 2050 (solar reaches 80% by 2070)."
        ]
      },
      {
        "id": 62,
        "name": "Pump efficiency",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "No efficiency improvement. Electric and solar pumps remain at 36%, diesel at 30%.",
          "Moderate efficiency gain: electric and solar pump efficiency reaches 38.4% by 2050 (40% by 2070); diesel reaches 33% by 2050.",
          "Aggressive efficiency gain: electric and solar pump efficiency reaches 41.3% by 2050 (45% by 2070); diesel reaches 36% by 2050.",
          "Maximum efficiency gain: electric and solar pump efficiency reaches 44.3% by 2050 (50% by 2070); diesel reaches 36% by 2050."
        ]
      },
      {
        "id": 63,
        "name": "Agricultural fuel mix",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "Tractor fuel share in 2050: Diesel meets 82%, CNG meets 12%, and Electric meets 6%.",
          "Tractor fuel share in 2050: Diesel meets 70%, CNG meets 18%, and Electric meets 12%.",
          "Tractor fuel share in 2050: Diesel meets 53%, CNG meets 24%, and Electric meets 24%.",
          "Tractor fuel share in 2050: Diesel meets 41%, CNG meets 24%, and Electric meets 36% (electric reaches 60% by 2070)."
        ]
      },
      {
        "id": 64,
        "name": "Tractor efficiency",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "No annual efficiency improvement in tractor energy consumption.",
          "0.5% annual improvement in tractor specific energy consumption per hour.",
          "1.0% annual improvement in tractor specific energy consumption per hour.",
          "1.5% annual improvement in tractor specific energy consumption per hour."
        ]
      }
    ]
  },
  {
    "group": "Cooking",
    "color": "#EAB308",
    "levers": [
      {
        "id": 50,
        "name": "Temperature Rise",
        "hidden": true,
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "Assumes no external temperature rise till 2050. (Lowest possible of the range)",
          "Assumes a 2 degree Celsius temperature rise till 2050.",
          "An aggressive scenario assuming a 4 degree Celsius temperature rise till 2050.",
          "An extreme scenario assuming a 6 degree Celsius temperature rise till 2050."
        ]
      },
      {
        "id": 49,
        "name": "Clean cooking and efficient stoves",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "A highly pessimistic scenario wherein 47% of Rural use non-clean fuels. 36% use LPG and only 16 % use electricity for cooking in 2050",
          "A clean energy scenario wherein PNG access is made available to 2.7% of the rural households (from nil at present). Only 36% rural households use non-clean fuels.",
          "Assumes an aggressive campaign towards clean energy with 28% rural households use electricity, 37% LPG and 3.6% PNG.",
          "A highly efficient scenario wherein 37% rural households use electricity and 37% depend on LPG (2050)."
        ]
      }
    ]
  }
];

export const supplyGroups = [
  {
    "group": "Electricity generation",
    "color": "#16A34A",
    "levers": [
      {
        "id": 6,
        "name": "Coal power stations",
        "hidden": true,
        "note": "Higher level adds more coal",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "Cumulative capacity remains at 30 GW in 2050.",
          "Assumes that coal based generation might receives support. Cumulative capacity becomes 37 GW in 2050.",
          "A slight high growth scenario wherein Capacity addition grows rapidly and cumulative capacity reaches 45 GW in  2050.",
          "A highly optimistic scenario where cumulative capacity becomes 52 GW in 2050."
        ]
      },
      {
        "id": 7,
        "name": "Coal plant efficiency",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "<><html>IGGG is (0 %, 40%, 30%, 30%) by 2050",
          "Percentage of  sub-critical, super-critical, ultra super critical and IGGG is (0 %, 10%, 40%, 50%) by 2050",
          "Percentage of  sub-critical, super-critical, ultra super critical and IGGG is (0 %, 5%, 30%, 65%) by 2050",
          "Percentage of  sub-critical, super-critical, ultra super critical and IGGG is (0 %, 0%, 20%, 80%) by 2050"
        ]
      },
      {
        "id": 9,
        "name": "Coal with carbon capture",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "No CCS power plant is commissioned",
          "Early adoption of CCS. Its capacity rises to 950 MW till 2050.",
          "A high adoption of this technology and CCS-equipped capacity and generation grow to 4GW by 2050.",
          "More generation plants with CCS technology get deployed, increasing to 6.4 GW by 2050."
        ]
      },
      {
        "id": 5,
        "name": "Gas power stations",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "New projects get added from 2030. Cumulative capacity remains at 2.8 GW in 2050.",
          "A favourable scenario as new gas power projects get added from 2025. Gas power stations capacity reaches 3.5 GW in 2050.",
          "Assumes a higher growth in gas generation. Gas power stations capacity reaches 4.3 GW in 2050.",
          "A highly optimistic scenario where fuel availability might not be an issue. Cumulative capacity of gas based power stations become 5.2 GW in 2045 and remains constant thereafter."
        ]
      },
      {
        "id": 10,
        "name": "CCS fuel mix",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "Level 1: Minimal clean fuel share in CCS fuel mix.",
          "Level 2: Moderate clean fuel share in CCS fuel mix.",
          "Level 3: Higher clean fuel share in CCS fuel mix.",
          "Level 4: Maximum clean fuel share in CCS fuel mix."
        ]
      },
      {
        "id": 11,
        "name": "Nuclear power",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "A bleak scenario for nuclear. The capacity rises  to only 6.3 GW in 2050.",
          "Assumes that nuclear reactors are developed in state and capacity rises to 11.3 GW in 2050.",
          "An aggressive scenario that assumes that 0.5 GW capacity of FBR. Net nuclear capacity rises to 11.8 GW in 2050.",
          "A highly optimistic scenario which can accommodate 1 GW by 2050 through FBR. The capacity goes to a high of 12.3 GW in 2050."
        ]
      },
      {
        "id": 12,
        "name": "Large hydro",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "No new hydro capacity addition in the state. Cumulative capacity remains at 3.1 GW in 2050",
          "A favourable scenario as new hydro projects gets added. Cumulative capacity reaches 3.2 GW in 2050",
          "Assumes a higher growth in hydro generation. Hydro power stations capacity reaches 3.3 GW in 2050",
          "A highly optimistic scenario where cumulative capacity reaches 3.4 GW in 2050"
        ]
      },
      {
        "id": 17,
        "name": "Small hydro",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "A low-growth scenario with 424 MW capacity in 2050.",
          "A better growth, but still slow capacity addition. Total capacity reaches 511 MW in 2050.",
          "Assumes an optimistic scenario where total capacity reaches 621 MW by 2050.",
          "A highly aggressive outlook. Total capacity increases to 794 MW by 2050."
        ]
      },
      {
        "id": 13,
        "name": "Utility solar PV",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "Assumes slow capacity addition. Capacity rises to 22.4 GW by 2050.",
          "A favourable scenario for solar. Plans will be achieved and capacity will rise to 30.3 GW  by 2050",
          "A better scenario for solar. The capacity rises to 37.9 GW by 2050.",
          "A heroic scenario for solar where there might not be any barrier to the growth of solar PV. Solar capacity rises to 51.3 GW by 2050."
        ]
      },
      {
        "id": 14,
        "name": "Concentrated solar power",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "A dismal scenario assumed. Due to high costs, only 1 GW to be operational in the next 5 years. Generation of 9.5 GW by 2047.",
          "Assumes a slow but consistent growth in capacity addition of CSP. Capacity reaches to 46 GW (2047).",
          "Assumes that CSP costs come down significantly and that there are no limitations on plant size. Capacity reaches 90 GW (2047).",
          "Maximum growth in concentrated solar power. Capacity addition exceeds 120 GW by 2047."
        ]
      },
      {
        "id": 18,
        "name": "Rooftop solar",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "Assumes a low penetration rate resulting in total capacity of 4 GW by 2050.",
          "The penetration rises with the total capacity reaching 11.4 GW by 2050.",
          "An aggressive scenario with the penetration rate rising and resulting in total capacity of 17.7 GW by 2050.",
          "All round development of this technology might take place, resulting in total capacity of 21.6 GW by 2050."
        ]
      },
      {
        "id": 15,
        "name": "Onshore wind",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "Assumes slow capacity addition. Capacity rises to 16.8 GW by 2050.",
          "A favourable environment supports growth and  capacity reaches 23.5 GW by 2050.",
          "Aggressive capacity addition, reaching  32.4 GW capacity by 2050.",
          "A heroic scenario where there might not be any barrier to the growth of onshore wind power. The capacity rises to 45.4 GW by 2050."
        ]
      },
      {
        "id": 19,
        "name": "Solar water heaters",
        "hidden": true,
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "Assumes a low penetration rate. Solar Water Heater collector space reaches 20.9 sq. km by 2050.",
          "A relatively higher penetration rate. Solar Water Heater collector space reaches 73.1 sq. km by 2050.",
          "An aggressive growth takes place. Solar Water Heater collector space reaches 130.5 sq. km by 2050.",
          "A highly favourable regime results in Solar Water Heater collector space of 208.8 sq. km by 2050."
        ]
      },
      {
        "id": 16,
        "name": "Offshore wind",
        "note": "Not applicable to MP, still active in model",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "Assumes slow capacity addition. Capacity rises to 0.8 GW by 2050.",
          "A favourable environment supports growth and capacity reaches 3.7 GW by 2050.",
          "Aggressive capacity addition, reaching 11.8 GW capacity by 2050.",
          "A heroic scenario where there might not be any barrier to the growth of offshore wind power. The capacity rises to 25.3 GW by 2050."
        ]
      }
    ]
  },
  {
    "group": "Bioenergy and fuels",
    "color": "#65A30D",
    "levers": [
      {
        "id": 22,
        "name": "Biomass electricity",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "A poor outlook for biomass residue production at annual growth rate of 0.9%.",
          "Annual growth rate of 1.3% in biomass residue production.",
          "Annual growth rate of 1.7% in biomass residue production.",
          "Biomass residue production increases at annual growth rate of 2.1%."
        ]
      },
      {
        "id": 23,
        "name": "Biomass residue use",
        "hidden": true,
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "A poor outlook for value addition in biomass use. Only 1.77 GW capacity for electricity and 6% production of liquid fuel from residue(2050).",
          "A favourable regime raises use of biomass. 2.39 GW capacity for electricity and 13% production of liquid fuels from residue. (2050)",
          "A relatively high growth in biomass use value addition. 2.82 GW in electricity and 19% production of liquid fuels from residue(2050).",
          "A aggressive scenario takes biomass value addition to very high levels. 3.32 GW in electricity and 33% for liquid fuels from residue (2050)."
        ]
      },
      {
        "id": 24,
        "name": "1st and 2nd gen biofuels",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "A poor scenario with production of 1st/2nd Gen biofuel reaching only 87 ktoe per yr. (2050).",
          "An improved outlook, leading to 347 ktoe per year of biofuel production (2050).",
          "An aggressive growth in biofuel production reaching 917 ktoe per year(2050).",
          "A highly optimistic scenario increases production to 1638 ktoe per year (2050)."
        ]
      },
      {
        "id": 25,
        "name": "Algae biofuels",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "No Micro and Macro Algae  development.",
          "No Micro and Macro Algae  development.",
          "Microalgal based biofuel production of 17.3 ktoe/yr. and liquid fuel production of 3.6 ktoe/yr. (2050).",
          "Assumes a optimistic scenario with microalgal based biofuel production reaching 64 ktoe/yr. and liquid fuel production reaching 28.1 ktoe/yr. (2050)."
        ]
      },
      {
        "id": 26,
        "name": "Energy from waste",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "Assumes a slow growth reaching to 73 MW capacity by 2050",
          "Installed capacity reaches to 114 MW by 2050",
          "A faster growth with installed capacity reaching 147 MW in 2050.",
          "Assumes a highly optimistic scenario where installed capacity reaches to 168 MW by 2050."
        ]
      },
      {
        "id": 27,
        "name": "Hydrogen for transport",
        "hidden": true,
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "95% of the required Hydrogen is produced from coal reforming and remaining 5 % from gas reforming in 2050.",
          "60% of the required hydrogen from Gas reforming, 30% by Coal gasification and 10 % by electrolysis in 2050.",
          "50% of the required Hydrogen is produced from electrolysis, 40 % from coal gasification, each 5% by gas reforming and biomass gasification in 2050.",
          "80% of the required Hydrogen is produced from Electrolysis,10% by Biogas, each 5 % by coal gasification and gas reforming in 2050."
        ]
      }
    ]
  },
  {
    "group": "Grid",
    "color": "#475569",
    "levers": [
      {
        "id": 55,
        "name": "Transmission and distribution losses",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "Improvement in T&D losses is slow. It reduces to 8 % in 2050.",
          "A moderate reduction in T&D losses are considered as they reach 7% by 2050.",
          "T&D losses reduces to 6.2% in 2050.",
          "The T&D loses are reduced to 5.4% by 2050"
        ]
      },
      {
        "id": 20,
        "name": "Cross-border electricity trade",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "Assumes that Imports and exports continue to be low. Electricity import rises to 10 GW in 2047. Electricity export rises to 2 GW in 2047.",
          "Assumes a growth scenario for imports and exports. The import rises to 30 GW and export rises to 4 GW in 2047.",
          "Assumes aggressive growth in imports from Nepal and Bhutan as they reach 55 GW in 2047. Export rises with completion of phase 1 & 2 of HVDC bipolar line b/w India and Sri Lanka to 6 GW in 2047.",
          "Heroic expansion of cross-border electricity interconnection and regional power trade across South Asia."
        ]
      },
      {
        "id": 56,
        "name": "Energy storage",
        "hidden": true,
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 1
        },
        "desc": [
          "Storage grows slowly, rises to 3.2 GW by 2050.",
          "Storage grows at higher rate and reaches 7.5 GW by 2050.",
          "High growth scenario with storage capacity reaching 14 GW by 2050.",
          "Highly optimistic scenario with storage capacity reaching 18 GW in 2050."
        ]
      },
      {
        "id": 57,
        "name": "Grid reliability",
        "hidden": true,
        "note": "Not supported by the calculation API yet",
        "levels": {
          "s1": 1,
          "bau": 2,
          "s3": 3,
          "s4": 4,
          "saved": 2
        },
        "desc": [
          "",
          "",
          "",
          ""
        ]
      }
    ]
  }
];

export const leverGroups = [...demandGroups, ...supplyGroups];
export const allLevers = leverGroups.flatMap((group) => group.levers);
const KEY_TO_LEVEL = {
  s1: 1,
  1: 1,
  bau: 2,
  2: 2,
  s3: 3,
  3: 3,
  s4: 4,
  4: 4
};

export const levelsFor = (key) => {
  const target = KEY_TO_LEVEL[key];
  if (target != null) {
    return Object.fromEntries(
      allLevers.map((lever) => {
        if (lever.id === 44 || lever.id === 45) {
          return [lever.id, 0];
        }
        const count = lever.desc ? lever.desc.length : 4;
        let lvl = target;
        if (count === 3) {
          lvl = Math.min(target, 3);
        } else if (count >= 4) {
          lvl = Math.min(target, 4);
        } else {
          lvl = Math.min(target, count);
        }
        return [lever.id, lvl];
      })
    );
  }
  return Object.fromEntries(
    allLevers.map((lever) => [
      lever.id,
      lever.id === 44 || lever.id === 45 ? 0 : lever.levels?.[key] ?? lever.levels?.bau ?? 2
    ])
  );
};
