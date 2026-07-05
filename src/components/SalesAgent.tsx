'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useCRM } from '@/lib/store';
import { Play, Square, MessageSquare, AlertTriangle, Sparkles, Mic, Volume2 } from 'lucide-react';
import { ObjectionStrip } from './ObjectionStrip';

type Mode = 'prep' | 'roleplay' | 'coach';

export const SalesAgent: React.FC = () => {
  const { selectedProspect } = useCRM();

  const [mode, setMode] = useState<Mode>('prep');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [inputText, setInputText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState('');

  // Voice & STT States
  const [isSttListening, setIsSttListening] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [eqLevel, setEqLevel] = useState<number[]>([10, 10, 10, 10, 10, 10, 10, 10]);

  // Live Coach State
  const [coachTalkTrack, setCoachTalkTrack] = useState<string>('Select a prospect and speak or type to generate talk-tracks.');

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const eqIntervalRef = useRef<any>(null);

  // Initialize STT
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';

        rec.onresult = (e: any) => {
          let finalTranscript = '';
          let interimTranscript = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const transcript = e.results[i][0].transcript;
            if (e.results[i].isFinal) {
              finalTranscript += transcript + ' ';
            } else {
              interimTranscript += transcript;
            }
          }
          const activeTranscript = (finalTranscript || interimTranscript).trim();
          if (activeTranscript) setInputText(activeTranscript);
        };

        rec.onerror = () => setIsSttListening(false);
        rec.onend = () => setIsSttListening(false);
        recognitionRef.current = rec;
      }
    }
    return () => { recognitionRef.current?.abort(); };
  }, []);

  // Scroll on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamedText]);

  // Equalizer animation
  useEffect(() => {
    if (isVoiceActive || isSttListening || isStreaming) {
      eqIntervalRef.current = setInterval(() => {
        setEqLevel(Array.from({ length: 8 }, () => Math.floor(Math.random() * 80) + 20));
      }, 120);
    } else {
      clearInterval(eqIntervalRef.current);
      setEqLevel([10, 10, 10, 10, 10, 10, 10, 10]);
    }
    return () => clearInterval(eqIntervalRef.current);
  }, [isVoiceActive, isSttListening, isStreaming]);

  // Reset messages when mode or prospect changes (no auto-fire)
  useEffect(() => {
    setMessages([]);
    setStreamedText('');
    setCoachTalkTrack('Select a prospect and speak or type to generate talk-tracks.');
  }, [mode, selectedProspect]);

  const toggleStt = () => {
    if (!recognitionRef.current) return;
    if (isSttListening) {
      recognitionRef.current.stop();
      setIsSttListening(false);
    } else {
      setInputText('');
      recognitionRef.current.start();
      setIsSttListening(true);
    }
  };

  // Send to /api/chat
  const sendToChat = useCallback(async (
    msgs: { role: 'user' | 'assistant'; content: string }[],
    activeMode: Mode
  ): Promise<string> => {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: msgs, mode: activeMode, prospect: selectedProspect })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(err.error || `API returned ${res.status}`);
    }
    const reader = res.body?.getReader();
    const decoder = new TextDecoder();
    let fullText = '';
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value);
        setStreamedText(fullText);
      }
    }
    return fullText;
  }, [selectedProspect]);

  // Handle sending a message
  const handleSendMessage = async (textOverride?: string) => {
    const text = textOverride || inputText;
    if (!text.trim() || isStreaming) return;

    setInputText('');

    if (mode === 'coach') {
      // Coach: just get a one-liner
      setIsStreaming(true);
      setCoachTalkTrack('Analyzing...');
      try {
        const reply = await sendToChat([{ role: 'user', content: text }], 'coach');
        setCoachTalkTrack(reply.trim());
      } catch (err: any) {
        setCoachTalkTrack(`Error: ${err.message}`);
      } finally {
        setStreamedText('');
        setIsStreaming(false);
      }
      return;
    }

    // Prep or Roleplay: append to conversation
    const newMessages = [...messages, { role: 'user' as const, content: text }];
    setMessages(newMessages);
    setIsStreaming(true);
    setStreamedText('');

    try {
      const reply = await sendToChat(newMessages, mode);
      setMessages([...newMessages, { role: 'assistant', content: reply }]);
      
      // High-Quality ElevenLabs TTS via Backend
      if (isVoiceActive) {
        try {
          const audioRes = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: reply })
          });
          
          if (audioRes.ok) {
            const blob = await audioRes.blob();
            const audioUrl = URL.createObjectURL(blob);
            const audio = new Audio(audioUrl);
            audio.play();
          } else {
            console.error('TTS Failed', await audioRes.text());
          }
        } catch (e) {
          console.error('Failed to play ElevenLabs audio', e);
        }
      }
    } catch (err: any) {
      setMessages([...newMessages, { role: 'assistant', content: `Error: ${err.message}` }]);
    } finally {
      setStreamedText('');
      setIsStreaming(false);
    }
  };

  // Objection shortcuts
  const triggerObjection = (text: string) => handleSendMessage(text);

  // Free Voice Session (Native Browser TTS)
  const startVoiceSession = () => {
    if (!('speechSynthesis' in window)) {
      setVoiceError('Your browser does not support text-to-speech.');
      return;
    }
    setIsVoiceActive(true);
    setVoiceError(null);
  };

  const stopVoiceSession = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsVoiceActive(false);
  };

  const modeLabels: Record<Mode, string> = {
    prep: 'Call Prep',
    roleplay: 'Buyer Sim',
    coach: 'Live Coach',
  };

  const statusLabel = () => {
    if (mode === 'coach') return isSttListening ? 'LISTENING...' : 'STANDBY';
    if (mode === 'roleplay') return isVoiceActive ? 'VOICE SESSION ACTIVE' : 'READY';
    return isStreaming ? 'GENERATING...' : 'READY';
  };

  return (
    <div className="panel panel-last sales-agent-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div className="panel-header" style={{ padding: '10px 14px' }}>
        <h2 style={{ fontSize: '11px' }}>
          <Volume2 size={13} style={{ color: 'var(--accent-primary)' }} />
          Co-Pilot
        </h2>
        <div style={{ display: 'flex', gap: '2px', background: 'var(--bg-surface-elevated)', padding: '2px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          {(['prep', 'roleplay', 'coach'] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                background: mode === m ? 'var(--bg-surface)' : 'transparent',
                color: mode === m ? 'var(--text-primary)' : 'var(--text-muted)',
                border: mode === m ? '1px solid var(--border-color)' : '1px solid transparent',
                padding: '4px 8px',
                fontSize: '10px',
                fontWeight: mode === m ? 600 : 400,
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {modeLabels[m]}
            </button>
          ))}
        </div>
      </div>

      <div className="panel-body" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '12px', overflow: 'hidden' }}>

        {/* Status bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px', background: 'var(--bg-surface-elevated)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', marginBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className={`pulse-indicator ${isVoiceActive ? 'pulse-red' : ''}`} style={{ width: '5px', height: '5px' }} />
            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
              {statusLabel()}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: '14px' }}>
            {eqLevel.map((lvl, idx) => (
              <div key={idx} style={{
                width: '2px', height: `${lvl}%`,
                background: isVoiceActive ? 'var(--status-hot)' : 'var(--accent-primary)',
                transition: 'height 0.1s ease', borderRadius: '1px',
              }} />
            ))}
          </div>
        </div>

        {/* Chat / Coach Area */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', marginBottom: '10px' }}>

          {mode === 'coach' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', height: '100%' }}>
              <div style={{
                background: 'var(--accent-primary-subtle)',
                border: '1px solid var(--accent-primary-border)',
                borderRadius: 'var(--radius-md)',
                padding: '24px 20px',
                minHeight: '120px',
                display: 'flex', flexDirection: 'column', justifyContent: 'center',
                position: 'relative',
              }}>
                <div style={{ position: 'absolute', top: '10px', left: '12px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '9px', fontWeight: 600, color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  <Sparkles size={10} /> Live Talk-Track
                </div>
                <p style={{ fontSize: '15px', lineHeight: 1.6, fontWeight: 500, color: 'var(--text-primary)', textAlign: 'center', marginTop: '8px' }}>
                  {isStreaming ? <span>Compiling<span className="terminal-cursor" /></span> : coachTalkTrack}
                </p>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px', letterSpacing: '0.04em' }}>Transcript Feed</span>
                <div style={{
                  background: 'var(--bg-surface-elevated)', border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)', padding: '12px',
                  fontSize: '13px', color: 'var(--text-secondary)', minHeight: '80px', overflowY: 'auto',
                }}>
                  {inputText
                    ? <span>{inputText}<span className="terminal-cursor" /></span>
                    : <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Toggle mic or type a client objection below...</span>
                  }
                </div>
              </div>
            </div>
          ) : (
            <div className="chat-messages">
              {messages.length === 0 && !isStreaming ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                  {mode === 'prep'
                    ? 'Type a question or click an objection to start call prep.'
                    : 'Start the buyer simulation by sending a pitch.'}
                </div>
              ) : (
                messages.map((m, idx) => (
                  <div key={idx} className={`message-bubble ${m.role === 'user' ? 'message-user' : 'message-agent'}`}>
                    <div className="message-agent-preamble">
                      {m.role === 'user' ? 'YOU' : mode === 'roleplay' ? 'BUYER' : 'CO-PILOT'}
                    </div>
                    {m.content}
                  </div>
                ))
              )}
              {streamedText && (
                <div className="message-bubble message-agent">
                  <div className="message-agent-preamble">CO-PILOT</div>
                  {streamedText}<span className="terminal-cursor" />
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {/* Bottom Controls */}
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <ObjectionStrip onObjectionClick={triggerObjection} />

          {voiceError && mode === 'roleplay' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'var(--status-warm-bg)', border: '1px solid var(--status-warm-border)', padding: '4px 8px', borderRadius: 'var(--radius-sm)', fontSize: '10px', color: 'var(--status-warm)' }}>
              <AlertTriangle size={10} /><span>{voiceError}</span>
            </div>
          )}

          {mode === 'roleplay' && (
            <div style={{ marginBottom: '2px' }}>
              {!isVoiceActive ? (
                <button className="btn btn-green" style={{ width: '100%', padding: '6px' }} onClick={startVoiceSession}>
                  <Play size={12} /> Start Voice Session
                </button>
              ) : (
                <button className="btn btn-red" style={{ width: '100%', padding: '6px' }} onClick={stopVoiceSession}>
                  <Square size={12} /> End Voice Session
                </button>
              )}
            </div>
          )}

          <div style={{ display: 'flex', gap: '4px' }}>
            {recognitionRef.current && (
              <button className={`btn ${isSttListening ? 'btn-red' : ''}`} style={{ padding: '6px' }} onClick={toggleStt} title="Speech-to-Text">
                <Mic size={13} />
              </button>
            )}
            <input
              type="text"
              className="input-field"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(); }}
              placeholder={mode === 'coach' ? "Type what the client said..." : "Ask the co-pilot..."}
              style={{ fontSize: '11px', padding: '6px 8px' }}
            />
            <button className="btn btn-cyan" onClick={() => handleSendMessage()} style={{ padding: '6px 10px' }}>
              <MessageSquare size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
