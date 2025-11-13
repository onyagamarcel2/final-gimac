import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ButtonProps } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { reportEvent } from '../utils/tracking'

const STORAGE_KEY = 'gimac:walletSource'
const FALLBACK_WALLET_SOURCE = '696278344'
const PROFILE_MIN_DIGITS = 8

const sanitizeMsisdn = (value?: string | number | null) => {
  if (!value) {
    return ''
  }
  const stringValue = String(value)
  const digits = stringValue.replace(/[^\d]/g, '')
  return digits
}

const canUsePhoneNumberApi = () => {
  if (Taro.getEnv() !== Taro.ENV_TYPE.WEAPP) {
    return false
  }
  if (typeof Taro.canIUse === 'function') {
    try {
      return Taro.canIUse('button.open-type.getPhoneNumber')
    } catch {
      return true
    }
  }
  return true
}

type PhoneEvent = Parameters<NonNullable<ButtonProps['onGetPhoneNumber']>>[0]
export type PhoneAcquisitionResult = 'granted' | 'denied' | 'error' | 'fallback'

type ProfileMsisdnResult = {
  msisdn: string | null
  method: 'getUserProfile' | 'getUserInfo' | 'unsupported'
  error?: unknown
}

const extractMsisdnFromPayload = (payload: unknown): string => {
  if (!payload || typeof payload !== 'object') {
    return ''
  }

  const objectPayload = payload as Record<string, unknown>
  const candidateKeys = ['msisdn', 'phoneNumber', 'phone', 'mobile', 'username', 'userName']

  for (const key of candidateKeys) {
    if (key in objectPayload) {
      const digits = sanitizeMsisdn(objectPayload[key] as string | number | undefined)
      if (digits.length >= PROFILE_MIN_DIGITS) {
        return digits
      }
    }
  }

  if ('userInfo' in objectPayload) {
    const nested = extractMsisdnFromPayload(objectPayload.userInfo)
    if (nested) {
      return nested
    }
  }

  return ''
}

const fetchProfileMsisdn = async (): Promise<ProfileMsisdnResult> => {
  const canUseGetUserProfile = typeof Taro.getUserProfile === 'function'
  const canUseGetUserInfo = typeof Taro.getUserInfo === 'function'

  if (!canUseGetUserProfile && !canUseGetUserInfo) {
    return { msisdn: null, method: 'unsupported' }
  }

  const method = canUseGetUserProfile ? 'getUserProfile' : 'getUserInfo'
  try {
    const response =
      method === 'getUserProfile'
        ? await Taro.getUserProfile({
            desc: 'Utiliser votre profil pour préremplir vos informations GIMAC'
          })
        : await Taro.getUserInfo()

    const msisdn =
      extractMsisdnFromPayload(response) || extractMsisdnFromPayload((response as any)?.userInfo)

    if (msisdn) {
      return { msisdn, method }
    }

    return { msisdn: null, method }
  } catch (error) {
    console.warn('Impossible de récupérer le numéro via le profil super-app', error)
    return { msisdn: null, method, error }
  }
}

export const useWalletSource = () => {
  const [walletSource, setWalletSource] = useState('')
  const [isWalletSourceLoading, setIsWalletSourceLoading] = useState(false)
  const [fallbackReason, setFallbackReason] = useState<string | null>(null)
  const profileAttemptedRef = useRef(false)
  const lastAnnouncementRef = useRef<string | null>(null)

  const phoneApiAvailable = useMemo(() => canUsePhoneNumberApi(), [])

  const announceWalletSource = useCallback((source: string, value: string) => {
    if (!value) {
      return
    }

    const key = `${source}:${value}`
    if (lastAnnouncementRef.current === key) {
      return
    }

    lastAnnouncementRef.current = key
    const label = source ? source.replace(/_/g, ' ') : 'inconnu'
    Taro.showToast({
      title: `MSISDN (${label}): ${value}`,
      icon: 'none',
      duration: 3000
    })
  }, [])

  useEffect(() => {
    try {
      const stored = Taro.getStorageSync(STORAGE_KEY)
      const sanitized = sanitizeMsisdn(stored)
      if (sanitized) {
        setWalletSource(sanitized)
        announceWalletSource('storage', sanitized)
      }
    } catch (error) {
      console.warn('Impossible de récupérer le numéro stocké', error)
    }
  }, [announceWalletSource])

  const persistWalletSource = useCallback(
    (value: string, source: 'profile' | 'phone_api' | 'storage' | 'fallback' | 'unknown' = 'unknown') => {
      const sanitized = sanitizeMsisdn(value)
      if (!sanitized) {
        return
      }

      setWalletSource(sanitized)
      setFallbackReason(null)
      announceWalletSource(source, sanitized)

      try {
        Taro.setStorageSync(STORAGE_KEY, sanitized)
      } catch (error) {
        console.warn('Impossible de stocker le numéro utilisateur', error)
      }
    },
    [announceWalletSource]
  )

  const applyFallback = useCallback(
    (reason: string) => {
      if (fallbackReason === reason && walletSource === FALLBACK_WALLET_SOURCE) {
        return
      }

      setWalletSource(FALLBACK_WALLET_SOURCE)
      setFallbackReason(reason)
      try {
        Taro.setStorageSync(STORAGE_KEY, FALLBACK_WALLET_SOURCE)
      } catch (error) {
        console.warn('Impossible de stocker le numéro de secours', error)
      }
      announceWalletSource('fallback', FALLBACK_WALLET_SOURCE)
      reportEvent('wallet_source_fallback', {
        reason,
        env: Taro.getEnv()
      })
    },
    [fallbackReason, walletSource, announceWalletSource]
  )

  useEffect(() => {
    if (!walletSource && !phoneApiAvailable) {
      applyFallback('phone_api_unavailable')
    }
  }, [walletSource, phoneApiAvailable, applyFallback])

  useEffect(() => {
    if (walletSource || profileAttemptedRef.current) {
      return
    }

    profileAttemptedRef.current = true
    let isMounted = true

    const hydrateFromProfile = async () => {
      setIsWalletSourceLoading(true)
      const result = await fetchProfileMsisdn()

      if (!isMounted) {
        return
      }

      reportEvent('wallet_source_profile_attempt', {
        env: Taro.getEnv(),
        method: result.method,
        success: Boolean(result.msisdn)
      })

      if (result.msisdn) {
        persistWalletSource(result.msisdn, 'profile')
      } else if (!phoneApiAvailable) {
        const fallbackKey = result.error ? 'profile_msisdn_error' : 'profile_msisdn_missing'
        applyFallback(fallbackKey)
      }

      setIsWalletSourceLoading(false)
    }

    hydrateFromProfile().catch((error) => {
      console.error('Erreur inattendue lors de la récupération du profil super-app', error)
      if (!phoneApiAvailable) {
        applyFallback('profile_msisdn_exception')
      }
      setIsWalletSourceLoading(false)
    })

    return () => {
      isMounted = false
    }
  }, [walletSource, persistWalletSource, phoneApiAvailable, applyFallback])

  const handlePhoneNumberAuthorize = useCallback(
    async (event: PhoneEvent): Promise<PhoneAcquisitionResult> => {
      const detail = event?.detail
      if (!detail) {
        Taro.showToast({
          title: 'Numéro indisponible, utilisation du numéro par défaut',
          icon: 'none',
          duration: 3000
        })
        applyFallback('phone_event_missing')
        return 'fallback'
      }

      const errMsg = detail.errMsg ?? ''
      if (errMsg.includes('fail user deny') || errMsg.includes('cancel')) {
        Taro.showToast({
          title: 'Autorisez votre numéro pour continuer',
          icon: 'none',
          duration: 3000
        })
        return 'denied'
      }

      setIsWalletSourceLoading(true)
      try {
        if (detail.phoneNumber) {
          persistWalletSource(detail.phoneNumber, 'phone_api')
          return 'granted'
        }

        Taro.showToast({
          title: 'Impossible de récupérer votre numéro, utilisation du numéro par défaut',
          icon: 'none',
          duration: 3000
        })
        applyFallback('phone_api_no_data')
        return 'fallback'
      } catch (error) {
        console.error('Erreur lors de la récupération du numéro utilisateur:', error)
        Taro.showToast({
          title: 'Numéro indisponible, utilisation du numéro par défaut',
          icon: 'none',
          duration: 3000
        })
        applyFallback('phone_api_exception')
        return 'fallback'
      } finally {
        setIsWalletSourceLoading(false)
      }
    },
    [persistWalletSource, applyFallback]
  )

  const clearWalletSource = useCallback(() => {
    setWalletSource('')
    setFallbackReason(null)
    try {
      Taro.removeStorageSync(STORAGE_KEY)
    } catch (error) {
      console.warn('Impossible de supprimer le numéro stocké', error)
    }
  }, [])

  return {
    walletSource,
    hasWalletSource: Boolean(walletSource),
    isWalletSourceLoading,
    shouldRequestPhoneNumber: !walletSource && phoneApiAvailable,
    handlePhoneNumberAuthorize,
    fallbackReason,
    phoneApiAvailable,
    applyFallback,
    persistWalletSource,
    clearWalletSource
  }
}
