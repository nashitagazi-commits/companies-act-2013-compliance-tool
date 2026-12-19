import { useState } from 'react'
import { complianceService } from '../services/complianceService'

function AiSection({ title, children }) {
  return (
    <div className="mb-4">
      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{title}</div>
      {children}
    </div>
  )
}

export default function AiPanel({ recordId }) {
  const [activeTab, setActiveTab] = useState('describe')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    setLoading(true)
    setError('')
    setResult(null)
    try {
      let res
      if (activeTab === 'describe')  res = await complianceService.aiDescribe(recordId)
      if (activeTab === 'recommend') res = await complianceService.aiRecommend(recordId)
      if (activeTab === 'report')    res = await complianceService.aiReport(recordId)
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'AI service error')
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { id: 'describe',  label: '📄 Describe' },
    { id: 'recommend', label: '💡 Recommend' },
    { id: 'report',    label: '📊 Report' },
  ]

  return (
    <div className="card">
      <div className="p-4 border-b border-slate-100">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-primary-500 font-bold text-sm">AI</span>
          <h3 className="text-sm font-semibold text-slate-700">AI Analysis</h3>
          {result?.is_fallback && (
            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
              Fallback response
            </span>
          )}
        </div>
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setResult(null) }}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors
                ${activeTab === tab.id
                  ? 'bg-primary-500 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {error && (
          <div className="mb-3 p-3 bg-red-50 text-red-700 text-xs rounded-lg">{error}</div>
        )}

        {!result && !loading && (
          <div className="text-center py-6">
            <div className="text-3xl mb-2">🤖</div>
            <p className="text-sm text-slate-500 mb-4">
              {activeTab === 'describe'  && 'Generate an AI description of this compliance record.'}
              {activeTab === 'recommend' && 'Get 3 AI-powered recommendations for this record.'}
              {activeTab === 'report'    && 'Generate a full compliance report with AI analysis.'}
            </p>
            <button onClick={run} className="btn-primary">
              Run AI Analysis
            </button>
          </div>
        )}

        {loading && (
          <div className="text-center py-8">
            <div className="inline-block w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm text-slate-500">Analyzing with Groq LLaMA…</p>
          </div>
        )}

        {result && activeTab === 'describe' && (
          <div className="text-sm text-slate-700 space-y-3">
            <AiSection title="Overview">
              <p className="leading-relaxed">{result.description}</p>
            </AiSection>
            {result.key_obligations && (
              <AiSection title="Key Obligations">
                <ul className="space-y-1">
                  {result.key_obligations.map((o, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-primary-500 mt-0.5">•</span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </AiSection>
            )}
            {result.penalties && (
              <AiSection title="Penalties">
                <p className="text-red-700 bg-red-50 p-2 rounded-lg text-xs">{result.penalties}</p>
              </AiSection>
            )}
          </div>
        )}

        {result && activeTab === 'recommend' && (
          <div className="space-y-3">
            {(result.recommendations || []).map((rec, i) => (
              <div key={i} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-slate-700">{rec.action_type}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                    ${rec.priority === 'HIGH' ? 'bg-red-100 text-red-700' :
                      rec.priority === 'MEDIUM' ? 'bg-amber-100 text-amber-700' :
                      'bg-green-100 text-green-700'}`}>
                    {rec.priority}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{rec.description}</p>
              </div>
            ))}
          </div>
        )}

        {result && activeTab === 'report' && (
          <div className="text-sm space-y-3">
            <AiSection title="Summary">
              <p className="leading-relaxed text-slate-700">{result.summary}</p>
            </AiSection>
            {result.overview && (
              <AiSection title="Detailed Overview">
                <p className="leading-relaxed text-slate-600">{result.overview}</p>
              </AiSection>
            )}
            {result.key_items && (
              <AiSection title="Key Items">
                <ul className="space-y-1 text-slate-600">
                  {result.key_items.map((item, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-primary-500">→</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </AiSection>
            )}
            {result.recommendations && (
              <AiSection title="Recommendations">
                <ul className="space-y-1 text-slate-600">
                  {result.recommendations.map((r, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-green-500">✓</span>
                      <span>{typeof r === 'string' ? r : r.description}</span>
                    </li>
                  ))}
                </ul>
              </AiSection>
            )}
            <div className="text-xs text-slate-400 pt-2 border-t border-slate-100">
              Generated at: {result.generated_at || new Date().toISOString()}
            </div>
          </div>
        )}

        {result && (
          <button
            onClick={run}
            className="mt-4 text-xs text-primary-500 hover:underline"
          >
            ↺ Re-run analysis
          </button>
        )}
      </div>
    </div>
  )
}