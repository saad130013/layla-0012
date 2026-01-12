
import React, { useState, useMemo } from 'react';
import { Employee, ValidationState } from '../types';
import { 
  Users, ShieldCheck, Printer, Building2, Search, Landmark, CreditCard, Hash, Globe, Info
} from 'lucide-react';

interface Props {
  data: Employee[];
  validation: ValidationState;
}

const ReportView: React.FC<Props> = ({ data, validation }) => {
  const [selectedRegion, setSelectedRegion] = useState<string>(validation.validationTable[0]?.name || '');
  const [searchTerm, setSearchTerm] = useState('');

  const reportRef = useMemo(() => `REG-${Math.random().toString(36).substr(2, 6).toUpperCase()}`, []);
  const reportDate = useMemo(() => new Date().toLocaleString('en-US', { 
    dateStyle: 'medium', 
    timeStyle: 'short' 
  }), []);

  const regionalEmployees = useMemo(() => {
    return data.filter(emp => emp.Area === selectedRegion);
  }, [data, selectedRegion]);

  const stats = useMemo(() => {
    const locations = new Set(regionalEmployees.map(e => e.LOCATION)).size;
    const supervisors = regionalEmployees.filter(e => {
      const p = e.POSITION?.toLowerCase() || '';
      return p.includes('supervisor') || p.includes('lead') || p.includes('manager');
    }).length;
    return { total: regionalEmployees.length, locations, supervisors };
  }, [regionalEmployees]);

  const filteredData = useMemo(() => {
    if (!searchTerm) return regionalEmployees;
    const s = searchTerm.toLowerCase();
    return regionalEmployees.filter(emp => 
      emp["NAME (ENG)"].toLowerCase().includes(s) || 
      emp["EMP"]?.toString().includes(s) || 
      emp["ID#"]?.toString().includes(s) ||
      emp["MRN"]?.toString().includes(s) ||
      emp["Nationality"]?.toLowerCase().includes(s)
    );
  }, [regionalEmployees, searchTerm]);

  return (
    <div className="space-y-6">
      <style>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 5mm 4mm 5mm 4mm;
          }
          body {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact;
          }
          .no-print { display: none !important; }
          
          #pdf-content {
            direction: ltr !important;
            text-align: left !important;
            font-family: 'Segoe UI', Tahoma, sans-serif !important;
            width: 100% !important;
          }

          .print-header {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            height: 14px;
            display: flex !important;
            justify-content: space-between;
            align-items: center;
            border-bottom: 0.5pt solid #334155;
            padding-bottom: 1px;
            background: white;
            z-index: 1000;
          }

          .print-footer {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            height: 12px;
            display: flex !important;
            justify-content: space-between;
            align-items: center;
            border-top: 0.5pt solid #e2e8f0;
            font-size: 4.5pt;
            color: #94a3b8;
            background: white;
            z-index: 1000;
          }

          .print-footer::after {
            counter-increment: page;
            content: "Page " counter(page);
          }

          .content-wrapper {
            margin-top: 18px;
            margin-bottom: 14px;
          }

          table {
            width: 100% !important;
            border-collapse: collapse !important;
            table-layout: fixed;
            font-size: 6pt !important;
            border: 0.5pt solid #334155;
          }
          thead { display: table-header-group !important; }
          th {
            background-color: #334155 !important;
            color: white !important;
            border: 0.5pt solid #1e293b !important;
            padding: 2px 1px !important;
            text-align: center !important;
            font-weight: 700;
            height: 16px;
            text-transform: uppercase;
            overflow: hidden;
          }
          td {
            border: 0.5pt solid #cbd5e1 !important;
            padding: 1px 2px !important;
            word-wrap: break-word;
            line-height: 1.0;
            height: 12px;
            vertical-align: middle;
            color: #0f172a;
            text-align: left;
          }
          tr:nth-child(even) { background-color: #f8fafc !important; }
          tr:nth-child(odd) { background-color: #ffffff !important; }
          tr { page-break-inside: avoid !important; }

          .kpi-row {
            display: flex !important;
            flex-direction: row !important;
            gap: 15px !important;
            margin-bottom: 2px !important;
            background: #f1f5f9 !important;
            padding: 2px 10px !important;
            border-radius: 4px;
            border: 0.5pt solid #94a3b8;
            align-items: center;
          }
          .kpi-item {
            display: flex !important;
            align-items: center !important;
            gap: 4px !important;
            font-size: 6pt !important;
            font-weight: 700;
            color: #334155;
          }
          .kpi-label { color: #64748b; text-transform: uppercase; font-size: 5pt; font-weight: 900; }
          .kpi-value { color: #0d9488; }

          h2 { font-size: 8.5pt !important; margin-bottom: 2px !important; color: #0f172a !important; font-weight: 900; }
        }

        .print-header, .print-footer { display: none; }
        #pdf-content { direction: ltr; }
      `}</style>

      {/* Screen controls */}
      <div className="no-print bg-white p-6 rounded-[24px] shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-slate-800 text-white rounded-xl shadow-lg">
            <Landmark size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900 uppercase">Manpower Area Distribution</h3>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Header-Sync v5.0</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text"
              placeholder="Search Area, Name, MRN or EMP..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-slate-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => window.print()}
            className="bg-slate-800 hover:bg-black text-white px-6 py-3 rounded-xl font-black text-sm flex items-center gap-2 shadow-xl transition-all"
          >
            <Printer size={18} /> طباعة التقرير المعتمد
          </button>
        </div>
      </div>

      {/* Area selector */}
      <div className="no-print flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
        {validation.validationTable.map(reg => (
          <button
            key={reg.name}
            onClick={() => setSelectedRegion(reg.name)}
            className={`px-4 py-2 rounded-lg text-xs font-black whitespace-nowrap border-2 transition-all ${
              selectedRegion === reg.name 
                ? 'bg-slate-800 text-white border-slate-800 shadow-md' 
                : 'bg-white text-slate-500 border-slate-100 hover:border-slate-400'
            }`}
          >
            {reg.name}
          </button>
        ))}
      </div>

      <div id="pdf-content" className="bg-white p-4 md:p-8 rounded-[32px] border border-slate-100 shadow-sm print:p-0 print:border-none print:shadow-none">
        
        {/* PDF Micro Header */}
        <div className="print-header">
          <div className="flex items-center gap-2">
            <ShieldCheck size={10} className="text-slate-700" />
            <h1 className="text-[5pt] font-black text-slate-800 m-0 uppercase tracking-tighter">DISTRIBUTION LEDGER - {reportRef}</h1>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-[4.5pt] font-bold text-slate-400 m-0 uppercase">Area: <span className="text-slate-900 font-black">{selectedRegion}</span></p>
            <p className="text-[4.5pt] font-black text-slate-500 m-0 uppercase">System Date: {reportDate}</p>
          </div>
        </div>

        <div className="print-footer">
          <p className="m-0 font-bold uppercase tracking-tight">Audit Confirmation • Area: {selectedRegion} • Confidential Distribution Data</p>
          <p className="m-0 opacity-60 italic tracking-tighter">REF: {reportRef}</p>
        </div>

        <div className="content-wrapper">
          
          <div className="kpi-row">
            <div className="kpi-item">
              <span className="kpi-label">SELECTED AREA:</span>
              <span className="kpi-value text-slate-900">{selectedRegion}</span>
            </div>
            <div className="kpi-item">
              <span className="kpi-label">RECORDS:</span>
              <span className="kpi-value">{stats.total} Staff</span>
            </div>
            <div className="kpi-item">
              <span className="kpi-label">DEPLOYMENTS:</span>
              <span className="kpi-value">{stats.locations} Points</span>
            </div>
            <div className="kpi-item">
              <span className="kpi-label">AUDIT ID:</span>
              <span className="kpi-value font-mono">{reportRef}</span>
            </div>
          </div>

          <section className="space-y-0.5">
            <h2 className="text-[8.5pt] font-black uppercase tracking-tight flex items-center justify-between border-b border-slate-300 pb-0.5 mb-1">
              <span>MANPOWER DISTRIBUTION LEDGER - {selectedRegion}</span>
            </h2>
            
            <div className="overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr>
                    <th style={{ width: '17%' }}>NAME (ENG)</th>
                    <th style={{ width: '17%' }}>NAME (AR)</th>
                    <th style={{ width: '3%' }}>G</th>
                    <th style={{ width: '9%' }}>Nationality</th>
                    <th style={{ width: '9%' }}>ID#</th>
                    <th style={{ width: '6%' }}>EMP</th>
                    <th style={{ width: '8%' }}>COMPANY</th>
                    <th style={{ width: '9%' }}>POSITION</th>
                    <th style={{ width: '6%' }}>MRN</th>
                    <th style={{ width: '9%' }}>LOCATION</th>
                    <th style={{ width: '8%' }}>Category</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? filteredData.map((emp, i) => (
                    <tr key={i}>
                      <td className="font-bold text-slate-900 uppercase leading-[1.1]">{emp["NAME (ENG)"]}</td>
                      <td className="text-right font-medium text-slate-700 leading-[1.1]">{emp["NAME (AR)"]}</td>
                      <td className="text-center font-bold text-slate-500">{emp["G"]}</td>
                      <td className="text-center text-[5.5pt] uppercase font-bold text-slate-600">{emp["Nationality"]}</td>
                      <td className="font-mono text-slate-800 font-bold tracking-tighter text-center">{emp["ID#"]}</td>
                      <td className="font-mono font-bold text-slate-400 text-center">{emp["EMP"]}</td>
                      <td className="font-bold text-slate-400 text-[5pt] uppercase text-center">{emp["COMPANY"]}</td>
                      <td className="text-center text-[5.5pt]">{emp["POSITION"]}</td>
                      <td className="font-mono text-center text-slate-500 font-bold">{emp["MRN"]}</td>
                      <td className="font-medium text-slate-600 text-[5.5pt]">{emp["LOCATION"]}</td>
                      <td className="text-center font-bold text-slate-400 text-[5pt] uppercase">{emp["Category"]}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={11} className="text-center py-4 text-slate-400 font-bold italic text-[6pt]">No records found for area: {selectedRegion}.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <div className="hidden print:block mt-1">
            <p className="text-[3.5pt] font-bold text-slate-300 uppercase text-center tracking-[0.4em] border-t border-slate-100 pt-1">
              AUTHORIZED REGULATORY CLEARANCE • AREA: {selectedRegion} • DATA INTEGRITY VERIFIED • CONFIDENTIAL
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportView;
