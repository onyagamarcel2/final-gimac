import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ButtonProps } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { reportEvent } from '../utils/tracking'

const STORAGE_KEY = 'gimac:walletSource'
const FALLBACK_WALLET_SOURCE = '696278344'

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

export const useWalletSource = () => {
  const [walletSource, setWalletSource] = useState('')
  const [isWalletSourceLoading, setIsWalletSourceLoading] = useState(false)
  const [fallbackReason, setFallbackReason] = useState<string | null>(null)

  const phoneApiAvailable = useMemo(() => canUsePhoneNumberApi(), [])

  useEffect(() => {
    try {
      const stored = Taro.getStorageSync(STORAGE_KEY)
      const sanitized = sanitizeMsisdn(stored)
      if (sanitized) {
        setWalletSource(sanitized)
      }
    } catch (error) {
      console.warn('Impossible de récupérer le numéro stocké', error)
    }
  }, [])

  const persistWalletSource = useCallback((value: string) => {
    const sanitized = sanitizeMsisdn(value)
    if (!sanitized) {
      return
    }

    setWalletSource(sanitized)
    setFallbackReason(null)

    try {
      Taro.setStorageSync(STORAGE_KEY, sanitized)
    } catch (error) {
      console.warn('Impossible de stocker le numéro utilisateur', error)
    }
  }, [])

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
      reportEvent('wallet_source_fallback', {
        reason,
        env: Taro.getEnv()
      })
    },
    [fallbackReason, walletSource]
  )

  useEffect(() => {
    if (!walletSource && !phoneApiAvailable) {
      applyFallback('phone_api_unavailable')
    }
  }, [walletSource, phoneApiAvailable, applyFallback])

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
          persistWalletSource(detail.phoneNumber)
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
