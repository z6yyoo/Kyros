import type { SentimentResult } from './types'

// AFINN-165 subset - most common sentiment words for news analysis
// Score range: -5 (most negative) to +5 (most positive)
const AFINN: Record<string, number> = {
  // Strong negative (-5 to -3)
  abandon: -2, abandoned: -2, abuse: -3, abused: -3, accident: -2, accuse: -2, accused: -2,
  agony: -3, alarming: -2, anger: -3, angry: -3, annihilate: -3, annoy: -2, appalling: -3,
  arrest: -2, arrested: -2, assault: -3, attack: -2, attacked: -2, awful: -3,
  bad: -3, ban: -2, bankrupt: -3, bankruptcy: -3, battle: -1, betray: -3, betrayed: -3,
  bias: -1, blame: -2, blamed: -2, block: -1, blocked: -1, bloody: -3, bomb: -3,
  breach: -2, break: -1, broken: -1, brutal: -3, bully: -2, burden: -2, burn: -2,
  cancel: -1, canceled: -1, catastrophe: -4, catastrophic: -4, chaos: -3, chaotic: -3,
  cheat: -3, cheated: -3, clash: -2, close: -1, closed: -1, collapse: -3, collapsed: -3,
  collusion: -3, concern: -1, concerned: -1, condemn: -2, condemned: -2, conflict: -2,
  confuse: -2, confused: -2, controversy: -2, controversial: -2, corrupt: -3, corruption: -3,
  crash: -3, crashed: -3, crime: -3, criminal: -3, crisis: -3, critical: -2, criticism: -2,
  criticize: -2, cruel: -3, crush: -2, crushed: -2, cry: -2, cut: -1, cuts: -1,
  damage: -3, damaged: -3, danger: -2, dangerous: -2, dead: -3, deadly: -3, death: -3,
  debt: -2, decay: -2, decline: -2, declined: -2, defeat: -2, defeated: -2, deficit: -2,
  delay: -1, delayed: -1, demolish: -2, deny: -2, denied: -2, deplete: -2, depress: -2,
  depression: -3, deprive: -2, destroy: -3, destroyed: -3, destruction: -3, destabilize: -3,
  detain: -2, detained: -2, devastate: -3, devastating: -3, die: -3, died: -3,
  difficult: -1, dire: -3, dirty: -2, disable: -2, disappoint: -2, disappointing: -2,
  disaster: -3, disastrous: -3, disease: -2, dismiss: -1, dismissed: -1, dispute: -2,
  disrupt: -2, disruption: -2, dissolve: -2, distress: -2, disturb: -2, doom: -3,
  doubt: -1, down: -1, downfall: -3, downturn: -2, drag: -1, drain: -2, dread: -3,
  drop: -2, dropped: -2, drought: -2, dumb: -3, dump: -2,
  emergency: -2, endanger: -2, enemy: -2, error: -2, escalate: -2, escalation: -2,
  evict: -2, evil: -3, execution: -2, exile: -2, explode: -2, exploit: -2, expose: -1,
  extort: -3, extreme: -2, extremist: -3,
  fail: -2, failed: -2, failing: -2, failure: -2, fake: -3, fall: -1, fallen: -2,
  false: -2, famine: -3, fatal: -3, fault: -2, fear: -2, feared: -2, fight: -1,
  fire: -2, fired: -2, flood: -2, force: -1, forced: -2, fraud: -3, freeze: -1,
  frightening: -3, frustrated: -2, frustrating: -2, fury: -3,
  genocide: -5, grave: -3, grief: -2, grim: -2, guilty: -2, gun: -1,
  hack: -2, hacked: -2, harassment: -3, harm: -2, harmful: -2, harsh: -2, hate: -3,
  hatred: -3, hazard: -2, hell: -4, helpless: -2, hit: -1, horrible: -3, horrific: -4,
  horror: -4, hostile: -2, hostage: -3, hunger: -2, hurt: -2, hurting: -2,
  illegal: -3, imprison: -2, imprisoned: -2, incompetent: -2, increase: 1, indictment: -2,
  inequality: -2, infect: -2, infection: -2, inflation: -2, injure: -2, injured: -2,
  injustice: -3, insane: -2, insecure: -2, instability: -2, intimidate: -2, invade: -2,
  invasion: -2, investigate: -1, irate: -3,
  jail: -2, jeopardize: -2, jobless: -2,
  kidnap: -3, kill: -3, killed: -3, killing: -3,
  lack: -2, lag: -1, lash: -2, late: -1, layoff: -2, layoffs: -2, leak: -2, leaked: -2,
  lethal: -3, lie: -3, lied: -3, limit: -1, loathe: -3, lockdown: -2, loneliness: -2,
  lose: -2, losing: -2, loss: -3, lost: -2, low: -1, lower: -1,
  manipulation: -3, massacre: -4, mess: -2, militant: -2, military: -1, misery: -3,
  mislead: -3, misleading: -3, miss: -1, missing: -2, mistake: -2, mob: -2, mock: -2,
  murder: -4, murdered: -4,
  negative: -2, neglect: -2, nightmare: -3, nuke: -4,
  obstruct: -2, offend: -2, offensive: -2, oppose: -1, opposition: -1, oppress: -3,
  outage: -2, outbreak: -3, outrage: -3, outraged: -3, overwhelm: -2,
  pain: -2, pandemic: -3, panic: -3, paralyzed: -2, penalty: -2, peril: -3, persecute: -3,
  pessimistic: -2, plague: -3, plummet: -3, plunge: -3, poison: -3, polarize: -2,
  pollute: -2, pollution: -2, poor: -2, poverty: -3, prison: -2, problem: -2, prohibit: -1,
  propaganda: -2, prosecute: -1, protest: -1, provoke: -2, punish: -2, punishment: -2,
  purge: -3,
  racism: -3, racist: -3, rage: -3, raid: -2, rape: -4, recession: -3, reckless: -2,
  refuse: -2, regret: -2, reject: -2, rejected: -2, resign: -2, retaliate: -2, retreat: -1,
  revenge: -2, revolt: -2, riot: -3, risk: -2, risky: -2, rob: -2, robbed: -2, ruin: -3,
  ruthless: -3,
  sabotage: -3, sacrifice: -1, sad: -2, sanction: -2, sanctions: -2, scare: -2, scared: -2,
  scandal: -3, scam: -3, scary: -2, severe: -2, shame: -2, shoot: -3, shooting: -3,
  shortage: -2, shrink: -2, shutdown: -2, sick: -2, siege: -2, sink: -2, slash: -2,
  slaughter: -4, slavery: -3, slow: -1, slowdown: -1, slump: -2, smash: -2, smuggle: -2,
  snag: -1, sour: -2, spike: -1, squeeze: -1, stab: -3, stagnant: -2, stagnation: -2,
  stall: -2, starve: -3, steal: -3, stolen: -3, storm: -1, strain: -1, stress: -2,
  strike: -1, struggle: -2, stuck: -1, stumble: -1, stupid: -3, subvert: -2, sue: -2,
  suffer: -2, suffering: -3, suicide: -4, suppress: -2, surge: -1, surrender: -2,
  suspect: -1, suspend: -2, suspended: -2, suspicious: -2, swamp: -1,
  tank: -2, tariff: -1, tariffs: -1, tension: -2, tensions: -2, terrible: -3, terrify: -3,
  terror: -3, terrorism: -3, terrorist: -3, threat: -2, threaten: -2, threatened: -2,
  toxic: -3, tragedy: -3, tragic: -3, trap: -2, trapped: -2, trauma: -3, trouble: -2,
  tumble: -2, turmoil: -3, tyranny: -3,
  ugly: -3, uncertain: -1, uncertainty: -2, undermine: -2, unemployed: -2, unemployment: -2,
  unfair: -2, unfortunate: -2, unhappy: -2, unrest: -2, unsafe: -2, unstable: -2,
  upheaval: -2, upset: -2, urgent: -1,
  vandalize: -3, victim: -3, victims: -3, vile: -3, violate: -2, violation: -2,
  violence: -3, violent: -3, virus: -2, volatile: -2, vulnerability: -2, vulnerable: -2,
  war: -3, warn: -2, warning: -2, waste: -2, weak: -2, weaken: -2, weapon: -2, weapons: -2,
  woe: -2, worsen: -3, worst: -3, wound: -2, wounded: -2, wreck: -3, wrong: -2,

  // Positive (+1 to +5)
  accomplish: 2, accomplished: 2, achieve: 2, achievement: 3, advance: 2, advantage: 2,
  agree: 1, agreement: 2, amazing: 4, ambitious: 2, amend: 1, applaud: 2, approve: 2,
  approved: 2, asset: 2, assist: 2, assure: 1, award: 3, awesome: 4,
  beautiful: 3, benefit: 2, best: 3, better: 2, blessing: 3, bloom: 2, boost: 2,
  boosted: 2, brave: 2, breakthrough: 3, bright: 1, brilliant: 4, build: 1,
  calm: 2, celebrate: 3, champion: 3, cheer: 2, clean: 2, clear: 1, clever: 2,
  collaborate: 2, comfort: 2, commit: 1, compassion: 3, compliment: 2, confidence: 2,
  confident: 2, congratulate: 3, conquer: 2, consensus: 2, constructive: 2, cooperate: 2,
  courage: 2, courageous: 3, create: 1, creative: 2, cure: 2,
  deal: 1, delight: 3, deliver: 1, demand: -1, determined: 2, develop: 1, discovery: 2,
  donate: 2, donation: 2, dream: 1,
  earn: 2, ease: 2, effective: 2, efficient: 2, effort: 1, empower: 2, enable: 1,
  encourage: 2, encouraging: 2, enhance: 2, enjoy: 2, enormous: 1, enrich: 2,
  enthusiasm: 3, equal: 1, equality: 2, essential: 1, excellent: 3, excite: 3, exciting: 3,
  expand: 1, expert: 2, extraordinary: 3,
  fair: 2, faith: 1, fantastic: 4, favor: 1, favorable: 2, fix: 1, flourish: 3,
  focus: 1, fortune: 2, free: 1, freedom: 2, fresh: 1, friendly: 2, fulfill: 2, fund: 1,
  gain: 2, generous: 2, genius: 3, gentle: 2, glad: 2, glory: 3, good: 3, grace: 2,
  grand: 3, grant: 2, grateful: 2, great: 3, green: 1, grow: 1, growth: 2, guarantee: 1,
  guide: 1,
  happy: 3, harmony: 2, heal: 2, healthy: 2, help: 2, hero: 2, heroic: 3, high: 1,
  hope: 2, hopeful: 2, honor: 2,
  ideal: 2, imagine: 1, immune: 1, improve: 2, improved: 2, improvement: 2, incredible: 4,
  independence: 2, independent: 1, influential: 2, innovate: 2, innovation: 3,
  innovative: 3, inspire: 3, inspiring: 3, integrity: 2, invest: 1, investment: 1,
  joy: 3, jubilant: 3, justice: 2,
  kind: 2, kindness: 3,
  launch: 1, lead: 1, leader: 1, leadership: 2, legal: 1, legend: 2, legendary: 3,
  liberate: 2, liberty: 2, light: 1, love: 3, loyal: 2, luck: 2, lucky: 3,
  magnificent: 4, marvel: 3, master: 2, miracle: 4, modern: 1,
  nice: 2, noble: 2,
  opportunity: 2, optimism: 2, optimistic: 2, outstanding: 4, overcome: 2,
  paradise: 3, partnership: 2, patience: 2, peace: 2, peaceful: 2, perfect: 3,
  phenomenal: 4, pioneer: 2, pleasure: 3, positive: 2, power: 1, powerful: 2,
  praise: 3, premium: 2, pride: 2, privilege: 2, productive: 2, profit: 2, profound: 2,
  progress: 2, promise: 1, promising: 2, promote: 1, proper: 1, prosper: 3, prosperity: 3,
  protect: 1, proud: 2,
  quality: 2,
  rally: 1, recommend: 2, recover: 2, recovery: 2, reform: 2, refuge: 1, rejoice: 4,
  relax: 1, relief: 2, remarkable: 3, remedy: 2, renew: 1, rescue: 2, resilient: 2,
  resolve: 2, respect: 2, restore: 2, result: 1, reveal: 1, revenue: 1, revive: 2,
  reward: 2, rich: 2, right: 1, rise: 1, rising: 1, robust: 2,
  safe: 2, safety: 2, satisfy: 2, save: 2, secure: 2, seize: 1, share: 1, shine: 2,
  significant: 1, skill: 2, smart: 2, smile: 2, smooth: 1, soar: 2, solution: 2,
  solve: 2, spectacular: 4, splendid: 3, stable: 2, stamina: 2, stand: 1, star: 1,
  steady: 1, stellar: 3, strength: 2, strong: 2, succeed: 3, success: 3, successful: 3,
  sunrise: 1, super: 3, superb: 3, support: 2, supportive: 2, supreme: 3, sure: 1,
  surplus: 2, surprise: 1, sustain: 1, sweet: 2, swift: 1,
  talent: 2, terrific: 4, thank: 2, thrive: 3, thriving: 3, top: 1, transform: 2,
  treasure: 2, tremendous: 4, triumph: 4, trophy: 2, trust: 2,
  unite: 2, unity: 2, upgrade: 2, uplift: 2,
  valor: 3, value: 1, victory: 3, vigor: 2, virtue: 2, vision: 2, vital: 2, vivid: 2,
  volunteer: 2,
  warm: 1, wealth: 2, welcome: 2, welfare: 1, well: 1, wholesome: 3, win: 4,
  winner: 4, wisdom: 2, wise: 2, wonderful: 4, worthy: 2,
  yes: 1, yield: 1, youth: 1,
  zeal: 2, zenith: 2,
}

export function analyzeSentiment(text: string): SentimentResult {
  const words = text
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1)

  let score = 0
  const positive: string[] = []
  const negative: string[] = []

  for (const word of words) {
    const val = AFINN[word]
    if (val !== undefined) {
      score += val
      if (val > 0) positive.push(word)
      else if (val < 0) negative.push(word)
    }
  }

  const wordCount = words.length || 1
  const comparative = score / wordCount

  // Normalize to -1 to +1 range
  const normalizedScore = Math.max(-1, Math.min(1, comparative * 2))

  let label: SentimentResult['label'] = 'neutral'
  if (normalizedScore > 0.1) label = 'positive'
  else if (normalizedScore < -0.1) label = 'negative'

  return {
    score: normalizedScore,
    comparative,
    positive: [...new Set(positive)],
    negative: [...new Set(negative)],
    label,
  }
}
