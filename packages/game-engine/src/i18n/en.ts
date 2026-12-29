import { PRESIDENT_STORY_EN } from '../events/presidentStories.js';
import { PRESIDENT_EXPANSION_EN } from '../events/presidentExpansion.js';
import { DEBATE_EN } from './debate.js';
import { CONGRESS_EN } from './congress.js';
import { ELECTION_EN } from './election.js';
import { CAREER_EN } from './career.js';
import { SECURITY_EN } from './security.js';
import { PRESS_EN } from './press.js';
import { RUN_SAVE_EN } from './runSave.js';
import { SHELL_EN } from './shell.js';
import { ACCOUNT_EN } from './account.js';
import { PRESIDENTS_EN } from './presidents.js';
import { CLASSIC_GAME_EN } from './classicGame.js';
import { NATIONAL_INDICATORS_EN } from './nationalIndicators.js';
import { TURN_TRANSITION_EN } from './turnTransition.js';
import { CASA_ROSADA_EN } from './casaRosada.js';
import { RADIO_EN } from './radio.js';
import { GAME_OVER_SCREEN_EN } from './gameOver.js';
import { COUNTERFACTUALS_EN } from './counterfactuals.js';
import { HISTORY_EN } from './history.js';
import { CONQUEST_EN } from './conquest.js';
import { COUNTRY_MAP_EN } from './countryMap.js';
import { CONQUEST_CLOUD_EN } from './conquestCloud.js';
import { CONQUEST_FORCES_EN } from './conquestForces.js';
import { CONQUEST_FORCES_UI_EN } from './conquestForcesUi.js';
import { CONQUEST_UPRISING_EN } from './conquestUprising.js';
import { CONQUEST_VOTER_EN } from './conquestVoter.js';
import { CONQUEST_WORLD_CARDS_EN } from './conquestWorldCards.js';
import { CONQUEST_WORLD_NAMES_EN } from './conquestWorldNames.js';
import { CONQUEST_CHARACTERS_EN } from './conquestCharacters.js';
import { CONQUEST_ATOM_EN } from './conquestAtomUi.js';
import { CONQUEST_CRIME_EN } from './conquestCrime.js';
import { CONQUEST_GROUP_UI_EN } from './conquestGroupUi.js';
import { CONQUEST_CAMPAIGN_EN } from './conquestCampaign.js';
import { CONQUEST_HELP_EN } from './conquestHelp.js';
import { CONQUEST_PLAY_UI_EN } from './conquestPlayUi.js';
import { CONQUEST_MONEY_UI_EN } from './conquestMoneyUi.js';
import { CONQUEST_AI_EN } from './conquestAi.js';
import { CONQUEST_WORLD_UI_EN } from './conquestWorldUi.js';
import { CONQUEST_WORLD_STATE_EN } from './conquestWorldState.js';
import { CONQUEST_WORLD_NATIONS_EN } from './conquestWorldNations.js';
import { CONQUEST_NATION_EN } from './conquestNation.js';
import { CONQUEST_ONLINE_EN } from './conquestOnline.js';
import { CONQUEST_POLITICS_EN } from './conquestPolitics.js';
import { CONQUEST_TRADE_CARDS_EN } from './conquestTradeCards.js';
import { CONQUEST_TRADES_EN } from './conquestTrades.js';
import { CONQUEST_DECADES_EN } from './conquestDecades.js';
import { CONQUEST_STARTS_EN } from './conquestStarts.js';
import { ERA_SCENARIOS_EN } from './eraScenarios.js';
import { LEGACY_EVENTS_EN } from './legacyEvents.js';
import { withNewsEn } from './conquestNewsCards.js';

export const en: Record<string, string> = withNewsEn({
  ...CAREER_EN,
  ...SECURITY_EN,
  ...CONQUEST_EN,
  ...COUNTRY_MAP_EN,
  ...CONQUEST_CLOUD_EN,
  ...CONQUEST_NATION_EN,
  ...CONQUEST_FORCES_EN,
  ...CONQUEST_UPRISING_EN,
  ...CONQUEST_VOTER_EN,
  ...CONQUEST_WORLD_CARDS_EN,
  ...CONQUEST_WORLD_NAMES_EN,
  ...CONQUEST_GROUP_UI_EN,
  ...CONQUEST_CAMPAIGN_EN,
  ...CONQUEST_HELP_EN,
  ...CONQUEST_PLAY_UI_EN,
  ...CONQUEST_MONEY_UI_EN,
  ...CONQUEST_WORLD_UI_EN,
  ...CONQUEST_AI_EN,
  ...CONQUEST_CHARACTERS_EN,
  ...CONQUEST_ATOM_EN,
  ...CONQUEST_CRIME_EN,
  ...CONQUEST_WORLD_STATE_EN,
  ...CONQUEST_WORLD_NATIONS_EN,
  ...CONQUEST_FORCES_UI_EN,
  ...CONQUEST_ONLINE_EN,
  ...CONQUEST_POLITICS_EN,
  ...CONQUEST_TRADES_EN,
  ...CONQUEST_DECADES_EN,
  ...CONQUEST_STARTS_EN,
  ...ERA_SCENARIOS_EN,
  ...CONQUEST_TRADE_CARDS_EN,
  ...PRESS_EN,
  ...RUN_SAVE_EN,
  ...SHELL_EN,
  ...ACCOUNT_EN,
  ...PRESIDENTS_EN,
  ...CLASSIC_GAME_EN,
  ...NATIONAL_INDICATORS_EN,
  ...TURN_TRANSITION_EN,
  ...CASA_ROSADA_EN,
  ...RADIO_EN,
  ...GAME_OVER_SCREEN_EN,
  ...COUNTERFACTUALS_EN,
  ...HISTORY_EN,
  ...LEGACY_EVENTS_EN,
  ...ELECTION_EN,
  ...DEBATE_EN,
  ...CONGRESS_EN,
  ...PRESIDENT_STORY_EN,
  ...PRESIDENT_EXPANSION_EN,
  'event.geo_002.choice_c': 'Fund integration with provinces and civil organizations',
  'event.geo_002.choice_d': 'Request foreign aid and restrict new admissions',
  'event.geo_005.choice_d': 'Diversify suppliers and arrange joint purchases',
  // ─── Difficulty ────────────────────────────────────────────────────────────
  'difficulty.easy.label': 'Easy',
  'difficulty.normal.label': 'Normal',
  'difficulty.hard.label': 'Hard',
  'difficulty.crisis.label': 'Crisis',
  'difficulty.easy.flavor': 'The wind is at your back. For now.',
  'difficulty.normal.flavor': 'The republic trembles. You decide if it falls.',
  'difficulty.hard.flavor': 'The abyss stares at you. Will you stare back?',
  'difficulty.crisis.flavor': 'Everything is on fire. Welcome.',

  // ─── Shocks ────────────────────────────────────────────────────────────────
  'shock.oilPriceSpike': 'Oil Price Spike',
  'shock.globalRecession': 'Global Recession',
  'shock.currencyAttack': 'Currency Speculative Attack',
  'shock.tradeWar': 'International Trade War',
  'shock.pandemic': 'Pandemic',
  'shock.naturalDisaster': 'Natural Disaster',
  'shock.techBoom': 'Tech Boom',
  'shock.foreignInvestment': 'Massive Foreign Investment',
  'shock.recordHarvest': 'Record Harvest',
  'shock.oilPriceDrop': 'Oil Price Collapse',
  'shock.dollarInflows': 'Wave of Dollar Inflows',

  // ─── Political cards ───────────────────────────────────────────────────────
  'event.pol_001.title': 'Corruption Scandal',
  'event.pol_001.body':
    'Leaked documents reveal irregular payments to officials of the ruling party. The media demands an immediate response.',
  'event.pol_001.choice_a': 'Publicly dismiss the accusations',
  'event.pol_001.choice_b': 'Order an independent investigation',
  'event.pol_001.choice_c': 'Announce an anti-corruption reform package',

  'event.pol_002.title': 'General Strike',
  'event.pol_002.body':
    'Unions call a 48-hour strike to protest working conditions. The streets fill with demonstrators.',
  'event.pol_002.choice_a': 'Yield to union demands',
  'event.pol_002.choice_b': 'Declare essential services mandatory',

  'event.pol_003.title': 'Coalition Fracture',
  'event.pol_003.body':
    'A minor coalition partner threatens to withdraw support unless their demands are included in the budget.',
  'event.pol_003.choice_a': 'Negotiate budget concessions',
  'event.pol_003.choice_b': 'Publicly reject their political blackmail',

  'event.pol_004.title': 'Constitutional Reform',
  'event.pol_004.body':
    'Your party proposes significant constitutional reforms. The opposition cries coup, the people are divided.',
  'event.pol_004.choice_a': 'Force a constitutional referendum',
  'event.pol_004.choice_b': 'Withdraw the reform, wait for a better moment',
  'event.pol_004.choice_c': 'Present a moderate version to Congress',

  'event.pol_005.title': 'Journalist Assassinated',
  'event.pol_005.body':
    'An investigative journalist is murdered. Everything points to links between organized crime and government contacts.',
  'event.pol_005.choice_a': 'Control the flow of information',
  'event.pol_005.choice_b': 'Order an open judicial investigation',

  'event.pol_006.title': 'Minimum Wage Increase',
  'event.pol_006.body': 'Workers demand a 40% minimum wage increase. Business leaders threaten mass layoffs.',
  'event.pol_006.choice_a': 'Decree the increase immediately',
  'event.pol_006.choice_b': 'Negotiate a gradual increase with industry',

  'event.pol_007.title': 'Cabinet Crisis',
  'event.pol_007.body':
    "Three key ministers simultaneously resign, citing irreconcilable differences with the government's direction.",
  'event.pol_007.choice_a': 'Accept resignations and renew the cabinet',
  'event.pol_007.choice_b': 'Retain ministers with new incentives',

  'event.pol_008.title': 'Municipal Elections',
  'event.pol_008.body': "Municipal election results arrive: mixed results reflecting the electorate's mood.",
  'event.pol_008.choice_a': 'Celebrate advances and project confidence',
  'event.pol_008.choice_b': 'Acknowledge weaknesses and promise changes',

  'event.pol_009.title': 'Structural Reform Package',
  'event.pol_009.body':
    'The IMF recommends deep structural reforms. Congress is reluctant. The economy needs it.',
  'event.pol_009.choice_a': 'Submit a comprehensive bill to Congress',
  'event.pol_009.choice_b': 'Implement reforms by emergency decree',

  'event.pol_010.title': 'Summit with Opposition',
  'event.pol_010.body':
    'The opposition leader proposes national dialogue to overcome polarization. An opportunity or a trap.',
  'event.pol_010.choice_a': 'Accept dialogue on equitable terms',
  'event.pol_010.choice_b': 'Reject and highlight opposition hypocrisy',

  'event.pol_011.title': 'Social Housing Plan',
  'event.pol_011.body':
    'Thousands of homeless families demand urgent solutions. An ambitious plan could change things.',
  'event.pol_011.choice_a': 'Launch a massive public housing program',
  'event.pol_011.choice_b': 'Incentivize private construction with subsidies',

  'event.pol_012.title': 'Energy Policy Referendum',
  'event.pol_012.body':
    "Citizens demand to vote on the country's energy future: renewables vs. fossil fuels.",
  'event.pol_012.choice_a': 'Call a binding referendum',
  'event.pol_012.choice_b': 'Implement policy by technical decree',

  'event.pol_013.title': 'Violence at Protests',
  'event.pol_013.body':
    'Anti-government demonstrations escalate into clashes with security forces. There are injuries.',
  'event.pol_013.choice_a': 'Order dialogue and immediate de-escalation',
  'event.pol_013.choice_b': 'Reinforce police presence to restore order',

  'event.pol_014.title': 'Strategic Electoral Alliance',
  'event.pol_014.body':
    'A party with significant representation proposes a formal alliance that would shift the balance of power.',
  'event.pol_014.choice_a': 'Formalize the alliance with concrete commitments',
  'event.pol_014.choice_b': 'Reject the alliance on ideological grounds',

  'event.pol_015.title': 'Human Rights Report',
  'event.pol_015.body':
    'An international report criticizes human rights conditions under your government. International pressure mounts.',
  'event.pol_015.choice_a': 'Accept the observations and commit to improvement',
  'event.pol_015.choice_b': 'Reject the report as foreign interference',

  // ─── Presidential election arc ───────────────────────────────────────────
  'event.pol_election_campaign.title': 'Election campaign',
  'event.pol_election_campaign.body':
    'The presidential election is approaching. Polls are tight. How will you fight for re-election?',
  'event.pol_election_campaign.choice_a': 'Massive spending campaign: rallies, ads, and popular promises',
  'event.pol_election_campaign.choice_b': 'Mobilize the grassroots coalition with territorial activism',
  'event.pol_election_campaign.choice_c': 'Media campaign: TV debates and social media',
  'event.pol_election_campaign.choice_d': 'Re-election economic plan: promises to key sectors',

  'event.pol_election_result.title': 'Election day',
  'event.pol_election_result.body':
    'Argentines went to the polls. Results are coming in from across the country. Tonight the fate of the government is decided.',
  'event.pol_election_result.choice_win': 'The government wins: the people renew the mandate',
  'event.pol_election_result.choice_lose': 'Historic defeat: the opposition wins the election',

  'event.pol_congressional_elections.title': 'Mid-term elections',
  'event.pol_congressional_elections.body':
    'Argentines go to the polls to renew half of Congress. The result could strengthen or weaken the ruling bloc.',
  'event.pol_congressional_elections.choice_a':
    'Aggressive campaign: the president rallies across the country',
  'event.pol_congressional_elections.choice_b': 'Bipartisan deal: bring in moderate opposition candidates',
  'event.pol_congressional_elections.choice_c': 'Skip the campaign and focus on governing',
  'event.pol_congressional_elections.choice_d':
    'Populist pledges: announce bonuses and raises before voting day',

  // ─── Economic cards ────────────────────────────────────────────────────────
  'event.eco_001.title': 'Inflationary Pressure',
  'event.eco_001.body':
    'Consumer prices rise for the third consecutive month. The central bank debates whether to intervene.',
  'event.eco_001.choice_a': 'Raise interest rates to curb inflation',
  'event.eco_001.choice_b': 'Hold rates and stimulate growth',
  'event.eco_001.choice_c': 'Establish temporary price controls',

  'event.eco_002.title': 'Foreign Direct Investment',
  'event.eco_002.body':
    'A multinational proposes investing $500M in infrastructure but demands special conditions.',
  'event.eco_002.choice_a': 'Accept with the requested conditions',
  'event.eco_002.choice_b': 'Reject and prioritize domestic investment',

  'event.eco_003.title': 'Banking Crisis',
  'event.eco_003.body':
    'Two regional banks show liquidity problems. Contagion to the entire system is a real threat.',
  'event.eco_003.choice_a': 'Bank bailout with public funds',
  'event.eco_003.choice_b': 'Let the market resolve the situation',

  'event.eco_004.title': 'Fiscal Reform',
  'event.eco_004.body':
    'The fiscal deficit grows. A revenue reform is necessary, but any tax generates resistance.',
  'event.eco_004.choice_a': 'Implement austerity fiscal reform',
  'event.eco_004.choice_b': 'Increase sovereign debt to finance the deficit',

  'event.eco_005.title': 'Exchange Rate Float',
  'event.eco_005.body':
    'Markets press on the exchange rate parity. The central bank has limited reserves to defend the rate.',
  'event.eco_005.choice_a': 'Devalue the currency in a controlled manner',
  'event.eco_005.choice_b': 'Defend the exchange rate with reserves',

  'event.eco_006.title': 'IMF Negotiation',
  'event.eco_006.body':
    'The IMF offers an emergency credit line with conditionalities. Do you play by their rules?',
  'event.eco_006.choice_a': 'Accept the loan with conditions',
  'event.eco_006.choice_b': 'Refuse and seek alternative financing',

  'event.eco_007.title': 'Tech Sector Boom',
  'event.eco_007.body':
    'Domestic startups attract record investment. An opportunity to reorient the economy toward the future.',
  'event.eco_007.choice_a': 'Create a special economic zone for technology',
  'event.eco_007.choice_b': 'Prioritize traditional and industrial sectors',

  'event.eco_008.title': 'State Enterprise Privatization',
  'event.eco_008.body':
    'A loss-making public company can be privatized to clean up the books. Unions are opposed.',
  'event.eco_008.choice_a': 'Proceed with partial privatization',
  'event.eco_008.choice_b': 'Keep public company and recapitalize it',

  'event.eco_009.title': 'Stabilization Plan',
  'event.eco_009.body': 'Economists recommend a stabilization shock. Immediate pain, but possible recovery.',
  'event.eco_009.choice_a': 'Implement economic shock therapy',
  'event.eco_009.choice_b': 'Opt for gradual adjustment and moderate expansion',

  'event.eco_010.title': 'Public Spending Cut',
  'event.eco_010.body': 'The budget falls short. Something has to give: education, health, or subsidies.',
  'event.eco_010.choice_a': 'Across-the-board public spending cut',
  'event.eco_010.choice_b': 'Maintain spending with new debt',

  'event.eco_011.title': 'Capital Flight',
  'event.eco_011.body': 'Investors withdraw funds amid political uncertainty. The currency weakens rapidly.',
  'event.eco_011.choice_a': 'Establish temporary capital controls',
  'event.eco_011.choice_b': 'Raise rates to retain investors',

  'event.eco_012.title': 'Infrastructure Mega-Projects',
  'event.eco_012.body': 'A public works plan can reactivate the economy and create massive employment.',
  'event.eco_012.choice_a': 'Launch works plan with public financing',
  'event.eco_012.choice_b': 'Postpone projects and prioritize fiscal stability',

  'event.eco_013.title': 'Credit Rating Downgrade',
  'event.eco_013.body': "A rating agency downgrades the country's credit to junk status. Markets react.",
  'event.eco_013.choice_a': 'Announce emergency austerity plan',
  'event.eco_013.choice_b': 'Ignore the rating and stimulate consumption',

  'event.eco_014.title': 'Energy Subsidies',
  'event.eco_014.body': 'Energy prices spike cost of living. Subsidizing is costly, not subsidizing is too.',
  'event.eco_014.choice_a': 'Expand universal energy subsidies',
  'event.eco_014.choice_b': 'Remove subsidies and let the market act',

  'event.eco_015.title': 'Sovereign Debt Crisis',
  'event.eco_015.body': 'Debt maturities exceed available reserves. A restructuring is inevitable, or is it?',
  'event.eco_015.choice_a': 'Negotiate sovereign debt restructuring',
  'event.eco_015.choice_b': 'Issue new debt to cover maturities',

  // ─── Social cards ──────────────────────────────────────────────────────────
  'event.soc_001.title': 'Mass March',
  'event.soc_001.body':
    'Hundreds of thousands march in the capital. Demands vary, but discontent is singular.',
  'event.soc_001.choice_a': 'Receive representatives and negotiate',
  'event.soc_001.choice_b': 'Ignore the march and stay the course',
  'event.soc_001.choice_c': 'Convene a national dialogue table',

  'event.soc_002.title': 'Education Crisis',
  'event.soc_002.body':
    'Teachers have been on strike for 30 days. Closed schools threaten the academic year.',
  'event.soc_002.choice_a': 'Meet teacher salary demands',
  'event.soc_002.choice_b': 'Declare education an essential service',

  'event.soc_003.title': 'Basic Food Shortage',
  'event.soc_003.body': 'Inflation and distribution problems cause shortages of flour, oil, and milk.',
  'event.soc_003.choice_a': 'Impose price controls and rationing',
  'event.soc_003.choice_b': 'Import emergency food supplies using reserves',

  'event.soc_004.title': 'Healthcare System Reform',
  'event.soc_004.body':
    'Collapse of the public health system demands reform. An opportunity and a minefield.',
  'event.soc_004.choice_a': 'Implement comprehensive universal healthcare reform',
  'event.soc_004.choice_b': 'Partial privatization with targeted subsidies',

  'event.soc_005.title': 'Media Law',
  'event.soc_005.body': 'New media regulation could democratize information... or silence critical voices.',
  'event.soc_005.choice_a': 'Pass media plurality regulation',
  'event.soc_005.choice_b': 'Block the law in the name of press freedom',

  'event.soc_006.title': 'Rising Crime',
  'event.soc_006.body': 'Violence statistics reach historic highs. Society demands a firm hand.',
  'event.soc_006.choice_a': 'Security plan with more police forces',
  'event.soc_006.choice_b': 'Social reform focused on prevention',

  'event.soc_007.title': 'Migration Crisis',
  'event.soc_007.body':
    'Thousands of refugees arrive at the borders. Society is polarized between acceptance and rejection.',
  'event.soc_007.choice_a': 'Policy of reception and integration',
  'event.soc_007.choice_b': 'Reinforce border controls',

  'event.soc_008.title': 'Pension Reform',
  'event.soc_008.body':
    'The pension system collapses in 10 years without reform. Retirees protest any change.',
  'event.soc_008.choice_a': 'Gradual reform respecting acquired rights',
  'event.soc_008.choice_b': 'Structural individual capitalization reform',

  'event.soc_009.title': 'Separatist Movement',
  'event.soc_009.body':
    'A historically marginalized region demands expanded autonomy and threatens to declare independence.',
  'event.soc_009.choice_a': 'Negotiate with regional leaders privately',
  'event.soc_009.choice_b': 'Offer special autonomy statute',

  'event.soc_010.title': 'National Census',
  'event.soc_010.body': 'Census results show significant demographic shifts that challenge current policies.',
  'event.soc_010.choice_a': 'Adapt social policies to new demographics',
  'event.soc_010.choice_b': 'Maintain current policies unchanged',

  'event.soc_011.title': 'Gender Equality Law',
  'event.soc_011.body':
    'A proposed gender equality law sparks national debate. Conservative and progressive sectors clash.',
  'event.soc_011.choice_a': 'Pass complete law with mandatory parity',
  'event.soc_011.choice_b': 'Reduced version without mandatory quotas',

  'event.soc_012.title': 'Agrarian Reform',
  'event.soc_012.body':
    'Landless farmers protest massively. Agrarian reform could resolve historical conflicts.',
  'event.soc_012.choice_a': 'Implement redistribution of idle land',
  'event.soc_012.choice_b': 'Create land bank with compensation',

  'event.soc_013.title': 'Mental Health Pandemic',
  'event.soc_013.body':
    'Anxiety, depression, and suicide statistics reach alarming levels post-economic crisis.',
  'event.soc_013.choice_a': 'National mental health plan with investment',
  'event.soc_013.choice_b': 'Low-cost awareness campaigns',

  'event.soc_014.title': 'Student Movement',
  'event.soc_014.body':
    'University students take to the streets demanding free education and system reforms.',
  'event.soc_014.choice_a': 'Open direct negotiation with student leaders',
  'event.soc_014.choice_b': 'Announce scholarship fund and gradual reforms',

  'event.soc_015.title': 'Youth Unemployment',
  'event.soc_015.body': '35% of people aged 18-25 are unemployed. The lost generation demands solutions.',
  'event.soc_015.choice_a': 'Massive subsidized youth employment program',
  'event.soc_015.choice_b': 'Labor reform to ease hiring',

  // ─── International cards ───────────────────────────────────────────────────
  'event.int_001.title': 'Free Trade Agreement',
  'event.int_001.body':
    'A regional power proposes a free trade agreement. Economic opportunities with political costs.',
  'event.int_001.choice_a': 'Sign the trade agreement',
  'event.int_001.choice_b': 'Reject and protect domestic industry',

  'event.int_002.title': 'International Financial Assistance',
  'event.int_002.body': 'A development fund offers assistance conditioned on structural reforms.',
  'event.int_002.choice_a': 'Accept assistance with conditions',
  'event.int_002.choice_b': 'Reject interference and forge own path',

  'event.int_003.title': 'Border Tension',
  'event.int_003.body':
    'A border incident escalates tensions with the neighboring country. Chancelleries are working.',
  'event.int_003.choice_a': 'Take a firm stance and mobilize forces',
  'event.int_003.choice_b': 'Seek immediate international mediation',

  'event.int_004.title': 'Monetary Stabilization Agreement',
  'event.int_004.body': 'Neighboring central banks propose a regional currency stabilization mechanism.',
  'event.int_004.choice_a': 'Join the regional mechanism',
  'event.int_004.choice_b': 'Maintain full monetary independence',

  'event.int_005.title': 'International Climate Summit',
  'event.int_005.body':
    'The world presses for more ambitious climate commitments. A regional leadership opportunity.',
  'event.int_005.choice_a': 'Announce ambitious climate commitments',
  'event.int_005.choice_b': 'Prioritize economic development over climate goals',

  'event.int_006.title': 'Economic Sanctions',
  'event.int_006.body':
    'A bloc of nations imposes sanctions over diplomatic disputes. The economy feels the blow.',
  'event.int_006.choice_a': 'Seek alternative alliances and new markets',
  'event.int_006.choice_b': 'Negotiate lifting of sanctions with concessions',

  'event.int_007.title': 'Record Exports',
  'event.int_007.body': 'National exports reach historic highs thanks to global demand.',
  'event.int_007.choice_a': 'Reinvest revenue in infrastructure',
  'event.int_007.choice_b': 'Distribute direct bonuses to the population',

  'event.int_008.title': 'State Visit',
  'event.int_008.body':
    'A world leader visits the country. The agenda includes investments, cooperation, and a photo op.',
  'event.int_008.choice_a': 'Prioritize concrete economic agreements',
  'event.int_008.choice_b': 'Emphasize security cooperation',

  'event.int_009.title': 'Currency Speculative Attack',
  'event.int_009.body': 'International funds short the national currency. The central bank must act.',
  'event.int_009.choice_a': 'Let the exchange rate fall to save reserves',
  'event.int_009.choice_b': 'Defend the currency using international reserves',

  'event.int_010.title': 'International Governance Award',
  'event.int_010.body': 'An international institution recognizes advances in government transparency.',
  'event.int_010.choice_a': 'Capitalize politically on the recognition',
  'event.int_010.choice_b': 'Use the momentum to deepen reforms',

  'event.int_011.title': 'Chinese Mega-Loan',
  'event.int_011.body':
    'China offers a mega-loan for infrastructure with favorable terms but strategic commitments.',
  'event.int_011.choice_a': 'Accept the loan for major works',
  'event.int_011.choice_b': 'Decline and seek multilateral financing',

  'event.int_012.title': 'Regional Integration',
  'event.int_012.body': 'A deep regional integration process includes common currency and regional bank.',
  'event.int_012.choice_a': 'Lead and deepen regional integration',
  'event.int_012.choice_b': 'Maintain independence and cooperate selectively',

  'event.int_013.title': 'Security Cooperation',
  'event.int_013.body':
    'An allied country proposes security cooperation and counter-narcotics efforts with territorial presence.',
  'event.int_013.choice_a': 'Accept cooperation with sovereignty guaranteed',
  'event.int_013.choice_b': 'Reject all foreign presence on the territory',

  'event.int_014.title': 'Naval Blockade',
  'event.int_014.body': 'A maritime dispute results in a partial blockade affecting foreign trade.',
  'event.int_014.choice_a': 'Escalate diplomatically and seek allies',
  'event.int_014.choice_b': 'Concede blockade terms to resolve it',

  'event.int_015.title': 'Regional Marshall Plan',
  'event.int_015.body': 'A consortium of developed nations offers a massive aid plan for the region.',
  'event.int_015.choice_a': 'Accept and use funds for structural reform',
  'event.int_015.choice_b': 'Use the plan for direct social redistribution',

  // ─── Crisis cards ──────────────────────────────────────────────────────────
  'event.cri_debt_001.title': 'CRISIS: International Credit Cutoff',
  'event.cri_debt_001.body':
    'Markets cut credit to the country. Sovereign bonds collapse. You must act urgently.',
  'event.cri_debt_001.choice_a': 'War austerity: immediate severe cuts',
  'event.cri_debt_001.choice_b': 'Fiscal expansion to reactivate the economy',

  'event.cri_debt_002.title': 'CRISIS: IMF Rescue Mission',
  'event.cri_debt_002.body':
    'The IMF arrives with a rescue mission. Conditions are harsh. The alternative is worse.',
  'event.cri_debt_002.choice_a': 'Accept the full rescue package',
  'event.cri_debt_002.choice_b': 'Negotiate more favorable conditions',

  'event.cri_debt_003.title': 'CRISIS: Sovereign Restructuring',
  'event.cri_debt_003.body': 'Creditors propose restructuring the debt. A 30% haircut is on the table.',
  'event.cri_debt_003.choice_a': 'Accept restructuring and start fresh',
  'event.cri_debt_003.choice_b': 'Reject and seek bilateral agreement with allies',

  'event.cri_hyper_001.title': 'CRISIS: Hyperinflationary Spiral',
  'event.cri_hyper_001.body': 'Prices double every week. Shelves are empty. The monetary system collapses.',
  'event.cri_hyper_001.choice_a': 'Monetary shock: peg to a strong currency',
  'event.cri_hyper_001.choice_b': 'Price controls and mass rationing',

  'event.cri_hyper_002.title': 'CRISIS: Emergency Dollarization',
  'event.cri_hyper_002.body':
    'Citizens abandon the national currency. Spontaneous dollarization advances uncontrolled.',
  'event.cri_hyper_002.choice_a': 'Formalize dollarization as state policy',
  'event.cri_hyper_002.choice_b': 'Intervene to rescue the national currency',

  'event.cri_hyper_003.title': 'CRISIS: Total Monetary Reform',
  'event.cri_hyper_003.body':
    'Only a radical change to the monetary system can stop the spiral. Time is running out.',
  'event.cri_hyper_003.choice_a': 'New currency with fixed exchange rate and reserves',
  'event.cri_hyper_003.choice_b': 'Emergency loan with sovereign guarantees',

  'event.cri_social_001.title': 'CRISIS: State of Siege',
  'event.cri_social_001.body':
    'Street violence is uncontrollable. The cabinet pushes to declare a state of siege.',
  'event.cri_social_001.choice_a': 'Declare state of siege and curfew',
  'event.cri_social_001.choice_b': 'Negotiate urgently with social leaders',

  'event.cri_social_002.title': 'CRISIS: National Guard Intervention',
  'event.cri_social_002.body':
    'Riots force deployment of the National Guard. The line between order and repression is thin.',
  'event.cri_social_002.choice_a': 'Deploy with maximum restraint instructions',
  'event.cri_social_002.choice_b': 'Open dialogue channel while maintaining presence',

  'event.cri_social_003.title': 'CRISIS: Emergency Social Pact',
  'event.cri_social_003.body': 'Leaders from all sectors propose an emergency pact to restore social peace.',
  'event.cri_social_003.choice_a': 'Sign the pact with significant concessions',
  'event.cri_social_003.choice_b': 'Propose government alternative to the pact',

  'event.cri_legis_001.title': 'CRISIS: Motion of No Confidence',
  'event.cri_legis_001.body':
    'The opposition files a motion of no confidence against the government. The numbers are tight.',
  'event.cri_legis_001.choice_a': 'Negotiate with independents to survive',
  'event.cri_legis_001.choice_b': 'Run popular campaign to pressure Congress',

  'event.cri_legis_002.title': 'CRISIS: Dissolve Congress',
  'event.cri_legis_002.body':
    'Legislative paralysis is total. The nuclear option of dissolving Congress is on the table.',
  'event.cri_legis_002.choice_a': 'Dissolve Congress and call elections',
  'event.cri_legis_002.choice_b': 'Negotiate grand national unity coalition',

  'event.cri_legis_003.title': 'CRISIS: Minister Removal',
  'event.cri_legis_003.body': 'Congress interpellates key ministers. The threat of removal is real.',
  'event.cri_legis_003.choice_a': 'Sacrifice ministers to save the government',
  'event.cri_legis_003.choice_b': 'Defend cabinet with intense political campaign',

  'event.cri_impeach_001.title': 'CRISIS: Political Trial',
  'event.cri_impeach_001.body':
    'Congress votes to begin impeachment proceedings. Your stay in office is at stake.',
  'event.cri_impeach_001.choice_a': 'Appeal directly to the people with a historic speech',
  'event.cri_impeach_001.choice_b': 'Resort to legal maneuvers to delay the process',

  'event.cri_impeach_002.title': 'CRISIS: Congressional Testimony',
  'event.cri_impeach_002.body': 'You must testify before Congress. Transparency could save or sink you.',
  'event.cri_impeach_002.choice_a': 'Full and transparent testimony',
  'event.cri_impeach_002.choice_b': 'Invoke executive privilege and refuse to testify',

  'event.cri_impeach_003.title': 'CRISIS: Moment of Truth',
  'event.cri_impeach_003.body':
    'The final impeachment vote is imminent. All your political capital is on the line.',
  'event.cri_impeach_003.choice_a': 'Mobilize your base in a historic act',
  'event.cri_impeach_003.choice_b': 'Accept a dignified negotiated exit',

  // ─── Game over headlines ───────────────────────────────────────────────────
  'gameover.hyperinflation.headline': 'REPUBLIC COLLAPSES: Hyperinflation Devours the Country',
  'gameover.popularityCollapse.headline': 'THE PEOPLE ABANDON THE PRESIDENT: End of an Unpopular Government',
  'gameover.socialCollapse.headline': 'TOTAL SOCIAL ORDER COLLAPSE: Republic in State of Anarchy',
  'gameover.bankrupt.headline': 'SOVEREIGN BANKRUPTCY: Country Without Reserves or Credit',
  'gameover.impeachment.headline': 'HISTORIC REMOVAL: Congress Ousts the President',
  'gameover.term_complete.headline': 'TERM COMPLETED! President Hands Over Power With Head Held High',

  // ─── Mandatory legislative sessions (every 4 turns) ──────────────────────
  'event.session_law_001.title': 'Legislative session: budget law',
  'event.session_law_001.body':
    'Congress debates the National Budget. Without a parliamentary agreement, public spending spirals. The opposition demands funds for their provinces. Negotiation time.',
  'event.session_law_001.choice_a': 'Budget passed — deficit reduced through fiscal discipline',
  'event.session_law_001.choice_b': 'Budget rejected — government loses fiscal credibility',
  'event.session_law_001.choice_c': 'Executive Decree: President passes the budget unilaterally',

  'event.session_law_002.title': 'Legislative session: Bases Law',
  'event.session_law_002.body':
    'The ambitious structural reform promises deregulation and investment. Unions oppose it. Markets are waiting. The independent vote is decisive.',
  'event.session_law_002.choice_a': 'Bases Law passed — markets celebrate, stability suffers',
  'event.session_law_002.choice_b': 'Bases Law rejected — markets collapse',
  'event.session_law_002.choice_c': 'Emergency Decree: Bases Law passed by executive order',

  'event.session_law_003.title': 'Legislative session: pension reform',
  'event.session_law_003.body':
    'Congress debates pension adjustments. Seniors fill the Plaza de Mayo. The IMF watches. Pension spending already represents 12% of GDP.',
  'event.session_law_003.choice_a': 'Reform passed — retirees recover purchasing power',
  'event.session_law_003.choice_b': 'Reform rejected — retirees march against the government',
  'event.session_law_003.choice_c': 'Emergency Decree: pension adjustment by presidential order',

  'event.session_law_004.title': 'Legislative session: university funding',
  'event.session_law_004.body':
    "Public universities demand funding for salaries and operations. Students camp outside Congress. At stake: social stability and the country's human capital.",
  'event.session_law_004.choice_a': 'Law passed — universities receive their budget',
  'event.session_law_004.choice_b': 'Law rejected — widespread student mobilization',
  'event.session_law_004.choice_c': 'Emergency Decree: university funding by executive order',

  'event.session_law_005.title': 'Legislative session: DNU ratification',
  'event.session_law_005.body':
    'Congress debates whether to ratify the executive decrees. Ratification consolidates presidential power; rejection reduces governability.',
  'event.session_law_005.choice_a': 'Ratification approved in a tight session — decrees stand',
  'event.session_law_005.choice_b': 'Congress rejects the decrees — constitutional crisis',
  'event.session_law_005.choice_c': 'Executive issues new decrees before Congress votes',

  // ─── 10 new event cards ──────────────────────────────────────────────────
  'event.new_001.title': 'Historic drought in the Pampas',
  'event.new_001.body':
    'The worst drought in 60 years devastates the soybean and corn harvest. Agro exports fall 35%. The Central Bank watches reserves evaporate. The farming sector demands urgent action.',
  'event.new_001.choice_a': 'Emergency farming plan with soft credit lines',
  'event.new_001.choice_b': 'Temporarily reduce export taxes to incentivize liquidation',
  'event.new_001.choice_c': 'Declare national emergency and request IMF credit',
  'event.new_001.choice_d': 'Do not intervene — the market will self-correct',

  'event.new_002.title': 'Massive blackout: the lights go out',
  'event.new_002.body':
    'A failure in the power transmission system leaves 12 provinces without electricity for 18 hours. Hospitals run on generators. Public mood plummets. Energy companies blame the State.',
  'event.new_002.choice_a': 'Temporarily intervene in the energy companies',
  'event.new_002.choice_b': 'Declare energy state of emergency',
  'event.new_002.choice_c': 'Urgently tender private power generation contracts',
  'event.new_002.choice_d': 'Investigate whether the outage was politically motivated sabotage',

  'event.new_003.title': 'Cyberattack on the Central Bank',
  'event.new_003.body':
    'Hackers breach the BCRA servers. The payment system collapses for 6 hours. Foreign reserve data is leaked. Markets lose confidence. Intelligence points to foreign actors.',
  'event.new_003.choice_a': 'Quiet technical response with no public statements',
  'event.new_003.choice_b': 'Declare the attack an act of economic warfare and denounce it internationally',
  'event.new_003.choice_c': 'Contract an Israeli cybersecurity firm',
  'event.new_003.choice_d': 'Create a National Financial Cybersecurity Agency',

  'event.new_004.title': 'Internal espionage scandal',
  'event.new_004.body':
    'The AFI was spying on judges, journalists and opposition leaders. A former agent leaked the data to the press. The scandal rocks the government. The opposition demands intervention.',
  'event.new_004.choice_a': 'Fire the director and open an audit',
  'event.new_004.choice_b': 'Defend the operation as legitimate intelligence activity',
  'event.new_004.choice_c': 'Dissolve the AFI and create a new agency',
  'event.new_004.choice_d': 'Stay silent and wait for the media cycle to move on',

  'event.new_005.title': 'Lithium: the white gold awakens',
  'event.new_005.body':
    'A multinational offers a record U$D 8 billion investment in lithium in the NOA. Jujuy and Salta push to proceed. Environmentalists and indigenous communities block access.',
  'event.new_005.choice_a': 'Approve the investment with minimal environmental protocol',
  'event.new_005.choice_b': 'Negotiate with communities before proceeding',
  'event.new_005.choice_c': 'Nationalize the deposit and operate it with CONICET',
  'event.new_005.choice_d': 'Postpone the decision until the next election',

  'event.new_006.title': 'G20 summit in Buenos Aires',
  'event.new_006.body':
    'Argentina will chair the G20. A unique opportunity to project an image to the world and attract investment. But social movements threaten massive protests during the summit.',
  'event.new_006.choice_a': 'Successful summit: showcase stability and reforms',
  'event.new_006.choice_b': 'Prioritize security with heavy police presence',
  'event.new_006.choice_c': 'Dialogue with social movements to avoid clashes',
  'event.new_006.choice_d': 'Use the summit to close urgent bilateral deals',

  'event.new_007.title': "Truckers' strike",
  'event.new_007.body':
    'Freight transport unions declare an indefinite strike over wage increases. Supermarket shelves empty. Exports stall at ports. The interior of the country is cut off.',
  'event.new_007.choice_a': 'Negotiate a 30% raise and extraordinary bonus',
  'event.new_007.choice_b': 'Declare the service essential and order workers back',
  'event.new_007.choice_c': 'Activate military forces to guarantee transport',
  'event.new_007.choice_d': 'Mediate with business sector to absorb the costs',

  'event.new_008.title': 'Housing crisis in CABA',
  'event.new_008.body':
    'Rent prices in Buenos Aires rose 280% in a year. Middle-class families camp outside the Ministry. Land seizures on the periphery grew 60%. The housing deficit exceeds one million units.',
  'event.new_008.choice_a': 'Relaunch ProCreAr plan with subsidized credit lines',
  'event.new_008.choice_b': 'Regulate rental prices by executive order',
  'event.new_008.choice_c': 'Build 50,000 emergency housing units in 18 months',
  'event.new_008.choice_d': 'Push rental law reform through Congress',

  'event.new_009.title': 'Artificial intelligence and employment',
  'event.new_009.body':
    'A MTSS report estimates AI will eliminate 1.2 million jobs in Argentina in 5 years. Unions demand regulation. Tech companies threaten to leave if barriers are imposed.',
  'event.new_009.choice_a': 'Create a job retraining fund financed by an AI tax',
  'event.new_009.choice_b': 'Regulate AI deployment with sectoral licenses',
  'event.new_009.choice_c': 'Bet on AI: position Argentina as a regional tech hub',
  'event.new_009.choice_d': 'Declare a 2-year moratorium on AI use in critical jobs',

  'event.new_010.title': 'Flooding in the Littoral',
  'event.new_010.body':
    'The Paraná River overflow affects 18 municipalities in Entre Ríos and Santa Fe. 80,000 evacuees. Productive fields submerged. The governor demands emergency declaration and urgent national funds.',
  'event.new_010.choice_a': 'Declare national emergency and release Soybean Fund resources',
  'event.new_010.choice_b': 'Coordinate with provinces on a containment works plan',
  'event.new_010.choice_c': 'Request international humanitarian assistance',
  'event.new_010.choice_d': 'Delayed response — prioritize fiscal adjustment',

  // ─── Historical Scenarios ─────────────────────────────────────────────────
  'scenario.hiperinflacion_1989.label': 'The Hyperinflation',
  'scenario.hiperinflacion_1989.period': '1989',
  'scenario.hiperinflacion_1989.description':
    '3,000% annual inflation. Supermarkets were looted. Alfonsín resigned before his term ended.',

  'scenario.corralito_2001.label': 'The Corralito',
  'scenario.corralito_2001.period': '2001',
  'scenario.corralito_2001.description':
    'Banks shut their doors. Argentines could not access their savings. The country defaulted on its debt — the largest in history at the time.',

  'scenario.convertibilidad.label': 'The Convertibility',
  'scenario.convertibilidad.period': '1991–2001',
  'scenario.convertibilidad.description':
    'One peso, one dollar. The cure that stopped inflation but drained reserves and ended in collapse.',

  'scenario.rodrigazo_1975.label': 'The Rodrigazo',
  'scenario.rodrigazo_1975.period': '1975',
  'scenario.rodrigazo_1975.description':
    'Minister Rodrigo raised utility tariffs 100% overnight. Unions and the public forced his resignation within 48 hours.',

  'scenario.malvinas_1982.label': 'The Falklands',
  'scenario.malvinas_1982.period': '1982',
  'scenario.malvinas_1982.description':
    'The military junta gambled on war to survive politically. The patriotic fervour lasted weeks. The defeat, forever.',

  'scenario.kirchnerismo_boom.label': 'The Tailwind Years',
  'scenario.kirchnerismo_boom.period': '2003–2007',
  'scenario.kirchnerismo_boom.description':
    'Soaring commodities, restructured debt and 8% growth. The trap came when the tailwind stopped.',

  // Shock names (historical)
  'shock.hiper.saqueos': 'Widespread Supermarket Looting',
  'shock.hiper.alfonsinexit': 'Early Presidential Resignation',
  'shock.corralito.freeze': 'Banking System Freeze',
  'shock.corralito.default': 'Sovereign Default',
  'shock.convertib.overvalued': 'Overvalued Peso',
  'shock.convertib.recession': 'Recession Under Fixed Exchange Rate',
  'shock.rodrigazo.huelga': 'General Strike',
  'shock.rodrigazo.tarifazo': '100% Tariff Hike',
  'shock.malvinas.guerra': 'South Atlantic War',
  'shock.malvinas.derrota': 'Military Defeat',
  'shock.kirchner.vientocola': 'International Commodity Tailwind',
  'shock.kirchner.inflsubestimada': 'Real Inflation vs. INDEC Data',
  'shock.lla.herencia': 'Inherited Economic Disaster',
  'shock.lla.devaluacion': 'Peso Devaluation',
  'shock.prim.deuda': 'Inherited Foreign Debt',
  'shock.prim.cuarteles': 'Pressure from the Barracks',
  'shock.campo.paro': 'Farm Strike',
  'shock.campo.lehman': 'Global Financial Crisis',
  'shock.corr.dolar': 'Currency Run',
  'shock.corr.sequia': 'Record Drought',
  'shock.pand.cuarentena': 'Strict Lockdown',
  'shock.pand.vacunas': 'Vaccine Shortage',
  'shock.cepo.restriccion': 'Currency Controls',
  'shock.cepo.buitres': 'Holdout Ruling',
  'shock.ucrania.invasion': 'Invasion of Ukraine',
  'shock.ucrania.energia': 'Energy Crisis',
  'shock.iran.petroleo': 'Oil Price Spike',
  'shock.iran.misiles': 'Missile Barrage',

  // ── Months ────────────────────────────────────────────────────────────────
  'month.1': 'January',
  'month.2': 'February',
  'month.3': 'March',
  'month.4': 'April',
  'month.5': 'May',
  'month.6': 'June',
  'month.7': 'July',
  'month.8': 'August',
  'month.9': 'September',
  'month.10': 'October',
  'month.11': 'November',
  'month.12': 'December',

  // ── Scenario: Libertad Avanza 2023 ────────────────────────────────────────
  'scenario.libertad_avanza_2023.label': 'The Chainsaw',
  'scenario.libertad_avanza_2023.period': '2023–2027',
  'scenario.libertad_avanza_2023.description':
    'You inherited 142% inflation, negative reserves and an opposition with two-thirds of Congress. Adjustment is unavoidable. Can you survive politically?',

  // ── Conspiraciones & Operetas ─────────────────────────────────────────────
  'event.con_001.title': 'The boss pulls strings',
  'event.con_001.body':
    "Intermediaries linked to CFK are operating in Congress. Loyal legislators vote in bloc against every government initiative. The anti-K plaza fills, but the legislative numbers don't add up.",
  'event.con_001.choice_a': 'Denounce the operation in a national address',
  'event.con_001.choice_b': 'Negotiate quietly with Peronist blocs',
  'event.con_001.choice_c': 'Appeal to the Judiciary to block the manoeuvre',

  'event.con_002.title': 'Judicial smear campaign',
  'event.con_002.body':
    'Kirchner-aligned judges block key Executive decrees. The government cries "reverse lawfare". The judiciary claims it acts within the law.',
  'event.con_002.choice_a': 'Attack the judges on social media',
  'event.con_002.choice_b': 'Comply with the ruling and find another legal path',

  'event.con_003.title': 'CFK declares herself outlawed',
  'event.con_003.body':
    'With a firm conviction, CFK appears on the Patria Institute balcony. Thousands of supporters block the 9 de Julio Avenue. Media split: fair trial or political persecution?',
  'event.con_003.choice_a': 'Defend judicial independence and say nothing more',
  'event.con_003.choice_b': 'Amplify the news to delegitimise Kirchnerism',
  'event.con_003.choice_c': 'Offer institutional dialogue to ease tensions',

  'event.con_004.title': 'Peronism reorganises',
  'event.con_004.body':
    'A PJ congress elects new authorities and vows to govern from opposition in Congress. Control of quorum is their weapon.',
  'event.con_004.choice_a': 'Challenge opposition quorum with emergency decrees',
  'event.con_004.choice_b': 'Open a dialogue table before it escalates',
  'event.con_004.choice_c': 'Lure moderate PJ legislators with public works',

  'event.con_005.title': 'Speech at the Patria Institute',
  'event.con_005.body':
    'CFK accuses the government of "austerity for the poor and a party for the IMF". The blue dollar jumps 4 points in hours. Nervous markets watch the legislative floor.',
  'event.con_005.choice_a': 'Ignore the speech publicly',
  'event.con_005.choice_b': 'Rebut with macroeconomic data',
  'event.con_005.choice_c': 'Hold a press conference with the Economy Minister',

  'event.con_006.title': 'Crypto scandal: $LIBRA crashes',
  'event.con_006.body':
    'A token launched with presidential backing collapsed 95% in 24 hours. Thousands of Argentine savers lost their savings. Justice investigates possible market manipulation.',
  'event.con_006.choice_a': 'Defend yourself: "I never promoted investing in it"',
  'event.con_006.choice_b': 'Announce a Congressional investigative commission',
  'event.con_006.choice_c': 'Blame external operators and disinformation networks',

  'event.con_007.title': 'The spokesman flies on ARG-01',
  'event.con_007.body':
    'Leaked tickets: the presidential spokesman used the official aircraft for a private trip. "Airlines closed for the people, plane open for friends," trending on X.',
  'event.con_007.choice_a': "Ask for the spokesman's immediate resignation",
  'event.con_007.choice_b': 'Defend the decision: "the presidential plane is for the State"',
  'event.con_007.choice_c': 'Issue a technical statement and wait for it to blow over',

  'event.con_008.title': 'The governor declares fiscal war',
  'event.con_008.body':
    'Kicillof withholds federal revenue sharing funds and accuses the Executive of "strangling the most populous province". The Supreme Court could intervene, but it\'s slow.',
  'event.con_008.choice_a': 'Cut more funds: full pressure game',
  'event.con_008.choice_b': 'Reach a bilateral agreement off-camera',
  'event.con_008.choice_c': 'Take the case to the Supreme Court and wait',

  'event.con_009.title': 'Officials get Nación mortgages',
  'event.con_009.body':
    'A report reveals senior officials accessed subsidised mortgage loans from Banco Nación while public credit was frozen for ordinary Argentines.',
  'event.con_009.choice_a': 'Cancel the programme and demand explanations',
  'event.con_009.choice_b': 'Defend its legality and provide no further information',

  'event.con_010.title': 'Bribery audios from ANDIS',
  'event.con_010.body':
    'Leaked audio of ANDIS disability agency officials negotiating overpriced contracts. Opposition demands intervention; families march in protest.',
  'event.con_010.choice_a': 'Intervene ANDIS and pursue arrests',
  'event.con_010.choice_b': 'Create a bicameral investigative commission',
  'event.con_010.choice_c': 'Remove authorities without a public process',

  'event.con_011.title': 'Iran: terrorist state?',
  'event.con_011.body':
    'The government weighs designating Iran a terrorist state on the AMIA bombing anniversary. Israel and the US push for it; China warns it would jeopardise trade deals.',
  'event.con_011.choice_a': 'Proceed with designation: "principles over trade"',
  'event.con_011.choice_b': 'Abstain to preserve trade ties',
  'event.con_011.choice_c': 'Request a technical study before deciding',

  'event.con_012.title': 'Anti-picket protocol',
  'event.con_012.body':
    'The government activates a protocol to disperse pickets using federal forces. Unions threaten a general strike. Businesses applaud.',
  'event.con_012.choice_a': 'Apply the protocol firmly',
  'event.con_012.choice_b': 'Suspend it and negotiate with unions',
  'event.con_012.choice_c': 'Apply it only in extreme cases with prior notice',

  'event.con_013.title': 'Athena reaches orbit',
  'event.con_013.body':
    'Argentina successfully launches its first earth-observation nanosatellite. International media pick it up, generating national pride in a difficult moment.',
  'event.con_013.choice_a': 'Capitalise on the news with a Casa Rosada ceremony',
  'event.con_013.choice_b': 'Announce additional investment in space technology',

  'event.con_014.title': 'Former president convicted',
  'event.con_014.body':
    "The Federal Court confirms CFK's conviction. Social media explodes. Supporters block motorways. Kirchnerism calls for active resistance.",
  'event.con_014.choice_a': 'Stay silent: "it is an independent judicial ruling"',
  'event.con_014.choice_b': 'Celebrate it politically before your base',
  'event.con_014.choice_c': 'Call for calm and institutional dialogue',

  'event.con_015.title': 'Crack in the ruling coalition',
  'event.con_015.body':
    "A hardline faction of La Libertad Avanza wants to radicalise the austerity drive. The moderate wing threatens to vote with the opposition if the course isn't moderated.",
  'event.con_015.choice_a': 'Give the hardliners free rein',
  'event.con_015.choice_b': 'Moderate the rhetoric to calm the moderate wing',
  'event.con_015.choice_c': 'Call for an internal agreement with mutual concessions',

  // ── Hyperinflation 1989 cards ─────────────────────────────────────────────
  'event.hist_hiper_001.title': 'Prices spiral out of control',
  'event.hist_hiper_001.body':
    'Prices doubled in a single week. Shoppers are buying whatever they can before the next rise. The economy minister has resigned twice this month.',
  'event.hist_hiper_001.choice_a': 'Summon supermarket executives and impose price caps',
  'event.hist_hiper_001.choice_b': 'Let the market self-correct — price controls never work',
  'event.hist_hiper_001.choice_c': 'Launch an IMF-backed shock stabilisation plan',
  'event.hist_hiper_001.choice_d': 'Print money to ease hunger and buy time',

  'event.hist_hiper_002.title': 'Alfonsín calls Menem',
  'event.hist_hiper_002.body':
    'The president-elect takes office in five months, but the situation cannot hold. Alfonsín is weighing an early transfer of power — unprecedented in Argentine democracy.',
  'event.hist_hiper_002.choice_a': 'Hand over power early — the country cannot wait',
  'event.hist_hiper_002.choice_b': 'Serve out the full term — conceding is unconstitutional',
  'event.hist_hiper_002.choice_c': 'Negotiate a transitional unity government',

  'event.hist_hiper_003.title': 'Plan Bónex: confiscate or stabilise',
  'event.hist_hiper_003.body':
    'The incoming government is considering converting fixed-term deposits into ten-year bonds overnight. It would stop inflation cold — but Argentines would lose access to their savings.',
  'event.hist_hiper_003.choice_a': 'Implement Plan Bónex — stability at any cost',
  'event.hist_hiper_003.choice_b': 'Protect deposits and weather the storm',
  'event.hist_hiper_003.choice_c': 'Convert only deposits over $1 million',

  // ── El Corralito 2001 cards ───────────────────────────────────────────────
  'event.hist_corral_001.title': 'The dollars are fleeing',
  'event.hist_corral_001.body':
    'Capital flight is at a record high. $2bn left the banking system last week alone. Banks no longer have reserves to honour mass withdrawals.',
  'event.hist_corral_001.choice_a': 'Declare the corralito: cap withdrawals at $250 per week',
  'event.hist_corral_001.choice_b': 'Devalue and abandon convertibility immediately',
  'event.hist_corral_001.choice_c': 'Request an IMF rescue package',
  'event.hist_corral_001.choice_d': 'Launch a national confidence campaign in the peso',

  'event.hist_corral_002.title': 'The cacerolazo: citizens in the streets',
  'event.hist_corral_002.body':
    '"¡Que se vayan todos!" Plaza de Mayo is overflowing. The president declares a state of siege. The crackdown leaves 38 dead. No one in government knows what to do next.',
  'event.hist_corral_002.choice_a': 'Resign — the country needs a democratic way out',
  'event.hist_corral_002.choice_b': 'Maintain the state of siege and convertibility',
  'event.hist_corral_002.choice_c': 'Lift the state of siege and negotiate with the opposition',

  'event.hist_corral_003.title': 'The default',
  'event.hist_corral_003.body':
    'Argentina cannot meet its debt repayments. The IMF cut funding. Four presidents in one week. Congress has appointed you as a last resort.',
  'event.hist_corral_003.choice_a': 'Declare the default — suspend foreign debt payments',
  'event.hist_corral_003.choice_b': 'Pay at the cost of total social spending cuts',
  'event.hist_corral_003.choice_c': 'Restructure debt, suspending interest payments',

  // ── La Convertibilidad cards ──────────────────────────────────────────────
  'event.hist_conv_001.title': 'One peso, one dollar',
  'event.hist_conv_001.body':
    'Minister Cavallo proposes pegging the peso to the dollar with a currency board. It would kill inflation overnight — but Argentina would permanently surrender its monetary flexibility.',
  'event.hist_conv_001.choice_a': 'Pass the Convertibility Law',
  'event.hist_conv_001.choice_b': 'Reject it — a fixed exchange rate is a trap',
  'event.hist_conv_001.choice_c': 'Negotiate a managed float band instead',

  'event.hist_conv_002.title': 'Reserves running dry',
  'event.hist_conv_002.body':
    'The central bank has lost $8bn in reserves over three months. To maintain parity, Argentina must keep borrowing or keep selling. The clock is ticking.',
  'event.hist_conv_002.choice_a': 'Hold the peg and take on more debt',
  'event.hist_conv_002.choice_b': 'Abandon the fixed exchange rate before it is too late',
  'event.hist_conv_002.choice_c': 'Negotiate an IMF financial shield ("Blindaje")',

  'event.hist_conv_003.title': 'The blindaje or the devaluation',
  'event.hist_conv_003.body':
    "The IMF's Blindaje package arrives late and with harsh conditions. Recession has dragged on for three years. Unemployment tops 17%. Nobody believes one-to-one can survive.",
  'event.hist_conv_003.choice_a': 'Devalue — the peso becomes 1.40 to the dollar',
  'event.hist_conv_003.choice_b': 'Accept the IMF Blindaje with deeper austerity',
  'event.hist_conv_003.choice_c': 'Full dollarisation — abolish the peso entirely',

  // ── El Rodrigazo 1975 cards ───────────────────────────────────────────────
  'event.hist_rod_001.title': "Rodrigo's tariff shock",
  'event.hist_rod_001.body':
    'Minister Celestino Rodrigo announces: fuel up 172%, electricity up 75%, transport up 75%. Effective immediately. The unions have declared war.',
  'event.hist_rod_001.choice_a': 'Defend the hikes — they are the only anti-inflation medicine',
  'event.hist_rod_001.choice_b': 'Reverse them — the political cost is unsustainable',
  'event.hist_rod_001.choice_c': 'Segment: raise only freight and premium fuel',

  'event.hist_rod_002.title': 'The CGT calls a general strike',
  'event.hist_rod_002.body':
    'The CGT calls a 48-hour stoppage. Factories halt, buses sit idle, banks close. Isabel Perón must choose between her minister and the unions.',
  'event.hist_rod_002.choice_a': 'Fire Rodrigo and yield to the unions',
  'event.hist_rod_002.choice_b': 'Back the minister — unions do not govern',
  'event.hist_rod_002.choice_c': 'Negotiate: cut tariffs 30% and ask for a truce',

  'event.hist_rod_003.title': 'Isabel Perón at the crossroads',
  'event.hist_rod_003.body':
    "Without Rodrigo, without an economic plan, and with guerrilla activity intensifying, Isabel's government is unravelling. The armed forces are watching closely.",
  'event.hist_rod_003.choice_a': 'Resist to the end as a constitutionalist',
  'event.hist_rod_003.choice_b': 'Take leave — let the vice-president assume command',
  'event.hist_rod_003.choice_c': 'Attempt a national coalition government without the army',

  // ── Malvinas 1982 cards ───────────────────────────────────────────────────
  'event.hist_mal_001.title': 'Landing on the Falklands',
  'event.hist_mal_001.body':
    'The junta orders the forceful recovery of the islands. Plaza de Mayo erupts in patriotic fervour. The world watches in disbelief. Thatcher mobilises the Task Force.',
  'event.hist_mal_001.choice_a': 'Press on — the islands are Argentine, whatever the cost',
  'event.hist_mal_001.choice_b': 'Halt the operation before Britain declares war',
  'event.hist_mal_001.choice_c': 'Pursue a UN diplomatic solution before any fighting',

  'event.hist_mal_002.title': 'The British fleet approaches',
  'event.hist_mal_002.body':
    'Warships have left Portsmouth. Reagan offers mediation; Haig is on a peace tour. Time is running out: reinforce the islands or seek an exit.',
  'event.hist_mal_002.choice_a': 'Reinforce with more troops and weapons',
  'event.hist_mal_002.choice_b': 'Resist and rally Latin American solidarity',
  'event.hist_mal_002.choice_c': 'Accept mediation — withdraw the bulk of the forces',

  'event.hist_mal_003.title': 'Defeat at Port Stanley',
  'event.hist_mal_003.body':
    'General Menéndez surrenders the Argentine garrison. The war lasted 74 days. 649 Argentine soldiers are dead. Patriotic fervour has turned to fury at the junta.',
  'event.hist_mal_003.choice_a': 'Call immediate democratic elections',
  'event.hist_mal_003.choice_b': 'Attempt political survival through an internal coup',
  'event.hist_mal_003.choice_c': 'Negotiate an orderly transition with political parties',

  // ── Kirchnerismo Boom 2003–2007 cards ─────────────────────────────────────
  'event.hist_kirch_001.title': 'Soya at $300: the tailwind arrives',
  'event.hist_kirch_001.body':
    "China's demand for soya is driving prices to record highs. Agri-export revenues are exploding. The fiscal surplus lets the government rebuild the social fabric destroyed in 2001.",
  'event.hist_kirch_001.choice_a': 'Invest in public works and poverty reduction',
  'event.hist_kirch_001.choice_b': 'Use the surplus to rebuild central bank reserves',
  'event.hist_kirch_001.choice_c': 'Cut taxes to strengthen competitiveness',

  'event.hist_kirch_002.title': 'IMF payment: independence or trap',
  'event.hist_kirch_002.body':
    'Kirchner announces the full repayment of IMF debt in a single payment: $9.81bn. Argentina breaks free of Fund conditionality — but empties its reserves.',
  'event.hist_kirch_002.choice_a': 'Pay it all at once — full economic sovereignty',
  'event.hist_kirch_002.choice_b': 'Refinance in instalments to preserve reserves',
  'event.hist_kirch_002.choice_c': 'Pay and negotiate a new standby arrangement',

  'event.hist_kirch_003.title': 'INDEC: the real inflation',
  'event.hist_kirch_003.body':
    '8% growth alongside 20% real inflation. The government intervenes in the statistics agency to suppress the numbers. Private economists publish their own alternative figures.',
  'event.hist_kirch_003.choice_a': 'Let INDEC under-report — the lie serves short-term interests',
  'event.hist_kirch_003.choice_b': 'Acknowledge real inflation and launch a stabilisation plan',
  'event.hist_kirch_003.choice_c': 'Create a "consensus" alternative index with the provinces',
  // ── Game over: Deflation Spiral ───────────────────────────────────────────
  'gameover.deflation_spiral.headline': 'DEFLATIONARY SPIRAL: The Economy Freezes',
  'gameover.deflation_spiral.body':
    'Sustained price drops destroyed the productive fabric. Companies closed, unemployment soared and consumption collapsed. Nobody invests when they expect everything to be cheaper tomorrow. The model failed.',

  // ── Scenario: Ukraine War 2022 ────────────────────────────────────────────
  'scenario.guerra_ucrania_2022.label': 'Ukraine War',
  'scenario.guerra_ucrania_2022.period': '2022',
  'scenario.guerra_ucrania_2022.description':
    'Russia invades Ukraine and the world splits. Energy prices explode, supply chains break and Argentina must choose sides in a new world order.',

  // ── Scenario: Iran Conflict 2024 ──────────────────────────────────────────
  'scenario.conflicto_iran_2024.label': 'Iran Conflict 2024',
  'scenario.conflicto_iran_2024.period': '2024',
  'scenario.conflicto_iran_2024.description':
    'Iran, Israel and the US on the brink. Oil prices surge and the global energy crisis hits Argentina just as it was trying to stabilize.',

  // ── Scenario: La Primavera Democrática ──
  'scenario.primavera_1983.label': 'The Democratic Spring',
  'scenario.primavera_1983.period': '1983–1987',
  'scenario.primavera_1983.description':
    'Democracy returns after seven years of dictatorship. Hope is huge, so is the debt, and the barracks still reject the trials.',

  'event.hist_prim_001.title': 'The trial of the Juntas',
  'event.hist_prim_001.body':
    'CONADEP has delivered the Nunca Más report. Society demands justice for the disappeared and the military warns it will not accept trials.',
  'event.hist_prim_001.choice_a': 'Full civilian trial of the commanders',
  'event.hist_prim_001.choice_b': 'Try only the top brass and close the rest',
  'event.hist_prim_001.choice_c': 'Leave the case to military courts',

  'event.hist_prim_002.title': 'The Austral Plan',
  'event.hist_prim_002.body':
    'Inflation tops 1,000% a year. Sourrouille proposes a new currency, the austral, with a freeze on prices and wages.',
  'event.hist_prim_002.choice_a': 'Launch the austral with a full freeze',
  'event.hist_prim_002.choice_b': 'Gradual adjustment without a new currency',
  'event.hist_prim_002.choice_c': 'Declare a moratorium on foreign debt',

  'event.hist_prim_003.title': 'Easter Week: the carapintadas',
  'event.hist_prim_003.body':
    'Rebel officers at Campo de Mayo demand an end to the trials. Thousands surround the barracks to defend democracy.',
  'event.hist_prim_003.choice_a': 'Negotiate in person and declare the house in order',
  'event.hist_prim_003.choice_b': 'Call people to the Plaza and concede nothing',
  'event.hist_prim_003.choice_c': 'Send the due obedience law to Congress',

  // ── Scenario: La Guerra del Campo ──
  'scenario.crisis_campo_2008.label': 'The Farm War',
  'scenario.crisis_campo_2008.period': '2008',
  'scenario.crisis_campo_2008.description':
    'Resolution 125 raises soybean export taxes. Farmers block the roads, shelves empty and Congress decides the fate of the government.',

  'event.hist_campo_001.title': 'Resolution 125: sliding export taxes',
  'event.hist_campo_001.body':
    'The government ties export taxes to the world soybean price. The four farm associations call an indefinite strike.',
  'event.hist_campo_001.choice_a': 'Keep Resolution 125 unchanged',
  'event.hist_campo_001.choice_b': 'Back down and suspend the measure',
  'event.hist_campo_001.choice_c': 'Compensate small producers',

  'event.hist_campo_002.title': 'Rosario versus Plaza de Mayo',
  'event.hist_campo_002.body':
    'Farmers gather 200,000 people at the Flag Memorial. Roads remain blocked and milk is missing from supermarkets.',
  'event.hist_campo_002.choice_a': 'Answer with a mass rally in Plaza de Mayo',
  'event.hist_campo_002.choice_b': 'Open talks with the farm leaders',
  'event.hist_campo_002.choice_c': 'Import food to break the shortages',

  'event.hist_campo_003.title': 'The non-positive vote',
  'event.hist_campo_003.body':
    'The Senate is tied. The vice-president must break the tie and hints he will vote against his own government.',
  'event.hist_campo_003.choice_a': 'Put Resolution 125 to the vote anyway',
  'event.hist_campo_003.choice_b': 'Repeal the measure by decree before the vote',
  'event.hist_campo_003.choice_c': 'Nationalise the private pension funds to recover cash',

  // ── Scenario: La Corrida Cambiaria ──
  'scenario.corrida_2018.label': 'The Currency Run',
  'scenario.corrida_2018.period': '2018–2019',
  'scenario.corrida_2018.description':
    'Investment funds dump their peso positions. The dollar doubles, a drought hits exports and the IMF returns to Argentina.',

  'event.hist_corr_001.title': 'The dollar jumps from 20 to 40',
  'event.hist_corr_001.body':
    'Central bank notes mature and nobody rolls them over. The peso loses half its value in a few weeks.',
  'event.hist_corr_001.choice_a': 'Raise rates to 60% to stop the run',
  'event.hist_corr_001.choice_b': 'Sell reserves to prop up the peso',
  'event.hist_corr_001.choice_c': 'Let the dollar float freely',

  'event.hist_corr_002.title': 'Back to the IMF',
  'event.hist_corr_002.body':
    'The Fund offers the largest loan in its history in exchange for a zero deficit. The letters IMF still burn in the memory of 2001.',
  'event.hist_corr_002.choice_a': 'Sign the record stand-by deal',
  'event.hist_corr_002.choice_b': 'Reject the loan and look for another way out',
  'event.hist_corr_002.choice_c': 'Expand the currency swap with China',

  'event.hist_corr_003.title': 'Black Monday after the primaries',
  'event.hist_corr_003.body':
    'The government loses the primaries by 15 points. The next day the dollar jumps 30% and bonds collapse.',
  'event.hist_corr_003.choice_a': 'Reprofile the debt and impose capital controls',
  'event.hist_corr_003.choice_b': 'Freeze essential prices and cut VAT',
  'event.hist_corr_003.choice_c': 'Call for calm and change nothing',

  // ── Scenario: La Cuarentena ──
  'scenario.pandemia_2020.label': 'The Lockdown',
  'scenario.pandemia_2020.period': '2020–2021',
  'scenario.pandemia_2020.description':
    'A new virus brings the world to a halt. You must weigh health against the economy with hospitals at capacity, shops closed and freshly restructured debt.',

  'event.hist_pand_001.title': 'Mandatory social isolation',
  'event.hist_pand_001.body':
    'Infections double every three days. Epidemiologists want everything closed and shopkeepers warn they will not survive.',
  'event.hist_pand_001.choice_a': 'Strict nationwide lockdown',
  'event.hist_pand_001.choice_b': 'Targeted lockdown in the big cities',
  'event.hist_pand_001.choice_c': 'Keep the economy open',

  'event.hist_pand_002.title': 'Emergency aid: print to survive?',
  'event.hist_pand_002.body':
    'Nine million people apply for emergency income. Companies cannot pay wages without state help.',
  'event.hist_pand_002.choice_a': 'Print pesos to pay for everything',
  'event.hist_pand_002.choice_b': 'Fund the aid with peso debt',
  'event.hist_pand_002.choice_c': 'Limit the aid to the poorest',

  'event.hist_pand_003.title': 'The VIP vaccination scandal',
  'event.hist_pand_003.body':
    'Officials and friends of power got vaccinated before doctors and the elderly. Outrage is total.',
  'event.hist_pand_003.choice_a': 'Fire the health minister immediately',
  'event.hist_pand_003.choice_b': 'Defend the minister as an administrative error',
  'event.hist_pand_003.choice_c': 'Order an independent audit',

  // ── Scenario: The Currency Clamp ──
  'scenario.cepo_2011.label': 'The Currency Clamp',
  'scenario.cepo_2011.period': '2011–2015',
  'scenario.cepo_2011.description':
    'Re-elected with 54%, the government shuts down dollar purchases. A black-market dollar is born, the gap soars and a New York judge puts the holdouts at the door.',

  'event.hist_cepo_001.title': 'The clamp: buying dollars needs tax agency approval',
  'event.hist_cepo_001.body':
    "To stop capital flight, the tax agency must approve every dollar purchase. A black-market 'blue' dollar appears and the gap widens every week.",
  'event.hist_cepo_001.choice_a': 'Tighten the controls and block imports',
  'event.hist_cepo_001.choice_b': 'Free the exchange rate and devalue',
  'event.hist_cepo_001.choice_c': 'Allow savings dollars with a surcharge',

  'event.hist_cepo_002.title': "YPF: expropriate Repsol's 51%",
  'event.hist_cepo_002.body':
    'The energy deficit eats into reserves. The government accuses Repsol of draining YPF and weighs taking back control of the oil company.',
  'event.hist_cepo_002.choice_a': 'Expropriate 51% of the shares',
  'event.hist_cepo_002.choice_b': 'Demand more investment without expropriating',
  'event.hist_cepo_002.choice_c': 'Import more energy and keep the subsidies',

  'event.hist_cepo_003.title': 'Media law: the war with the media group',
  'event.hist_cepo_003.body':
    "The Supreme Court must decide whether the country's largest media group has to divest. Some call it censorship, others call it democratizing speech.",
  'event.hist_cepo_003.choice_a': 'Demand immediate divestment',
  'event.hist_cepo_003.choice_b': 'Negotiate a voluntary compliance plan',
  'event.hist_cepo_003.choice_c': 'Fund friendly outlets with state advertising',

  'event.hist_cepo_004.title': 'Griesa ruling: homeland or vultures',
  'event.hist_cepo_004.body':
    'A New York judge orders full payment to holdouts before restructured bondholders. Without a deal, the country falls into technical default.',
  'event.hist_cepo_004.choice_a': 'Pay the holdouts',
  'event.hist_cepo_004.choice_b': 'Refuse to pay: homeland or vultures',
  'event.hist_cepo_004.choice_c': 'Move the payment venue to Buenos Aires',

  'event.hist_lla_001.title': 'The chainsaw decree',
  'event.hist_lla_001.body':
    'The decree repeals more than 300 rules at a stroke. Markets cheer, the CGT calls it an attack on labour rights and the courts block the labour chapter.',
  'event.hist_lla_001.choice_a': 'Keep the full decree and defy the courts',
  'event.hist_lla_001.choice_b': 'Send the reforms to Congress as an omnibus bill',
  'event.hist_lla_001.choice_c': 'Trim the decree and negotiate with the governors',

  'event.hist_lla_002.title': 'A general strike after 45 days',
  'event.hist_lla_002.body':
    'The CGT shuts the country down before the government turns two months old. Pensioners march every Wednesday outside Congress.',
  'event.hist_lla_002.choice_a': 'Enforce the anti-blockade protocol in full',
  'event.hist_lla_002.choice_b': 'Meet the CGT and offer pensioners a bonus',
  'event.hist_lla_002.choice_c': 'Ignore the strike and speak only on social media',

  'event.hist_lla_003.title': 'Lift the currency controls?',
  'event.hist_lla_003.body':
    'Monthly inflation falls from 25% to single digits. The IMF and markets want the controls lifted, but net reserves are still negative.',
  'event.hist_lla_003.choice_a': 'Lift the controls overnight',
  'event.hist_lla_003.choice_b': 'Exchange-rate bands with a new IMF deal',
  'event.hist_lla_003.choice_c': 'Keep the controls until after the elections',

  'event.hist_iran_001.title': 'Full alignment with Israel',
  'event.hist_iran_001.body':
    'Washington wants clear gestures. The Jewish community remembers the AMIA and Embassy bombings, and security agencies warn of attack risk.',
  'event.hist_iran_001.choice_a': 'Align fully with Israel and the United States',
  'event.hist_iran_001.choice_b': 'Keep the traditional neutrality at the UN',
  'event.hist_iran_001.choice_c': 'Tighten security and list Hamas as a terrorist group',

  // ── Geopolitical event cards ──────────────────────────────────────────────
  'event.geo_001.title': 'Global energy crisis',
  'event.geo_001.body':
    'The international conflict doubled oil prices. Electricity and gas bills are pushing the public budget and household finances to the limit.',
  'event.geo_001.choice_a': 'Subsidize tariffs to protect consumers',
  'event.geo_001.choice_b': 'Pass the price to users: transparency and adjustment',
  'event.geo_001.choice_c': 'Negotiate joint purchases with neighboring countries',
  'event.geo_001.choice_d': 'Accelerate Vaca Muerta production as a local alternative',

  'event.geo_002.title': 'Ukrainian refugees arrive',
  'event.geo_002.body':
    'Argentina opened a humanitarian corridor. Thousands of Ukrainians seek asylum. Public solidarity is high, but resources to integrate them are scarce.',
  'event.geo_002.choice_a': 'Open the doors wide: Argentina was built by immigrants',
  'event.geo_002.choice_b': 'Limit intake and prioritize state capacity',

  'event.geo_003.title': 'Russia offers cheap wheat',
  'event.geo_003.body':
    'Moscow offers discounted wheat in exchange for not voting UN sanctions. The West watches. Argentine grain producers eye Russian competition warily.',
  'event.geo_003.choice_a': 'Accept the wheat: domestic supply is the priority',
  'event.geo_003.choice_b': 'Refuse: sovereignty is not for sale for cheap grain',
  'event.geo_003.choice_c': 'Abstain at the UN and maintain diplomatic silence',

  'event.geo_004.title': 'Ukraine requests surplus military gear',
  'event.geo_004.body':
    'Kyiv requests obsolete equipment from Argentine armed forces. The US is pushing. Russia warns any shipment will have commercial consequences.',
  'event.geo_004.choice_a': 'Send non-lethal materials — humanitarian position',
  'event.geo_004.choice_b': 'Refuse any shipment: Argentina is not part of the conflict',
  'event.geo_004.choice_c': 'Refer the decision to Congress to avoid the political cost',

  'event.geo_005.title': 'Attack on oil facility',
  'event.geo_005.body':
    'A missile hits an allied regional refinery. Barrel price jumps 18% in 48 hours. YPF warns import costs will exceed the budgeted forecast.',
  'event.geo_005.choice_a': 'Accelerate Vaca Muerta production with emergency investment',
  'event.geo_005.choice_b': 'Negotiate a long-term LNG contract with Qatar',
  'event.geo_005.choice_c': 'Raise tariffs immediately to balance the energy budget',

  'event.geo_006.title': 'Iran blocks Strait of Hormuz',
  'event.geo_006.body':
    'The strait is closed. Maritime trade is diverted and cargo insurance multiplies. Argentine exports to Asia face unprecedented cost overruns.',
  'event.geo_006.choice_a': 'Find alternative routes with European shippers',
  'event.geo_006.choice_b': 'Push diplomatically for reopening the strait',
  'event.geo_006.choice_c': 'Accept the losses and prioritize American markets',

  'event.geo_007.title': 'US demands geopolitical alignment',
  'event.geo_007.body':
    'Washington demands Argentina publicly side with the Western bloc. In exchange: preferential market access and IMF support. Refusal would bring indirect sanctions.',
  'event.geo_007.choice_a': 'Align openly with the Western bloc',
  'event.geo_007.choice_b': 'Declare neutrality: "Argentina has no military alliances"',
  'event.geo_007.choice_c': 'Negotiate bilaterally without a public statement',

  'event.geo_008.title': 'IMF freezes disbursement',
  'event.geo_008.body':
    'The Fund warns that the geopolitical context raises country risk and freezes the next disbursement until the government demonstrates additional fiscal discipline.',
  'event.geo_008.choice_a': 'Accept new conditions and cut further to unlock funds',
  'event.geo_008.choice_b': 'Reject the conditions and seek alternative financing',
  'event.geo_008.choice_c': 'Open technical renegotiation without public commitment',

  // ─── NUCLEAR WAR ARC ────────────────────────────────────────────────
  'event.guerra_001.title': 'The president joins the war',
  'event.guerra_001.body':
    'The international armed conflict intensifies. The government’s hard-line faction proposes that Argentina take an active side and send military support. The generals await orders. The world is watching.',
  'event.guerra_001.choice_a': 'Join the conflict: send troops and logistical support',
  'event.guerra_001.choice_b': 'Declare active neutrality and publicly condemn the war',
  'event.guerra_001.choice_c': 'Offer mediation as a neutral country',
  'event.guerra_001.choice_d': 'Ignore the conflict: Argentina has its own problems',

  'event.guerra_002.title': 'Nuclear ultimatum: stand down or be erased',
  'event.guerra_002.body':
    'A nuclear power sends a secret ultimatum: Argentina has 48 hours to withdraw all support from the conflict, or Buenos Aires will pay the price. The President must decide now.',
  'event.guerra_002.choice_a': 'Stand down immediately: the risk is not worth it',
  'event.guerra_002.choice_b': 'Ignore the threat: Argentina does not yield to blackmail',
  'event.guerra_002.choice_c': 'Seek urgent UN mediation to de-escalate',
  'event.guerra_002.choice_d': 'Escalate: show that Argentina is not afraid',

  'event.guerra_003.title': 'Nuclear bomb over Buenos Aires',
  'event.guerra_003.body':
    'The threat was real. At 4:17 AM, a ballistic missile strikes the Buenos Aires metro area. Radioactive fallout covers the city. There is nothing left to decide.',
  'event.guerra_003.choice_a': 'Pray',
  'event.guerra_003.choice_b': 'Run',

  // ─── MALVINAS CONFLICT ARC ──────────────────────────────────────────
  'event.malvinas_001.title': 'Malvinas sovereignty claim',
  'event.malvinas_001.body':
    'A parliamentary bloc pushes a resolution declaring Argentine sovereignty over the Falkland Islands. Public opinion is favorable. London watches with concern.',
  'event.malvinas_001.choice_a': 'Support the formal claim and bring it before the UN',
  'event.malvinas_001.choice_b': 'Manage the claim through quiet diplomacy',
  'event.malvinas_001.choice_c': 'Ignore the resolution: this is not the political moment',
  'event.malvinas_001.choice_d': 'Bring the case to the OAS seeking regional backing',

  'event.malvinas_002.title': 'Great Britain deploys the fleet',
  'event.malvinas_002.body':
    'The Royal Navy sails toward the South Atlantic. Thatcher — or her successor — warns that any military action will be met with full force. The Argentine Armed Forces are on alert.',
  'event.malvinas_002.choice_a': 'Hold the position: Argentina defends its sovereignty',
  'event.malvinas_002.choice_b': 'Back down: withdraw the claim to avoid conflict',
  'event.malvinas_002.choice_c': 'Request urgent UN Security Council mediation',
  'event.malvinas_002.choice_d': 'Ask the US to discreetly mediate',

  'event.malvinas_003.title': 'Armed conflict in the islands',
  'event.malvinas_003.body':
    'First clashes between Argentine and British forces leave casualties on both sides. War is a fact. Time is running out. The country stands behind the president.',
  'event.malvinas_003.choice_a': 'Commit the full fleet to total engagement',
  'event.malvinas_003.choice_b': 'Negotiate an immediate ceasefire — any political cost is worth it',
  'event.malvinas_003.choice_c': 'Limited operation: show of force then negotiate from position',
  'event.malvinas_003.choice_d': 'Attempt a last-minute emergency diplomatic channel',

  'event.malvinas_004.title': 'UK destroys the Argentine fleet',
  'event.malvinas_004.body':
    'The ARA Belgrano and escort ships are sunk. Naval aviation loses 60% of its aircraft. The islands fall. The government collapses under the defeat. History repeats itself.',
  'event.malvinas_004.choice_a': 'Announce the surrender',
  'event.malvinas_004.choice_b': 'Resign',

  // ─── Game over strings ───────────────────────────────────────────────────
  'gameover.election_loss.headline': 'ELECTION LOST: Voters Choose the Opposition',
  'gameover.hyperinflation.label': 'Hyperinflation',
  'gameover.popularityCollapse.label': 'Popularity collapse',
  'gameover.socialCollapse.label': 'Social collapse',
  'gameover.bankrupt.label': 'Bankruptcy',
  'gameover.impeachment.label': 'Impeachment',
  'gameover.term_complete.label': 'Term completed',
  'gameover.election_loss.label': 'Election defeat',
  'gameover.deflation_spiral.label': 'Deflationary spiral',
  'gameover.nuclear_annihilation.label': 'Nuclear annihilation',
  'gameover.military_defeat.label': 'Military defeat',
  'gameover.assassinated.label': 'Assassination',
  'gameover.nuclear_annihilation.headline': 'Nuclear annihilation',
  'gameover.nuclear_annihilation.sub': "You didn't survive the bomb. Neither did the country.",
  'gameover.military_defeat.headline': 'Military defeat',
  'gameover.military_defeat.sub': 'The Falklands remain British. The government did not survive the defeat.',

  // ─── Chained consequence cards ────────────────────────────────────────────────
  'event.pol_chain_001.title': 'The unions strike back',
  'event.pol_chain_001.body':
    'After the confrontation, the CTA and CGT unified. Moyano calls a 48-hour general strike. The government must decide whether to negotiate, resist, legislate, or dialogue.',
  'event.pol_chain_001.choice_a': 'Declare the strike illegal by decree — zero tolerance',
  'event.pol_chain_001.choice_b': 'Open urgent negotiating table with phased wage increases',
  'event.pol_chain_001.choice_c': 'Present a labor reform bill to Congress',
  'event.pol_chain_001.choice_d': 'Call Moyano to the Casa Rosada and negotiate in private',

  'event.pol_chain_002.title': 'The investigation goes public',
  'event.pol_chain_002.body':
    'Cristina Pérez published the report. Opposition media amplify the scandal. The ruling coalition demands a rebuttal. The President must choose how to respond publicly.',
  'event.pol_chain_002.choice_a': 'Publicly attack the journalist — launch a smear campaign',
  'event.pol_chain_002.choice_b': 'Call a press conference and admit minor errors',
  'event.pol_chain_002.choice_c': 'Say nothing — "The government does not debate activist journalism"',
  'event.pol_chain_002.choice_d': 'Leak information that contradicts the report (off the record)',

  'event.pol_chain_003.title': 'The deal with the IMF is ready',
  'event.pol_chain_003.body':
    'Georgieva presents the draft agreement. It includes USD 2B in credit lines but demands structural reforms. Congress must ratify it.',
  'event.pol_chain_003.choice_a': 'Sign the agreement as-is — economic priority',
  'event.pol_chain_003.choice_b': 'Renegotiate the reforms it demands: sovereignty first',
  'event.pol_chain_003.choice_c': 'Accept the credit lines but reject the reforms',
  'event.pol_chain_003.choice_d': 'Submit the agreement for congressional ratification',

  'event.eco_chain_001.title': "The minister's plan is executed",
  'event.eco_chain_001.body':
    'Caputo presents the first results of the fiscal plan: primary surplus, but the social cost is visible. Unions and the opposition pressure for softer measures.',
  'event.eco_chain_001.choice_a': 'Hold the adjustment unchanged — the plan is working',
  'event.eco_chain_001.choice_b': 'Moderate the adjustment with targeted transfers',
  'event.eco_chain_001.choice_c': 'Accelerate the adjustment while the political window is open',
  'event.eco_chain_001.choice_d': 'Bring the debate to Congress to provide political cover for the plan',

  'event.eco_chain_002.title': 'Fiscal war with the province',
  'event.eco_chain_002.body':
    'Governor Kicillof withholds federal revenue-sharing funds in retaliation. Three allied provinces follow. The national government faces an income crisis and cross-cutting political pressure.',
  'event.eco_chain_002.choice_a': 'Activate national fund retention as a countermeasure',
  'event.eco_chain_002.choice_b': 'Negotiate privately with Kicillof and concede on some points',
  'event.eco_chain_002.choice_c': 'Bring the conflict before the Supreme Court',
  'event.eco_chain_002.choice_d': 'Propose a revenue-sharing reform bill to Congress',

  'event.eco_chain_003.title': 'Reserves in free fall',
  'event.eco_chain_003.body':
    'The fiscal-provincial tension triggers capital flight. The BCRA loses USD 800M in a week. Markets start pricing in an imminent devaluation.',
  'event.eco_chain_003.choice_a': 'Raise interest rates to stop capital flight — recession risk',
  'event.eco_chain_003.choice_b': 'Apply emergency currency controls',
  'event.eco_chain_003.choice_c': 'Request urgent IMF technical assistance',
  'event.eco_chain_003.choice_d':
    'Announce a comprehensive stabilization plan with fiscal and currency anchors',

  'event.soc_chain_001.title': 'Moyano calls a general strike',
  'event.soc_chain_001.body':
    'After the first meeting, Moyano reads the government as weak and calls a general strike. Essential services are paralyzed. The government has 48 hours.',
  'event.soc_chain_001.choice_a': 'Yield: call Moyano and sign an emergency agreement',
  'event.soc_chain_001.choice_b': 'Hold: declare essential services and ignore the strike',
  'event.soc_chain_001.choice_c': 'Mediate: propose a neutral arbitrator and a 5-day truce',
  'event.soc_chain_001.choice_d': 'Deflect: announce a media-friendly bonus payout — no negotiation',

  'event.soc_chain_002.title': 'Moyano pushes for more',
  'event.soc_chain_002.body':
    'After the concession, Moyano rallies every union: "The government has shown it yields under pressure." A new list of demands arrives at the Casa Rosada.',
  'event.soc_chain_002.choice_a': 'Concede partially again to avoid another strike',
  'event.soc_chain_002.choice_b': 'Refuse and harden the stance — no more concessions',
  'event.soc_chain_002.choice_c': 'Try to split the unions with sector-specific deals',
  'event.soc_chain_002.choice_d': 'Propose a tripartite government-unions-business table to Congress',

  'event.soc_chain_003.title': 'Kicillof proposes a social program',
  'event.soc_chain_003.body':
    "After the first contact, Governor Kicillof presents a provincial employment program requiring national co-funding. It's an alliance opportunity — or a political trap.",
  'event.soc_chain_003.choice_a': 'Co-fund the program: federal cooperation gesture',
  'event.soc_chain_003.choice_b': 'Reject it: "The national government has its own programs"',
  'event.soc_chain_003.choice_c': 'Negotiate: support it if Kicillof backs structural reforms',
  'event.soc_chain_003.choice_d': 'Federalize it: extend the program to all provinces',

  'event.soc_chain_004.title': 'Media crisis spills into the streets',
  'event.soc_chain_004.body':
    'The media crisis has overflowed into public protests. Human rights organizations and university groups are marching. Social media amplifies the image of an authoritarian government.',
  'event.soc_chain_004.choice_a': 'Ignore the protests — do not legitimize the demonstrators',
  'event.soc_chain_004.choice_b': 'Receive representatives and commit to reviewing press policy',
  'event.soc_chain_004.choice_c': 'Announce an independent freedom-of-expression commission',
  'event.soc_chain_004.choice_d': 'Propose a media law to Congress that regulates but protects',
  'event.party_libertario_fiscal.title': 'Fiscal balance',
  'event.party_libertario_fiscal.body':
    'Your caucus proposes faster spending cuts. Governors and unions demand a transition.',
  'event.party_libertario_fiscal.choice_a': 'Cut spending immediately',
  'event.party_libertario_fiscal.choice_b': 'Negotiate gradual reductions',
  'event.party_libertario_fiscal.choice_c': 'Maintain social spending',
  'event.party_libertario_reglas.title': 'Deregulation',
  'event.party_libertario_reglas.body':
    'The cabinet proposes removing trade restrictions. Small businesses ask for time to adapt.',
  'event.party_libertario_reglas.choice_a': 'Remove trade restrictions',
  'event.party_libertario_reglas.choice_b': 'Phase in the changes',
  'event.party_libertario_reglas.choice_c': 'Keep sector protections',
  'event.party_peronista_obra.title': 'Public works',
  'event.party_peronista_obra.body':
    'Your coalition demands public works and jobs. Treasury warns that funds are limited.',
  'event.party_peronista_obra.choice_a': 'Fund a national plan',
  'event.party_peronista_obra.choice_b': 'Prioritize ongoing projects',
  'event.party_peronista_obra.choice_c': 'Postpone new contracts',
  'event.party_peronista_tarifas.title': 'Utility subsidies',
  'event.party_peronista_tarifas.body':
    'The cabinet debates consumer support. Utility companies seek higher rates.',
  'event.party_peronista_tarifas.choice_a': 'Keep broad subsidies',
  'event.party_peronista_tarifas.choice_b': 'Target vulnerable households',
  'event.party_peronista_tarifas.choice_c': 'Cut subsidies and raise rates',
  'event.party_pro_inversion.title': 'Private investment',
  'event.party_pro_inversion.body':
    'Your caucus proposes investment incentives. The opposition asks about fiscal costs.',
  'event.party_pro_inversion.choice_a': 'Offer broad incentives',
  'event.party_pro_inversion.choice_b': 'Require verified investment and jobs',
  'event.party_pro_inversion.choice_c': 'Fund public enterprises',
  'event.party_pro_apertura.title': 'Trade opening',
  'event.party_pro_apertura.body':
    'The economic team proposes lower tariffs. Manufacturers and consumers have competing interests.',
  'event.party_pro_apertura.choice_a': 'Lower tariffs immediately',
  'event.party_pro_apertura.choice_b': 'Negotiate sector agreements',
  'event.party_pro_apertura.choice_c': 'Keep industrial tariffs',
  'event.party_izquierda_jornada.title': 'Working hours',
  'event.party_izquierda_jornada.body':
    'Your caucus proposes shorter hours without wage cuts. Employers question adjustment costs.',
  'event.party_izquierda_jornada.choice_a': 'Legislate shorter working hours',
  'event.party_izquierda_jornada.choice_b': 'Pilot sector agreements',
  'event.party_izquierda_jornada.choice_c': 'Prioritize hiring incentives',
  'event.party_izquierda_banca.title': 'Banking policy',
  'event.party_izquierda_banca.body':
    'Your coalition seeks public control of lending. Savers and banks demand deposit guarantees.',
  'event.party_izquierda_banca.choice_a': 'Propose unified public banking',
  'event.party_izquierda_banca.choice_b': 'Expand audited public lending',
  'event.party_izquierda_banca.choice_c': 'Keep the current banking system',
  'event.party_federal_fondos.title': 'Federal revenue',
  'event.party_federal_fondos.body':
    'Governors seek a new revenue-sharing deal. The national treasury wants to retain resources.',
  'event.party_federal_fondos.choice_a': 'Increase provincial transfers',
  'event.party_federal_fondos.choice_b': 'Agree on gradual sharing targets',
  'event.party_federal_fondos.choice_c': 'Retain national funding',
  'event.party_federal_rutas.title': 'Regional connections',
  'event.party_federal_rutas.body':
    'Provinces propose roads and freight corridors. You must choose how to fund them.',
  'event.party_federal_rutas.choice_a': 'Fund provincial corridors',
  'event.party_federal_rutas.choice_b': 'Share costs with provinces',
  'event.party_federal_rutas.choice_c': 'Concession the corridors',
  // ─── WORLD SIMULATION CARDS ───
  'event.pandemia_brote.title': 'Unknown virus detected in the country',
  'event.pandemia_brote.body':
    'Health officials confirm the first cases of a fast-spreading virus. Epidemiologists demand an immediate response plan.',
  'event.pandemia_brote.choice_a': 'Strict nationwide lockdown',
  'event.pandemia_brote.choice_b': 'Targeted care and mass testing',
  'event.pandemia_brote.choice_c': 'Downplay the risk and stay open',
  'event.pandemia_brote.choice_d': 'Let each minister say their own thing',
  'event.pandemia_politica_001.title': 'Expert panel demands a clear strategy',
  'event.pandemia_politica_001.body':
    'Epidemiologists demand a clear health policy before the curve takes off. Every day without direction costs lives.',
  'event.pandemia_politica_001.choice_a': 'Strict lockdown and business closures',
  'event.pandemia_politica_001.choice_b': 'Targeted care and contact tracing',
  'event.pandemia_politica_001.choice_c': 'Reopen everything and live with the virus',
  'event.pandemia_politica_001.choice_d': 'Let each minister say something different',
  'event.pandemia_politica_002.title': 'Rising cases force a new decision',
  'event.pandemia_politica_002.body':
    'Case numbers shift course and governors press for a national response. The Cabinet meets in an emergency session.',
  'event.pandemia_politica_002.choice_a': 'Strict lockdown and business closures',
  'event.pandemia_politica_002.choice_b': 'Targeted care and contact tracing',
  'event.pandemia_politica_002.choice_c': 'Reopen everything and live with the virus',
  'event.pandemia_politica_002.choice_d': 'Let each minister say something different',
  'event.pandemia_politica_003.title': 'Experts and governors urge a policy review',
  'event.pandemia_politica_003.body':
    'Restrictions have lasted months and fatigue is growing nationwide. You must decide whether to keep, adjust or drop them.',
  'event.pandemia_politica_003.choice_a': 'Strict lockdown and business closures',
  'event.pandemia_politica_003.choice_b': 'Targeted care and contact tracing',
  'event.pandemia_politica_003.choice_c': 'Reopen everything and live with the virus',
  'event.pandemia_politica_003.choice_d': 'Let each minister say something different',
  'event.pandemia_politica_004.title': 'Social fatigue: time to rethink the strategy',
  'event.pandemia_politica_004.body':
    'Polls show a society worn out by the pandemic. The government must choose its course for the next stretch.',
  'event.pandemia_politica_004.choice_a': 'Strict lockdown and business closures',
  'event.pandemia_politica_004.choice_b': 'Targeted care and contact tracing',
  'event.pandemia_politica_004.choice_c': 'Reopen everything and live with the virus',
  'event.pandemia_politica_004.choice_d': 'Let each minister say something different',
  'event.pandemia_vacunas.title': 'Vaccine offers arrive: who do we buy from?',
  'event.pandemia_vacunas.body':
    'Three powers offer doses in exchange for political alignment. Labs demand an answer this week.',
  'event.pandemia_vacunas.choice_a': 'Buy Pfizer from the United States',
  'event.pandemia_vacunas.choice_b': 'Buy Sputnik from Russia',
  'event.pandemia_vacunas.choice_c': 'Buy Sinopharm from China',
  'event.pandemia_vacunas.choice_d': 'Wait for the COVAX mechanism',
  'event.pandemia_vacunatorio_vip.title': 'Scandal: officials got vaccinated out of turn',
  'event.pandemia_vacunatorio_vip.body':
    'A journalist reveals that government insiders got doses before health workers. The opposition demands resignations.',
  'event.pandemia_vacunatorio_vip.choice_a': 'Fire the Health Minister',
  'event.pandemia_vacunatorio_vip.choice_b': 'Defend the minister',
  'event.pandemia_vacunatorio_vip.choice_c': 'Cover it up and deny the story',
  'event.pandemia_hospitales.title': 'Intensive care units collapse',
  'event.pandemia_hospitales.body':
    'Critical care beds run short and doctors warn they cannot cope. You must decide where the resources come from.',
  'event.pandemia_hospitales.choice_a': 'Build field hospitals',
  'event.pandemia_hospitales.choice_b': 'Ask the Army for logistical help',
  'event.pandemia_hospitales.choice_c': 'Wait for the wave to pass',
  'event.pandemia_marcha_anticuarentena.title': 'Mass march against the lockdown',
  'event.pandemia_marcha_anticuarentena.body':
    'Thousands of people without masks fill the Obelisk and demand reopening. Security forces await orders.',
  'event.pandemia_marcha_anticuarentena.choice_a': 'Crack down on the march',
  'event.pandemia_marcha_anticuarentena.choice_b': 'Allow the protest',
  'event.pandemia_marcha_anticuarentena.choice_c': 'Relax the restrictions',
  'event.guerra_tropas_001.title': 'General staff requests reinforcements for the front',
  'event.guerra_tropas_001.body':
    'Commanders warn that the deployed troops are not enough. They demand a decision before the front gives way.',
  'event.guerra_tropas_001.choice_a': 'Send 5,000 more soldiers',
  'event.guerra_tropas_001.choice_b': 'Send 20,000 soldiers',
  'event.guerra_tropas_001.choice_c': 'Hold the current positions',
  'event.guerra_tropas_001.choice_d': 'Withdraw from the conflict',
  'event.guerra_tropas_002.title': 'Commanders push for more soldiers',
  'event.guerra_tropas_002.body':
    'The Army asks for more men to hold captured positions. Fear of another deployment grows at home.',
  'event.guerra_tropas_002.choice_a': 'Send 5,000 more soldiers',
  'event.guerra_tropas_002.choice_b': 'Send 20,000 soldiers',
  'event.guerra_tropas_002.choice_c': 'Hold the current positions',
  'event.guerra_tropas_002.choice_d': 'Withdraw from the conflict',
  'event.guerra_tropas_003.title': 'The front stalls: do we send more troops?',
  'event.guerra_tropas_003.body':
    'The war bogs down and generals promise a breakthrough with more troops. Families demand their soldiers come home.',
  'event.guerra_tropas_003.choice_a': 'Send 5,000 more soldiers',
  'event.guerra_tropas_003.choice_b': 'Send 20,000 soldiers',
  'event.guerra_tropas_003.choice_c': 'Hold the current positions',
  'event.guerra_tropas_003.choice_d': 'Withdraw from the conflict',
  'event.guerra_tropas_004.title': 'Final offensive: army asks for a major reinforcement',
  'event.guerra_tropas_004.body':
    'The General Staff proposes a decisive offensive if massive reinforcements are sent. The alternative is to hold or withdraw.',
  'event.guerra_tropas_004.choice_a': 'Send 5,000 more soldiers',
  'event.guerra_tropas_004.choice_b': 'Send 20,000 soldiers',
  'event.guerra_tropas_004.choice_c': 'Hold the current positions',
  'event.guerra_tropas_004.choice_d': 'Withdraw from the conflict',
  'event.guerra_reclutamiento.title': 'Army proposes mandatory military service',
  'event.guerra_reclutamiento.body':
    'The front lacks soldiers and the General Staff asks to reinstate the draft. Mothers of young men are already mobilizing.',
  'event.guerra_reclutamiento.choice_a': 'Mandatory conscription for everyone',
  'event.guerra_reclutamiento.choice_b': 'Call up volunteers only',
  'event.guerra_reclutamiento.choice_c': 'Recruit no one else',
  'event.guerra_heridos.title': 'Wounded veterans return to no care',
  'event.guerra_heridos.body':
    'Wounded veterans demand care in overwhelmed military hospitals. Their families block the avenue outside the Defense Ministry.',
  'event.guerra_heridos.choice_a': 'Fund hospitals and pensions',
  'event.guerra_heridos.choice_b': 'Ignore the demand',
  'event.guerra_heridos.choice_c': 'An official tribute with no funds',
  'event.guerra_armas_eeuu.title': 'Washington offers arms... with an invoice',
  'event.guerra_armas_eeuu.body':
    'The Pentagon offers missiles and spare parts for the front. Cash up front, of course, plus a smiling photo in the Oval Office.',
  'event.guerra_armas_eeuu.choice_a': 'Buy the full package',
  'event.guerra_armas_eeuu.choice_b': 'Take the used stock, it is cheaper',
  'event.guerra_armas_eeuu.choice_c': 'Decline: sovereignty is not bought in installments',
  'event.guerra_armas_rusia.title': 'Moscow has weapons and few questions',
  'event.guerra_armas_rusia.body':
    'A Russian envoy offers armor and air defense with no political strings. Washington is already counting the minutes before it calls.',
  'event.guerra_armas_rusia.choice_a': 'Buy the Russian weapons',
  'event.guerra_armas_rusia.choice_b': 'Pay in grain and beef',
  'event.guerra_armas_rusia.choice_c': 'Reject the offer',
  'event.guerra_vaticano.title': 'The Vatican offers to mediate',
  'event.guerra_vaticano.body':
    'Rome proposes a discreet round of talks between the parties. The Pope promises to pray; the generals promise to ignore him.',
  'event.guerra_vaticano.choice_a': 'Accept mediation and withdraw the troops',
  'event.guerra_vaticano.choice_b': 'Accept a tactical pause',
  'event.guerra_vaticano.choice_c': 'Reject: this will be settled on the battlefield',
  'event.guerra_onu_alto_fuego.title': 'The UN votes for a ceasefire',
  'event.guerra_onu_alto_fuego.body':
    'The Security Council passes a resolution demanding an end to hostilities. After hours of speeches, nobody knows who will comply.',
  'event.guerra_onu_alto_fuego.choice_a': 'Comply with the resolution and withdraw',
  'event.guerra_onu_alto_fuego.choice_b': 'Half comply: lower the intensity',
  'event.guerra_onu_alto_fuego.choice_c': 'Ignore the resolution',
  'event.guerra_bonos.title': 'Ministry proposes war bonds',
  'event.guerra_bonos.body':
    'The war is draining the treasury and the minister has an idea: borrow money from patriotism. The market stares back with a poker face.',
  'event.guerra_bonos.choice_a': 'Issue patriotic bonds',
  'event.guerra_bonos.choice_b': 'Raise export duties',
  'event.guerra_bonos.choice_c': 'Print money and pray',
  'event.guerra_propaganda.title': '"We are winning": the front-line narrative',
  'event.guerra_propaganda.body':
    'The Defense Ministry wants an upbeat war bulletin. Meanwhile, correspondents are sending photos of evacuation trucks.',
  'event.guerra_propaganda.choice_a': 'Censor independent reports',
  'event.guerra_propaganda.choice_b': 'Let the press report everything',
  'event.guerra_propaganda.choice_c': 'Announce an imminent victory',
  'event.guerra_bloqueo_naval.title': 'Navy proposes a naval blockade',
  'event.guerra_bloqueo_naval.body':
    'Admirals claim that cutting enemy supplies by sea will speed up the war. They have not moved the fleet in decades, but they are very enthusiastic.',
  'event.guerra_bloqueo_naval.choice_a': 'Order a full blockade',
  'event.guerra_bloqueo_naval.choice_b': 'Only escort our own convoys',
  'event.guerra_bloqueo_naval.choice_c': 'Keep the fleet in port',
  'event.guerra_apoyo_vecinos.title': 'Neighbors offer logistical support',
  'event.guerra_apoyo_vecinos.body':
    'Brasilia offers a supply corridor and Santiago a field hospital and an airstrip. Nobody says how much the favor will cost.',
  'event.guerra_apoyo_vecinos.choice_a': 'Accept the Brazilian supply corridor',
  'event.guerra_apoyo_vecinos.choice_b': 'Accept the Chilean hospital and airstrip',
  'event.guerra_apoyo_vecinos.choice_c': 'Thank them and decline: this war is ours',
  'event.guerra_protesta_conscriptos.title': 'Mothers of conscripts march',
  'event.guerra_protesta_conscriptos.body':
    'Thousands of mothers fill the squares across the provinces: their sons went to the front with a rifle and a pocketful of crackers. They want them home.',
  'event.guerra_protesta_conscriptos.choice_a': 'Reduce the recruit quota',
  'event.guerra_protesta_conscriptos.choice_b': 'Keep the quota and send in the police',
  'event.guerra_protesta_conscriptos.choice_c': 'Exempt university students',
  'event.guerra_sanciones.title': 'Sanctions threatened over war conduct',
  'event.guerra_sanciones.body':
    'Washington and Brussels threaten sanctions unless the rules of engagement are respected. The foreign ministry asks for calm; the army asks for more ammunition.',
  'event.guerra_sanciones.choice_a': 'Follow the rules and tone down operations',
  'event.guerra_sanciones.choice_b': 'Defy the West',
  'event.guerra_sanciones.choice_c': 'Seek the umbrella of Moscow and Beijing',
  'event.guerra_espias.title': 'Operations plans leaked',
  'event.guerra_espias.body':
    'A newspaper publishes the full timetable of the next offensive. The enemy thanks us for the courtesy and has already moved its forces.',
  'event.guerra_espias.choice_a': 'Purge the General Staff',
  'event.guerra_espias.choice_b': 'Counterintelligence with CIA help',
  'event.guerra_espias.choice_c': 'Blame the opposition',
  'event.guerra_mision_paz_onu.title': 'The UN asks for Argentine blue helmets',
  'event.guerra_mision_paz_onu.body':
    'The United Nations needs a contingent to monitor a ceasefire on another continent. Blue helmets, they say, are for peace. The salaries are for the Treasury.',
  'event.guerra_mision_paz_onu.choice_a': 'Send a full contingent',
  'event.guerra_mision_paz_onu.choice_b': 'Send only doctors and logistics',
  'event.guerra_mision_paz_onu.choice_c': 'Decline the invitation',
  'event.guerra_coalicion_usa.title': 'Washington builds a coalition and invites us',
  'event.guerra_coalicion_usa.body':
    'The White House is assembling a military coalition abroad and wants Argentina in the picture. Credits come included; so do the coffins.',
  'event.guerra_coalicion_usa.choice_a': 'Join the coalition',
  'event.guerra_coalicion_usa.choice_b': 'Offer a symbolic contribution',
  'event.guerra_coalicion_usa.choice_c': 'Reject the invitation',
  'event.comercio_mercosur_ue.title': 'EU offers to seal the Mercosur deal',
  'event.comercio_mercosur_ue.body':
    'Brussels proposes signing the free trade treaty after two decades of talks. Industrialists and environmentalists are divided.',
  'event.comercio_mercosur_ue.choice_a': 'Sign the full agreement',
  'event.comercio_mercosur_ue.choice_b': 'Renegotiate with protection clauses',
  'event.comercio_mercosur_ue.choice_c': 'Reject the treaty',
  'event.comercio_swap_china.title': 'China offers to expand the currency swap',
  'event.comercio_swap_china.body':
    'Beijing offers to expand the swap in exchange for more resource access and infrastructure projects. Washington watches warily.',
  'event.comercio_swap_china.choice_a': 'Accept the swap and the projects',
  'event.comercio_swap_china.choice_b': 'Accept only the swap, no projects',
  'event.comercio_swap_china.choice_c': 'Reject the offer',
  'event.comercio_tlc_eeuu.title': 'Washington proposes a free trade agreement',
  'event.comercio_tlc_eeuu.body':
    'The White House offers zero tariffs on Argentine goods if the local market opens. Domestic industry fears an import flood.',
  'event.comercio_tlc_eeuu.choice_a': 'Sign the treaty',
  'event.comercio_tlc_eeuu.choice_b': 'Negotiate a sector-only deal',
  'event.comercio_tlc_eeuu.choice_c': 'Reject and protect local industry',
  'event.comercio_petroleo_venezuela.title': 'Caracas offers oil for food',
  'event.comercio_petroleo_venezuela.body':
    'Venezuela proposes bartering crude for Argentine machinery and food. Washington warns of secondary sanctions.',
  'event.comercio_petroleo_venezuela.choice_a': 'Accept the barter',
  'event.comercio_petroleo_venezuela.choice_b': 'Reject the barter',
  'event.comercio_medicos_cuba.title': 'Cuba offers doctors in exchange for food',
  'event.comercio_medicos_cuba.body':
    'Havana proposes sending health brigades to the poorest neighborhoods. The opposition denounces ideological meddling.',
  'event.comercio_medicos_cuba.choice_a': 'Welcome the medical brigades',
  'event.comercio_medicos_cuba.choice_b': 'Reject the proposal',
  'event.comercio_iran.title': 'Tehran offers a trade deal',
  'event.comercio_iran.body':
    'Iran proposes buying grain and beef on long-term credit. The United States threatens financial retaliation.',
  'event.comercio_iran.choice_a': 'Sign the trade deal',
  'event.comercio_iran.choice_b': 'Reject the deal',
  'event.comercio_rusia_energia.title': 'Russia offers nuclear power and gas',
  'event.comercio_rusia_energia.body':
    'Moscow proposes building a plant and selling discounted gas. Markets view the eastward shift with distrust.',
  'event.comercio_rusia_energia.choice_a': 'Sign the energy agreement',
  'event.comercio_rusia_energia.choice_b': 'Reject the offer',
  'event.comercio_brics.title': 'BRICS invites Argentina to join',
  'event.comercio_brics.body':
    'Beijing and Moscow offer a seat in the bloc with access to alternative financing. Washington and Brussels warn they would see it as a shift in alignment.',
  'event.comercio_brics.choice_a': 'Join the BRICS',
  'event.comercio_brics.choice_b': 'Request observer status',
  'event.comercio_brics.choice_c': 'Decline the invitation',
  'event.comercio_gas_bolivia.title': 'Bolivia demands a new gas contract',
  'event.comercio_gas_bolivia.body':
    'La Paz demands better prices and threatens to cut supply in winter. Argentine industry depends on Bolivian gas.',
  'event.comercio_gas_bolivia.choice_a': 'Sign a new gas contract',
  'event.comercio_gas_bolivia.choice_b': 'Look for other suppliers',
  'event.comercio_gas_chile.title': 'Chile proposes a binational gas pipeline',
  'event.comercio_gas_chile.body':
    'Santiago offers to buy Vaca Muerta gas through a new pipeline. Andean provinces demand royalties.',
  'event.comercio_gas_chile.choice_a': 'Sign the gas agreement',
  'event.comercio_gas_chile.choice_b': 'Reserve the gas for the domestic market',
  'event.comercio_puerto_uruguay.title': 'Uruguay offers a port for exports',
  'event.comercio_puerto_uruguay.body':
    'Montevideo proposes a deep-water terminal for Argentine cargo. Local port unions are opposed.',
  'event.comercio_puerto_uruguay.choice_a': 'Use the Uruguayan port',
  'event.comercio_puerto_uruguay.choice_b': 'Prioritize Argentine ports',
  'event.comercio_itaipu_paraguay.title': 'Paraguay offers energy at a preferential price',
  'event.comercio_itaipu_paraguay.body':
    'Asunción proposes selling surplus power in exchange for deals on shared dams. Industrialists cheer while engineers hesitate.',
  'event.comercio_itaipu_paraguay.choice_a': 'Sign the energy agreement',
  'event.comercio_itaipu_paraguay.choice_b': 'Reject the offer',
  'event.comercio_brasil_industria.title': 'Brazil proposes an automotive industry pact',
  'event.comercio_brasil_industria.body':
    'Brasília offers to integrate automotive and metalworking value chains. Unions fear job losses.',
  'event.comercio_brasil_industria.choice_a': 'Sign the industrial pact',
  'event.comercio_brasil_industria.choice_b': 'Negotiate sector quotas',
  'event.comercio_brasil_industria.choice_c': 'Reject and protect local jobs',
  'event.diplomacia_embajador_eeuu.title': 'US ambassador criticizes the deals with China',
  'event.diplomacia_embajador_eeuu.body':
    'The US ambassador warns that the pivot east will have consequences. The Foreign Ministry weighs its response.',
  'event.diplomacia_embajador_eeuu.choice_a': 'Apologize and calm Washington',
  'event.diplomacia_embajador_eeuu.choice_b': 'Publicly defy the ambassador',
  'event.vecinos_cumbre_mercosur.title': 'Mercosur summit: everyone wants the photo',
  'event.vecinos_cumbre_mercosur.body':
    'The bloc presidents arrive for the summit. There is a common external tariff nobody respects and a final declaration nobody will read.',
  'event.vecinos_cumbre_mercosur.choice_a': 'Host the summit and pick up the catering tab',
  'event.vecinos_cumbre_mercosur.choice_b': 'Attend and lecture on the external tariff',
  'event.vecinos_cumbre_mercosur.choice_c': 'Send the foreign minister and stay home',
  'event.vecinos_hielos_continentales.title': 'The Continental Ice Fields, once again',
  'event.vecinos_hielos_continentales.body':
    'Santiago and Buenos Aires disagree on where the border ends... on a glacier that melts every year. The maps of both countries no longer match.',
  'event.vecinos_hielos_continentales.choice_a': 'Ratify the border agreement',
  'event.vecinos_hielos_continentales.choice_b': 'Defend the Argentine map at all costs',
  'event.vecinos_hielos_continentales.choice_c': 'Send border guards to the glacier',
  'event.vecinos_papeleras_puente.title': 'Bridge blockade over the pulp mills',
  'event.vecinos_papeleras_puente.body':
    'Activists in Gualeguaychu are blocking the bridge to Uruguay again over the pulp mill. Trucks pile up and Montevideo complains.',
  'event.vecinos_papeleras_puente.choice_a': 'Back the blockade',
  'event.vecinos_papeleras_puente.choice_b': 'Clear the bridge with border guards',
  'event.vecinos_papeleras_puente.choice_c': 'Offer joint environmental monitoring',
  'event.vecinos_triple_frontera.title': 'Smuggling on the Tri-Border',
  'event.vecinos_triple_frontera.body':
    'A report reveals that everything crosses the tri-border: electronics, cigarettes and weapons. The trucks do not even slow down to say hello.',
  'event.vecinos_triple_frontera.choice_a': 'Joint operation with Paraguay',
  'event.vecinos_triple_frontera.choice_b': 'Look the other way and collect tolls',
  'event.vecinos_triple_frontera.choice_c': 'Shared scanners with Brazil',
  'event.vecinos_migracion_bolivia.title': 'Bolivian migration divides opinion',
  'event.vecinos_migracion_bolivia.body':
    'More and more Bolivian families settle in the neighborhoods and workshops of greater Buenos Aires. On the radio, the topic takes up six hours a day.',
  'event.vecinos_migracion_bolivia.choice_a': 'Launch a mass regularization',
  'event.vecinos_migracion_bolivia.choice_b': 'Tighten border controls',
  'event.vecinos_migracion_bolivia.choice_c': 'Charge foreigners for healthcare',
  'event.vecinos_crisis_bolivia.title': 'Political crisis in Bolivia: asylum requested',
  'event.vecinos_crisis_bolivia.body':
    'A power shift in La Paz leaves a deposed minister knocking at our embassy door. The new government demands we do not open it.',
  'event.vecinos_crisis_bolivia.choice_a': 'Grant asylum',
  'event.vecinos_crisis_bolivia.choice_b': 'Recognize the new government',
  'event.vecinos_crisis_bolivia.choice_c': 'Propose regional mediation',
  'event.vecinos_brasil_tensiones.title': 'Brazilian president criticizes our policy',
  'event.vecinos_brasil_tensiones.body':
    'From Brasilia, the president says in an interview that Argentina "cannot go on like this". The quote hits every phone in the country before noon.',
  'event.vecinos_brasil_tensiones.choice_a': 'Respond with an incendiary tweet',
  'event.vecinos_brasil_tensiones.choice_b': 'Call to cool things down',
  'event.vecinos_brasil_tensiones.choice_c': 'Slap tariffs on Brazilian cars',
  'event.vecinos_yacyreta.title': 'Paraguay demands payment over Yacyreta debt',
  'event.vecinos_yacyreta.body':
    'Asuncion demands that the dam debt be settled and that the energy be paid at a better price. Every time a light bulb turns on, someone sends a bill.',
  'event.vecinos_yacyreta.choice_a': 'Forgive the debt',
  'event.vecinos_yacyreta.choice_b': 'Renegotiate the tariff downward',
  'event.vecinos_yacyreta.choice_c': 'Pay in energy instead of cash',
  'event.vecinos_refugiados_venezolanos.title': 'Venezuelan refugees arrive at Ezeiza',
  'event.vecinos_refugiados_venezolanos.body':
    'Thousands of Venezuelan families arrive with suitcases and half-expired papers. At the immigration office, the line wraps twice around the building.',
  'event.vecinos_refugiados_venezolanos.choice_a': 'Open the doors with express residency',
  'event.vecinos_refugiados_venezolanos.choice_b': 'Set a monthly quota',
  'event.vecinos_refugiados_venezolanos.choice_c': 'Close entry',
  'event.vecinos_tunel_andino.title': 'Chile proposes a joint Andean tunnel',
  'event.vecinos_tunel_andino.body':
    'Thanks to the good relationship, Santiago offers to build a low-altitude tunnel linking both sides of the Andes. Mendoza already dreams of smooth-flowing trucks.',
  'event.vecinos_tunel_andino.choice_a': 'Build it with shared financing',
  'event.vecinos_tunel_andino.choice_b': 'Concession it to a private consortium',
  'event.vecinos_tunel_andino.choice_c': 'Shelve the project',
  'event.vecinos_copa_america.title': 'Copa America: football or diplomacy?',
  'event.vecinos_copa_america.body':
    'Conmebol is looking for a host for the next tournament. A good penalty is worth more than a thousand press releases, and the president knows it.',
  'event.vecinos_copa_america.choice_a': 'Bid jointly with Chile and Uruguay',
  'event.vecinos_copa_america.choice_b': 'Bid alone with drums and fanfare',
  'event.vecinos_copa_america.choice_c': 'Pass on hosting and invest in hospitals',
  'event.vecinos_extradicion.title': 'Chile requests a fugitive extradition',
  'event.vecinos_extradicion.body':
    'Chilean courts demand a former official who lives quietly in a Palermo apartment. He says he is a political persecutee; Chile says he is a thief.',
  'event.vecinos_extradicion.choice_a': 'Extradite him',
  'event.vecinos_extradicion.choice_b': 'Stall the process in the courts',
  'event.vecinos_extradicion.choice_c': 'Grant him refugee status',
  'event.vecinos_brasil_devaluacion.title': 'Brazil devalues and Argentine industry screams',
  'event.vecinos_brasil_devaluacion.body':
    'The real tumbles and Brazilian products flood the local market at clearance prices. Industrialists demand protection; the minister demands patience.',
  'event.vecinos_brasil_devaluacion.choice_a': 'Devalue the peso to compete',
  'event.vecinos_brasil_devaluacion.choice_b': 'Subsidize domestic industry',
  'event.vecinos_brasil_devaluacion.choice_c': 'Trigger tariff safeguards',
  'event.vecinos_brasil_credito.title': 'Brazil offers a BNDES credit line',
  'event.vecinos_brasil_credito.body':
    'Brasilia, in a great mood with us, offers to finance infrastructure projects and back our stance before the IMF. It is rare to see such generosity without fine print.',
  'event.vecinos_brasil_credito.choice_a': 'Accept the infrastructure credit',
  'event.vecinos_brasil_credito.choice_b': 'Ask for backing before the IMF',
  'event.vecinos_brasil_credito.choice_c': 'Thank them and decline out of pride',
  'event.vecinos_chile_conflicto.title': 'Chile closes the pass and escalates tension',
  'event.vecinos_chile_conflicto.body':
    'With relations in the gutter, Santiago shuts the Cristo Redentor pass "for technical reasons". Stranded truckers call it something else.',
  'event.vecinos_chile_conflicto.choice_a': 'Retaliate by cutting gas exports',
  'event.vecinos_chile_conflicto.choice_b': 'Travel to Santiago to negotiate',
  'event.vecinos_chile_conflicto.choice_c': 'Take it to Mercosur',
  'event.seguridad_mano_dura.title': 'The call for more security dominates the agenda',
  'event.seguridad_mano_dura.body':
    'Crime soars and neighbors march with candles on every corner. The government must choose its recipe.',
  'event.seguridad_mano_dura.choice_a': 'Iron fist: police in every neighborhood',
  'event.seguridad_mano_dura.choice_b': 'Prevention and youth employment',
  'event.seguridad_mano_dura.choice_c': 'Blame the previous government',
  'event.seguridad_gendarmeria_rosario.title': 'Shootings in Rosario: calls for federal forces',
  'event.seguridad_gendarmeria_rosario.body':
    'Drug gangs fight over entire neighborhoods while the province asks for federal help. Rosario residents demand the state show up.',
  'event.seguridad_gendarmeria_rosario.choice_a': 'Send gendarmes to Rosario',
  'event.seguridad_gendarmeria_rosario.choice_b': 'Leave it to the province',
  'event.provincia_amba_contagios.title': 'The Buenos Aires area concentrates the infections',
  'event.provincia_amba_contagios.body':
    'Greater Buenos Aires and the capital report over half of all cases. The governor asks to coordinate measures.',
  'event.provincia_amba_contagios.choice_a': 'Fully close the Buenos Aires area',
  'event.provincia_amba_contagios.choice_b': 'Let the governor decide',
  'event.provincia_tucuman_hospitales.title': 'Tucumán: hospitals at the limit and out of supplies',
  'event.provincia_tucuman_hospitales.body':
    'Doctors and nurses strike at public hospitals over missing supplies and overdue wages. The governor asks the nation for funds.',
  'event.provincia_tucuman_hospitales.choice_a': 'Send emergency funds',
  'event.provincia_tucuman_hospitales.choice_b': 'Demand the province sort it out',
  'event.provincia_vaca_muerta_paro.title': 'Oil strike paralyzes Vaca Muerta',
  'event.provincia_vaca_muerta_paro.body':
    'Neuquén oil workers halt production demanding higher wages. Crude and gas exports suffer.',
  'event.provincia_vaca_muerta_paro.choice_a': 'Give in to the wage demands',
  'event.provincia_vaca_muerta_paro.choice_b': 'Declare the activity essential',
  'event.provincia_vaca_muerta_paro.choice_c': 'Mediate with the operators',
  'event.provincia_cordoba_campo.title': 'Córdoba farmers on the warpath',
  'event.provincia_cordoba_campo.body':
    'Córdoba producers threaten a farm strike over export taxes. Tractor protests are already blocking highways.',
  'event.provincia_cordoba_campo.choice_a': 'Cut the export taxes',
  'event.provincia_cordoba_campo.choice_b': 'Keep the export taxes',
  'event.provincia_cordoba_campo.choice_c': 'Open a dialogue table',
  'event.provincia_mendoza_frontera.title': 'Smuggling and drug trafficking at the Chilean border',
  'event.provincia_mendoza_frontera.body':
    'Border police detect clandestine crossings in the Mendoza Andes. Santiago asks to coordinate checks.',
  'event.provincia_mendoza_frontera.choice_a': 'Reinforce the border with Chile',
  'event.provincia_mendoza_frontera.choice_b': 'Close the crossing unilaterally',
  'event.provincia_mendoza_frontera.choice_c': 'Turn a blind eye',
  'event.seguridad_saqueos.title': 'Looting at supermarkets in the suburbs',
  'event.seguridad_saqueos.body':
    'Crowds ransack stores as prices rise and police are stretched thin. Shopkeepers demand order.',
  'event.seguridad_saqueos.choice_a': 'Crack down with federal forces',
  'event.seguridad_saqueos.choice_b': 'Distribute urgent food aid',

  'event.cri_debt_004.title': 'Crisis: default declared',
  'event.cri_debt_004.body':
    'The bond is due and the vault is empty. Investment banks already drafted the press release. You just have to speak first.',
  'event.cri_debt_004.choice_a': 'Declare default on national television with a patriotic speech',
  'event.cri_debt_004.choice_b': 'Pay the maturity with whatever reserves are left',
  'event.cri_debt_004.choice_c': 'Ask bondholders for a 30-day extension',
  'event.cri_debt_004.choice_d': 'Pay by printing money and hope nobody notices',

  'event.cri_debt_005.title': 'Crisis: vulture funds seize a frigate',
  'event.cri_debt_005.body':
    'A judge in Ghana orders the navy flagship held at port. The holdout funds want full payment, with interest and a bow on top.',
  'event.cri_debt_005.choice_a': 'Pay the vultures what they ask',
  'event.cri_debt_005.choice_b': 'Ignore the ruling and shout sovereignty',
  'event.cri_debt_005.choice_c': 'Send an army of lawyers to Accra',
  'event.cri_debt_005.choice_d': 'Launch a national fundraiser to free the frigate',

  'event.cri_debt_006.title': 'Crisis: debt swap, the minister promises relief',
  'event.cri_debt_006.body':
    'The Economy Ministry builds a swap to push out maturities. Creditors want fine print; the minister wants applause. Someone pays the difference.',
  'event.cri_debt_006.choice_a': 'Voluntary swap into very long-dated bonds',
  'event.cri_debt_006.choice_b': 'Compulsory swap by law, whatever the funds think',
  'event.cri_debt_006.choice_c': 'Swap with a coupon tied to GDP growth',
  'event.cri_debt_006.choice_d': 'Kick the maturities down to the next government',

  'event.cri_debt_007.title': 'Crisis: megaswap 2.0, million-dollar fees',
  'event.cri_debt_007.body':
    'A friendly bank offers to restructure the whole package for dizzying fees. The newspaper already has the contract.',
  'event.cri_debt_007.choice_a': 'Sign with the friendly bank and cross your fingers',
  'event.cri_debt_007.choice_b': 'Cancel everything and denounce the fees',
  'event.cri_debt_007.choice_c': 'Call a transparent tender and wait',
  'event.cri_debt_007.choice_d': 'Run it halfway with a family-owned law firm',

  'event.cri_debt_008.title': 'Crisis: FX controls, nobody can buy dollars',
  'event.cri_debt_008.body':
    'Reserves bleed out and the gap with the blue dollar is a canyon. Economists brawl on TV; you pick which controls to keep.',
  'event.cri_debt_008.choice_a': 'Tighten the controls and shut every tap',
  'event.cri_debt_008.choice_b': 'Lift the controls overnight and let fate decide',
  'event.cri_debt_008.choice_c': '200 dollar monthly cap and a surcharge on cards',
  'event.cri_debt_008.choice_d': 'Look the other way on the blue dollar and the street dealers',

  'event.cri_debt_009.title': 'Crisis: bank run, lines to the plaza',
  'event.cri_debt_009.body':
    'Savers queue from dawn. Branch managers lower the shutters from the inside. Everybody remembers December 2001.',
  'event.cri_debt_009.choice_a': 'Corralito: cap withdrawals to stop the bleeding',
  'event.cri_debt_009.choice_b': 'Guarantee every deposit by printing money',
  'event.cri_debt_009.choice_c': 'Three-day bank holiday for "systems maintenance"',
  'event.cri_debt_009.choice_d': 'Bank bailout with help from the IMF',

  'event.cri_debt_010.title': 'Crisis: record country risk, 3,000 points',
  'event.cri_debt_010.body':
    'Country risk hits a record and tweeters compare it to your age. Nobody will lend us bus fare.',
  'event.cri_debt_010.choice_a': 'Express fiscal adjustment to soothe the markets',
  'event.cri_debt_010.choice_b': 'Call country risk a made-up market invention',
  'event.cri_debt_010.choice_c': 'Wall Street roadshow with a suit and a smile',
  'event.cri_debt_010.choice_d': 'Buy back bonds with reserves to push yields down',

  'event.cri_debt_011.title': 'Crisis: provinces in default, bonds unpaid',
  'event.cri_debt_011.body':
    'Three governors announce there is no money for provincial bonds and that "the Nation must step in". The governor smiles in the photo.',
  'event.cri_debt_011.choice_a': 'National bailout with Treasury funds',
  'event.cri_debt_011.choice_b': 'Let the provinces fend for themselves',
  'event.cri_debt_011.choice_c': 'Advance revenue sharing in exchange for votes in Congress',
  'event.cri_debt_011.choice_d': 'Back the bonds with future royalties',

  'event.cri_hyper_004.title': 'Crisis: repricers, prices change twice a day',
  'event.cri_hyper_004.body':
    'Supermarket clerks sprint with the label gun and the milk price rises while you drop it in the cart. People now buy without looking.',
  'event.cri_hyper_004.choice_a': 'Fine the chains for repricing',
  'event.cri_hyper_004.choice_b': '60-day frozen-price deal with the chains',
  'event.cri_hyper_004.choice_c': 'Hard monetary squeeze: sky-high interest rates',
  'event.cri_hyper_004.choice_d': 'Let the market adjust and call it "a reality check"',

  'event.cri_hyper_005.title': 'Crisis: provinces print their own money',
  'event.cri_hyper_005.body':
    'Three provinces pay wages with bonds they print themselves. Corner shops take them, banks do not. Money looks more like Monopoly every day.',
  'event.cri_hyper_005.choice_a': 'Ban quasi-currencies by decree',
  'event.cri_hyper_005.choice_b': 'Tolerate them and look away',
  'event.cri_hyper_005.choice_c': 'Accept them for federal taxes',
  'event.cri_hyper_005.choice_d': 'Bail them out with a national emergency fund',

  'event.cri_hyper_006.title': 'Crisis: supermarket looting, the suburbs burn',
  'event.cri_hyper_006.body':
    'Lines of desperate people strip entire aisles. Shopkeepers pull down shutters and mayors call you every ten minutes.',
  'event.cri_hyper_006.choice_a': 'Send federal forces into the neighborhoods',
  'event.cri_hyper_006.choice_b': 'Hand out food parcels right now',
  'event.cri_hyper_006.choice_c': 'Claim it is not looting but "desperate shopping"',
  'event.cri_hyper_006.choice_d': 'Dialogue table with mayors and supermarket owners',

  'event.cri_hyper_007.title': 'Crisis: dollarization bill, erase the peso',
  'event.cri_hyper_007.body':
    'A congressman files a bill to abolish the peso. Commenters cheer, economists weep on TV, and the Central Bank lowers its shutter.',
  'event.cri_hyper_007.choice_a': 'Back full dollarization without anesthesia',
  'event.cri_hyper_007.choice_b': 'Reject it and defend the peso to the end',
  'event.cri_hyper_007.choice_c': 'Currency board with a cap on issuance',
  'event.cri_hyper_007.choice_d': 'Call a referendum to spread the blame',

  'event.cri_hyper_008.title': 'Crisis: six zeros chopped off the currency',
  'event.cri_hyper_008.body':
    'A million-peso bill no longer buys bread. The Mint proposes starting over with a new name, a new national hero and fewer zeros.',
  'event.cri_hyper_008.choice_a': 'New currency minus six zeros and frozen issuance',
  'event.cri_hyper_008.choice_b': 'Rename it with a national hero and plenty of marketing',
  'event.cri_hyper_008.choice_c': 'Cut zeros only on banknotes and print extra',
  'event.cri_hyper_008.choice_d': 'Keep printing higher-denomination bills',

  'event.cri_hyper_009.title': 'Crisis: price ceilings, the state sets the basket',
  'event.cri_hyper_009.body':
    'Shelves empty faster than the speech. Inspectors tour supermarkets with clipboards while products vanish.',
  'event.cri_hyper_009.choice_a': 'Freeze 300 products with inspectors in every supermarket',
  'event.cri_hyper_009.choice_b': 'Deal with the 20 biggest companies',
  'event.cri_hyper_009.choice_c': 'Shut down food exports',
  'event.cri_hyper_009.choice_d': 'Lift the controls and trust supply and demand',

  'event.cri_hyper_010.title': 'Crisis: barter clubs, the neighborhood market',
  'event.cri_hyper_010.body':
    'A loaf of bread for an hour of plumbing, a hen for a haircut. The economy slides back to the Middle Ages and the clubs fill up.',
  'event.cri_hyper_010.choice_a': 'Recognize the clubs and grant them social tax status',
  'event.cri_hyper_010.choice_b': 'Crack down on barter and tax it',
  'event.cri_hyper_010.choice_c': 'Ignore them and bet everything on stabilizing the currency',
  'event.cri_hyper_010.choice_d': 'Pay part of public wages in barter vouchers',

  'event.cri_hyper_011.title': 'Crisis: unions demand wage indexation',
  'event.cri_hyper_011.body':
    'The CGT threatens a general strike unless wages track inflation every month. Business owners reply that this way inflation never falls.',
  'event.cri_hyper_011.choice_a': 'Give in to monthly indexation and hope for the best',
  'event.cri_hyper_011.choice_b': 'Impose a wage cap on every union',
  'event.cri_hyper_011.choice_c': 'Fixed non-salary bonus',
  'event.cri_hyper_011.choice_d': 'Social pact with the CGT and business owners',
});
