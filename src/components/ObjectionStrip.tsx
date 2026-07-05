'use client';

import React from 'react';
import { ShieldAlert, Zap, DollarSign, Layers } from 'lucide-react';

interface ObjectionStripProps {
  onObjectionClick: (text: string) => void;
}

export const ObjectionStrip: React.FC<ObjectionStripProps> = ({ onObjectionClick }) => {
  const objections = [
    {
      label: 'Zero-Copy',
      icon: <Layers size={11} />,
      objectionText: 'We cannot afford host-to-device memory copy overhead. Our vision models need direct system-to-device sharing. How does Glazyr handle this?',
      color: 'var(--accent-cyan)'
    },
    {
      label: 'Frame Latency',
      icon: <Zap size={11} />,
      objectionText: 'Your frame streaming pipeline has too much jitter over mobile networks. Our latency SLAs are under 25ms. What is your mitigation strategy?',
      color: 'var(--accent-green)'
    },
    {
      label: 'Pricing Tiers',
      icon: <DollarSign size={11} />,
      objectionText: 'Your dedicated GPU node cluster pricing is too expensive compared to running on public Spot instances. How do we optimize infrastructure cost?',
      color: 'var(--accent-amber)'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
        <ShieldAlert size={12} /> Tactical Objection Handler
      </div>
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {objections.map((obj, idx) => (
          <button
            key={idx}
            className="btn"
            style={{
              flex: '1 1 auto',
              whiteSpace: 'nowrap',
              padding: '6px 12px',
              fontSize: '11px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              border: `1px solid rgba(255, 255, 255, 0.05)`,
              background: 'var(--bg-surface-elevated)',
            }}
            onClick={() => onObjectionClick(obj.objectionText)}
            title={obj.objectionText}
          >
            <span style={{ color: obj.color, display: 'flex', alignItems: 'center' }}>
              {obj.icon}
            </span>
            <span>{obj.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
