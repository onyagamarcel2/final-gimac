type TrackingParams = Record<string, unknown>

/**
 * Envoie un événement vers le pipeline TCMPP.
 * Les paramètres personnalisés sont fusionnés avec le nom de l'événement.
 */
export const reportEvent = (eventName: string, params: TrackingParams = {}): boolean => {
  try {
    const wxGlobal = typeof wx !== 'undefined' ? wx : undefined

    if (!wxGlobal || typeof wxGlobal.reportEvent !== 'function') {
      console.error(`wx.reportEvent n'est pas disponible. Événement '${eventName}' non envoyé`)
      return false
    }

    const enhancedParams = { eventName, ...params }
    wxGlobal.reportEvent('0', enhancedParams)
    console.log(`Événement '${eventName}' envoyé`, enhancedParams)
    return true
  } catch (error) {
    console.error(`Échec de l'envoi de l'événement '${eventName}'`, error)
    return false
  }
}

/**
 * Aide à tracer une navigation interne.
 */
export const trackNavigation = (destination: string, params: TrackingParams = {}) =>
  reportEvent('navigation', { destination, ...params })

/**
 * Aide à tracer les calculs de frais côté transfert.
 */
export const trackTransferQuote = (
  status: 'success' | 'error',
  params: TrackingParams = {}
) => reportEvent('transfer_quote', { status, ...params })

/**
 * Aide à tracer les validations / confirmations de transfert.
 */
export const trackTransferConfirm = (params: TrackingParams = {}) =>
  reportEvent('transfer_confirm', params)

/**
 * Aide à tracer les calculs de frais côté paiement marchand.
 */
export const trackMerchantQuote = (
  status: 'success' | 'error',
  params: TrackingParams = {}
) => reportEvent('merchant_quote', { status, ...params })

/**
 * Aide à tracer les confirmations de paiement marchand.
 */
export const trackMerchantConfirm = (params: TrackingParams = {}) =>
  reportEvent('merchant_confirm', params)
