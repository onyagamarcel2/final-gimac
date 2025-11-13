import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { View, Text, Picker, Input, Button, Image } from '@tarojs/components'
import type { PickerSelectorProps, InputProps, ButtonProps } from '@tarojs/components'
import Taro from '@tarojs/taro'
import {
  getCountries,
  getOperatorsByCountry,
  initiateMerchantPayment,
  type MerchantPaymentInitResponse,
  type Country,
  type Operator
} from 'services/api'
import leadingIcon from '../../assets/images/leading-icon.png'
import contactIcon from '../../assets/images/icon.png'
import sendIcon from '../../assets/images/Send.png'
import defaultRecipientAvatar from '../../assets/images/atom_avatar_default.png'
import spaceBarIcon from '../../assets/images/Space-bar.png'
import balanceIcon from '../../assets/images/atom_thumbnail.png'
import {
  trackMerchantQuote,
  trackMerchantConfirm
} from '../../utils/tracking'
import { useWalletSource } from '../../hooks/useWalletSource'
import './index.scss'

interface SelectorOption {
  label: string
  dialCode?: string
  emoji?: string
  [key: string]: string | undefined
}

const COUNTRY_PLACEHOLDER: SelectorOption = { label: 'Country name', dialCode: '', emoji: '🌍' }
const OPERATOR_PLACEHOLDER: SelectorOption = { label: 'Name of the operator' }
const MIN_PHONE_DIGITS = 8
const COUNTRY_METADATA: Record<string, { dialCode: string; emoji: string }> = {
  CM: { dialCode: '+237', emoji: '🇨🇲' },
  GA: { dialCode: '+241', emoji: '🇬🇦' },
  TD: { dialCode: '+235', emoji: '🇹🇩' },
  GQ: { dialCode: '+240', emoji: '🇬🇶' },
  CF: { dialCode: '+236', emoji: '🇨🇫' },
  CG: { dialCode: '+242', emoji: '🇨🇬' }
}

const buildCountryOption = (country: Country): SelectorOption => {
  const code = typeof country.code === 'string' ? country.code.trim().toUpperCase() : undefined
  const metadata = code ? COUNTRY_METADATA[code] : undefined
  const emoji = typeof country.flag === 'string' && country.flag.trim()
    ? country.flag.trim()
    : metadata?.emoji ?? '🌍'
  const idCandidate = country.id ?? code ?? country.name

  return {
    label: country.name,
    dialCode: metadata?.dialCode,
    emoji,
    value: String(idCandidate),
    code
  }
}

const buildOperatorOption = (operator: Operator): SelectorOption => {
  const idCandidate = operator.id ?? operator.membershipCode ?? operator.name

  return {
    label: operator.name,
    value: String(idCandidate),
    membershipCode: operator.membershipCode,
    type: operator.type,
    countryId: operator.countryId ? String(operator.countryId) : undefined
  }
}


type FormState = {
  countryIndex: number
  operatorIndex: number
  phoneNumber: string
  amount: string
  recipientName: string
}

const INITIAL_FORM_STATE: FormState = {
  countryIndex: 0,
  operatorIndex: 0,
  phoneNumber: '',
  amount: '',
  recipientName: ' - '
}

type SheetStage = 'amount' | 'summary'

type SheetState = {
  isOpen: boolean
  stage: SheetStage
}

const INITIAL_SHEET_STATE: SheetState = {
  isOpen: false,
  stage: 'amount'
}

interface TransferSectionProps {
  title: string
  variant?: 'default' | 'selectors'
  children: ReactNode
}

interface SelectorFieldProps {
  label: string
  options: SelectorOption[]
  selectedIndex: number
  onSelect: (index: number) => void
}

interface RecipientInputProps {
  icon: string
  placeholder: string
  value: string
  badgeLabel: string
  emoji?: string
  showBadge: boolean
  onChange: (value: string) => void
}

interface ContactListButtonProps {
  icon: string
  label: string
  onClick?: () => void
}

interface TransferActionsProps {
  onConfirm?: () => void
  onCancel?: () => void
  confirmButtonProps?: Partial<ButtonProps>
}

interface AmountSheetProps {
  isOpen: boolean
  stage: SheetStage
  recipientLabel: string
  recipientPhone: string
  amount: string
  currency: string
  onAmountChange: (value: string) => void
  onClose: () => void
  onSubmit: () => void | Promise<void>
  onKeyboardInput: (value: string) => void
  onKeyboardDelete: () => void
  onKeyboardSubmit: () => void | Promise<void>
  onBack?: () => void
  balanceName: string
  balanceAmount: string
  paymentSummary: Array<{ label: string; value: string }>
  summaryMessage?: string
  summaryTotalValue?: string
  isPrimaryDisabled?: boolean
}

const TransferSection = ({ title, variant = 'default', children }: TransferSectionProps) => {
  const sectionClassName =
    variant === 'default'
      ? 'transfer-section'
      : `transfer-section transfer-section--${variant}`

  return (
    <View className={sectionClassName}>
      <Text className='transfer-section__title'>{title}</Text>
      {children}
    </View>
  )
}

const SelectorField = ({ label, options, selectedIndex, onSelect }: SelectorFieldProps) => {
  const handleChange: NonNullable<PickerSelectorProps['onChange']> = (event) => {
    onSelect(Number(event.detail.value))
  }

  const selectedOption = options[selectedIndex] ?? options[0]

  return (
    <View className='transfer-field'>
      <Picker mode='selector' range={options} rangeKey='label' value={selectedIndex} onChange={handleChange}>
        <View className='transfer-picker transfer-picker--floating'>
          <View className='transfer-picker__label-wrapper'>
            <Text className='transfer-picker__label'>{label}</Text>
            <View className='transfer-picker__label-line' />
          </View>
          <Text className='transfer-picker__value'>{selectedOption?.label ?? ''}</Text>
          <View className='transfer-picker__chevron' />
        </View>
      </Picker>
    </View>
  )
}

const sanitizeDialInput = (input: string) => input.replace(/[^0-9+]/g, '')

const normalizeDial = (input: string) => {
  const sanitized = sanitizeDialInput(input)
  if (!sanitized) return ''
  if (sanitized.startsWith('00')) {
    return `+${sanitized.slice(2)}`
  }
  if (sanitized.startsWith('+')) {
    return sanitized
  }
  return `+${sanitized}`
}

const dialCodeMatchesValue = (value: string, dialCode?: string) => {
  if (!dialCode) return false
  const normalizedValue = normalizeDial(value)
  const normalizedDial = normalizeDial(dialCode)
  if (!normalizedValue || !normalizedDial) {
    return false
  }

  if (normalizedValue.startsWith(normalizedDial)) {
    return true
  }

  const digitsValue = normalizedValue.replace('+', '')
  const digitsDial = normalizedDial.replace('+', '')
  return digitsValue.startsWith(digitsDial)
}

const extractLocalPhoneDigits = (value: string, dialCode?: string) => {
  const digits = value.replace(/\D/g, '')
  if (!digits) {
    return ''
  }

  if (!dialCode) {
    return digits
  }

  const normalizedDial = normalizeDial(dialCode)
  const dialDigits = normalizedDial.replace(/\D/g, '')

  if (dialDigits && digits.startsWith(dialDigits)) {
    return digits.slice(dialDigits.length)
  }

  return digits
}

const buildWalletDestination = (value: string, dialCode?: string) => {
  const trimmed = value.trim()
  if (!trimmed) {
    return ''
  }

  const normalizedDial = dialCode ? normalizeDial(dialCode) : ''
  const localDigits = extractLocalPhoneDigits(trimmed, normalizedDial)

  if (normalizedDial) {
    if (localDigits) {
      return `${normalizedDial}${localDigits}`.replace(/\s/g, '')
    }
    return `${normalizedDial}${trimmed.replace(/\D/g, '')}`
  }

  if (trimmed.startsWith('+')) {
    return `+${trimmed.replace(/\D/g, '')}`
  }

  const digitsOnly = trimmed.replace(/\D/g, '')
  return digitsOnly ? `+${digitsOnly}` : ''
}

const RecipientInput = ({ icon, placeholder, value, badgeLabel, emoji, showBadge, onChange }: RecipientInputProps) => {
  const handleInput: NonNullable<InputProps['onInput']> = (event) => {
    onChange(event.detail.value)
  }

  const iconClassName = showBadge
    ? 'transfer-input__icon transfer-input__icon--dial-code'
    : 'transfer-input__icon'

  return (
    <View className='transfer-field transfer-field--input'>
      <View className='transfer-input'>
        <View className={iconClassName}>
          {showBadge && emoji ? (
            <Text className='transfer-input__emoji'>{emoji}</Text>
          ) : showBadge ? (
            <Text className='transfer-input__badge'>{badgeLabel}</Text>
          ) : (
            <Image className='transfer-input__icon-image' src={icon} mode='widthFix' />
          )}
        </View>
        <Input
          className='transfer-input__control'
          type='text'
          value={value}
          placeholder={placeholder}
          onInput={handleInput}
        />
      </View>
    </View>
  )
}

const TransferDivider = () => (
  <View className='transfer-divider'>
    <View className='transfer-divider__line' />
    <Text className='transfer-divider__text'>Ou</Text>
    <View className='transfer-divider__line' />
  </View>
)

const ContactListButton = ({ icon, label, onClick }: ContactListButtonProps) => (
  <View className='contact-list-button contact-list-button--wrapper'>
    <Button className='transfer-button transfer-button--secondary' onClick={onClick}>
      <View className='contact-list-button__content'>
        <Image className='contact-list-button__icon' src={icon} mode='widthFix' />
        <Text className='contact-list-button__text'>{label}</Text>
      </View>
    </Button>
  </View>
)

const TransferActions = ({ onConfirm, onCancel, confirmButtonProps }: TransferActionsProps) => {
  const { onClick: confirmOverride, className: _ignoredClassName, ...restConfirmProps } = confirmButtonProps ?? {}

  return (
    <View className='transfer-actions'>
      <Button
        className='transfer-button transfer-button--primary'
        onClick={confirmOverride ?? onConfirm}
        {...restConfirmProps}
      >
        Confirmer
      </Button>
      <Button className='transfer-button transfer-button--ghost' onClick={onCancel}>
        Annuler
      </Button>
    </View>
  )
}

interface AmountKeyboardProps {
  onDigit: (value: string) => void
  onDelete: () => void
  onSubmit: () => void | Promise<void>
}

const formatPhoneNumber = (input: string) => {
  if (!input) return ''
  const cleaned = input.replace(/[^0-9+]/g, '')
  const hasPlus = cleaned.startsWith('+')
  const digits = hasPlus ? cleaned.slice(1) : cleaned
  const grouped = digits.replace(/(\d{2})(?=\d)/g, '$1 ').trim()
  return hasPlus ? `+${grouped}` : grouped
}

const formatWithSpaces = (value: string) => value.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

const AmountSheet = ({
  isOpen,
  stage,
  recipientLabel,
  recipientPhone,
  amount,
  currency,
  onAmountChange,
  onClose,
  onSubmit,
  onKeyboardInput,
  onKeyboardDelete,
  onKeyboardSubmit,
  onBack,
  balanceName,
  balanceAmount,
  paymentSummary,
  summaryMessage,
  summaryTotalValue,
  isPrimaryDisabled = false
}: AmountSheetProps) => {
  const isSummary = stage === 'summary'
  const sheetClassName = isOpen
    ? `amount-sheet amount-sheet--open${isSummary ? ' amount-sheet--summary' : ''}`
    : 'amount-sheet'

  const handleAmountInput: NonNullable<InputProps['onInput']> = (event) => {
    const sanitized = event.detail.value.replace(/[^0-9]/g, '')
    onAmountChange(sanitized)
  }

  const formattedAmount = useMemo(() => {
    if (!amount) return ''
    return formatWithSpaces(amount)
  }, [amount])

  const summaryTotal = useMemo(() => {
    if (isSummary && summaryTotalValue) {
      return summaryTotalValue
    }
    if (!amount) return '0'
    return formatWithSpaces(amount)
  }, [amount, isSummary, summaryTotalValue])

  const primaryLabel = isSummary ? 'Confirmer' : isPrimaryDisabled ? 'Chargement...' : 'Suivant'
  const secondaryLabel = isSummary ? 'Cancel' : 'Annuler'

  return (
    <View className={sheetClassName}>
      <View className='amount-sheet__backdrop' onClick={onClose} />
      <View className='amount-sheet__panel'>
        <View className='amount-sheet__handle' />
        {isSummary ? (
          <>
            <Text className='amount-sheet__title'>Confirmation</Text>
            <View className='amount-sheet__recipient-card'>
              <View className='amount-sheet__section-header'>
                <Text className='amount-sheet__section-title'>Recipient :</Text>
                {onBack && (
                  <Text className='amount-sheet__change-link' onClick={onBack}>
                    Modifier
                  </Text>
                )}
              </View>
              <View className='amount-sheet__recipient-row'>
                <Image className='amount-sheet__avatar' src={defaultRecipientAvatar} mode='widthFix' />
                <View className='amount-sheet__recipient-info'>
                  <Text className='amount-sheet__recipient-name'>{recipientLabel || 'N/A'}</Text>
                  <Text className='amount-sheet__recipient-phone'>{recipientPhone || '—'}</Text>
                </View>
              </View>
            </View>

            <View className='amount-sheet__balance-card'>
              <View className='amount-sheet__section-header'>
                <Text className='amount-sheet__section-title'>My balance :</Text>
              </View>
              <View className='amount-sheet__balance-row'>
                <Image className='amount-sheet__balance-icon' src={balanceIcon} mode='widthFix' />
                <View className='amount-sheet__balance-info'>
                  <Text className='amount-sheet__balance-name'>{balanceName}</Text>
                  <Text className='amount-sheet__balance-amount'>{balanceAmount}</Text>
                </View>
              </View>
            </View>

            <View className='amount-sheet__summary'>
              <Text className='amount-sheet__section-title'>Payment summary</Text>
              {summaryMessage ? (
                <View className='amount-sheet__summary-message'>
                  <Text>{summaryMessage}</Text>
                </View>
              ) : null}
              <View className='amount-sheet__summary-list'>
                {paymentSummary.map((item) => (
                  <View key={item.label} className='amount-sheet__summary-row'>
                    <Text className='amount-sheet__summary-label'>{item.label}</Text>
                    <Text className='amount-sheet__summary-value'>{item.value}</Text>
                  </View>
                ))}
              </View>
              <View className='amount-sheet__summary-total'>
                <Text className='amount-sheet__summary-total-label'>Total</Text>
                <Text className='amount-sheet__summary-total-value'>
                  {summaryTotal ? `${summaryTotal} ${currency}` : `0 ${currency}`}
                </Text>
              </View>
            </View>
          </>
        ) : (
          <>
            <Text className='amount-sheet__title'>Send money</Text>
            <View className='amount-sheet__recipient'>
              <Image className='amount-sheet__avatar' src={defaultRecipientAvatar} mode='widthFix' />
              <View className='amount-sheet__recipient-info'>
                <Text className='amount-sheet__recipient-label'>Recipient :</Text>
                <Text className='amount-sheet__recipient-name'>{recipientLabel || 'N/A'}</Text>
                <Text className='amount-sheet__recipient-phone'>{recipientPhone || '—'}</Text>
              </View>
            </View>
            <View className='amount-sheet__form'>
              <Text className='amount-sheet__form-label'>Saisir le montant à envoyer</Text>
              <View className='amount-sheet__amount-input'>
                <Input
                  className='amount-sheet__amount-field'
                  type='text'
                  value={formattedAmount}
                  placeholder='0'
                  onInput={handleAmountInput}
                  focus={isOpen}
                  maxLength={12}
                />
                <View className='amount-sheet__currency'>{currency}</View>
              </View>
            </View>
          </>
        )}
        <View className='amount-sheet__actions'>
          <Button className='amount-sheet__button amount-sheet__button--ghost' onClick={onClose}>
            {secondaryLabel}
          </Button>
          <Button
            className='amount-sheet__button amount-sheet__button--primary'
            onClick={onSubmit}
            disabled={isPrimaryDisabled}
          >
            {primaryLabel}
          </Button>
        </View>

        {!isSummary && (
          <AmountKeyboard
            onDigit={onKeyboardInput}
            onDelete={onKeyboardDelete}
            onSubmit={onKeyboardSubmit}
          />
        )}
      </View>
    </View>
  )
}

const AmountKeyboard = ({ onDigit, onDelete, onSubmit }: AmountKeyboardProps) => {
  const rows = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    [',', '0', '·']
  ] as const

  const sideKeys: Array<{
    label: string
    action: 'noop' | 'delete' | 'submit'
    variant: 'muted' | 'alert' | 'primary'
    icon?: string
  }> = [
    { label: '-', action: 'noop', variant: 'muted' },
    { label: '', action: 'noop', variant: 'alert', icon: spaceBarIcon },
    { label: '⌫', action: 'delete', variant: 'alert' },
    { label: '', action: 'submit', variant: 'primary', icon: sendIcon }
  ]

  const handleKeyPress = (key: string) => {
    if (!key.trim()) return
    onDigit(key)
  }

  return (
    <View className='amount-keyboard'>
      <View className='amount-keyboard__main'>
        {rows.map((row) => (
          <View key={row.join('-')} className='amount-keyboard__row'>
            {row.map((key) => (
              <View
                key={key}
                className='amount-keyboard__key'
                onClick={() => handleKeyPress(key)}
              >
                <Text className='amount-keyboard__key-label'>{key}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
      <View className='amount-keyboard__side'>
        {sideKeys.map((key) => {
          const className = `amount-keyboard__key amount-keyboard__key--${key.variant}`

          const handleClick = () => {
            if (key.action === 'delete') {
              onDelete()
              return
            }
            if (key.action === 'submit') {
              onSubmit()
              return
            }
          }

          return (
            <View key={`${key.variant}-${key.action}-${key.label}`} className={className} onClick={handleClick}>
              {key.icon ? (
                <Image className='amount-keyboard__icon' src={key.icon} mode='widthFix' />
              ) : (
                <Text className='amount-keyboard__key-label'>{key.label}</Text>
              )}
            </View>
          )
        })}
      </View>
    </View>
  )
}

export default function PaymentPage() {
  const [countries, setCountries] = useState<SelectorOption[]>([])
  const [operators, setOperators] = useState<SelectorOption[]>([])
  const [isCountriesLoading, setIsCountriesLoading] = useState(false)
  const [isOperatorsLoading, setIsOperatorsLoading] = useState(false)
  const [{ countryIndex, operatorIndex, phoneNumber, amount, recipientName }, setFormState] = useState<FormState>(INITIAL_FORM_STATE)
  const [sheetState, setSheetState] = useState<SheetState>(INITIAL_SHEET_STATE)
  const [paymentQuote, setPaymentQuote] = useState<MerchantPaymentInitResponse | null>(null)
  const [isQuoteLoading, setIsQuoteLoading] = useState(false)
  const currency = 'FCFA'
  const {
    walletSource,
    shouldRequestPhoneNumber,
    handlePhoneNumberAuthorize,
    isWalletSourceLoading
  } = useWalletSource()

  useEffect(() => {
    let isMounted = true
    setIsCountriesLoading(true)

    ;(async () => {
      try {
        const { countries: apiCountries } = await getCountries()
        if (!isMounted) return

        const mapped = apiCountries
          .map(buildCountryOption)
          .filter((option) => Boolean(option.label))
          .sort((a, b) => a.label.localeCompare(b.label))

        setCountries(mapped)
      } catch (error) {
        if (!isMounted) return
        setCountries([])
      } finally {
        if (isMounted) {
          setIsCountriesLoading(false)
        }
      }
    })()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    const selected = countryIndex > 0 ? countries[countryIndex - 1] : undefined
    const selectedCountryId = selected?.value

    if (!selectedCountryId) {
      setOperators([])
      setIsOperatorsLoading(false)
      return
    }

    let isMounted = true
    setIsOperatorsLoading(true)

    ;(async () => {
      try {
        const { operators: apiOperators } = await getOperatorsByCountry(selectedCountryId)
        if (!isMounted) return

        const mapped = apiOperators
          .map(buildOperatorOption)
          .filter((option) => Boolean(option.label))
          .sort((a, b) => a.label.localeCompare(b.label))

        setOperators(mapped)
      } catch (error) {
        if (!isMounted) return
        setOperators([])
      } finally {
        if (isMounted) {
          setIsOperatorsLoading(false)
        }
      }
    })()

    return () => {
      isMounted = false
    }
  }, [countries, countryIndex])

  const countryOptions = useMemo(() => {
    const placeholderLabel =
      isCountriesLoading && countries.length === 0
        ? 'Chargement...'
        : COUNTRY_PLACEHOLDER.label

    return [{ ...COUNTRY_PLACEHOLDER, label: placeholderLabel }, ...countries]
  }, [countries, isCountriesLoading])

  const operatorOptions = useMemo(() => {
    const placeholderLabel = isOperatorsLoading ? 'Chargement...' : OPERATOR_PLACEHOLDER.label
    return [{ ...OPERATOR_PLACEHOLDER, label: placeholderLabel }, ...operators]
  }, [operators, isOperatorsLoading])

  const updatePhonePrefix = (dialCode?: string, currentValue?: string) => {
    const normalizedDial = normalizeDial(dialCode ?? '')
    if (!normalizedDial) {
      return currentValue ?? ''
    }

    if (!currentValue) {
      return `${normalizedDial} `
    }

    const trimmed = currentValue.trimStart()
    if (trimmed.startsWith(normalizedDial)) {
      return trimmed
    }

    const withoutDial = trimmed.replace(/^\+?\d+\s*/, '')
    return `${normalizedDial} ${withoutDial}`.trimEnd()
  }

  const handleCountrySelect = (index: number) => {
    setPaymentQuote(null)
    const nextCountry = countryOptions[index]

    if (index !== countryIndex) {
      setOperators([])
    }

    setFormState((prev) => ({
      ...prev,
      countryIndex: index,
      operatorIndex: 0,
      phoneNumber: updatePhonePrefix(nextCountry?.dialCode, prev.phoneNumber)
    }))
  }

  const handleOperatorSelect = (index: number) => {
    setPaymentQuote(null)
    setFormState((prev) => ({
      ...prev,
      operatorIndex: index
    }))
  }

  const handlePhoneChange = (value: string) => {
    setPaymentQuote(null)
    setFormState((prev) => ({
      ...prev,
      phoneNumber: value
    }))
  }

  const handleAmountChange = (value: string) => {
    setPaymentQuote(null)
    setFormState((prev) => ({
      ...prev,
      amount: value
    }))
  }

  const appendAmountDigit = (digit: string) => {
    if (!digit) return
    if (!/\d/.test(digit)) {
      return
    }
    setFormState((prev) => ({
      ...prev,
      amount:
        prev.amount.length >= 9
          ? prev.amount
          : `${prev.amount}${digit}`.replace(/^0+(\d)/, '$1')
    }))
  }

  const removeAmountDigit = () => {
    setFormState((prev) => ({
      ...prev,
      amount: prev.amount.slice(0, -1)
    }))
  }

  const openAmountSheet = () => {
    setSheetState({ isOpen: true, stage: 'amount' })
  }

  const closeAmountSheet = () => {
    const previousStage = sheetState.stage
    trackMerchantConfirm({
      stage: previousStage,
      action: 'close',
      amount,
      operator: operatorOptions[operatorIndex]?.value
    })
    setPaymentQuote(null)
    setSheetState({ isOpen: false, stage: 'amount' })
  }

  const submitAmount = async () => {
    if (isQuoteLoading) {
      return
    }

    if (!amount) {
      Taro.showToast({
        title: 'Veuillez saisir un montant',
        icon: 'none',
        duration: 3000
      })
      return
    }

    const amountValue = Number(amount)
    if (!Number.isFinite(amountValue) || amountValue <= 0) {
      Taro.showToast({
        title: 'Montant invalide',
        icon: 'none',
        duration: 3000
      })
      return
    }

    const selectedOperator = operatorOptions[operatorIndex]
    const mnoValue = Number(selectedOperator?.value)
    if (!selectedOperator || operatorIndex === 0 || Number.isNaN(mnoValue)) {
      Taro.showToast({
        title: 'Sélectionnez un opérateur valide',
        icon: 'none',
        duration: 3000
      })
      return
    }

    if (!walletSource) {
      Taro.showToast({
        title: 'Numéro expéditeur indisponible',
        icon: 'none',
        duration: 3000
      })
      return
    }

    const destination = buildWalletDestination(phoneNumber, activeDialCode)
    if (!destination) {
      Taro.showToast({
        title: 'Numéro de téléphone invalide',
        icon: 'none',
        duration: 3000
      })
      return
    }

    setIsQuoteLoading(true)
    Taro.showLoading({ title: 'Calcul des frais...' })

    try {
      const selectedCountryOption = countryOptions[countryIndex] ?? countryOptions[0]
      const response = await initiateMerchantPayment({
        amount: amountValue,
        mno: mnoValue,
        walletSource,
        walletDestination: destination,
        useWebBearer: false
      })

      trackMerchantQuote('success', {
        amount: amountValue,
        operator: selectedOperator?.value,
        operatorLabel: selectedOperator?.label,
        country: selectedCountryOption?.value,
        destination,
        responseStatus: response?.status
      })

      setPaymentQuote(response)
      setSheetState({ isOpen: true, stage: 'summary' })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      const isInsufficientFunds = errorMessage.includes('406')
      trackMerchantQuote('error', {
        amount: Number(amount),
        operator: operatorOptions[operatorIndex]?.value,
        destination,
        message: errorMessage
      })
      console.error('Erreur lors du calcul des frais:', error)
      Taro.showToast({
        title: isInsufficientFunds ? 'Solde insuffisant pour ce paiement' : 'Impossible de calculer les frais',
        icon: 'none',
        duration: 3000
      })
    } finally {
      Taro.hideLoading()
      setIsQuoteLoading(false)
    }
  }

  const confirmTransfer = () => {
    trackMerchantConfirm({
      stage: 'summary_confirm',
      amount,
      operator: operatorOptions[operatorIndex]?.value,
      reference:
        paymentQuote?.transaction?.issuerTrxRef ??
        paymentQuote?.transaction?.txnId ??
        paymentQuote?.transaction?.code,
      fees: paymentQuote?.fees?.feesPayerPaid
    })
    setSheetState({ isOpen: false, stage: 'amount' })
  }

  const selectedCountry = countryOptions[countryIndex] ?? countryOptions[0]
  const detectedCountry = countryOptions.find((country) => dialCodeMatchesValue(phoneNumber, country.dialCode))
  const activeCountry = detectedCountry ?? selectedCountry

  const activeDialCode = normalizeDial(activeCountry?.dialCode ?? '')

  const handlePhoneNumberRequest: NonNullable<ButtonProps['onGetPhoneNumber']> = async (event) => {
    const result = await handlePhoneNumberAuthorize(event)
    if (result === 'granted' || result === 'fallback') {
      handleConfirm()
    }
  }

  const handleContactSelect = async () => {
    const isWeapp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP
    const chooseContactAvailable = typeof Taro.chooseContact === 'function'
    if (!isWeapp || !chooseContactAvailable) {
      Taro.showToast({
        title: 'Disponible uniquement sur WeChat',
        icon: 'none',
        duration: 3000
      })
      return
    }

    try {
      const result = await Taro.chooseContact()
      const rawNumber = result?.phoneNumber?.trim()
      if (!rawNumber) {
        Taro.showToast({
          title: 'Numéro de contact introuvable',
          icon: 'none',
          duration: 3000
        })
        return
      }

      const sanitized = rawNumber.replace(/[^\d+]/g, '')
      const hasDigits = /\d/.test(sanitized)
      if (!hasDigits) {
        Taro.showToast({
          title: 'Numéro de contact invalide',
          icon: 'none',
          duration: 3000
        })
        return
      }

      const normalizedDial = activeDialCode
      const alreadyMatchesDial = normalizedDial
        ? dialCodeMatchesValue(sanitized, normalizedDial)
        : false
      const digitsOnly = sanitized.replace(/\D/g, '')

      const normalizedContactNumber =
        sanitized.startsWith('+') || alreadyMatchesDial
          ? sanitized
          : normalizedDial
          ? `${normalizedDial}${digitsOnly}`
          : normalizeDial(digitsOnly)

      const formattedNumber = formatPhoneNumber(normalizedContactNumber)
      const contactName =
        typeof result.displayName === 'string' ? result.displayName.trim() : ''

      setPaymentQuote(null)
      setFormState((prev) => ({
        ...prev,
        phoneNumber: formattedNumber,
        recipientName: contactName || prev.recipientName
      }))
    } catch (error) {
      const errMsg =
        typeof error === 'object' && error !== null && 'errMsg' in error
          ? String((error as { errMsg?: string }).errMsg)
          : ''
      if (errMsg.includes('cancel')) {
        return
      }
      console.error('Erreur lors de la sélection d’un contact:', error)
      Taro.showToast({
        title: 'Sélection du contact impossible',
        icon: 'none',
        duration: 3000
      })
    }
  }

  const handleConfirm = () => {
    const hasCountry = countryIndex > 0 && Boolean(countryOptions[countryIndex])
    const hasOperator = operatorIndex > 0 && Boolean(operatorOptions[operatorIndex])
    const trimmedPhone = phoneNumber.trim()

    if (!hasCountry || !hasOperator || !trimmedPhone) {
      Taro.showToast({
        title: 'Veuillez remplir tous les champs',
        icon: 'none',
        duration: 3000
      })
      return
    }

    const localDigits = extractLocalPhoneDigits(trimmedPhone, activeDialCode)
    if (localDigits.length < MIN_PHONE_DIGITS) {
      Taro.showToast({
        title: 'Numéro de téléphone invalide',
        icon: 'none',
        duration: 3000
      })
      return
    }

    setPaymentQuote(null)
    trackMerchantConfirm({
      stage: 'form_valid',
      amount,
      operator: operatorOptions[operatorIndex]?.value,
      country: countryOptions[countryIndex]?.value
    })
    openAmountSheet()
  }

  const phonePlaceholder = activeDialCode
    ? `${activeDialCode} 00 00 00 00`
    : '+000 00 00 00 00'

  const paymentSummary = useMemo(() => {
    const amountValueNumber = Number(amount || '0') || 0
    const feesValueNumber = Number(paymentQuote?.fees?.feesPayerPaid ?? '0') || 0
    const withdrawalValueNumber = Number(paymentQuote?.fees?.feesPayeePaid ?? '0') || 0
    const items: Array<{ label: string; value: string }> = []

    if (withdrawalValueNumber > 0) {
      items.push({
        label: 'Frais de retrait',
        value: `${formatWithSpaces(String(withdrawalValueNumber))} ${currency}`
      })
    }

    const transactionReference =
      paymentQuote?.transaction?.issuerTrxRef ??
      paymentQuote?.transaction?.txnId ??
      paymentQuote?.transaction?.code

    if (transactionReference) {
      items.push({
        label: 'Référence',
        value: transactionReference
      })
    }

    items.push({
      label: 'Montant',
      value: `${formatWithSpaces(String(amountValueNumber))} ${currency}`
    })
    items.push({
      label: 'Frais de transfert',
      value: `${formatWithSpaces(String(feesValueNumber))} ${currency}`
    })

    return items
  }, [amount, paymentQuote, currency])

  const totalDebitAmount = useMemo(() => {
    const amountValueNumber = Number(amount || '0') || 0
    const feesValueNumber = Number(paymentQuote?.fees?.feesPayerPaid ?? '0') || 0
    return formatWithSpaces(String(amountValueNumber + feesValueNumber))
  }, [amount, paymentQuote])

  const summaryMessage = useMemo(() => {
    return paymentQuote?.message ?? paymentQuote?.fees?.message ?? ''
  }, [paymentQuote])

  const recipientPhoneDisplay =
    formatPhoneNumber(
      paymentQuote?.transaction?.walletDestination ?? phoneNumber
    ) || '06 00 00 01 02'

  const selectorFields: SelectorFieldProps[] = [
    {
      label: 'Pays du bénéficiaire',
      options: countryOptions,
      selectedIndex: countryIndex,
      onSelect: handleCountrySelect
    },
    {
      label: 'Opérateur de paiement',
      options: operatorOptions,
      selectedIndex: operatorIndex,
      onSelect: handleOperatorSelect
    }
  ]

  const confirmButtonProps = shouldRequestPhoneNumber
    ? ({
        openType: 'getPhoneNumber' as ButtonProps['openType'],
        onGetPhoneNumber: handlePhoneNumberRequest,
        loading: isWalletSourceLoading
      } as Partial<ButtonProps>)
    : undefined

  return (
    <View className='transfer-page'>
      <View className='transfer-page__header'>
        <Text className='transfer-page__title'>Paiement Marchand</Text>
      </View>
      <View className='transfer-content'>
        <TransferSection title='Pays & Opérateur' variant='selectors'>
          {selectorFields.map((field) => (
            <SelectorField key={field.label} {...field} />
          ))}
        </TransferSection>

        <TransferSection title='Destinataire'>
          <RecipientInput
            icon={leadingIcon}
            badgeLabel={activeCountry?.label ?? ''}
            emoji={activeCountry?.emoji}
            showBadge={dialCodeMatchesValue(phoneNumber, activeDialCode)}
            placeholder={phonePlaceholder}
            value={phoneNumber}
            onChange={handlePhoneChange}
          />
          <TransferDivider />
          <ContactListButton
            icon={contactIcon}
            label='Liste des contacts'
            onClick={handleContactSelect}
          />
        </TransferSection>

        <TransferActions
          onConfirm={shouldRequestPhoneNumber ? undefined : handleConfirm}
          onCancel={closeAmountSheet}
          confirmButtonProps={confirmButtonProps}
        />
      </View>

      <AmountSheet
        isOpen={sheetState.isOpen}
        stage={sheetState.stage}
        recipientLabel={recipientName}
        recipientPhone={recipientPhoneDisplay}
        amount={amount}
        currency={currency}
        onAmountChange={handleAmountChange}
        onClose={closeAmountSheet}
        onSubmit={sheetState.stage === 'amount' ? submitAmount : confirmTransfer}
        onKeyboardInput={appendAmountDigit}
        onKeyboardDelete={removeAmountDigit}
        onKeyboardSubmit={submitAmount}
        onBack={() => {
          trackMerchantConfirm({
            stage: 'summary_modify',
            action: 'back_to_form',
            amount,
            operator: operatorOptions[operatorIndex]?.value,
            reference:
              paymentQuote?.transaction?.issuerTrxRef ??
              paymentQuote?.transaction?.txnId ??
              paymentQuote?.transaction?.code
          })
          setPaymentQuote(null)
          setSheetState({ isOpen: false, stage: 'amount' })
        }}
        balanceName='Gimac Balance'
        balanceAmount='2 500.00 FCFA'
        summaryMessage={summaryMessage}
        summaryTotalValue={totalDebitAmount}
        paymentSummary={paymentSummary}
        isPrimaryDisabled={sheetState.stage === 'amount' && isQuoteLoading}
      />
    </View>
  )
}
