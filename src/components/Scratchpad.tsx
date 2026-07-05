'use client';

import React, { useState, useEffect } from 'react';
import { useCRM } from '@/lib/store';
import { Prospect, Tier, OutreachStatus } from '@/types/crm';
import { Copy, Save, ShieldAlert, Award, ArrowUpRight, Mail, Sparkles, Send } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export const Scratchpad: React.FC = () => {
  const { selectedProspect, updateProspect } = useCRM();
  const [copied, setCopied] = useState(false);

  // Local edit states
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactRole, setContactRole] = useState('');
  const [email, setEmail] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [tier, setTier] = useState<Tier>('Warm');
  const [status, setStatus] = useState<OutreachStatus>('Uncontacted');
  const [savingsLabel, setSavingsLabel] = useState('');
  const [techStack, setTechStack] = useState('');
  const [apiValidationKey, setApiValidationKey] = useState('');
  const [specialInterests, setSpecialInterests] = useState('');
  const [scratchpadText, setScratchpadText] = useState('');
  
  // Email Automation State
  const [isDraftingEmail, setIsDraftingEmail] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [showEmailDraft, setShowEmailDraft] = useState(false);

  // Sync state
  useEffect(() => {
    if (selectedProspect) {
      setName(selectedProspect.name);
      setContactName(selectedProspect.contactName || '');
      setContactRole(selectedProspect.contactRole || '');
      setEmail(selectedProspect.email || '');
      setLinkedin(selectedProspect.linkedin || '');
      setTier(selectedProspect.tier);
      setStatus(selectedProspect.status);
      setSavingsLabel(selectedProspect.savingsLabel || '');
      setTechStack(selectedProspect.techStack || '');
      setApiValidationKey(selectedProspect.apiValidationKey || '');
      setSpecialInterests(selectedProspect.specialInterests || '');
      setScratchpadText(selectedProspect.scratchpad || '');
      setShowEmailDraft(false);
      setEmailSubject('');
      setEmailBody('');
    }
  }, [selectedProspect]);

  if (!selectedProspect) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-muted)' }}>
        <div style={{ textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
          <ShieldAlert size={24} style={{ marginBottom: '8px', color: 'var(--accent-warm)' }} />
          <div style={{ fontSize: '11px' }}>NO ACTIVE PROSPECT SELECTED</div>
        </div>
      </div>
    );
  }

  const handleCopyEmail = async () => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleSaveProfile = () => {
    const updated: Prospect = {
      ...selectedProspect,
      name, contactName, contactRole, email, linkedin, tier, status,
      savingsLabel, techStack, apiValidationKey, specialInterests, scratchpad: scratchpadText
    };
    updateProspect(updated);
  };

  const handleGenerateEmail = async () => {
    if (!selectedProspect) return;
    setIsDraftingEmail(true);
    setShowEmailDraft(true);
    setEmailSubject('');
    setEmailBody('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: 'Draft a highly personalized B2B cold email based on my CRM notes.' }],
          mode: 'email',
          prospect: selectedProspect
        })
      });

      if (!res.ok || !res.body) throw new Error('Failed to generate email');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        
        // Parse Subject vs Body as it streams
        if (fullText.startsWith('Subject: ')) {
          const lines = fullText.split('\n');
          setEmailSubject(lines[0].replace('Subject: ', ''));
          setEmailBody(lines.slice(1).join('\n').trimStart());
        } else {
          setEmailBody(fullText);
        }
      }
    } catch (err) {
      console.error(err);
      setEmailBody('Error generating email draft.');
    } finally {
      setIsDraftingEmail(false);
    }
  };

  const handleSendViaGmail = () => {
    if (!email) {
      alert("No email address found for this prospect.");
      return;
    }
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    window.open(url, '_blank');
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-surface)' }}>
      {/* Top Header Bar */}
      <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Award size={14} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Target Intelligence
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ThemeToggle />
          <button className="btn btn-outline" onClick={handleGenerateEmail} disabled={isDraftingEmail} style={{ padding: '4px 10px', fontSize: '11px', borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}>
            {isDraftingEmail ? <Sparkles size={12} className="pulse" /> : <Mail size={12} />} 
            {isDraftingEmail ? 'Drafting...' : 'Automate Outreach'}
          </button>
          <button className="btn btn-green" onClick={handleSaveProfile} style={{ padding: '4px 10px', fontSize: '11px' }}>
            <Save size={12} /> Save
          </button>
        </div>
      </div>

      {/* Split Content Area */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        
        {/* Left Side: Compact Form (40%) */}
        <div style={{ width: '40%', minWidth: '300px', borderRight: '1px solid var(--border-color)', overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <input type="text" className="input-field" value={name} onChange={(e) => setName(e.target.value)} style={{ fontSize: '14px', fontWeight: 600, padding: '4px 0', border: 'none', background: 'transparent', color: 'var(--accent-primary)' }} />
            <input type="text" className="input-field" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Contact Name" style={{ fontSize: '12px', padding: '4px 0', border: 'none', background: 'transparent' }} />
            <input type="text" className="input-field" value={contactRole} onChange={(e) => setContactRole(e.target.value)} placeholder="Role" style={{ fontSize: '11px', color: 'var(--text-secondary)', padding: '4px 0', border: 'none', background: 'transparent' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '2px', fontFamily: 'var(--font-mono)' }}>Deal Tier</label>
              <select className="input-field" value={tier} onChange={(e) => setTier(e.target.value as Tier)} style={{ fontSize: '11px', padding: '4px 6px' }}>
                <option value="Hot">Hot</option><option value="Warm">Warm</option><option value="Cold">Cold</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '2px', fontFamily: 'var(--font-mono)' }}>Status</label>
              <select className="input-field" value={status} onChange={(e) => setStatus(e.target.value as OutreachStatus)} style={{ fontSize: '11px', padding: '4px 6px' }}>
                <option value="Uncontacted">Uncontacted</option><option value="Outreach Sent">Outreach Sent</option><option value="Meeting Booked">Meeting Booked</option><option value="Negotiating">Negotiating</option><option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '2px', fontFamily: 'var(--font-mono)' }}>Outreach Vectors</label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <input type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} style={{ fontSize: '11px', padding: '5px 8px', paddingRight: '24px' }} placeholder="Email" />
                <button onClick={handleCopyEmail} style={{ position: 'absolute', right: '4px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: copied ? 'var(--accent-primary)' : 'var(--text-muted)', cursor: 'pointer' }}>
                  <Copy size={12} />
                </button>
              </div>
              <a href={linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-cyan" style={{ padding: '5px 8px', fontSize: '11px' }}>
                <ArrowUpRight size={12} /> LinkedIn
              </a>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '2px', fontFamily: 'var(--font-mono)' }}>Est. Savings</label>
            <input type="text" className="input-field" value={savingsLabel} onChange={(e) => setSavingsLabel(e.target.value)} style={{ fontSize: '11px', padding: '5px 8px' }} placeholder="$5k/mo" />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '2px', fontFamily: 'var(--font-mono)' }}>Pitch Angle / Special Interests</label>
            <input type="text" className="input-field" value={specialInterests} onChange={(e) => setSpecialInterests(e.target.value)} style={{ fontSize: '11px', padding: '5px 8px' }} />
          </div>
          
          <div>
            <label style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '2px', fontFamily: 'var(--font-mono)' }}>Tech Stack</label>
            <input type="text" className="input-field" value={techStack} onChange={(e) => setTechStack(e.target.value)} style={{ fontSize: '11px', padding: '5px 8px' }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '2px', fontFamily: 'var(--font-mono)' }}>Custom API Validation Key</label>
            <input type="text" className="input-field" value={apiValidationKey} onChange={(e) => setApiValidationKey(e.target.value)} style={{ fontSize: '11px', padding: '5px 8px', fontFamily: 'var(--font-mono)' }} />
          </div>

        </div>

        {/* Right Side: Scratchpad Textarea (60%) */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-base)' }}>
          {showEmailDraft && (
            <div style={{ padding: '16px', borderBottom: '1px solid var(--accent-primary)', backgroundColor: 'var(--bg-surface-elevated)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent-primary)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={14} /> AI Outreach Draft
                </span>
                <button onClick={handleSendViaGmail} className="btn btn-primary" style={{ padding: '4px 12px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Send size={12} /> Send via Gmail
                </button>
              </div>
              <input 
                type="text" 
                value={emailSubject} 
                onChange={(e) => setEmailSubject(e.target.value)} 
                className="input-field" 
                style={{ fontSize: '12px', fontWeight: 600 }} 
                placeholder="Subject line..."
              />
              <textarea 
                value={emailBody} 
                onChange={(e) => setEmailBody(e.target.value)}
                className="input-field"
                style={{ fontSize: '12px', minHeight: '120px', resize: 'vertical' }}
                placeholder="Email body..."
              />
            </div>
          )}
          <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-surface)' }}>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>Markdown Notes</span>
          </div>
          <textarea
            value={scratchpadText}
            onChange={(e) => setScratchpadText(e.target.value)}
            style={{
              flex: 1,
              width: '100%',
              border: 'none',
              resize: 'none',
              padding: '16px',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              lineHeight: 1.6,
              color: 'var(--text-primary)',
              backgroundColor: 'transparent',
              outline: 'none'
            }}
            placeholder="Add meeting notes, call summaries, and next steps..."
          />
        </div>

      </div>
    </div>
  );
};
