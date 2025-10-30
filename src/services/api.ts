// Service API pour l'application GIMAC
import Taro from '@tarojs/taro'

// URL de base pour l'API
const API_BASE_URL = 'https://omdeveloper-gateway.orange.cm/gimaccoreapiPp/v1/api/v1/internal'
const CASHOUT_INIT_URL = 'https://omdeveloper-gateway.orange.cm/gimaccoreapiPp/v1/api/v1/cashout/mw2mw/init'
const MERCHANT_PAYMENT_INIT_URL = 'https://omdeveloper-gateway.orange.cm/gimaccoreapiPp/v1/api/v1/merchantpayment/mp/init'

// Clé API fournie pour l'accès aux services
const API_KEY =
  'eyJ4NXQjUzI1NiI6Ik1qQmhZams0TURReU5XWTJaREpsTWpFMk9XWmhNVE13T0RNMk16UXdPVEk0WmpSbE56Tm1aRGxrT0RFME5URTJNekkzTXpNd09ERTFNekkwTURSak9RPT0iLCJraWQiOiJvY213c28yY2FyYm9uIiwidHlwIjoiSldUIiwiYWxnIjoiUlMyNTYifQ==.eyJzdWIiOiJhZG1pbkBjYXJib24uc3VwZXIiLCJhcHBsaWNhdGlvbiI6eyJvd25lciI6ImFkbWluIiwidGllclF1b3RhVHlwZSI6bnVsbCwidGllciI6IjEwUGVyTWluIiwibmFtZSI6Ik1pbmlhcHBIb21lYm94IiwiaWQiOjIzNiwidXVpZCI6IjYwYzA0NmQ1LWMwZDctNDFmMC1iMTFiLWMyYTZjNDE4ZjFiMyJ9LCJpc3MiOiJodHRwczpcL1wvb21kZXZlbG9wZXIub3JhbmdlLmNtOjQ0M1wvb2F1dGgyXC90b2tlbiIsInRpZXJJbmZvIjp7IkJyb256ZSI6eyJ0aWVyUXVvdGFUeXBlIjoicmVxdWVzdENvdW50IiwiZ3JhcGhRTE1heENvbXBsZXhpdHkiOjAsImdyYXBoUUxNYXhEZXB0aCI6MCwic3RvcE9uUXVvdGFSZWFjaCI6dHJ1ZSwic3Bpa2VBcnJlc3RMaW1pdCI6MCwic3Bpa2VBcnJlc3RVbml0IjpudWxsfSwiVW5saW1pdGVkIjp7InRpZXJRdW90YVR5cGUiOiJyZXF1ZXN0Q291bnQiLCJncmFwaFFMTWF4Q29tcGxleGl0eSI6MCwiZ3JhcGhRTE1heERlcHRoIjowLCJzdG9wT25RdW90YVJlYWNoIjp0cnVlLCJzcGlrZUFycmVzdExpbWl0IjowLCJzcGlrZUFycmVzdFVuaXQiOm51bGx9fSwia2V5dHlwZSI6IlNBTkRCT1giLCJzdWJzY3JpYmVkQVBJcyI6W3sic3Vic2NyaWJlclRlbmFudERvbWFpbiI6ImNhcmJvbi5zdXBlciIsIm5hbWUiOiJNaW5pYXBwSG9tYmVCb3hBcGlHYXRld2F5IiwiY29udGV4dCI6IlwvTWluaWFwcEhvbWVib3hBcGlcL3YxIiwicHVibGlzaGVyIjoiYWRtaW4iLCJ2ZXJzaW9uIjoidjEiLCJzdWJzY3JpcHRpb25UaWVyIjoiQnJvbnplIn0seyJzdWJzY3JpYmVyVGVuYW50RG9tYWluIjoiY2FyYm9uLnN1cGVyIiwibmFtZSI6Ik1pbmlhcHBFbkNvbmZpZ0FjbCIsImNvbnRleHQiOiJcL01pbmlhcHBFbkNvbmZpZ0FjbFwvMSIsInB1Ymxpc2hlciI6ImFkbWluIiwidmVyc2lvbiI6IjEiLCJzdWJzY3JpcHRpb25UaWVyIjoiQnJvbnplIn0seyJzdWJzY3JpYmVyVGVuYW50RG9tYWluIjoiY2FyYm9uLnN1cGVyIiwibmFtZSI6IkdpbWFjQ29yZUFwaVByZXByb2QiLCJjb250ZXh0IjoiXC9naW1hY2NvcmVhcGlQcFwvdjEiLCJwdWJsaXNoZXIiOiJhZG1pbiIsInZlcnNpb24iOiJ2MSIsInN1YnNjcmlwdGlvblRpZXIiOiJVbmxpbWl0ZWQifV0sInRva2VuX3R5cGUiOiJhcGlLZXkiLCJpYXQiOjE3NjE4NDAzOTksImp0aSI6IjE4NGZlZjQ1LTFlOTAtNDlmYi05MDc1LTAyYjk4NWE4NDliNiJ9.ZIlNVgrq7JMUD_6C5PfH_mLKLUrplNv6BP7fuTtAuWpWrrBflQdfqc9TkzcYlh9W0zheOQDH5Et67dsmcmTF46m3KBZS2kRt5pC37BxKLCM9svYxRaZEqx1WAUgm8VQQXT03ibds4LCiBT1X1NDnkL9r03EVw4TWc7JaJoDjseiPJ-b7ZmjYHunRSWQwaC3coXcQyiI-ynkH98uYFV2TjI2uvThjlgTAFx9thdliCPfyo1q5yRcXSEfeODwjf_15M2JGApYxzMN-CIVJGjpH01yVeLxQmQiOO_V357zZG2q26dl1XNFSbm26W7RHJ42sAJVdpFC1-eQyhwC5lGcH9w=='
// Type pour les pays
export interface Country {
  id?: string | number
  code?: string
  name: string
  nameFr?: string
  nameEn?: string
  flag?: string
}

type CountryApiShape = {
  id?: string | number
  code?: string
  name?: string
  nameFr?: string
  nameEn?: string
  flag?: string
}

const COUNTRY_FLAGS: Record<string, string> = {
  CM: '🇨🇲',
  GA: '🇬🇦',
  TD: '🇹🇩',
  GQ: '🇬🇶',
  CF: '🇨🇫',
  CG: '🇨🇬'
}

const FALLBACK_COUNTRIES: Country[] = [
  { id: 'CM', code: 'CM', name: 'Cameroun', flag: COUNTRY_FLAGS.CM },
  { id: 'GA', code: 'GA', name: 'Gabon', flag: COUNTRY_FLAGS.GA },
  { id: 'TD', code: 'TD', name: 'Tchad', flag: COUNTRY_FLAGS.TD },
  { id: 'GQ', code: 'GQ', name: 'Guinée Equatoriale', flag: COUNTRY_FLAGS.GQ },
  { id: 'CF', code: 'CF', name: 'République centrafricaine', flag: COUNTRY_FLAGS.CF },
  { id: 'CG', code: 'CG', name: 'République du Congo', flag: COUNTRY_FLAGS.CG }
]

const cloneFallbackCountries = () => FALLBACK_COUNTRIES.map(country => ({ ...country }))

export interface Operator {
  id?: string | number
  membershipCode?: string
  name: string
  isLocal?: boolean
  type?: string
  countryId?: string | number
}

type OperatorApiShape = {
  id?: string | number
  membershipCode?: string
  name?: string
  isLocal?: boolean
  type?: string
  country?: {
    id?: string | number
  }
}

const DEFAULT_OPERATORS: Operator[] = [
  { id: 'mtn-cm', name: 'MTN Cameroon' },
  { id: 'bicec', name: 'BICEC' },
  { id: 'cbc', name: 'CBC' },
  { id: 'cca', name: 'CCA BANK' },
  { id: 'express-union', name: 'Express Union' },
  { id: 'regionale', name: 'LA REGIONALE' },
  { id: 'ubc', name: 'UBC' },
  { id: 'afriland', name: 'Afriland First Bank' },
  { id: 'bgfi', name: 'BGFI Mobile' },
  { id: 'yomee', name: 'Yomee Money' },
  { id: 'sg', name: 'Société Générale' },
  { id: 'ecobank', name: 'Ecobank Mobile' },
  { id: 'bange', name: 'BANGE Bank Mobile' }
]

const cloneDefaultOperators = () => DEFAULT_OPERATORS.map(operator => ({ ...operator }))

export const getFallbackOperators = () => cloneDefaultOperators()

const mapApiCountry = (raw: unknown): Country | null => {
  if (!raw || typeof raw !== 'object') {
    return null
  }

  const candidate = raw as CountryApiShape
  const code = typeof candidate.code === 'string' && candidate.code.trim()
    ? candidate.code.trim().toUpperCase()
    : undefined
  const nameCandidates = [
    typeof candidate.name === 'string' ? candidate.name.trim() : undefined,
    typeof candidate.nameFr === 'string' ? candidate.nameFr.trim() : undefined,
    typeof candidate.nameEn === 'string' ? candidate.nameEn.trim() : undefined,
    code
  ]
  const resolvedName = nameCandidates.find(Boolean)

  if (!resolvedName) {
    return null
  }

  const flagFromCode = code ? COUNTRY_FLAGS[code] : undefined

  return {
    id: candidate.id,
    code,
    name: resolvedName,
    nameFr: typeof candidate.nameFr === 'string' ? candidate.nameFr : undefined,
    nameEn: typeof candidate.nameEn === 'string' ? candidate.nameEn : undefined,
    flag: candidate.flag || flagFromCode
  }
}

const extractCountries = (payload: unknown): { countries: Country[]; usedFallback: boolean } => {
  const tryBuild = (collection: unknown): Country[] => {
    if (!Array.isArray(collection)) {
      return []
    }
    const normalized = collection
      .map(mapApiCountry)
      .filter((item): item is Country => Boolean(item))

    return normalized
  }

  const direct = tryBuild(payload)
  if (direct.length > 0) {
    return { countries: direct, usedFallback: false }
  }

  if (payload && typeof payload === 'object') {
    const maybeObject = payload as Record<string, unknown>
    const keysToInspect = ['data', 'countries', 'items']
    for (const key of keysToInspect) {
      if (key in maybeObject) {
        const collection = tryBuild(maybeObject[key])
        if (collection.length > 0) {
          return { countries: collection, usedFallback: false }
        }
      }
    }
  }

  return { countries: cloneFallbackCountries(), usedFallback: true }
}

const mapApiOperator = (raw: unknown): Operator | null => {
  if (!raw || typeof raw !== 'object') {
    return null
  }

  const candidate = raw as OperatorApiShape
  const name = typeof candidate.name === 'string' ? candidate.name.trim() : undefined

  if (!name) {
    return null
  }

  return {
    id: candidate.id ?? candidate.membershipCode ?? name,
    membershipCode: candidate.membershipCode,
    name,
    isLocal: candidate.isLocal,
    type: candidate.type,
    countryId: candidate.country?.id
  }
}

const extractOperators = (payload: unknown): { operators: Operator[]; usedFallback: boolean } => {
  const tryBuild = (collection: unknown): Operator[] => {
    if (!Array.isArray(collection)) {
      return []
    }
    const normalized = collection
      .map(mapApiOperator)
      .filter((item): item is Operator => Boolean(item))

    return normalized
  }

  const direct = tryBuild(payload)
  if (direct.length > 0) {
    return { operators: direct, usedFallback: false }
  }

  if (payload && typeof payload === 'object') {
    const maybeObject = payload as Record<string, unknown>
    const keysToInspect = ['data', 'items', 'operators', 'mnos']
    for (const key of keysToInspect) {
      if (key in maybeObject) {
        const collection = tryBuild(maybeObject[key])
        if (collection.length > 0) {
          return { operators: collection, usedFallback: false }
        }
      }
    }
  }

  return { operators: cloneDefaultOperators(), usedFallback: true }
}

// Fonction générique pour les appels API utilisant Taro.request
const apiRequest = async (endpoint: string, options?: Omit<Taro.request.Option, 'url'>) => {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`
  
  const defaultOptions: Taro.request.Option = {
    url,
    header: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ApiKey: API_KEY,
      ...options?.header
    },
    ...options,
  }

  try {
    // Utiliser Taro.request au lieu de fetch
    const response = await Taro.request(defaultOptions)
    
    // Vérifier si la réponse est ok (status 2xx)
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw new Error(`Erreur API: ${response.statusCode} ${response.errMsg}`)
    }
    
    return response.data
  } catch (error) {
    console.error('Erreur lors de la requête API:', error)
    throw error
  }
}

// Récupérer la liste des pays
export interface GetCountriesResult {
  countries: Country[]
  isFallback: boolean
}

export const getCountries = async (): Promise<GetCountriesResult> => {
  try {
    const data = await apiRequest('/countries')
    const { countries, usedFallback } = extractCountries(data)

    if (usedFallback) {
      console.warn('Réponse inattendue pour /countries, utilisation des valeurs de secours.', data)
      Taro.showToast({
        title: 'Affichage limité des pays, données par défaut utilisées',
        icon: 'none',
        duration: 3000
      })
    }

    return { countries, isFallback: usedFallback }
  } catch (error) {
    console.error('Erreur lors de la récupération des pays:', error)
    Taro.showToast({
      title: 'Impossible de charger les pays, affichage limité',
      icon: 'none',
      duration: 3000
    })
    // Retourner les pays par défaut en cas d'erreur
    return { countries: cloneFallbackCountries(), isFallback: true }
  }
}

export interface GetOperatorsResult {
  operators: Operator[]
  isFallback: boolean
}

export const getOperatorsByCountry = async (countryId: string | number): Promise<GetOperatorsResult> => {
  try {
    const data = await apiRequest(`/countries/${countryId}/mnos`)
    const { operators, usedFallback } = extractOperators(data)

    if (usedFallback) {
      console.warn(`Réponse inattendue pour /countries/${countryId}/mnos, utilisation des valeurs de secours.`, data)
      Taro.showToast({
        title: 'Affichage limité des opérateurs, données par défaut utilisées',
        icon: 'none',
        duration: 3000
      })
    }

    return { operators, isFallback: usedFallback }
  } catch (error) {
    console.error(`Erreur lors de la récupération des opérateurs pour le pays ${countryId}:`, error)
    Taro.showToast({
      title: 'Impossible de charger les opérateurs, affichage limité',
      icon: 'none',
      duration: 3000
    })
    return { operators: cloneDefaultOperators(), isFallback: true }
  }
}

export interface CashoutInitPayload {
  amount: number
  mno: number
  walletSource: string
  walletDestination: string
}

export interface CashoutTransaction {
  code?: string | null
  walletSource?: string | null
  walletDestination?: string | null
  amount?: number
  currency?: string | number | null
  issuerTrxRef?: string | null
  txnId?: string | null
  message?: string | null
}

export interface CashoutFees {
  feesPayerPaid?: string | null
  feesPayeePaid?: string | null
  message?: string | null
}

export interface CashoutInitResponse {
  status?: number
  message?: string
  transaction?: CashoutTransaction | null
  fees?: CashoutFees | null
}

export const initiateCashout = async (payload: CashoutInitPayload): Promise<CashoutInitResponse> => {
  try {
    const data = await apiRequest(CASHOUT_INIT_URL, {
      method: 'POST',
      data: payload
    })
    return data as CashoutInitResponse
  } catch (error) {
    console.error("Erreur lors de l'initialisation du cashout:", error)
    throw error
  }
}

export interface MerchantPaymentInitPayload {
  amount: number
  mno: number
  walletSource: string
  walletDestination: string
  useWebBearer?: boolean
}

export type MerchantPaymentInitResponse = CashoutInitResponse

export const initiateMerchantPayment = async (
  payload: MerchantPaymentInitPayload
): Promise<MerchantPaymentInitResponse> => {
  try {
    const data = await apiRequest(MERCHANT_PAYMENT_INIT_URL, {
      method: 'POST',
      data: {
        useWebBearer: false,
        ...payload
      }
    })
    return data as MerchantPaymentInitResponse
  } catch (error) {
    console.error("Erreur lors de l'initialisation du paiement marchand:", error)
    throw error
  }
}
