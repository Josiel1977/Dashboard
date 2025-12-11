import { PLCState, ProductionRecord } from '../types';
import { API_BASE_URL, POLLING_INTERVAL_MS } from '../constants';

/**
 * MOTOR DE COMUNICAÇÃO REAL (MODO PRODUÇÃO)
 * 
 * Este serviço substitui a simulação. Ele faz "Polling" (consultas periódicas)
 * no backend Python que está conversando com o CLP via Modbus.
 */

class PLCEngine {
  private state: PLCState;
  private history: ProductionRecord[] = [];
  private listeners: ((state: PLCState) => void)[] = [];
  private historyListeners: ((history: ProductionRecord[]) => void)[] = [];
  
  private intervalId: any;
  private previousM35: boolean = false; // Para detectar borda de subida real

  constructor() {
    // Estado inicial (Zerado ou Último conhecido)
    this.state = {
      connected: false, // Começa desconectado até a primeira resposta da API
      lastUpdated: 0,
      
      // Coils
      m30_Structure: false,
      m31_Post: false,
      m32_Panel: false,
      m33_Slab: false,
      m34_Others: false,
      m35_ReadTrigger: false,
      
      // Registers
      d332_Stone1: 0,
      d334_Stone2: 0,
      d336_Stone3: 0,
      d338_Sand: 0,
      d340_Cement: 0,
      d344_Water: 0,
      d346_Admixture1: 0,
      d348_Admixture2: 0,
      
      d330_CycleVol: 0,
      d460_TotalVol: 0,
      
      d382_VolStructure: 0,
      d384_VolPost: 0,
      d386_VolPanel: 0,
      d392_VolSlab: 0,
      d394_VolOthers: 0,
      
      d350_StockCement: 0,
      d355_ConsCement: 0,
      d360_StockAdmix1: 0,
      d365_ConsAdmix1: 0,
      d370_StockAdmix2: 0,
      d375_ConsAdmix2: 0,
    };

    this.startPolling();
  }

  public subscribe(callback: (state: PLCState) => void) {
    this.listeners.push(callback);
    callback(this.state);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  public subscribeHistory(callback: (history: ProductionRecord[]) => void) {
    this.historyListeners.push(callback);
    callback(this.history);
    return () => {
      this.historyListeners = this.historyListeners.filter(l => l !== callback);
    };
  }

  private notify() {
    this.listeners.forEach(l => l({ ...this.state }));
  }

  private notifyHistory() {
    this.historyListeners.forEach(l => l([...this.history]));
  }

  // --- External Actions (Envia comandos para a API/CLP) ---

  // Em modo real, o M30-M34 geralmente é controlado fisicamente.
  // Se for controlar via web, descomente a chamada de API abaixo.
  public async setActiveSector(sector: 'm30' | 'm31' | 'm32' | 'm33' | 'm34') {
    console.log(`Solicitando troca de setor para ${sector}...`);
    try {
      await fetch(`${API_BASE_URL}/write-coil`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coil: sector, value: true }) // A lógica do CLP deve desligar os outros
      });
      // O estado atualizará no próximo polling
    } catch (err) {
      console.error("Erro ao mudar setor:", err);
    }
  }

  public async writeStock(register: string, value: number) {
    try {
      await fetch(`${API_BASE_URL}/write-register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ register, value: Math.floor(value) }) // Assumindo inteiros para estoque
      });
      // Atualização otimista local
      if (register === 'd350') this.state.d350_StockCement = value;
      if (register === 'd360') this.state.d360_StockAdmix1 = value;
      if (register === 'd370') this.state.d370_StockAdmix2 = value;
      this.notify();
    } catch (err) {
      console.error("Erro ao escrever estoque:", err);
      alert("Erro de comunicação com o CLP.");
    }
  }

  public async resetCounters() {
    if (confirm("ATENÇÃO: Isso zerará os contadores no CLP Real. Continuar?")) {
      try {
        await fetch(`${API_BASE_URL}/reset-counters`, { method: 'POST' });
        // Zera localmente
        this.state.d460_TotalVol = 0.00;
        this.state.d382_VolStructure = 0.00;
        this.state.d384_VolPost = 0.00;
        this.state.d386_VolPanel = 0.00;
        this.state.d392_VolSlab = 0.00;
        this.state.d394_VolOthers = 0.00;
        this.notify();
      } catch (err) {
        alert("Falha ao zerar CLP.");
      }
    }
  }

  public triggerCycle() {
    // Em modo real, o ciclo é físico. 
    // Mas podemos ter um botão de debug para forçar leitura se a API suportar.
    console.log("Comando manual de ciclo enviado.");
  }

  // --- Polling Loop (Leitura Real) ---

  private startPolling() {
    this.intervalId = setInterval(async () => {
      try {
        // 1. Fetch data from Python Backend
        // O backend deve retornar um JSON com as chaves compatíveis com PLCState
        const response = await fetch(`${API_BASE_URL}/plc-data`);
        
        if (!response.ok) throw new Error("API Error");
        
        const data = await response.json();

        // 2. Atualiza Estado
        this.state = {
          ...this.state,
          ...data, // Mescla dados reais vindos da API
          connected: true,
          lastUpdated: Date.now()
        };

        // 3. Detecta Borda de Subida do M35 (Lógica Frontend)
        // Isso permite gerar o histórico mesmo que o backend não tenha DB configurado ainda
        if (this.state.m35_ReadTrigger && !this.previousM35) {
          this.handleRisingEdgeM35();
        }
        this.previousM35 = this.state.m35_ReadTrigger;

        this.notify();

      } catch (error) {
        console.error("Connection lost:", error);
        this.state.connected = false;
        this.notify();
      }
    }, POLLING_INTERVAL_MS);
  }

  // Processamento local da batelada para histórico e relatórios
  private handleRisingEdgeM35() {
    console.log("Borda de subida M35 detectada! Registrando produção...");
    
    // Identifica setor ativo
    let activeSectorName = "Desconhecido";
    if (this.state.m30_Structure) activeSectorName = "Estrutura";
    else if (this.state.m31_Post) activeSectorName = "Poste";
    else if (this.state.m32_Panel) activeSectorName = "Painel";
    else if (this.state.m33_Slab) activeSectorName = "Laje";
    else if (this.state.m34_Others) activeSectorName = "Outros";

    const newRecord: ProductionRecord = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      sector: activeSectorName,
      volume: this.state.d330_CycleVol,
      cement: this.state.d340_Cement,
      sand: this.state.d338_Sand,
      stone1: this.state.d332_Stone1,
      stone2: this.state.d334_Stone2,
      stone3: this.state.d336_Stone3,
      water: this.state.d344_Water,
      admix1: this.state.d346_Admixture1,
      admix2: this.state.d348_Admixture2
    };

    // Adiciona ao topo da lista
    this.history = [newRecord, ...this.history];
    // Mantém apenas os últimos 1000 registros em memória para não pesar o navegador
    if (this.history.length > 1000) this.history = this.history.slice(0, 1000);
    
    this.notifyHistory();
  }
}

export const plcEngine = new PLCEngine();