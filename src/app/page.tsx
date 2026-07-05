import { CRMProvider } from '@/lib/store';
import { ProspectList } from '@/components/ProspectList';
import { Scratchpad } from '@/components/Scratchpad';
import { SalesAgent } from '@/components/SalesAgent';

export default function Home() {
  return (
    <CRMProvider>
      <main className="app-layout">
        <ProspectList />
        <div className="panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Scratchpad />
        </div>
        <SalesAgent />
      </main>
    </CRMProvider>
  );
}
