// Extracted from the MPSEC scenario explorer artifact.
export const YEARS = [2021, 2025, 2029, 2035, 2040, 2045, 2050];
export const SCENARIOS = {
  s1: {
    name: "Least effort",
    lvl: 1,
    desc: "Every lever at level 1: slowest policy action across sectors.",
    emis: [200.03, 329.34, 438.55, 502.68, 533.27, 548.55, 558.67],
    cookE: [59.4, 57.92, 58.56, 59.19, 59.97, 61.07, 66.22],
    cookC: [16.18, 16.48, 17, 17.64, 18.25, 18.84, 19.29],
    color: "#DC2626"
  },
  bau: {
    name: "BAU",
    lvl: 2,
    desc: "Determined effort, every lever at level 2. Used as the baseline for comparison.",
    emis: [199.29, 310.01, 385, 417.15, 423.37, 421.64, 417.92],
    cookE: [58.46, 52.67, 51.76, 51.06, 50.76, 51.19, 58.02],
    cookC: [16, 14.85, 14.84, 14.93, 14.97, 14.99, 14.75],
    color: "#64748B"
  },
  s3: {
    name: "Aggressive",
    lvl: 3,
    desc: "Every lever at level 3: strong action on efficiency, clean power and transport.",
    emis: [199.51, 299.71, 249.82, 274.57, 279.39, 280.74, 284.79],
    cookE: [57.43, 50.29, 48.13, 46.36, 45.17, 44.89, 51.53],
    cookC: [15.75, 14.18, 13.77, 13.47, 13.14, 12.84, 12.34],
    color: "#0284C7"
  },
  s4: {
    name: "Heroic",
    lvl: 4,
    desc: "Every lever at level 4: the maximum the model allows, including the highest coal build.",
    emis: [200.59, 277.61, 292.51, 288.23, 274.84, 265.8, 294.32],
    cookE: [56.34, 46.36, 42.09, 38.91, 36.94, 36.47, 45.26],
    cookC: [15.47, 13.17, 12.12, 11.29, 10.54, 9.94, 9.41],
    color: "#16A34A"
  }
};
export const BASE = {
  pop: [84.516, 88.641, 92.303, 97.055, 101.201, 105.525, 110.033],
  gdp: [5844.7, 7000.7, 8841.9, 12548.7, 16797.7, 22482.9, 30088.5],
  demand: {
    Industry: [151.79, 178.35, 210.38, 287.46, 376.48, 496.02, 662.79],
    Transport: [153.03, 167.48, 224.42, 324.11, 374.02, 389.16, 368.36],
    Buildings: [28.68, 41.65, 44.14, 55.88, 73.81, 93.39, 114.45],
    Agriculture: [35.3, 61.68, 83.83, 111.22, 127.19, 137.4, 148.91],
    Cooking: [44.55, 44.08, 43.4, 42.98, 42.45, 42.06, 42.5]
  },
  elec: {
    Industry: [23.5, 30.89, 43.01, 66.88, 101.2, 150.25, 212.44],
    Residential: [21.38, 32.55, 34.72, 43.58, 53.53, 63.27, 71.98],
    Commercial: [6.48, 9.15, 9.85, 13.2, 21.18, 30.93, 43.21],
    Agriculture: [14.12, 19.52, 26.88, 33.69, 42.23, 46.92, 52.13],
    Others: [4.72, 6.97, 15.56, 36.48, 55.76, 74.72, 87.27]
  },
  supply: {
    coal: [389.38, 411.16, 485.45, 686.9, 938.54, 1191.08, 1414.63],
    oil: [205.89, 242, 308.6, 419.44, 463.45, 468.38, 450.32],
    gas: [49.34, 53.76, 60.96, 73.19, 85.52, 98.36, 109.91],
    bio: [112.77, 119.51, 126.75, 136.96, 147.85, 162.06, 183.38],
    clean: [23.23, 36.36, 49.84, 70.2, 102.69, 149.9, 233.86]
  },
  cleanSrc: {
    Solar: [7.16, 13.69, 18.75, 29.93, 45.36, 65.58, 106.54],
    Nuclear: [5.33, 9.86, 17.81, 25.77, 41.66, 67.35, 108.89],
    Hydro: [6.76, 8.09, 8.3, 8.63, 8.91, 9.2, 9.5],
    Wind: [3.97, 4.72, 4.97, 5.88, 6.76, 7.77, 8.93]
  },
  emis: [186.38, 203.69, 234.83, 303.2, 347.43, 387.58, 430.47],
  cap: [
    {
      name: "Coal",
      value: 52.02,
      color: "#3F4A52"
    },
    {
      name: "Utility solar",
      value: 31,
      color: "#EAB308"
    },
    {
      name: "Rooftop solar",
      value: 8.8,
      color: "#EAB308"
    },
    {
      name: "Nuclear",
      value: 5.43,
      color: "#7C3AED"
    },
    {
      name: "Onshore wind",
      value: 3.92,
      color: "#0D9488"
    },
    {
      name: "Large hydro",
      value: 2.01,
      color: "#0284C7"
    },
    {
      name: "Coal with CCS",
      value: 0.56,
      color: "#3F4A52"
    },
    {
      name: "Biomass",
      value: 0.47,
      color: "#65A30D"
    },
    {
      name: "Small hydro",
      value: 0.23,
      color: "#0284C7"
    }
  ]
};
export const EFFECT = {
  "5": {
    gasK: 0.08
  },
  "6": {
    coalK: 0.08
  },
  "7": {
    coalK: -0.03
  },
  "9": {
    ccs: true
  },
  "11": {
    clean: 18,
    cap: "Nuclear"
  },
  "12": {
    clean: 1.5
  },
  "13": {
    clean: 35,
    cap: "Utility solar"
  },
  "15": {
    clean: 15,
    cap: "Onshore wind"
  },
  "16": {
    clean: 4
  },
  "17": {
    clean: 1
  },
  "18": {
    clean: 10,
    cap: "Rooftop solar"
  },
  "19": {
    clean: 2
  },
  "22": {
    bio: 8
  },
  "23": {
    bio: 3
  },
  "24": {
    bio: 4,
    oil: 0.01
  },
  "25": {
    bio: 1
  },
  "26": {
    bio: 1
  },
  "27": {
    clean: 1
  },
  "34": {
    dem: {
      Transport: 0.05
    }
  },
  "35": {
    dem: {
      Transport: 0.03
    }
  },
  "36": {
    dem: {
      Transport: 0.04
    }
  },
  "37": {
    dem: {
      Transport: 0.06
    },
    oil: 0.08
  },
  "39": {
    dem: {
      Transport: 0.05
    }
  },
  "40": {
    dem: {
      Transport: 0.03
    },
    oil: 0.02
  },
  "41": {
    dem: {
      Buildings: 0.04
    }
  },
  "42": {
    dem: {
      Buildings: 0.05
    }
  },
  "43": {
    dem: {
      Buildings: 0.06
    }
  },
  "44": {
    dem: {
      Buildings: 0.03
    }
  },
  "45": {
    dem: {
      Buildings: 0.03
    }
  },
  "46": {
    dem: {
      Industry: 0.08
    }
  },
  "47": {
    dem: {
      Industry: 0.02
    }
  },
  "48": {
    dem: {
      Industry: 0.03
    }
  },
  "49": {
    dem: {
      Cooking: 0.1
    }
  },
  "51": {
    dem: {
      Agriculture: 0.06
    }
  },
  "52": {
    clean: 3,
    oil: 0.02
  },
  "55": {
    coalK: -0.02
  },
  "56": {
    clean: 3
  },
  "57": {

  }
};
export const GDP_GROWTH = {
  periods: ["2021-25", "2025-29", "2029-35", "2035-40", "2040-45", "2045-50"],
  1: [0.10, 0.10, 0.10, 0.10, 0.10, 0.10],
  2: [0.08, 0.08, 0.08, 0.08, 0.08, 0.08],
  3: [0.06, 0.06, 0.06, 0.06, 0.06, 0.06],
  4: [0.04, 0.04, 0.04, 0.04, 0.04, 0.04],
  high: [0.0697, 0.1046, 0.0904, 0.084, 0.0782, 0.0719],
  medium: [0.0682, 0.0825, 0.0876, 0.0805, 0.074, 0.0676],
  low: [0.0666, 0.0601, 0.0601, 0.0601, 0.06, 0.06],
  chosen: [0.0697, 0.1046, 0.0904, 0.084, 0.0782, 0.0719]
};
export const GDP_STEPS = [4, 4, 6, 5, 5, 5];
export const GDP_ELASTICITY = {
  Industry: 1,
  Transport: 0.6,
  Buildings: 0.5,
  Agriculture: 0.3,
  Cooking: 0
};
export const RENEWABLE_SHARE_BASE = [5.87, 9.54, 9.14, 9.45, 9.79, 10.92, 14.85];
