'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Prospect } from '@/types/crm';

interface CRMContextType {
  prospects: Prospect[];
  selectedProspect: Prospect | null;
  selectProspect: (id: string) => void;
  updateProspect: (updated: Prospect) => void;
  addProspect: (newProspect: Omit<Prospect, 'id'>) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterTier: string;
  setFilterTier: (tier: string) => void;
  filterStatus: string;
  setFilterStatus: (status: string) => void;
}

const DEFAULT_PROSPECTS: Prospect[] = [
  // ── HOT TIER ──────────────────────────────────────────
  {
    id: '1', name: 'Browserbase', contactName: 'Paul Klein IV', contactRole: 'Founder & CEO',
    domain: 'browserbase.com', email: 'paul@browserbase.com',
    linkedin: 'https://www.linkedin.com/in/paulklein', tier: 'Hot', status: 'Outreach Sent',
    savings: 8000, savingsLabel: '$8k–25k', techStack: 'Stagehand SDK, Playwright, CDP',
    apiValidationKey: '', specialInterests: 'Infrastructure layer',
    scratchpad: `# Browserbase\n- **Contact**: Paul Klein IV — Founder & CEO\n- **Intel**: Raised $67M. Former Mux/Twilio. Stagehand is their OS SDK.\n- **Outreach**: May 31 (Zero-copy vision follow up) & June 7 (CAPTCHA solve + Cloudflare passing natively). Pitched as natural layer under Stagehand to differentiate against Vercel Agent Browser.\n- **Next Action**: Awaiting reply on June 7 pitch.`
  },
  {
    id: '2', name: 'Bright Data', contactName: 'Eyal Dassa', contactRole: 'PM, Browser API',
    domain: 'brightdata.com', email: 'eyald@brightdata.com',
    linkedin: 'https://www.linkedin.com/in/ACoAAAbHrysBZEchw_WTTx4Zed6uXcBYEqqhJkI', tier: 'Hot', status: 'Closed',
    savings: 15000, savingsLabel: '$15k+', techStack: 'Browser API, Proxy Network, Agent Fleet',
    apiValidationKey: 'glz_eng_0d07829ecb6b6537', specialInterests: 'CAPTCHA + zero-copy vision',
    scratchpad: `# Bright Data\n- **Contact**: Eyal Dassa & Or Lenchner\n- **Intel**: 300-400 agent fleet.\n- **Status**: CLOSED (June 2026). Pitched zero-copy vision and native Cloudflare bypass. They declined to proceed (already have internal teams solving CAPTCHAs, require large-scale prod deployments first).\n- **Next Action**: Nurture. Reconnect when Glazyr Viz hits production scale.`
  },
  {
    id: '3', name: 'Apify', contactName: 'Marek Trunkát', contactRole: 'CTO',
    domain: 'apify.com', email: 'marek@apify.com',
    linkedin: 'https://cz.linkedin.com/in/marektrunkat', tier: 'Hot', status: 'Uncontacted',
    savings: 5000, savingsLabel: '$5k–12k', techStack: 'Actor Runtime, Crawlee, Puppeteer',
    apiValidationKey: '', specialInterests: 'Runtime replacement',
    scratchpad: `# Apify\n- **Contact**: Marek Trunkát — CTO + employee #5\n- **Also**: Jan Čurn (CEO) jan@apify.com — both technical.\n- **Next Action**: First outreach. Runtime replacement angle.`
  },
  {
    id: '4', name: 'Oxylabs', contactName: 'Vytautas Savickas', contactRole: 'CEO (new Mar 2026)',
    domain: 'oxylabs.io', email: 'vytautas.savickas@oxylabs.io',
    linkedin: 'https://www.linkedin.com/company/oxylabs-io', tier: 'Hot', status: 'Outreach Sent',
    savings: 10000, savingsLabel: '$10k+', techStack: 'Proxy Infrastructure, Scraper APIs',
    apiValidationKey: '', specialInterests: 'Infrastructure win',
    scratchpad: `# Oxylabs\n- **Contact**: Vytautas Savickas — CEO (new as of Mar 2026)\n- **Intel**: Warm window — new CEO. Julius moved to Chairman.\n- **Outreach**: Sent May 31, 2026. Congratulated on CEO role. Pitched 7.3ms latency and 90%+ token savings as direct win for their Web Scraper API customers.\n- **Next Action**: Awaiting reply.`
  },
  {
    id: '5', name: 'Zyte', contactName: 'Shane Evans', contactRole: 'Founder & CEO',
    domain: 'zyte.com', email: 'shane@zyte.com',
    linkedin: 'https://www.linkedin.com/company/zyte', tier: 'Hot', status: 'Uncontacted',
    savings: 5000, savingsLabel: '$5k–10k', techStack: 'Scrapy, Smart Proxy, AutoExtract',
    apiValidationKey: '', specialInterests: 'Cost reduction',
    scratchpad: `# Zyte\n- **Contact**: Shane Evans — Founder & CEO\n- **Intel**: Founded 2010 as Scrapinghub. Also Suzanne Hassett (COO) for BD angle.\n- **Next Action**: First outreach. Cost reduction angle.`
  },
  {
    id: '15', name: 'AlphaSense', contactName: 'Raj Neervannan', contactRole: 'CTO & Co-Founder',
    domain: 'alpha-sense.com', email: 'raj@alpha-sense.com',
    linkedin: 'https://www.linkedin.com/company/alphasense-inc', tier: 'Hot', status: 'Outreach Sent',
    savings: 10000, savingsLabel: '$10k+', techStack: 'NLP, Financial Data Aggregation',
    apiValidationKey: '', specialInterests: 'Financial site access + reliability',
    scratchpad: `# AlphaSense\n- **Contact**: Raj Neervannan — CTO & Co-Founder\n- **Intel**: Market intelligence — aggregates from thousands of sources including hard financial/corporate sites. Bot detection is critical. Big scale.\n- **Outreach**: LinkedIn + email sent. reCAPTCHA v3 0.9 score lead. Financial site access angle.`
  },
  {
    id: '16', name: 'SimilarWeb', contactName: 'Ron Asher', contactRole: 'CTO',
    domain: 'similarweb.com', email: 'ron.asher@similarweb.com',
    linkedin: 'https://www.linkedin.com/company/similarweb', tier: 'Hot', status: 'Outreach Sent',
    savings: 10000, savingsLabel: '$10k+', techStack: 'Web Traffic Analytics, Data Pipeline',
    apiValidationKey: '', specialInterests: 'Token optimization at scale',
    scratchpad: `# SimilarWeb\n- **Contact**: Ron Asher — CTO\n- **Intel**: Comprehensive web traffic intelligence. High-scale extraction — token savings at this scale is massive.\n- **Outreach**: LinkedIn + email sent. reCAPTCHA v3 0.9 score lead. Data completeness + cost at scale angle.`
  },
  {
    id: '18', name: 'YipitData', contactName: 'Steve Pulec', contactRole: 'CTO',
    domain: 'yipitdata.com', email: 'steve@yipitdata.com',
    linkedin: 'https://www.linkedin.com/company/yipitdata', tier: 'Hot', status: 'Outreach Sent',
    savings: 8000, savingsLabel: '$8k–15k', techStack: 'Alt Data Pipeline, ML, Web Scraping',
    apiValidationKey: '', specialInterests: 'Vision-based scraping for alt data',
    scratchpad: `# YipitData\n- **Contact**: Steve Pulec — CTO\n- **Intel**: High-fidelity alternative data for investors. Complex scraping workflows — vision-based approach is a perfect fit.\n- **Outreach**: LinkedIn + email sent. reCAPTCHA v3 0.9 score lead. Alt data reliability for hedge fund clients angle.`
  },
  {
    id: '24', name: 'Sema4.ai', contactName: 'Ram Venkatesh', contactRole: 'Co-Founder & CTO',
    domain: 'sema4.ai', email: 'ram@sema4.ai',
    linkedin: 'https://www.linkedin.com/in/ram-venkatesh-34166', tier: 'Hot', status: 'Uncontacted',
    savings: 5000, savingsLabel: '$5k–10k', techStack: 'Enterprise AI, Agentic Workflows',
    apiValidationKey: '', specialInterests: 'Core browser interaction stack',
    scratchpad: `# Sema4.ai\n- **Contact**: Ram Venkatesh — Co-Founder & CTO\n- **Intel**: Enterprise AI platform focused on agentic workflows. Glazyr could be a core component of their browser stack.\n- **Next Action**: First outreach.`
  },

  // ── WARM TIER ─────────────────────────────────────────
  {
    id: '6', name: 'Firecrawl', contactName: 'Caleb Peffer', contactRole: 'Co-founder & CEO',
    domain: 'firecrawl.dev', email: 'caleb@firecrawl.dev',
    linkedin: 'https://www.linkedin.com/in/calebpeffer', tier: 'Warm', status: 'Outreach Sent',
    savings: 3000, savingsLabel: '$3k–8k', techStack: 'Web Scraping API, Node.js',
    apiValidationKey: '', specialInterests: 'Stack swap',
    scratchpad: `# Firecrawl\n- **Contact**: Caleb Peffer — Co-founder & CEO\n- **Intel**: YC alumni, 350k devs, profitable. CTO: Nicolas Silberstein Camara.\n- **Outreach**: Token cost first angle. CAPTCHA + Cloudflare proof points. /interact specific.`
  },
  {
    id: '7', name: 'Skyvern', contactName: 'Suchintan Singh', contactRole: 'Founder & CEO',
    domain: 'skyvern.com', email: 'suchintan@skyvern.com',
    linkedin: 'https://www.linkedin.com/in/suchintan', tier: 'Warm', status: 'Outreach Sent',
    savings: 2000, savingsLabel: '$2k–5k', techStack: 'ML Infra, Browser Automation',
    apiValidationKey: '', specialInterests: 'Performance win',
    scratchpad: `# Skyvern\n- **Contact**: Suchintan Singh — Founder & CEO\n- **Intel**: YC-backed. CTO: Shuchang Zheng. Both built ML infra at Lyft/Faire.\n- **Outreach**: Perception layer angle. Cloudflare lead over reCAPTCHA. ML infra hook for Suchintan.`
  },
  {
    id: '8', name: 'Browser Use', contactName: 'Luka Bahr', contactRole: 'Co-founder',
    domain: 'browser-use.com', email: 'luka@browser-use.com',
    linkedin: 'https://www.linkedin.com/company/browser-use', tier: 'Warm', status: 'Outreach Sent',
    savings: 1000, savingsLabel: '$1k–3k', techStack: 'Open Source, Playwright, CDP',
    apiValidationKey: '', specialInterests: 'Natural progression',
    scratchpad: `# Browser Use\n- **Contact**: Luka Bahr — Co-founder\n- **Intel**: Open source (89.1% WebVoyager). Migrating from Playwright to CDP.\n- **Outreach**: Sent June 7, 2026. Positioned Glazyr as the logical next step after CDP. Offered MCP integration to stress test architecture.\n- **Next Action**: Awaiting reply.`
  },
  {
    id: '9', name: 'Diffbot', contactName: 'Mike Tung', contactRole: 'Founder & CEO',
    domain: 'diffbot.com', email: 'mike@diffbot.com',
    linkedin: 'https://www.linkedin.com/in/miketung', tier: 'Warm', status: 'Outreach Sent',
    savings: 3000, savingsLabel: '$3k–6k', techStack: 'Knowledge Graph, Vision AI, Own Datacenter',
    apiValidationKey: '', specialInterests: 'Vision alignment',
    scratchpad: `# Diffbot\n- **Contact**: Mike Tung — Founder & CEO\n- **Intel**: Stanford AI, runs own datacenter. Structured knowledge layer focus.\n- **Outreach**: Sent June 7, 2026. Pitched Glazyr as perception input perfectly below screenshot level but above DOM. Highlighted native Cloudflare Turnstile bypass.\n- **Next Action**: Awaiting reply.`
  },
  {
    id: '10', name: 'Stagehand', contactName: 'Paul Klein IV', contactRole: 'CEO (Browserbase product)',
    domain: 'stagehand.dev', email: 'paul@browserbase.com',
    linkedin: 'https://www.linkedin.com/in/paulklein', tier: 'Warm', status: 'Uncontacted',
    savings: 2000, savingsLabel: '$2k–4k', techStack: 'SDK, Browserbase Platform',
    apiValidationKey: '', specialInterests: 'Layer replacement',
    scratchpad: `# Stagehand\n- **Contact**: Paul Klein IV — CEO (Browserbase product — same contact)\n- **Intel**: Stagehand is a Browserbase product. Bundle with Browserbase pitch.\n- **Next Action**: Bundle with Browserbase outreach.`
  },
  {
    id: '13', name: 'Crayon', contactName: 'Jonah Lopin', contactRole: 'Co-Founder & CEO',
    domain: 'crayon.co', email: 'jonah@crayon.co',
    linkedin: 'https://www.linkedin.com/in/jonahlopin', tier: 'Warm', status: 'Uncontacted',
    savings: 3000, savingsLabel: '$3k–8k', techStack: 'Competitive Intelligence, Web Monitoring',
    apiValidationKey: '', specialInterests: 'Bot detection + token savings',
    scratchpad: `# Crayon\n- **Contact**: Jonah Lopin — Co-Founder & CEO\n- **Intel**: Competitive intelligence — tracks millions of web pages. Bot detection is their #1 pain. CAPTCHA + Cloudflare proof is the lead.\n- **Next Action**: First outreach.`
  },
  {
    id: '14', name: 'Klue', contactName: 'Sarathy Naicker', contactRole: 'Co-Founder & CTO',
    domain: 'klue.com', email: 'sarathy@klue.com',
    linkedin: 'https://www.linkedin.com/in/sarathynaicker', tier: 'Warm', status: 'Uncontacted',
    savings: 2000, savingsLabel: '$2k–5k', techStack: 'Competitive Enablement, Real-time Monitoring',
    apiValidationKey: '', specialInterests: 'Stealth + latency',
    scratchpad: `# Klue\n- **Contact**: Sarathy Naicker — Co-Founder & CTO\n- **Intel**: Real-time competitive enablement. Constant web monitoring. Low-latency stealth approach is the hook.\n- **Next Action**: First outreach.`
  },
  {
    id: '17', name: 'Crunchbase', contactName: 'Robert Conrad', contactRole: 'CTO',
    domain: 'crunchbase.com', email: 'robert.conrad@crunchbase.com',
    linkedin: 'https://www.linkedin.com/company/crunchbase', tier: 'Warm', status: 'Uncontacted',
    savings: 3000, savingsLabel: '$3k–6k', techStack: 'Corporate Data, Funding Signals',
    apiValidationKey: '', specialInterests: 'Data completeness + cost',
    scratchpad: `# Crunchbase\n- **Contact**: TBD — CTO/Head of Data\n- **Intel**: Monitors corporate websites and news for funding signals. Glazyr improves data completeness and reduces extraction costs.\n- **Next Action**: Identify contact, then first outreach.`
  },
  {
    id: '19', name: 'Consumer Edge', contactName: 'Yonatan Feldman', contactRole: 'CTO',
    domain: 'consumer-edge.com', email: 'yonatan@consumer-edge.com',
    linkedin: 'https://www.linkedin.com/company/consumer-edge-research', tier: 'Warm', status: 'Uncontacted',
    savings: 3000, savingsLabel: '$3k–6k', techStack: 'Consumer Behavior Analytics',
    apiValidationKey: '', specialInterests: 'Data accuracy + cost',
    scratchpad: `# Consumer Edge\n- **Contact**: TBD — CTO\n- **Intel**: Consumer behavior insights via web data. Glazyr improves accuracy and reduces costs.\n- **Next Action**: Identify contact.`
  },
  {
    id: '20', name: 'M Science', contactName: 'Ben Tallman', contactRole: 'CTO',
    domain: 'mscience.com', email: 'ben.tallman@mscience.com',
    linkedin: 'https://www.linkedin.com/company/m-science', tier: 'Warm', status: 'Uncontacted',
    savings: 3000, savingsLabel: '$3k–6k', techStack: 'Alternative Data Research',
    apiValidationKey: '', specialInterests: 'Reliable access to restricted sources',
    scratchpad: `# M Science\n- **Contact**: TBD — CTO\n- **Intel**: Alternative data research firm. Needs reliable access to diverse web sources.\n- **Next Action**: Identify contact.`
  },
  {
    id: '21', name: 'Wiser Solutions', contactName: 'Evan Walsh', contactRole: 'CTO',
    domain: 'wisersolutions.com', email: 'evan@wisersolutions.com',
    linkedin: 'https://www.linkedin.com/company/wiser-solutions', tier: 'Warm', status: 'Uncontacted',
    savings: 4000, savingsLabel: '$4k–8k', techStack: 'Price Monitoring, Brand Intelligence',
    apiValidationKey: '', specialInterests: 'Anti-bot bypass for e-commerce',
    scratchpad: `# Wiser Solutions\n- **Contact**: TBD — CTO/VP Eng\n- **Intel**: Price monitoring + brand intelligence for major retailers. Aggressive anti-bot on large e-commerce sites is their pain.\n- **Next Action**: Identify contact.`
  },
  {
    id: '22', name: 'Price2Spy', contactName: 'Misha Krunic', contactRole: 'CEO',
    domain: 'price2spy.com', email: 'misha@price2spy.com',
    linkedin: 'https://www.linkedin.com/company/price2spy', tier: 'Warm', status: 'Uncontacted',
    savings: 2000, savingsLabel: '$2k–4k', techStack: 'Price Monitoring SaaS',
    apiValidationKey: '', specialInterests: 'Reliability + cost',
    scratchpad: `# Price2Spy\n- **Contact**: TBD — CEO/CTO\n- **Intel**: Price monitoring for online retailers. Reliability and reduced costs are the hooks.\n- **Next Action**: Identify contact.`
  },
  {
    id: '23', name: 'Red Points', contactName: 'Juan Galdeano', contactRole: 'CTO',
    domain: 'redpoints.com', email: 'juan@redpoints.com',
    linkedin: 'https://www.linkedin.com/company/red-points', tier: 'Warm', status: 'Uncontacted',
    savings: 3000, savingsLabel: '$3k–6k', techStack: 'Brand Protection, IP Monitoring',
    apiValidationKey: '', specialInterests: 'Stealth for brand protection',
    scratchpad: `# Red Points\n- **Contact**: TBD — CTO/VP Eng\n- **Intel**: Brand protection + IP rights. Monitors thousands of sites for infringements. Stealth is the key angle.\n- **Next Action**: Identify contact.`
  },
  {
    id: '25', name: 'Vellum', contactName: 'Akash Sharma', contactRole: 'CEO',
    domain: 'vellum.ai', email: 'akash@vellum.ai',
    linkedin: 'https://www.linkedin.com/company/vellum-ai', tier: 'Warm', status: 'Uncontacted',
    savings: 3000, savingsLabel: '$3k–6k', techStack: 'AI Agent Builder',
    apiValidationKey: '', specialInterests: 'Cost-effective web automation',
    scratchpad: `# Vellum\n- **Contact**: TBD — CEO/CTO\n- **Intel**: AI agent builder for enterprises. Glazyr gives their customers cheaper, more robust web automation.\n- **Next Action**: Identify contact.`
  },
  {
    id: '26', name: 'HyperWrite', contactName: 'Matt Shumer', contactRole: 'CEO',
    domain: 'hyperwriteai.com', email: 'matt@hyperwriteai.com',
    linkedin: 'https://www.linkedin.com/company/hyperwrite-ai', tier: 'Warm', status: 'Uncontacted',
    savings: 2000, savingsLabel: '$2k–5k', techStack: 'Personal AI Agents',
    apiValidationKey: '', specialInterests: 'Stealth + token savings for personal agents',
    scratchpad: `# HyperWrite\n- **Contact**: TBD — CEO/CTO\n- **Intel**: Personal AI agents that interact with the web. Stealth + token savings = major competitive advantage.\n- **Next Action**: Identify contact.`
  },
  {
    id: '30', name: 'MultiOn', contactName: 'Div Garg', contactRole: 'Founder & CEO',
    domain: 'multion.ai', email: 'div@multion.ai',
    linkedin: 'https://www.linkedin.com/company/multion', tier: 'Warm', status: 'Uncontacted',
    savings: 3000, savingsLabel: '$3k–6k', techStack: 'AI Agent Platform',
    apiValidationKey: '', specialInterests: 'Upgrade for web interaction',
    scratchpad: `# MultiOn\n- **Contact**: TBD\n- **Intel**: AI agent platform designed for web tasks. Architecture is a direct upgrade to current methods.\n- **Next Action**: Identify contact.`
  },
  {
    id: '27', name: 'Zipline', contactName: 'Keenan Wyrobek', contactRole: 'CTO',
    domain: 'getzipline.com', email: 'keenan@getzipline.com',
    linkedin: 'https://www.linkedin.com/company/getzipline', tier: 'Warm', status: 'Uncontacted',
    savings: 2000, savingsLabel: '$2k–5k', techStack: 'Retail Data Platform',
    apiValidationKey: '', specialInterests: 'Real-time retail pricing',
    scratchpad: `# Zipline\n- **Contact**: TBD — CTO\n- **Intel**: Retail-focused data platform. Real-time pricing + inventory monitoring across thousands of retail sites.\n- **Next Action**: Identify contact.`
  },

  // ── COLD TIER ─────────────────────────────────────────
  {
    id: '28', name: 'Inriver', contactName: 'Stephen Kaufman', contactRole: 'CPO',
    domain: 'inriver.com', email: 'stephen.kaufman@inriver.com',
    linkedin: 'https://www.linkedin.com/company/inriver', tier: 'Cold', status: 'Uncontacted',
    savings: 2000, savingsLabel: '$2k–4k', techStack: 'PIM Platform',
    apiValidationKey: '', specialInterests: 'PIM web monitoring',
    scratchpad: `# Inriver\n- **Contact**: TBD — CTO\n- **Intel**: Product information management. Could integrate Glazyr to monitor product data across the web.\n- **Next Action**: Identify contact.`
  },
  {
    id: '29', name: 'Salsify', contactName: 'Adam Ferrari', contactRole: 'EVP Engineering',
    domain: 'salsify.com', email: 'adam.ferrari@salsify.com',
    linkedin: 'https://www.linkedin.com/company/salsify', tier: 'Cold', status: 'Uncontacted',
    savings: 2000, savingsLabel: '$2k–4k', techStack: 'PIM, Commerce Platform',
    apiValidationKey: '', specialInterests: 'PIM competitive monitoring',
    scratchpad: `# Salsify\n- **Contact**: TBD — CTO\n- **Intel**: Leading PIM platform. Needs robust web interaction for product content management.\n- **Next Action**: Identify contact.`
  },
  {
    id: '11', name: 'Kadoa', contactName: 'Adrian Cioroianu', contactRole: 'Co-founder & CEO',
    domain: 'kadoa.com', email: 'adrian@kadoa.com',
    linkedin: 'https://www.linkedin.com/company/kadoa', tier: 'Cold', status: 'Uncontacted',
    savings: 500, savingsLabel: '$500–2k', techStack: 'AI Web Scraping',
    apiValidationKey: '', specialInterests: 'Future fit',
    scratchpad: `# Kadoa\n- **Contact**: Adrian Cioroianu — Co-founder & CEO\n- **Intel**: Too early for enterprise deal. Warm for 6–12 months out.\n- **Next Action**: Revisit in 6 months.`
  },
  {
    id: '12', name: 'MultiOn', contactName: 'Div Garg', contactRole: 'Co-founder & CEO',
    domain: 'multion.ai', email: 'div@multion.ai',
    linkedin: 'https://www.linkedin.com/in/divgarg9', tier: 'Cold', status: 'Uncontacted',
    savings: 1000, savingsLabel: '$1k–3k', techStack: 'AI Agents, Stanford AI',
    apiValidationKey: '', specialInterests: 'Scale trigger',
    scratchpad: `# MultiOn\n- **Contact**: Div Garg — Co-founder & CEO\n- **Intel**: Stanford AI, 6 employees. Active podcaster — easy to warm up via Twitter/X.\n- **Next Action**: Warm up via social, then outreach.`
  },
];

const CRMContext = createContext<CRMContextType | undefined>(undefined);

export const CRMProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [selectedProspectId, setSelectedProspectId] = useState<string>('1');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterTier, setFilterTier] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('glazyr_crm_prospects');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setProspects(parsed);
        if (parsed.length > 0) {
          setSelectedProspectId(parsed[0].id);
        }
      } catch (e) {
        console.error('Failed to parse saved prospects, loading defaults', e);
        setProspects(DEFAULT_PROSPECTS);
      }
    } else {
      setProspects(DEFAULT_PROSPECTS);
      localStorage.setItem('glazyr_crm_prospects', JSON.stringify(DEFAULT_PROSPECTS));
    }
  }, []);

  // Save to localStorage when prospects change
  const saveProspects = (updatedList: Prospect[]) => {
    setProspects(updatedList);
    localStorage.setItem('glazyr_crm_prospects', JSON.stringify(updatedList));
  };

  const selectProspect = (id: string) => {
    setSelectedProspectId(id);
  };

  const updateProspect = (updated: Prospect) => {
    const newList = prospects.map((p) => (p.id === updated.id ? updated : p));
    saveProspects(newList);
  };

  const addProspect = (newP: Omit<Prospect, 'id'>) => {
    const id = Date.now().toString();
    const newProspect: Prospect = { ...newP, id };
    const newList = [...prospects, newProspect];
    saveProspects(newList);
    setSelectedProspectId(id);
  };

  const selectedProspect = prospects.find((p) => p.id === selectedProspectId) || null;

  return (
    <CRMContext.Provider
      value={{
        prospects,
        selectedProspect,
        selectProspect,
        updateProspect,
        addProspect,
        searchTerm,
        setSearchTerm,
        filterTier,
        setFilterTier,
        filterStatus,
        setFilterStatus,
      }}
    >
      {children}
    </CRMContext.Provider>
  );
};

export const useCRM = () => {
  const context = useContext(CRMContext);
  if (!context) {
    throw new Error('useCRM must be used within a CRMProvider');
  }
  return context;
};
