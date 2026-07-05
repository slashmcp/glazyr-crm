'use client';

import React, { useState } from 'react';
import { useCRM } from '@/lib/store';
import { Prospect, Tier, OutreachStatus } from '@/types/crm';
import { Search, Plus, X } from 'lucide-react';

export const ProspectList: React.FC = () => {
  const {
    prospects, selectedProspect, selectProspect, addProspect,
    searchTerm, setSearchTerm, filterTier, setFilterTier, filterStatus, setFilterStatus,
  } = useCRM();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newProspect, setNewProspect] = useState({
    name: '', contactName: '', contactRole: '', domain: '', email: '', linkedin: '',
    tier: 'Warm' as Tier, status: 'Uncontacted' as OutreachStatus,
    savings: 5000, savingsLabel: '$5k', techStack: '', apiValidationKey: '',
    specialInterests: '', scratchpad: ''
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProspect.name) return;
    const formattedScratch = `# ${newProspect.name}\n- **Contact**: ${newProspect.contactName} — ${newProspect.contactRole}\n- **Next Action**: Execute technical discovery track.`;
    addProspect({ ...newProspect, scratchpad: formattedScratch });
    setNewProspect({
      name: '', contactName: '', contactRole: '', domain: '', email: '', linkedin: '',
      tier: 'Warm', status: 'Uncontacted', savings: 5000, savingsLabel: '$5k',
      techStack: '', apiValidationKey: '', specialInterests: '', scratchpad: ''
    });
    setShowAddForm(false);
  };

  const filteredProspects = prospects.filter((p) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch = p.name.toLowerCase().includes(q) || p.contactName.toLowerCase().includes(q) || p.domain.toLowerCase().includes(q);
    const matchesTier = filterTier === 'ALL' || p.tier === filterTier;
    const matchesStatus = filterStatus === 'ALL' || p.status === filterStatus;
    return matchesSearch && matchesTier && matchesStatus;
  });

  const tierCounts = { Hot: 0, Warm: 0, Cold: 0 };
  prospects.forEach(p => tierCounts[p.tier]++);

  return (
    <div className="panel" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Pipeline ({prospects.length})
        </span>
        <button className="btn btn-primary" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => setShowAddForm(true)}>
          <Plus size={12} />
        </button>
      </div>

      {/* Search + Filters Row */}
      <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '5px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={12} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input type="text" className="input-field" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '26px', padding: '5px 5px 5px 26px', fontSize: '11px' }} />
        </div>
        <select className="input-field" style={{ padding: '5px 4px', fontSize: '10px', width: '68px' }} value={filterTier} onChange={(e) => setFilterTier(e.target.value)}>
          <option value="ALL">All</option>
          <option value="Hot">Hot ({tierCounts.Hot})</option>
          <option value="Warm">Warm ({tierCounts.Warm})</option>
          <option value="Cold">Cold ({tierCounts.Cold})</option>
        </select>
        <select className="input-field" style={{ padding: '5px 4px', fontSize: '10px', width: '82px' }} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="ALL">Status</option>
          <option value="Uncontacted">New</option>
          <option value="Outreach Sent">Sent</option>
          <option value="Meeting Booked">Meeting</option>
          <option value="Negotiating">Negotiating</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {/* Compact List */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {filteredProspects.length === 0 ? (
          <div style={{ padding: '24px 14px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>No targets match</div>
        ) : (
          filteredProspects.map((p) => {
            const isSelected = selectedProspect?.id === p.id;
            const tierColor = p.tier === 'Hot' ? 'var(--status-hot)' : p.tier === 'Warm' ? 'var(--status-warm)' : 'var(--text-muted)';
            return (
              <div key={p.id} onClick={() => selectProspect(p.id)}
                style={{
                  padding: '8px 12px',
                  borderBottom: '1px solid var(--border-color)',
                  cursor: 'pointer',
                  backgroundColor: isSelected ? 'var(--accent-primary-subtle)' : 'transparent',
                  borderLeft: isSelected ? '3px solid var(--accent-primary)' : '3px solid transparent',
                  transition: 'all 0.1s ease',
                }}
                className="prospect-card"
              >
                {/* Row 1: Company + Tier dot */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                  <span style={{ fontWeight: 600, fontSize: '12px', color: isSelected ? 'var(--accent-primary)' : 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '160px' }}>
                    {p.name}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--accent-primary)', fontWeight: 600 }}>{p.savingsLabel}</span>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: tierColor, flexShrink: 0 }} />
                  </div>
                </div>
                {/* Row 2: Contact + Status */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '140px' }}>
                    {p.contactName}
                  </span>
                  <span style={{
                    fontSize: '9px', fontFamily: 'var(--font-mono)', fontWeight: 600, textTransform: 'uppercase',
                    color: p.status === 'Meeting Booked' || p.status === 'Negotiating' ? 'var(--accent-primary)' : p.status === 'Outreach Sent' ? 'var(--status-warm)' : 'var(--text-muted)',
                  }}>
                    {p.status === 'Uncontacted' ? 'NEW' : p.status === 'Outreach Sent' ? 'SENT' : p.status === 'Meeting Booked' ? 'MEETING' : p.status.toUpperCase()}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Target Modal */}
      {showAddForm && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100, padding: '20px', backdropFilter: 'blur(4px)' }}>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-active)', borderRadius: 'var(--radius-md)', width: '100%', maxWidth: '420px', boxShadow: 'var(--shadow-lg)', overflow: 'hidden' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Add Prospect</span>
              <button onClick={() => setShowAddForm(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={14} /></button>
            </div>
            <form onSubmit={handleAddSubmit} style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input className="input-field" placeholder="Company *" required value={newProspect.name} onChange={(e) => setNewProspect({ ...newProspect, name: e.target.value })} style={{ fontSize: '12px', padding: '7px 10px' }} />
                <input className="input-field" placeholder="Domain" value={newProspect.domain} onChange={(e) => setNewProspect({ ...newProspect, domain: e.target.value })} style={{ fontSize: '12px', padding: '7px 10px' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input className="input-field" placeholder="Contact Name" value={newProspect.contactName} onChange={(e) => setNewProspect({ ...newProspect, contactName: e.target.value })} style={{ fontSize: '12px', padding: '7px 10px' }} />
                <input className="input-field" placeholder="Role" value={newProspect.contactRole} onChange={(e) => setNewProspect({ ...newProspect, contactRole: e.target.value })} style={{ fontSize: '12px', padding: '7px 10px' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input className="input-field" placeholder="Email" value={newProspect.email} onChange={(e) => setNewProspect({ ...newProspect, email: e.target.value })} style={{ fontSize: '12px', padding: '7px 10px' }} />
                <input className="input-field" placeholder="Savings (e.g. $5k–10k)" value={newProspect.savingsLabel} onChange={(e) => setNewProspect({ ...newProspect, savingsLabel: e.target.value })} style={{ fontSize: '12px', padding: '7px 10px' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <select className="input-field" value={newProspect.tier} onChange={(e) => setNewProspect({ ...newProspect, tier: e.target.value as Tier })} style={{ fontSize: '12px', padding: '7px 10px' }}>
                  <option value="Hot">Hot</option><option value="Warm">Warm</option><option value="Cold">Cold</option>
                </select>
                <select className="input-field" value={newProspect.status} onChange={(e) => setNewProspect({ ...newProspect, status: e.target.value as OutreachStatus })} style={{ fontSize: '12px', padding: '7px 10px' }}>
                  <option value="Uncontacted">Uncontacted</option><option value="Outreach Sent">Outreach Sent</option><option value="Meeting Booked">Meeting Booked</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', marginTop: '6px' }}>
                <button type="button" className="btn" onClick={() => setShowAddForm(false)} style={{ fontSize: '11px', padding: '6px 12px' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ fontSize: '11px', padding: '6px 12px' }}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
