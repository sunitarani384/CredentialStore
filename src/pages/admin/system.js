// src/pages/admin/system.js
import { useState, useEffect } from 'react'
import Head from 'next/head'
import AdminLayout from '../../components/AdminLayout'
import { supabase } from '../../lib/supabase'
import { Activity, Zap, Server, Clock, CheckCircle2, AlertCircle } from 'lucide-react'

export default function AdminSystemMonitor() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [pinging, setPingping] = useState(false)
  const [lastPing, setLastPing] = useState(null)

  useEffect(() => {
    fetchLogs()
  }, [])

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('system_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) throw error
      setLogs(data || [])
      
      if (data && data.length > 0) {
        setLastPing(data[0].created_at)
      }
    } catch (err) {
      console.error('Error fetching logs:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleManualPing = async () => {
    setPingping(true)
    try {
      const res = await fetch('/api/keep-alive')
      if (!res.ok) throw new Error('Failed to ping server')
      
      // Refresh the logs immediately after pinging
      await fetchLogs()
    } catch (err) {
      alert(err.message)
    } finally {
      setPingping(false)
    }
  }

  // Calculate time since last ping
  const getStatusColor = () => {
    if (!lastPing) return 'bg-red'
    const hoursSince = (new Date() - new Date(lastPing)) / (1000 * 60 * 60)
    if (hoursSince < 24) return 'bg-green' // Healthy (pinged within 24 hours)
    if (hoursSince < 48) return 'bg-yellow' // Warning
    return 'bg-red' // Critical (Cron might be failing)
  }

  return (
    <AdminLayout title="System Monitor">
      <Head>
        <title>System Health | Admin Portal</title>
      </Head>

      <div className="admin-page-wrapper">
        <header className="admin-header">
          <div className="title-block">
            <Activity size={24} color="#000080" />
            <h1>System Health & Keep-Alive</h1>
          </div>
          <p>Monitor database activity to ensure the Supabase free-tier project remains active.</p>
        </header>

        <div className="monitor-grid">
          {/* CONTROL PANEL */}
          <div className="control-panel">
            <div className="status-card">
              <div className="sc-header">
                <Server size={16} color="#64748b" />
                <span>Supabase Status</span>
              </div>
              <div className="sc-body">
                <div className={`pulse-indicator ${getStatusColor()}`}></div>
                <div className="status-text">
                  <h3>{getStatusColor() === 'bg-green' ? 'System Active' : 'Action Required'}</h3>
                  <p>
                    Last Ping: {lastPing 
                      ? new Date(lastPing).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) 
                      : 'Never'}
                  </p>
                </div>
              </div>
            </div>

            <div className="action-card">
              <h3>Manual Override</h3>
              <p>Force an API request to Supabase right now. This resets the 7-day inactivity pause timer.</p>
              <button 
                onClick={handleManualPing} 
                disabled={pinging} 
                className="ping-btn"
              >
                {pinging ? (
                  <span className="flex-center"><Zap size={16} className="spin" /> Pinging Database...</span>
                ) : (
                  <span className="flex-center"><Zap size={16} /> Ping Database Now</span>
                )}
              </button>
            </div>
          </div>

          {/* LOGS TABLE */}
          <div className="logs-panel">
            <div className="table-section-title">
              <h3><Clock size={16} /> Automated Ping History (Last 50)</h3>
            </div>
            
            <div className="admin-table-container">
              <div className="table-header">
                <div className="th-col">Timestamp</div>
                <div className="th-col">Event Type</div>
                <div className="th-col">Result</div>
              </div>

              {loading ? (
                <div className="tr-skel" />
              ) : logs.length === 0 ? (
                <div className="empty-row">No ping logs found. Run a manual ping to start.</div>
              ) : (
                <div className="logs-scroll-area">
                  {logs.map(log => (
                    <div key={log.id} className="table-row">
                      <div className="td-col font-mono text-dark">
                        {new Date(log.created_at).toLocaleString('en-IN', {
                          year: 'numeric', month: 'short', day: 'numeric',
                          hour: '2-digit', minute: '2-digit', second: '2-digit'
                        })}
                      </div>
                      <div className="td-col">
                        <span className="event-badge">{log.event_type}</span>
                      </div>
                      <div className="td-col success-text">
                        <CheckCircle2 size={14} /> {log.message}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .admin-page-wrapper { min-height: calc(100vh - 200px); padding: 48px 24px; max-width: 1200px; margin: 0 auto; }
        .admin-header { margin-bottom: 32px; border-bottom: 1px solid #cbd5e1; padding-bottom: 24px; }
        .title-block { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
        .title-block h1 { margin: 0; font-size: 24px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: -0.02em; }
        .admin-header p { margin: 0; font-size: 13px; color: #64748b; font-weight: 500; }

        .monitor-grid { display: grid; grid-template-columns: 350px 1fr; gap: 32px; align-items: start; }
        
        .control-panel { display: flex; flex-direction: column; gap: 24px; }
        
        .status-card, .action-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); }
        .sc-header { display: flex; align-items: center; gap: 8px; font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 20px; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px; }
        .sc-body { display: flex; align-items: center; gap: 16px; }
        
        .pulse-indicator { width: 16px; height: 16px; border-radius: 50%; position: relative; }
        .pulse-indicator::after { content: ''; position: absolute; inset: -4px; border-radius: 50%; opacity: 0.5; animation: pulse 2s infinite; }
        .bg-green { background: #10b981; } .bg-green::after { background: #10b981; }
        .bg-yellow { background: #f59e0b; } .bg-yellow::after { background: #f59e0b; }
        .bg-red { background: #ef4444; } .bg-red::after { background: #ef4444; }
        
        .status-text h3 { margin: 0 0 4px; font-size: 16px; font-weight: 800; color: #0f172a; }
        .status-text p { margin: 0; font-size: 12px; color: #64748b; font-family: monospace; }

        .action-card h3 { margin: 0 0 8px; font-size: 14px; font-weight: 800; color: #0f172a; text-transform: uppercase; }
        .action-card p { margin: 0 0 20px; font-size: 13px; color: #64748b; line-height: 1.5; }
        
        .ping-btn { width: 100%; background: #000080; color: #fff; border: none; padding: 14px; border-radius: 6px; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; cursor: pointer; transition: all 0.2s; }
        .ping-btn:hover:not(:disabled) { background: #36baad; box-shadow: 0 4px 12px rgba(54,186,173,0.3); }
        .ping-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        .flex-center { display: flex; align-items: center; justify-content: center; gap: 8px; }
        .spin { animation: spin 1s linear infinite; }

        .table-section-title { margin-bottom: 16px; display: flex; align-items: center; }
        .table-section-title h3 { margin: 0; display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; }

        .admin-table-container { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
        .table-header { display: grid; grid-template-columns: 1.5fr 1fr 2fr; gap: 16px; padding: 12px 20px; background: #f8fafc; border-bottom: 2px solid #e2e8f0; font-size: 11px; font-weight: 800; text-transform: uppercase; color: #64748b; letter-spacing: 0.05em; }
        
        .logs-scroll-area { max-height: 600px; overflow-y: auto; }
        .table-row { display: grid; grid-template-columns: 1.5fr 1fr 2fr; gap: 16px; padding: 14px 20px; border-bottom: 1px solid #f1f5f9; align-items: center; }
        .table-row:last-child { border-bottom: none; }
        .table-row:hover { background: #f8fafc; }
        
        .td-col { font-size: 13px; font-weight: 600; color: #475569; }
        .text-dark { color: #0f172a; }
        .font-mono { font-family: monospace; }
        
        .event-badge { background: #e0e7ff; color: #3730a3; padding: 4px 8px; border-radius: 4px; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; }
        .success-text { display: flex; align-items: center; gap: 6px; color: #059669; font-weight: 700; }

        .tr-skel { height: 40px; margin: 16px; background: #f1f5f9; border-radius: 4px; animation: shimmer 1.5s infinite; }
        .empty-row { padding: 48px; text-align: center; color: #94a3b8; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }

        @keyframes pulse { 0% { transform: scale(0.8); opacity: 0.5; } 100% { transform: scale(2); opacity: 0; } }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes shimmer { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }

        @media (max-width: 1024px) {
          .monitor-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </AdminLayout>
  )
}
