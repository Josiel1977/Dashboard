export enum RegisterType {
  Int,
  Float // Scaled / 100
}

export interface RegisterDef {
  addr: string;
  desc: string;
  type: RegisterType;
  unit?: string;
}

// Data model for the Reducer/Context
export interface PLCState {
  connected: boolean;
  lastUpdated: number;
  
  // Coils
  m30_Structure: boolean;
  m31_Post: boolean;
  m32_Panel: boolean;
  m33_Slab: boolean;
  m34_Others: boolean;
  m35_ReadTrigger: boolean;

  // Recipe Inputs (Live Weights)
  d332_Stone1: number;
  d334_Stone2: number;
  d336_Stone3: number;
  d338_Sand: number;
  d340_Cement: number;
  d344_Water: number;
  d346_Admixture1: number;
  d348_Admixture2: number;

  // Volume
  d330_CycleVol: number;
  d460_TotalVol: number;

  // Sector Accumulators
  d382_VolStructure: number;
  d384_VolPost: number;
  d386_VolPanel: number;
  d392_VolSlab: number;
  d394_VolOthers: number;

  // Stock & Consumption
  d350_StockCement: number;
  d355_ConsCement: number;
  d360_StockAdmix1: number;
  d365_ConsAdmix1: number;
  d370_StockAdmix2: number;
  d375_ConsAdmix2: number;
}

export interface ProductionRecord {
  id: number;
  timestamp: string;
  sector: string;
  volume: number;
  cement: number;
  sand: number;
  stone1: number;
  stone2: number;
  stone3: number;
  water: number;
  admix1: number;
  admix2: number;
}
