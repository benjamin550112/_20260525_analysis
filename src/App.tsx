/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Loader2, Copy, Check } from 'lucide-react';

export default function App() {
  const [csvData, setCsvData] = useState('');
  const [analysisResult, setAnalysisResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function analyzeData() {
    setLoading(true);
    setAnalysisResult('');
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ csvData }),
      });
      const data = await response.json();
      if (data.result) {
        setAnalysisResult(data.result);
      } else {
        setAnalysisResult('分析失敗，請檢查資料格式後重試。');
      }
    } catch (e) {
      setAnalysisResult('連線錯誤，請稍後再試。');
    } finally {
      setLoading(false);
    }
  }

  function copyToClipboard() {
    navigator.clipboard.writeText(analysisResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="h-16 px-8 flex items-center justify-between border-b border-slate-200 bg-white">
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">AI 資料分析與洞察工具</h1>
      </header>

      <main className="flex-1 flex gap-6 p-6 overflow-hidden">
        <section className="w-1/2 flex flex-col gap-4">
          <label className="text-sm font-semibold text-slate-600 uppercase tracking-wider">輸入 CSV 資料</label>
          <textarea
            className="w-full flex-1 p-5 rounded-xl border border-slate-200 bg-white shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-700 font-mono text-sm leading-relaxed resize-none"
            value={csvData}
            onChange={(e) => setCsvData(e.target.value)}
            placeholder="請在此貼上您的 CSV 格式資料..."
          />
          <button
            onClick={analyzeData}
            disabled={loading || !csvData}
            className="h-12 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-medium rounded-xl flex items-center justify-center gap-3 transition-colors shadow-lg shadow-indigo-100"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : null}
            開始 AI 分析
          </button>
        </section>

        {analysisResult && (
          <section className="w-1/2 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wider">AI 分析洞察報告</h2>
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? '已複製' : '一鍵複製'}
              </button>
            </div>
            <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm p-6 overflow-y-auto">
              <div className="prose max-w-none text-slate-700">
                <ReactMarkdown>{analysisResult}</ReactMarkdown>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

