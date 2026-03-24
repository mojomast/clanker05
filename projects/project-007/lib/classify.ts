export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'

export interface RiskFactors {
  processesPersonalData: boolean
  hasExternalApi: boolean
  storesDataExternally: boolean
  hasAuthMechanism: boolean
  isOpensource: boolean
  hasComplianceCert: boolean
  allowsDataExport: boolean
  hasAuditTrail: boolean
  encryptionEnabled: boolean
  gdprCompliant: boolean
}

export interface RiskAssessment {
  level: RiskLevel
  score: number
  factors: string[]
  recommendations: string[]
}

const RISK_WEIGHTS = {
  processesPersonalData: 25,
  hasExternalApi: 15,
  storesDataExternally: 20,
  hasAuthMechanism: -10,
  isOpensource: -5,
  hasComplianceCert: -15,
  allowsDataExport: -5,
  hasAuditTrail: -10,
  encryptionEnabled: -10,
  gdprCompliant: -15
}

const KNOWN_AI_TOOLS = new Map<string, { category: string; defaultRisk: RiskLevel }>([
  ['chatgpt', { category: 'Chatbot', defaultRisk: 'medium' }],
  ['claude', { category: 'Chatbot', defaultRisk: 'medium' }],
  ['copilot', { category: 'Code Assistant', defaultRisk: 'medium' }],
  ['cursor', { category: 'Code Assistant', defaultRisk: 'medium' }],
  ['midjourney', { category: 'Image Generation', defaultRisk: 'medium' }],
  ['dall-e', { category: 'Image Generation', defaultRisk: 'medium' }],
  ['stable diffusion', { category: 'Image Generation', defaultRisk: 'medium' }],
  ['jasper', { category: 'Content Creation', defaultRisk: 'medium' }],
  ['copy.ai', { category: 'Content Creation', defaultRisk: 'medium' }],
  ['notion ai', { category: 'Productivity', defaultRisk: 'low' }],
  ['grammarly', { category: 'Writing Assistant', defaultRisk: 'low' }],
  ['otter.ai', { category: 'Transcription', defaultRisk: 'medium' }],
  ['elevenlabs', { category: 'Voice Generation', defaultRisk: 'medium' }],
  ['runway', { category: 'Video Generation', defaultRisk: 'medium' }],
  ['perplexity', { category: 'Search', defaultRisk: 'medium' }],
  ['hugging face', { category: 'ML Platform', defaultRisk: 'medium' }],
  ['replicate', { category: 'ML Platform', defaultRisk: 'high' }],
  ['openai api', { category: 'API', defaultRisk: 'high' }],
  ['anthropic api', { category: 'API', defaultRisk: 'high' }],
])

export function identifyTool(name: string): { category: string; defaultRisk: RiskLevel } | null {
  const normalizedName = name.toLowerCase().trim()
  
  for (const [key, value] of Array.from(KNOWN_AI_TOOLS.entries())) {
    if (normalizedName.includes(key) || key.includes(normalizedName)) {
      return value
    }
  }
  
  return null
}

export function calculateRiskScore(factors: RiskFactors): number {
  let score = 50
  
  for (const [key, weight] of Object.entries(RISK_WEIGHTS)) {
    const factorKey = key as keyof RiskFactors
    if (factors[factorKey]) {
      score += weight
    }
  }
  
  return Math.max(0, Math.min(100, score))
}

export function scoreToLevel(score: number): RiskLevel {
  if (score >= 80) return 'critical'
  if (score >= 60) return 'high'
  if (score >= 40) return 'medium'
  return 'low'
}

export function assessRisk(
  name: string,
  factors: Partial<RiskFactors> = {}
): RiskAssessment {
  const defaultFactors: RiskFactors = {
    processesPersonalData: false,
    hasExternalApi: false,
    storesDataExternally: false,
    hasAuthMechanism: false,
    isOpensource: false,
    hasComplianceCert: false,
    allowsDataExport: false,
    hasAuditTrail: false,
    encryptionEnabled: false,
    gdprCompliant: false,
    ...factors
  }
  
  const score = calculateRiskScore(defaultFactors)
  const level = scoreToLevel(score)
  const identifiedFactors: string[] = []
  const recommendations: string[] = []
  
  if (defaultFactors.processesPersonalData) {
    identifiedFactors.push('Processes personal/sensitive data')
    recommendations.push('Implement data minimization policies')
    recommendations.push('Ensure GDPR/privacy compliance')
  }
  
  if (defaultFactors.hasExternalApi) {
    identifiedFactors.push('Uses external API services')
    recommendations.push('Review API terms of service')
    recommendations.push('Implement API monitoring')
  }
  
  if (defaultFactors.storesDataExternally) {
    identifiedFactors.push('Stores data on external servers')
    recommendations.push('Review data retention policies')
    recommendations.push('Implement data encryption at rest')
  }
  
  if (!defaultFactors.hasAuthMechanism) {
    identifiedFactors.push('No authentication mechanism')
    recommendations.push('Implement SSO integration')
    recommendations.push('Add access controls')
  }
  
  if (!defaultFactors.encryptionEnabled) {
    identifiedFactors.push('Data encryption not enabled')
    recommendations.push('Enable end-to-end encryption')
  }
  
  if (!defaultFactors.hasAuditTrail) {
    identifiedFactors.push('No audit trail available')
    recommendations.push('Enable activity logging')
    recommendations.push('Implement usage monitoring')
  }
  
  if (!defaultFactors.gdprCompliant && defaultFactors.processesPersonalData) {
    identifiedFactors.push('Not GDPR compliant')
    recommendations.push('Conduct GDPR compliance assessment')
  }
  
  if (level === 'critical') {
    recommendations.unshift('URGENT: Immediate security review required')
    recommendations.push('Consider blocking until compliance verified')
  } else if (level === 'high') {
    recommendations.unshift('High priority: Schedule security review')
    recommendations.push('Implement monitoring and access controls')
  } else if (level === 'medium') {
    recommendations.unshift('Medium priority: Add to governance review queue')
  } else {
    recommendations.unshift('Low risk: Monitor for changes')
  }
  
  const known = identifyTool(name)
  if (known && known.defaultRisk !== level) {
    recommendations.push(`Note: Known tool typically rated as ${known.defaultRisk} risk`)
  }
  
  return {
    level,
    score,
    factors: identifiedFactors,
    recommendations
  }
}

export function getGovernanceRecommendations(level: RiskLevel): string[] {
  const recommendations: Record<RiskLevel, string[]> = {
    low: [
      'Monitor usage patterns',
      'Document tool usage in registry',
      'Review annually or when significant changes occur'
    ],
    medium: [
      'Require manager approval for use',
      'Implement usage tracking',
      'Create data handling guidelines',
      'Review quarterly'
    ],
    high: [
      'Require security team approval',
      'Implement strict access controls',
      'Enable comprehensive audit logging',
      'Conduct monthly risk reviews',
      'Train users on data handling'
    ],
    critical: [
      'Block until security review complete',
      'Require executive and security approval',
      'Implement real-time monitoring',
      'Conduct immediate risk assessment',
      'Consider alternative solutions',
      'Document all data flows'
    ]
  }
  
  return recommendations[level]
}

export function classifyByCategory(category: string): RiskLevel {
  const highRiskCategories = ['API', 'ML Platform', 'Data Processing']
  const mediumRiskCategories = ['Chatbot', 'Code Assistant', 'Image Generation', 'Video Generation', 'Voice Generation', 'Transcription']
  const lowRiskCategories = ['Writing Assistant', 'Productivity']
  
  if (highRiskCategories.includes(category)) return 'high'
  if (mediumRiskCategories.includes(category)) return 'medium'
  if (lowRiskCategories.includes(category)) return 'low'
  return 'medium'
}

export function generateReport(tools: Array<{ name: string; risk_level: RiskLevel; category: string }>): {
  summary: string
  criticalCount: number
  highCount: number
  mediumCount: number
  lowCount: number
  topRisks: string[]
  recommendations: string[]
} {
  const critical = tools.filter(t => t.risk_level === 'critical')
  const high = tools.filter(t => t.risk_level === 'high')
  const medium = tools.filter(t => t.risk_level === 'medium')
  const low = tools.filter(t => t.risk_level === 'low')
  
  const summary = `Shadow AI Report: ${tools.length} AI tools discovered. ${critical.length} critical, ${high.length} high, ${medium.length} medium, ${low.length} low risk.`
  
  const topRisks = [...critical, ...high].slice(0, 5).map(t => t.name)
  
  const recommendations: string[] = []
  if (critical.length > 0) {
    recommendations.push(`Immediately review ${critical.length} critical risk tools`)
  }
  if (high.length > 0) {
    recommendations.push(`Schedule security review for ${high.length} high risk tools`)
  }
  if (tools.length > 10) {
    recommendations.push('Consider implementing an AI usage policy')
  }
  recommendations.push('Establish regular shadow AI discovery scans')
  recommendations.push('Create approved AI tools whitelist')
  
  return {
    summary,
    criticalCount: critical.length,
    highCount: high.length,
    mediumCount: medium.length,
    lowCount: low.length,
    topRisks,
    recommendations
  }
}
