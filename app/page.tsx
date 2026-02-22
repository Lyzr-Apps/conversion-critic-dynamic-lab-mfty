'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'
import {
  FiSearch, FiClock, FiChevronDown, FiChevronUp, FiX, FiExternalLink,
  FiAlertCircle, FiCheckCircle, FiArrowLeft, FiTrendingUp, FiTarget,
  FiShield, FiLayout, FiType, FiEye, FiZap, FiBarChart2, FiStar,
  FiUsers, FiFileText, FiList, FiAward, FiActivity, FiTrash2,
  FiChevronRight, FiHash, FiMousePointer, FiLayers, FiInfo
} from 'react-icons/fi'

// ── Interfaces ──────────────────────────────────────────────────────────────

interface PageOverview {
  page_title: string
  page_url: string
  industry: string
  page_type: string
  value_proposition: string
}

interface CTA {
  text: string
  placement: string
}

interface IdentifiedElements {
  headlines: string[]
  ctas: CTA[]
  form_fields: string[]
  trust_signals: string[]
}

interface ScoreBreakdown {
  headline_effectiveness: number
  cta_optimization: number
  trust_signals: number
  form_optimization: number
  value_proposition_clarity: number
  visual_hierarchy: number
}

interface PageSummary {
  strengths: string[]
  weaknesses: string[]
}

interface Recommendation {
  priority: string
  category: string
  element_referenced: string
  issue: string
  rationale: string
  recommended_fix: string
  expected_impact: string
}

interface BenchmarkComparison {
  estimated_current_conversion: string
  industry_average: string
  potential_after_optimization: string
}

interface CompetitorInsight {
  competitor_name: string
  cro_approach: string
}

interface IndustryBenchmarks {
  average_conversion_rate: string
  average_bounce_rate: string
  form_completion_rate: string
}

interface CROReport {
  page_overview?: PageOverview
  identified_elements?: IdentifiedElements
  overall_score?: number
  score_breakdown?: ScoreBreakdown
  page_summary?: PageSummary
  recommendations?: Recommendation[]
  quick_wins?: string[]
  strategic_improvements?: string[]
  benchmark_comparison?: BenchmarkComparison
  competitor_insights?: CompetitorInsight[]
  industry_benchmarks?: IndustryBenchmarks
}

interface SavedAnalysis {
  url: string
  date: string
  industry: string
  overall_score: number
  full_report: CROReport
}

// ── Constants ───────────────────────────────────────────────────────────────

const MANAGER_AGENT_ID = '699b530399a581580fa60357'
const STORAGE_KEY = 'cro_analyses'

const THEME_VARS = {
  '--background': '0 0% 6%',
  '--foreground': '0 0% 92%',
  '--card': '0 0% 8%',
  '--card-foreground': '0 0% 92%',
  '--primary': '0 0% 92%',
  '--primary-foreground': '0 0% 6%',
  '--secondary': '0 0% 12%',
  '--accent': '0 70% 55%',
  '--accent-foreground': '0 0% 98%',
  '--muted': '0 0% 15%',
  '--muted-foreground': '0 0% 55%',
  '--border': '0 0% 18%',
  '--input': '0 0% 22%',
  '--ring': '0 0% 92%',
} as React.CSSProperties

const LOADING_MESSAGES = [
  'Researching page content...',
  'Analyzing page elements...',
  'Evaluating CRO best practices...',
  'Scoring headline effectiveness...',
  'Reviewing call-to-action placement...',
  'Checking trust signals...',
  'Assessing form optimization...',
  'Benchmarking against industry standards...',
  'Generating recommendations...',
  'Compiling final report...',
]

const SAMPLE_REPORT: CROReport = {
  page_overview: {
    page_title: 'Acme SaaS - Project Management Made Simple',
    page_url: 'https://www.acme-saas.com/landing',
    industry: 'SaaS / Project Management',
    page_type: 'Landing Page',
    value_proposition: 'Streamline your team\'s workflow with an all-in-one project management platform that saves 10+ hours per week.',
  },
  identified_elements: {
    headlines: [
      'Manage Projects Without the Chaos',
      'Trusted by 10,000+ Teams Worldwide',
      'Start Your Free 14-Day Trial',
    ],
    ctas: [
      { text: 'Start Free Trial', placement: 'Hero section, above the fold' },
      { text: 'See How It Works', placement: 'Below hero, secondary CTA' },
      { text: 'Get Started Now', placement: 'Bottom of page, final CTA' },
    ],
    form_fields: ['Email Address', 'Company Name', 'Team Size (dropdown)'],
    trust_signals: [
      'SOC 2 Certified badge',
      '"Trusted by 10,000+ teams" social proof',
      'Customer logos (Google, Stripe, Shopify)',
      '4.8/5 star rating from G2',
    ],
  },
  overall_score: 72,
  score_breakdown: {
    headline_effectiveness: 78,
    cta_optimization: 65,
    trust_signals: 82,
    form_optimization: 58,
    value_proposition_clarity: 75,
    visual_hierarchy: 70,
  },
  page_summary: {
    strengths: [
      'Strong social proof with recognizable customer logos and G2 rating',
      'Clear, benefit-driven primary headline that communicates value',
      'SOC 2 certification badge builds enterprise trust',
      'Multiple CTAs distributed throughout the page maintain conversion opportunities',
    ],
    weaknesses: [
      'Form asks for too many fields upfront, creating friction for free trial signup',
      'Secondary CTA "See How It Works" competes with primary conversion goal',
      'Value proposition could be more specific with quantified outcomes',
      'No urgency or scarcity elements to encourage immediate action',
      'Visual hierarchy below the fold lacks clear directional cues',
    ],
  },
  recommendations: [
    {
      priority: 'High',
      category: 'Form Optimization',
      element_referenced: 'Sign-up form with 3 fields',
      issue: 'The form requires Company Name and Team Size alongside Email, adding unnecessary friction for a free trial.',
      rationale: 'Research shows each additional form field reduces conversions by ~7%. For a free trial, email-only signup increases completion rates by 20-30%.',
      recommended_fix: 'Reduce the form to email-only for initial signup. Collect Company Name and Team Size during onboarding after account creation.',
      expected_impact: 'High - estimated 20-30% increase in form completion rate',
    },
    {
      priority: 'High',
      category: 'CTA Optimization',
      element_referenced: '"See How It Works" secondary CTA',
      issue: 'The secondary CTA competes with the primary "Start Free Trial" button, splitting user attention and diluting conversion intent.',
      rationale: 'Best practice is to have one primary CTA per viewport. Competing CTAs create decision paralysis, reducing overall conversion rates.',
      recommended_fix: 'Replace "See How It Works" with a text link or move it below the fold. Make "Start Free Trial" the sole prominent CTA in the hero section.',
      expected_impact: 'Medium - estimated 10-15% improvement in primary CTA click-through rate',
    },
    {
      priority: 'Medium',
      category: 'Value Proposition',
      element_referenced: 'Hero headline and subheadline',
      issue: 'The headline "Manage Projects Without the Chaos" is benefit-driven but lacks specificity. No quantified outcome is presented.',
      rationale: 'Headlines with specific numbers or outcomes (e.g., "Save 10+ hours/week") outperform generic benefit statements by 30-40% in engagement metrics.',
      recommended_fix: 'Revise headline to include a specific metric: "Cut Project Delivery Time by 40% - Without the Chaos." Include the "10+ hours/week" claim prominently.',
      expected_impact: 'Medium - estimated 15-20% improvement in engagement and scroll depth',
    },
    {
      priority: 'Low',
      category: 'Urgency Elements',
      element_referenced: 'Overall page',
      issue: 'No urgency or scarcity elements exist on the page to motivate immediate action.',
      rationale: 'Adding time-limited offers or limited availability indicators can increase conversion rates by 5-15% without being overly aggressive.',
      recommended_fix: 'Add a subtle banner: "Free trial includes premium features - limited time offer" or display the number of teams that signed up today.',
      expected_impact: 'Low-Medium - estimated 5-10% increase in same-session conversions',
    },
  ],
  quick_wins: [
    'Remove Company Name and Team Size from the signup form (email-only)',
    'Add a countdown or limited-time banner above the hero',
    'Make the G2 rating more prominent by placing it near the primary CTA',
    'Add a one-line testimonial quote directly below the signup form',
  ],
  strategic_improvements: [
    'Implement A/B testing framework to test headline variations with quantified outcomes',
    'Create personalized landing page variants by industry vertical',
    'Build a progressive profiling system to collect extra data post-signup instead of upfront',
    'Develop an interactive ROI calculator to replace static value proposition claims',
  ],
  benchmark_comparison: {
    estimated_current_conversion: '2.8%',
    industry_average: '3.5%',
    potential_after_optimization: '5.2%',
  },
  competitor_insights: [
    { competitor_name: 'Monday.com', cro_approach: 'Uses dynamic personalization, minimal form fields (email-only), and social proof counters showing live signup numbers.' },
    { competitor_name: 'Asana', cro_approach: 'Focuses on specific use-case CTAs ("Marketing Teams", "Engineering Teams") with tailored value propositions per segment.' },
    { competitor_name: 'ClickUp', cro_approach: 'Aggressive urgency tactics with limited-time offers and a prominent free-forever tier to reduce signup friction.' },
  ],
  industry_benchmarks: {
    average_conversion_rate: '3.5%',
    average_bounce_rate: '41%',
    form_completion_rate: '67%',
  },
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function parseAgentResponse(result: AIAgentResponse): CROReport | null {
  if (!result.success) return null

  let data: any = result.response?.result

  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return null }
  }

  if (data?.response?.result) {
    data = data.response.result
  }
  if (data?.result) {
    data = data.result
  }

  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return null }
  }

  if (!data || typeof data !== 'object') return null
  if (!data.page_overview && !data.overall_score && !data.recommendations) return null

  return data as CROReport
}

function loadSavedAnalyses(): SavedAnalysis[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveAnalysis(report: CROReport, url: string) {
  if (typeof window === 'undefined') return
  try {
    const existing = loadSavedAnalyses()
    const entry: SavedAnalysis = {
      url,
      date: new Date().toISOString(),
      industry: report.page_overview?.industry ?? 'Unknown',
      overall_score: report.overall_score ?? 0,
      full_report: report,
    }
    const filtered = existing.filter((a) => a.url !== url)
    const updated = [entry, ...filtered].slice(0, 20)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // silently fail
  }
}

function isValidUrl(url: string): boolean {
  return /^https?:\/\/.+\..+/.test(url.trim())
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'hsl(142, 70%, 45%)'
  if (score >= 60) return 'hsl(45, 90%, 50%)'
  if (score >= 40) return 'hsl(25, 90%, 50%)'
  return 'hsl(0, 70%, 55%)'
}

function getScoreLabel(score: number): string {
  if (score >= 80) return 'Excellent'
  if (score >= 60) return 'Good'
  if (score >= 40) return 'Needs Work'
  return 'Poor'
}

function getPriorityColor(priority: string): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high') return 'hsl(0, 70%, 55%)'
  if (p === 'medium') return 'hsl(45, 90%, 50%)'
  return 'hsl(0, 0%, 55%)'
}

function getPriorityBg(priority: string): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high') return 'hsl(0, 70%, 55%, 0.15)'
  if (p === 'medium') return 'hsl(45, 90%, 50%, 0.15)'
  return 'hsl(0, 0%, 55%, 0.15)'
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-medium text-sm mt-3 mb-1" style={{ color: 'hsl(0,0%,92%)' }}>{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-medium text-base mt-3 mb-1" style={{ color: 'hsl(0,0%,92%)' }}>{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2" style={{ color: 'hsl(0,0%,92%)' }}>{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm" style={{ color: 'hsl(0,0%,75%)' }}>{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm" style={{ color: 'hsl(0,0%,75%)' }}>{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm" style={{ color: 'hsl(0,0%,75%)' }}>{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold" style={{ color: 'hsl(0,0%,92%)' }}>{part}</strong> : part
  )
}

// ── Score Ring Component ────────────────────────────────────────────────────

function ScoreRing({ score, size = 140 }: { score: number; size?: number }) {
  const radius = (size - 16) / 2
  const circumference = 2 * Math.PI * radius
  const pct = Math.min(Math.max(score, 0), 100)
  const offset = circumference - (pct / 100) * circumference
  const color = getScoreColor(score)

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(0,0%,15%)" strokeWidth="6" />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke={color} strokeWidth="6" strokeLinecap="butt"
          strokeDasharray={circumference} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-3xl font-bold" style={{ color, letterSpacing: '-0.02em' }}>{pct}</span>
        <span className="text-xs font-mono" style={{ color: 'hsl(0,0%,55%)' }}>/100</span>
      </div>
    </div>
  )
}

// ── Score Bar Component ─────────────────────────────────────────────────────

function ScoreBar({ label, score, icon }: { label: string; score: number; icon: React.ReactNode }) {
  const color = getScoreColor(score)
  const pct = Math.min(Math.max(score, 0), 100)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span style={{ color: 'hsl(0,0%,55%)' }}>{icon}</span>
          <span className="text-sm font-medium" style={{ color: 'hsl(0,0%,80%)', letterSpacing: '-0.02em' }}>{label}</span>
        </div>
        <span className="font-mono text-sm font-bold" style={{ color }}>{pct}</span>
      </div>
      <div className="w-full h-1.5" style={{ backgroundColor: 'hsl(0,0%,15%)' }}>
        <div
          className="h-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}

// ── Recommendation Card ─────────────────────────────────────────────────────

function RecommendationCard({ rec, index }: { rec: Recommendation; index: number }) {
  const [expanded, setExpanded] = useState(false)
  const priorityColor = getPriorityColor(rec.priority)
  const priorityBg = getPriorityBg(rec.priority)

  return (
    <div
      className="border transition-colors duration-200"
      style={{
        backgroundColor: 'hsl(0,0%,8%)',
        borderColor: expanded ? 'hsl(0,0%,25%)' : 'hsl(0,0%,18%)',
      }}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-5 flex items-start gap-4"
      >
        <span className="font-mono text-xs font-bold mt-0.5" style={{ color: 'hsl(0,0%,40%)' }}>
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span
              className="text-xs font-mono font-bold uppercase px-2 py-0.5"
              style={{ color: priorityColor, backgroundColor: priorityBg }}
            >
              {rec.priority ?? 'N/A'}
            </span>
            <span
              className="text-xs font-mono px-2 py-0.5"
              style={{ color: 'hsl(0,0%,55%)', backgroundColor: 'hsl(0,0%,12%)' }}
            >
              {rec.category ?? 'General'}
            </span>
          </div>
          <p className="text-sm font-medium" style={{ color: 'hsl(0,0%,88%)', letterSpacing: '-0.02em', lineHeight: '1.7' }}>
            {rec.issue ?? 'No issue description'}
          </p>
        </div>
        <span style={{ color: 'hsl(0,0%,40%)' }}>
          {expanded ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
        </span>
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-0 ml-9 space-y-4" style={{ borderTop: '1px solid hsl(0,0%,15%)' }}>
          {rec.element_referenced && (
            <div className="pt-4">
              <span className="text-xs font-mono uppercase" style={{ color: 'hsl(0,0%,45%)' }}>Element</span>
              <p className="text-sm mt-1 font-mono" style={{ color: 'hsl(0,0%,70%)', fontStyle: 'italic' }}>
                &ldquo;{rec.element_referenced}&rdquo;
              </p>
            </div>
          )}
          {rec.rationale && (
            <div>
              <span className="text-xs font-mono uppercase" style={{ color: 'hsl(0,0%,45%)' }}>Rationale</span>
              <p className="text-sm mt-1" style={{ color: 'hsl(0,0%,75%)', lineHeight: '1.7' }}>{rec.rationale}</p>
            </div>
          )}
          {rec.recommended_fix && (
            <div>
              <span className="text-xs font-mono uppercase" style={{ color: 'hsl(0,0%,45%)' }}>Recommended Fix</span>
              <p className="text-sm mt-1" style={{ color: 'hsl(0,0%,85%)', lineHeight: '1.7' }}>{rec.recommended_fix}</p>
            </div>
          )}
          {rec.expected_impact && (
            <div className="flex items-center gap-2">
              <FiTrendingUp size={14} style={{ color: 'hsl(142,70%,45%)' }} />
              <span className="text-sm font-medium" style={{ color: 'hsl(142,70%,45%)' }}>{rec.expected_impact}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Section Header Component ────────────────────────────────────────────────

function SectionHeader({ id, title, icon, count }: { id: string; title: string; icon: React.ReactNode; count?: number }) {
  return (
    <div id={id} className="flex items-center gap-3 mb-5 pt-8">
      <span style={{ color: 'hsl(0,70%,55%)' }}>{icon}</span>
      <h2 className="font-serif text-xl font-bold" style={{ color: 'hsl(0,0%,92%)', letterSpacing: '-0.02em' }}>{title}</h2>
      {count !== undefined && count > 0 && (
        <span className="font-mono text-xs px-2 py-0.5" style={{ color: 'hsl(0,0%,55%)', backgroundColor: 'hsl(0,0%,12%)' }}>{count}</span>
      )}
    </div>
  )
}

// ── Stat Card Component ─────────────────────────────────────────────────────

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="border p-5" style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}>
      <div className="flex items-center gap-2 mb-2">
        <span style={{ color: 'hsl(0,0%,45%)' }}>{icon}</span>
        <span className="text-xs font-mono uppercase" style={{ color: 'hsl(0,0%,50%)', letterSpacing: '0.05em' }}>{label}</span>
      </div>
      <span className="font-mono text-2xl font-bold" style={{ color: 'hsl(0,0%,92%)' }}>{value || '--'}</span>
    </div>
  )
}

// ── Loading Skeleton ────────────────────────────────────────────────────────

function LoadingSkeleton({ messageIndex }: { messageIndex: number }) {
  const msg = LOADING_MESSAGES[messageIndex % LOADING_MESSAGES.length]
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'hsl(0,0%,6%)' }}>
      <div className="max-w-md w-full px-6 text-center">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-6" style={{ border: '1px solid hsl(0,0%,18%)' }}>
            <FiActivity size={28} className="animate-pulse" style={{ color: 'hsl(0,70%,55%)' }} />
          </div>
          <h2 className="font-serif text-2xl font-bold mb-3" style={{ color: 'hsl(0,0%,92%)', letterSpacing: '-0.02em' }}>
            Analyzing Page
          </h2>
          <p className="text-sm font-mono" style={{ color: 'hsl(0,70%,55%)' }}>{msg}</p>
        </div>

        <div className="space-y-3 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-3 animate-pulse" style={{ backgroundColor: 'hsl(0,0%,12%)', animationDelay: `${i * 150}ms` }} />
          ))}
          <div className="h-3 w-2/3 animate-pulse mx-auto" style={{ backgroundColor: 'hsl(0,0%,12%)', animationDelay: '600ms' }} />
        </div>

        <p className="text-xs" style={{ color: 'hsl(0,0%,40%)' }}>
          This may take a few minutes. The analysis coordinator is running multiple sub-agents.
        </p>
      </div>
    </div>
  )
}

// ── History Panel ───────────────────────────────────────────────────────────

function HistoryPanel({
  isOpen, onClose, analyses, onSelect, onClear,
}: {
  isOpen: boolean
  onClose: () => void
  analyses: SavedAnalysis[]
  onSelect: (a: SavedAnalysis) => void
  onClear: () => void
}) {
  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 z-40" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={onClose} />
      <div
        className="fixed top-0 right-0 h-full z-50 w-full max-w-md overflow-y-auto border-l"
        style={{ backgroundColor: 'hsl(0,0%,6%)', borderColor: 'hsl(0,0%,18%)' }}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-lg font-bold" style={{ color: 'hsl(0,0%,92%)' }}>Analysis History</h2>
            <button onClick={onClose} style={{ color: 'hsl(0,0%,55%)' }} className="p-1 hover:opacity-70 transition-opacity">
              <FiX size={20} />
            </button>
          </div>

          {analyses.length === 0 ? (
            <div className="text-center py-12">
              <FiClock size={32} style={{ color: 'hsl(0,0%,25%)' }} className="mx-auto mb-3" />
              <p className="text-sm" style={{ color: 'hsl(0,0%,45%)' }}>No analyses saved yet</p>
            </div>
          ) : (
            <>
              <div className="space-y-2 mb-6">
                {analyses.map((a, i) => (
                  <button
                    key={i}
                    onClick={() => { onSelect(a); onClose() }}
                    className="w-full text-left p-4 border transition-colors duration-200 hover:border-[hsl(0,0%,30%)]"
                    style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate" style={{ color: 'hsl(0,0%,85%)' }}>{a.url}</p>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="text-xs font-mono" style={{ color: 'hsl(0,0%,50%)' }}>{formatDate(a.date)}</span>
                          {a.industry && (
                            <span className="text-xs font-mono px-1.5 py-0.5" style={{ color: 'hsl(0,0%,55%)', backgroundColor: 'hsl(0,0%,12%)' }}>
                              {a.industry}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-lg font-bold" style={{ color: getScoreColor(a.overall_score) }}>
                          {a.overall_score}
                        </span>
                        <FiChevronRight size={14} style={{ color: 'hsl(0,0%,35%)' }} />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <button
                onClick={onClear}
                className="flex items-center gap-2 text-xs font-mono transition-opacity hover:opacity-70 mx-auto"
                style={{ color: 'hsl(0,70%,55%)' }}
              >
                <FiTrash2 size={12} />
                Clear All History
              </button>
            </>
          )}
        </div>
      </div>
    </>
  )
}

// ── Quick Nav Sidebar ───────────────────────────────────────────────────────

function QuickNav({ visible }: { visible: boolean }) {
  const sections = [
    { id: 'overview', label: 'Overview', icon: <FiFileText size={13} /> },
    { id: 'scores', label: 'Scores', icon: <FiBarChart2 size={13} /> },
    { id: 'elements', label: 'Elements', icon: <FiLayers size={13} /> },
    { id: 'strengths', label: 'Strengths & Weaknesses', icon: <FiTarget size={13} /> },
    { id: 'recommendations', label: 'Recommendations', icon: <FiList size={13} /> },
    { id: 'quickwins', label: 'Quick Wins', icon: <FiZap size={13} /> },
    { id: 'benchmarks', label: 'Benchmarks', icon: <FiTrendingUp size={13} /> },
    { id: 'competitors', label: 'Competitors', icon: <FiUsers size={13} /> },
  ]

  if (!visible) return null

  return (
    <nav className="hidden xl:block fixed right-6 top-1/2 transform -translate-y-1/2 z-30">
      <div className="border p-3 space-y-1" style={{ backgroundColor: 'hsl(0,0%,7%)', borderColor: 'hsl(0,0%,18%)' }}>
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="flex items-center gap-2 px-2 py-1.5 text-xs font-mono transition-colors duration-150 hover:bg-[hsl(0,0%,12%)]"
            style={{ color: 'hsl(0,0%,55%)' }}
          >
            {s.icon}
            {s.label}
          </a>
        ))}
      </div>
    </nav>
  )
}

// ── Agent Status Footer ─────────────────────────────────────────────────────

function AgentStatusFooter({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    { id: MANAGER_AGENT_ID, name: 'CRO Analysis Coordinator', role: 'Manager - orchestrates sub-agents' },
    { id: '699b52cc35710a91572bfd6a', name: 'Page Research Agent', role: 'Crawls and analyzes page content' },
    { id: '699b52e61558055656c1d7c3', name: 'CRO Expert Agent', role: 'Scores and provides CRO recommendations' },
  ]

  return (
    <div className="border-t mt-12 pt-6 pb-8" style={{ borderColor: 'hsl(0,0%,15%)' }}>
      <div className="flex items-center gap-2 mb-4">
        <FiInfo size={14} style={{ color: 'hsl(0,0%,40%)' }} />
        <span className="text-xs font-mono uppercase" style={{ color: 'hsl(0,0%,40%)', letterSpacing: '0.05em' }}>Agent Network</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {agents.map((agent) => {
          const isActive = activeAgentId === agent.id
          return (
            <div
              key={agent.id}
              className="border p-3 flex items-start gap-3"
              style={{
                backgroundColor: isActive ? 'hsl(0,0%,10%)' : 'hsl(0,0%,7%)',
                borderColor: isActive ? 'hsl(0,70%,55%)' : 'hsl(0,0%,15%)',
              }}
            >
              <div
                className="w-2 h-2 mt-1 flex-shrink-0"
                style={{
                  backgroundColor: isActive ? 'hsl(0,70%,55%)' : 'hsl(0,0%,30%)',
                  borderRadius: '50%',
                }}
              />
              <div>
                <p className="text-xs font-medium" style={{ color: 'hsl(0,0%,80%)' }}>{agent.name}</p>
                <p className="text-xs mt-0.5" style={{ color: 'hsl(0,0%,45%)' }}>{agent.role}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Results View ────────────────────────────────────────────────────────────

function ResultsView({
  report, analyzedUrl, onNewAnalysis,
}: {
  report: CROReport
  analyzedUrl: string
  onNewAnalysis: () => void
}) {
  const overview = report.page_overview
  const score = report.overall_score ?? 0
  const breakdown = report.score_breakdown
  const elements = report.identified_elements
  const summary = report.page_summary
  const recommendations = Array.isArray(report.recommendations) ? report.recommendations : []
  const quickWins = Array.isArray(report.quick_wins) ? report.quick_wins : []
  const strategic = Array.isArray(report.strategic_improvements) ? report.strategic_improvements : []
  const benchmark = report.benchmark_comparison
  const competitors = Array.isArray(report.competitor_insights) ? report.competitor_insights : []
  const industryBench = report.industry_benchmarks
  const headlines = Array.isArray(elements?.headlines) ? elements.headlines : []
  const ctas = Array.isArray(elements?.ctas) ? elements.ctas : []
  const formFields = Array.isArray(elements?.form_fields) ? elements.form_fields : []
  const trustSignals = Array.isArray(elements?.trust_signals) ? elements.trust_signals : []
  const strengths = Array.isArray(summary?.strengths) ? summary.strengths : []
  const weaknesses = Array.isArray(summary?.weaknesses) ? summary.weaknesses : []

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 xl:mr-48">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onNewAnalysis}
          className="flex items-center gap-2 text-sm font-mono transition-opacity hover:opacity-70 px-4 py-2 border"
          style={{ color: 'hsl(0,0%,80%)', borderColor: 'hsl(0,0%,25%)', backgroundColor: 'hsl(0,0%,10%)' }}
        >
          <FiArrowLeft size={14} />
          New Analysis
        </button>
        <span className="font-serif text-sm font-bold" style={{ color: 'hsl(0,0%,50%)' }}>CRO Analyzer Pro</span>
      </div>

      {/* ── Overview Section ──────────────────────────────────────────── */}
      <div id="overview" className="border mb-6" style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}>
        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                {overview?.industry && (
                  <span className="text-xs font-mono px-2 py-0.5" style={{ color: 'hsl(0,70%,55%)', backgroundColor: 'hsl(0,70%,55%,0.1)' }}>
                    {overview.industry}
                  </span>
                )}
                {overview?.page_type && (
                  <span className="text-xs font-mono px-2 py-0.5" style={{ color: 'hsl(0,0%,55%)', backgroundColor: 'hsl(0,0%,12%)' }}>
                    {overview.page_type}
                  </span>
                )}
              </div>
              <h1 className="font-serif text-2xl md:text-3xl font-bold mb-2" style={{ color: 'hsl(0,0%,92%)', letterSpacing: '-0.02em', lineHeight: '1.3' }}>
                {overview?.page_title ?? 'Page Analysis Report'}
              </h1>
              {overview?.page_url && (
                <a
                  href={overview.page_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-mono transition-opacity hover:opacity-70"
                  style={{ color: 'hsl(0,0%,50%)' }}
                >
                  {overview.page_url}
                  <FiExternalLink size={11} />
                </a>
              )}
              {overview?.value_proposition && (
                <p className="mt-4 text-sm" style={{ color: 'hsl(0,0%,70%)', lineHeight: '1.7' }}>
                  {overview.value_proposition}
                </p>
              )}
            </div>
            <div className="flex-shrink-0 flex flex-col items-center">
              <ScoreRing score={score} />
              <span className="mt-2 text-xs font-mono font-bold uppercase" style={{ color: getScoreColor(score), letterSpacing: '0.1em' }}>
                {getScoreLabel(score)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Score Breakdown ────────────────────────────────────────────── */}
      <SectionHeader id="scores" title="Score Breakdown" icon={<FiBarChart2 size={18} />} />
      {breakdown && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 mb-6 border p-6" style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}>
          <ScoreBar label="Headline Effectiveness" score={breakdown.headline_effectiveness ?? 0} icon={<FiType size={14} />} />
          <ScoreBar label="CTA Optimization" score={breakdown.cta_optimization ?? 0} icon={<FiMousePointer size={14} />} />
          <ScoreBar label="Trust Signals" score={breakdown.trust_signals ?? 0} icon={<FiShield size={14} />} />
          <ScoreBar label="Form Optimization" score={breakdown.form_optimization ?? 0} icon={<FiLayout size={14} />} />
          <ScoreBar label="Value Proposition Clarity" score={breakdown.value_proposition_clarity ?? 0} icon={<FiEye size={14} />} />
          <ScoreBar label="Visual Hierarchy" score={breakdown.visual_hierarchy ?? 0} icon={<FiLayers size={14} />} />
        </div>
      )}

      {/* ── Identified Elements ────────────────────────────────────────── */}
      <SectionHeader id="elements" title="Identified Elements" icon={<FiLayers size={18} />} />
      <div className="space-y-4 mb-6">
        {/* Headlines */}
        {headlines.length > 0 && (
          <div className="border p-5" style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}>
            <div className="flex items-center gap-2 mb-3">
              <FiType size={14} style={{ color: 'hsl(0,0%,45%)' }} />
              <span className="text-xs font-mono uppercase" style={{ color: 'hsl(0,0%,50%)', letterSpacing: '0.05em' }}>Headlines</span>
              <span className="text-xs font-mono px-1.5" style={{ color: 'hsl(0,0%,40%)', backgroundColor: 'hsl(0,0%,12%)' }}>{headlines.length}</span>
            </div>
            <div className="space-y-2">
              {headlines.map((h, i) => (
                <div key={i} className="flex items-start gap-3 p-2" style={{ backgroundColor: 'hsl(0,0%,10%)' }}>
                  <span className="font-mono text-xs mt-0.5" style={{ color: 'hsl(0,0%,35%)' }}>H{i + 1}</span>
                  <span className="text-sm" style={{ color: 'hsl(0,0%,82%)', lineHeight: '1.6' }}>{h}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTAs */}
        {ctas.length > 0 && (
          <div className="border p-5" style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}>
            <div className="flex items-center gap-2 mb-3">
              <FiMousePointer size={14} style={{ color: 'hsl(0,0%,45%)' }} />
              <span className="text-xs font-mono uppercase" style={{ color: 'hsl(0,0%,50%)', letterSpacing: '0.05em' }}>Calls-to-Action</span>
              <span className="text-xs font-mono px-1.5" style={{ color: 'hsl(0,0%,40%)', backgroundColor: 'hsl(0,0%,12%)' }}>{ctas.length}</span>
            </div>
            <div className="space-y-2">
              {ctas.map((cta, i) => (
                <div key={i} className="flex items-center justify-between gap-3 p-2" style={{ backgroundColor: 'hsl(0,0%,10%)' }}>
                  <span className="text-sm font-medium" style={{ color: 'hsl(0,70%,55%)' }}>{cta.text ?? 'Unknown CTA'}</span>
                  <span className="text-xs font-mono" style={{ color: 'hsl(0,0%,45%)' }}>{cta.placement ?? ''}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Form Fields & Trust Signals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {formFields.length > 0 && (
            <div className="border p-5" style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}>
              <div className="flex items-center gap-2 mb-3">
                <FiLayout size={14} style={{ color: 'hsl(0,0%,45%)' }} />
                <span className="text-xs font-mono uppercase" style={{ color: 'hsl(0,0%,50%)', letterSpacing: '0.05em' }}>Form Fields</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {formFields.map((f, i) => (
                  <span key={i} className="text-xs font-mono px-2 py-1 border" style={{ color: 'hsl(0,0%,70%)', borderColor: 'hsl(0,0%,22%)', backgroundColor: 'hsl(0,0%,10%)' }}>
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}
          {trustSignals.length > 0 && (
            <div className="border p-5" style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}>
              <div className="flex items-center gap-2 mb-3">
                <FiShield size={14} style={{ color: 'hsl(0,0%,45%)' }} />
                <span className="text-xs font-mono uppercase" style={{ color: 'hsl(0,0%,50%)', letterSpacing: '0.05em' }}>Trust Signals</span>
              </div>
              <div className="space-y-1.5">
                {trustSignals.map((s, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <FiCheckCircle size={12} className="mt-0.5 flex-shrink-0" style={{ color: 'hsl(142,70%,45%)' }} />
                    <span className="text-xs" style={{ color: 'hsl(0,0%,70%)', lineHeight: '1.6' }}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Strengths & Weaknesses ─────────────────────────────────────── */}
      <SectionHeader id="strengths" title="Strengths & Weaknesses" icon={<FiTarget size={18} />} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="border p-5" style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}>
          <div className="flex items-center gap-2 mb-4">
            <FiCheckCircle size={14} style={{ color: 'hsl(142,70%,45%)' }} />
            <span className="text-xs font-mono uppercase font-bold" style={{ color: 'hsl(142,70%,45%)', letterSpacing: '0.05em' }}>Strengths</span>
          </div>
          <div className="space-y-3">
            {strengths.length > 0 ? strengths.map((s, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="font-mono text-xs mt-0.5" style={{ color: 'hsl(0,0%,30%)' }}>{String(i + 1).padStart(2, '0')}</span>
                <p className="text-sm" style={{ color: 'hsl(0,0%,75%)', lineHeight: '1.7' }}>{s}</p>
              </div>
            )) : (
              <p className="text-sm" style={{ color: 'hsl(0,0%,40%)' }}>No strengths identified</p>
            )}
          </div>
        </div>
        <div className="border p-5" style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}>
          <div className="flex items-center gap-2 mb-4">
            <FiAlertCircle size={14} style={{ color: 'hsl(0,70%,55%)' }} />
            <span className="text-xs font-mono uppercase font-bold" style={{ color: 'hsl(0,70%,55%)', letterSpacing: '0.05em' }}>Weaknesses</span>
          </div>
          <div className="space-y-3">
            {weaknesses.length > 0 ? weaknesses.map((w, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="font-mono text-xs mt-0.5" style={{ color: 'hsl(0,0%,30%)' }}>{String(i + 1).padStart(2, '0')}</span>
                <p className="text-sm" style={{ color: 'hsl(0,0%,75%)', lineHeight: '1.7' }}>{w}</p>
              </div>
            )) : (
              <p className="text-sm" style={{ color: 'hsl(0,0%,40%)' }}>No weaknesses identified</p>
            )}
          </div>
        </div>
      </div>

      {/* ── Recommendations ────────────────────────────────────────────── */}
      <SectionHeader id="recommendations" title="Recommendations" icon={<FiList size={18} />} count={recommendations.length} />
      <div className="space-y-2 mb-6">
        {recommendations.length > 0 ? (
          recommendations.map((rec, i) => <RecommendationCard key={i} rec={rec} index={i} />)
        ) : (
          <div className="border p-6 text-center" style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}>
            <p className="text-sm" style={{ color: 'hsl(0,0%,40%)' }}>No recommendations generated</p>
          </div>
        )}
      </div>

      {/* ── Quick Wins & Strategic Improvements ────────────────────────── */}
      <SectionHeader id="quickwins" title="Action Items" icon={<FiZap size={18} />} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="border p-5" style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}>
          <div className="flex items-center gap-2 mb-4">
            <FiZap size={14} style={{ color: 'hsl(45,90%,50%)' }} />
            <span className="text-xs font-mono uppercase font-bold" style={{ color: 'hsl(45,90%,50%)', letterSpacing: '0.05em' }}>Quick Wins</span>
          </div>
          <div className="space-y-3">
            {quickWins.length > 0 ? quickWins.map((qw, i) => (
              <div key={i} className="flex items-start gap-2">
                <FiChevronRight size={12} className="mt-1 flex-shrink-0" style={{ color: 'hsl(45,90%,50%)' }} />
                <p className="text-sm" style={{ color: 'hsl(0,0%,75%)', lineHeight: '1.7' }}>{qw}</p>
              </div>
            )) : (
              <p className="text-sm" style={{ color: 'hsl(0,0%,40%)' }}>No quick wins identified</p>
            )}
          </div>
        </div>
        <div className="border p-5" style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}>
          <div className="flex items-center gap-2 mb-4">
            <FiTrendingUp size={14} style={{ color: 'hsl(210,70%,55%)' }} />
            <span className="text-xs font-mono uppercase font-bold" style={{ color: 'hsl(210,70%,55%)', letterSpacing: '0.05em' }}>Strategic Improvements</span>
          </div>
          <div className="space-y-3">
            {strategic.length > 0 ? strategic.map((si, i) => (
              <div key={i} className="flex items-start gap-2">
                <FiChevronRight size={12} className="mt-1 flex-shrink-0" style={{ color: 'hsl(210,70%,55%)' }} />
                <p className="text-sm" style={{ color: 'hsl(0,0%,75%)', lineHeight: '1.7' }}>{si}</p>
              </div>
            )) : (
              <p className="text-sm" style={{ color: 'hsl(0,0%,40%)' }}>No strategic improvements identified</p>
            )}
          </div>
        </div>
      </div>

      {/* ── Benchmark Comparison ───────────────────────────────────────── */}
      <SectionHeader id="benchmarks" title="Benchmark Comparison" icon={<FiTrendingUp size={18} />} />
      {benchmark && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <StatCard
            label="Current Conversion"
            value={benchmark.estimated_current_conversion ?? '--'}
            icon={<FiBarChart2 size={14} />}
          />
          <StatCard
            label="Industry Average"
            value={benchmark.industry_average ?? '--'}
            icon={<FiUsers size={14} />}
          />
          <StatCard
            label="After Optimization"
            value={benchmark.potential_after_optimization ?? '--'}
            icon={<FiTrendingUp size={14} />}
          />
        </div>
      )}

      {/* ── Industry Benchmarks ────────────────────────────────────────── */}
      {industryBench && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <StatCard
            label="Avg. Conversion Rate"
            value={industryBench.average_conversion_rate ?? '--'}
            icon={<FiTarget size={14} />}
          />
          <StatCard
            label="Avg. Bounce Rate"
            value={industryBench.average_bounce_rate ?? '--'}
            icon={<FiActivity size={14} />}
          />
          <StatCard
            label="Form Completion Rate"
            value={industryBench.form_completion_rate ?? '--'}
            icon={<FiCheckCircle size={14} />}
          />
        </div>
      )}

      {/* ── Competitor Insights ────────────────────────────────────────── */}
      {competitors.length > 0 && (
        <>
          <SectionHeader id="competitors" title="Competitor Insights" icon={<FiUsers size={18} />} count={competitors.length} />
          <div className="space-y-3 mb-6">
            {competitors.map((c, i) => (
              <div key={i} className="border p-5" style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <FiStar size={13} style={{ color: 'hsl(0,70%,55%)' }} />
                  <span className="text-sm font-semibold" style={{ color: 'hsl(0,0%,88%)', letterSpacing: '-0.02em' }}>{c.competitor_name ?? 'Competitor'}</span>
                </div>
                <p className="text-sm" style={{ color: 'hsl(0,0%,65%)', lineHeight: '1.7' }}>{c.cro_approach ?? 'No details available'}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Agent Status */}
      <AgentStatusFooter activeAgentId={null} />
    </div>
  )
}

// ── ErrorBoundary ───────────────────────────────────────────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'hsl(0,0%,6%)', color: 'hsl(0,0%,92%)' }}>
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-serif font-semibold mb-2">Something went wrong</h2>
            <p className="text-sm mb-4" style={{ color: 'hsl(0,0%,55%)' }}>{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 text-sm font-mono"
              style={{ backgroundColor: 'hsl(0,0%,92%)', color: 'hsl(0,0%,6%)' }}
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ── Main Page ───────────────────────────────────────────────────────────────

export default function Page() {
  const [url, setUrl] = useState('')
  const [urlError, setUrlError] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<CROReport | null>(null)
  const [analyzedUrl, setAnalyzedUrl] = useState('')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>([])
  const [showSample, setShowSample] = useState(false)
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Load saved analyses on mount
  useEffect(() => {
    setSavedAnalyses(loadSavedAnalyses())
  }, [])

  // Loading message cycling
  useEffect(() => {
    if (loading) {
      intervalRef.current = setInterval(() => {
        setLoadingMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length)
      }, 3500)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      setLoadingMsgIndex(0)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [loading])

  const handleAnalyze = useCallback(async () => {
    const trimmed = url.trim()
    if (!trimmed) {
      setUrlError('Please enter a URL')
      return
    }
    if (!isValidUrl(trimmed)) {
      setUrlError('Please enter a valid URL starting with http:// or https://')
      return
    }

    setUrlError('')
    setError(null)
    setLoading(true)
    setReport(null)
    setShowSample(false)
    setActiveAgentId(MANAGER_AGENT_ID)

    try {
      const result = await callAIAgent(
        `Analyze this landing page for CRO optimization: ${trimmed}`,
        MANAGER_AGENT_ID
      )

      const parsed = parseAgentResponse(result)

      if (parsed) {
        setReport(parsed)
        setAnalyzedUrl(trimmed)
        saveAnalysis(parsed, trimmed)
        setSavedAnalyses(loadSavedAnalyses())
      } else {
        setError(result.error ?? result.response?.message ?? 'Failed to parse analysis results. The agent may have returned an unexpected format.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [url])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !loading) {
      handleAnalyze()
    }
  }, [handleAnalyze, loading])

  const handleNewAnalysis = useCallback(() => {
    setReport(null)
    setAnalyzedUrl('')
    setError(null)
    setUrl('')
    setShowSample(false)
  }, [])

  const handleLoadSaved = useCallback((analysis: SavedAnalysis) => {
    setReport(analysis.full_report)
    setAnalyzedUrl(analysis.url)
    setUrl(analysis.url)
    setError(null)
    setShowSample(false)
  }, [])

  const handleClearHistory = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY)
      setSavedAnalyses([])
    }
  }, [])

  const handleSampleToggle = useCallback(() => {
    setShowSample((prev) => {
      const next = !prev
      if (next) {
        setReport(SAMPLE_REPORT)
        setAnalyzedUrl('https://www.acme-saas.com/landing')
        setUrl('https://www.acme-saas.com/landing')
        setError(null)
      } else {
        setReport(null)
        setAnalyzedUrl('')
        setUrl('')
      }
      return next
    })
  }, [])

  const recentAnalyses = savedAnalyses.slice(0, 5)

  // Determine which view to show
  const showResults = report !== null && !loading
  const showLoading = loading
  const showInput = !showResults && !showLoading

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen" >
        <div style={{ backgroundColor: 'hsl(0,0%,6%)', color: 'hsl(0,0%,92%)', minHeight: '100vh' }}>

          {/* History Panel */}
          <HistoryPanel
            isOpen={historyOpen}
            onClose={() => setHistoryOpen(false)}
            analyses={savedAnalyses}
            onSelect={handleLoadSaved}
            onClear={handleClearHistory}
          />

          {/* Quick Nav - visible only in results view */}
          <QuickNav visible={showResults} />

          {/* ── Global Header ──────────────────────────────────────────── */}
          <header
            className="border-b sticky top-0 z-30"
            style={{ backgroundColor: 'hsl(0,0%,6%)', borderColor: 'hsl(0,0%,15%)' }}
          >
            <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FiTarget size={18} style={{ color: 'hsl(0,70%,55%)' }} />
                <span className="font-serif text-sm font-bold" style={{ letterSpacing: '-0.02em', color: 'hsl(0,0%,80%)' }}>
                  CRO Analyzer Pro
                </span>
              </div>
              <div className="flex items-center gap-4">
                {/* Sample Data Toggle */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono" style={{ color: 'hsl(0,0%,45%)' }}>Sample Data</span>
                  <button
                    onClick={handleSampleToggle}
                    className="relative w-10 h-5 transition-colors duration-200"
                    style={{ backgroundColor: showSample ? 'hsl(0,70%,55%)' : 'hsl(0,0%,22%)' }}
                    aria-label="Toggle sample data"
                  >
                    <span
                      className="absolute top-0.5 w-4 h-4 transition-transform duration-200"
                      style={{
                        backgroundColor: 'hsl(0,0%,92%)',
                        transform: showSample ? 'translateX(22px)' : 'translateX(2px)',
                      }}
                    />
                  </button>
                </div>
                {/* History Button */}
                <button
                  onClick={() => setHistoryOpen(true)}
                  className="flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 border transition-colors duration-200 hover:border-[hsl(0,0%,30%)]"
                  style={{ color: 'hsl(0,0%,60%)', borderColor: 'hsl(0,0%,22%)', backgroundColor: 'hsl(0,0%,8%)' }}
                >
                  <FiClock size={13} />
                  History
                  {savedAnalyses.length > 0 && (
                    <span className="font-mono text-xs px-1" style={{ color: 'hsl(0,0%,45%)', backgroundColor: 'hsl(0,0%,15%)' }}>
                      {savedAnalyses.length}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* ── Loading State ──────────────────────────────────────────── */}
          {showLoading && <LoadingSkeleton messageIndex={loadingMsgIndex} />}

          {/* ── Input Screen ───────────────────────────────────────────── */}
          {showInput && (
            <div className="flex items-center justify-center" style={{ minHeight: 'calc(100vh - 52px)' }}>
              <div className="max-w-xl w-full px-6">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center justify-center w-14 h-14 mb-6 border" style={{ borderColor: 'hsl(0,0%,22%)', backgroundColor: 'hsl(0,0%,8%)' }}>
                    <FiTarget size={24} style={{ color: 'hsl(0,70%,55%)' }} />
                  </div>
                  <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4" style={{ color: 'hsl(0,0%,92%)', letterSpacing: '-0.03em', lineHeight: '1.2' }}>
                    CRO Analyzer Pro
                  </h1>
                  <p className="text-sm mx-auto max-w-sm" style={{ color: 'hsl(0,0%,50%)', lineHeight: '1.7' }}>
                    Evaluate any landing page for conversion rate optimization. Get scored breakdowns, actionable recommendations, and competitive benchmarks.
                  </p>
                </div>

                {/* URL Input */}
                <div className="space-y-3">
                  <div className="flex gap-0">
                    <div className="relative flex-1">
                      <FiSearch size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2" style={{ color: 'hsl(0,0%,35%)' }} />
                      <input
                        type="url"
                        value={url}
                        onChange={(e) => { setUrl(e.target.value); setUrlError('') }}
                        onKeyDown={handleKeyDown}
                        placeholder="https://example.com/landing-page"
                        className="w-full pl-11 pr-4 py-3.5 text-sm font-mono outline-none border transition-colors duration-200 focus:border-[hsl(0,0%,35%)]"
                        style={{
                          backgroundColor: 'hsl(0,0%,8%)',
                          borderColor: urlError ? 'hsl(0,70%,55%)' : 'hsl(0,0%,18%)',
                          color: 'hsl(0,0%,90%)',
                        }}
                      />
                    </div>
                    <button
                      onClick={handleAnalyze}
                      disabled={loading}
                      className="px-6 py-3.5 text-sm font-mono font-bold uppercase transition-opacity duration-200 hover:opacity-90 disabled:opacity-50"
                      style={{
                        backgroundColor: 'hsl(0,0%,92%)',
                        color: 'hsl(0,0%,6%)',
                        letterSpacing: '0.05em',
                      }}
                    >
                      Analyze
                    </button>
                  </div>

                  {urlError && (
                    <div className="flex items-center gap-2">
                      <FiAlertCircle size={13} style={{ color: 'hsl(0,70%,55%)' }} />
                      <span className="text-xs font-mono" style={{ color: 'hsl(0,70%,55%)' }}>{urlError}</span>
                    </div>
                  )}

                  {error && (
                    <div className="border p-4 mt-4" style={{ backgroundColor: 'hsl(0,70%,55%,0.08)', borderColor: 'hsl(0,70%,55%,0.3)' }}>
                      <div className="flex items-start gap-3">
                        <FiAlertCircle size={16} className="flex-shrink-0 mt-0.5" style={{ color: 'hsl(0,70%,55%)' }} />
                        <div>
                          <p className="text-sm font-medium mb-1" style={{ color: 'hsl(0,70%,65%)' }}>Analysis Failed</p>
                          <p className="text-xs" style={{ color: 'hsl(0,0%,60%)', lineHeight: '1.6' }}>{error}</p>
                        </div>
                      </div>
                      <button
                        onClick={handleAnalyze}
                        className="mt-3 text-xs font-mono px-3 py-1.5 border transition-opacity hover:opacity-70"
                        style={{ color: 'hsl(0,0%,80%)', borderColor: 'hsl(0,0%,25%)' }}
                      >
                        Try Again
                      </button>
                    </div>
                  )}
                </div>

                {/* Recent Analyses */}
                {recentAnalyses.length > 0 && (
                  <div className="mt-10">
                    <span className="text-xs font-mono uppercase mb-3 block" style={{ color: 'hsl(0,0%,35%)', letterSpacing: '0.08em' }}>
                      Recent Analyses
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {recentAnalyses.map((a, i) => (
                        <button
                          key={i}
                          onClick={() => handleLoadSaved(a)}
                          className="flex items-center gap-2 text-xs font-mono px-3 py-2 border transition-colors duration-200 hover:border-[hsl(0,0%,35%)]"
                          style={{ backgroundColor: 'hsl(0,0%,8%)', borderColor: 'hsl(0,0%,18%)', color: 'hsl(0,0%,65%)' }}
                        >
                          <span className="font-bold" style={{ color: getScoreColor(a.overall_score) }}>{a.overall_score}</span>
                          <span className="truncate max-w-[180px]">{a.url.replace(/^https?:\/\//, '')}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Agent Status */}
                <AgentStatusFooter activeAgentId={activeAgentId} />
              </div>
            </div>
          )}

          {/* ── Results Screen ─────────────────────────────────────────── */}
          {showResults && report && (
            <ResultsView
              report={report}
              analyzedUrl={analyzedUrl}
              onNewAnalysis={handleNewAnalysis}
            />
          )}
        </div>
      </div>
    </ErrorBoundary>
  )
}
