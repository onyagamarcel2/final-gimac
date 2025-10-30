import { View, Image, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import logoImg from '../../assets/images/gimac-logo.png'
import { trackNavigation } from '../../utils/tracking'
import './index.scss'

export default function Index() {
  const handleNavigateToTransfer = () => {
    trackNavigation('transfer', { from: 'home' })
    Taro.navigateTo({
      url: '/pages/transfer/index'
    })
  }

  const handleNavigateToMerchantPayment = () => {
    trackNavigation('merchant_payment', { from: 'home' })
    Taro.navigateTo({
      url: '/pages/payment/index'
    })
  }

  const handleComingSoon = () => {
    trackNavigation('cardless_withdrawal', { from: 'home', available: false })
    Taro.showToast({
      title: 'Bientôt disponible',
      icon: 'none',
      duration: 2000
    })
  }

  return (
    <View className='page'>
      <View className='hero'>
        <Image className='hero__logo' src={logoImg} mode='widthFix' />
        <View className='hero__layer'>
          <Text className='hero__title'>Welcome to GIMAC services</Text>
          <Text className='hero__subtitle'>
            Please select one of the services you wish bellow
          </Text>
        </View>
      </View>
      <View className='services'>
        <View
          className='services__card services__card--action'
          hoverClass='services__card--hover'
          onClick={handleNavigateToTransfer}
        >
          <Text className='services__label'>Transfert d'argent</Text>
          <Text className='services__arrow'>{'>'}</Text>
        </View>
        <View
          className='services__card services__card--action'
          hoverClass='services__card--hover'
          onClick={handleNavigateToMerchantPayment}
        >
          <Text className='services__label'>Paiement Marchand</Text>
          <Text className='services__arrow'>{'>'}</Text>
        </View>
        <View
          className='services__card services__card--disabled'
          hoverClass='services__card--hover'
          onClick={handleComingSoon}
        >
          <Text className='services__label'>Retrait sans carte</Text>
          <Text className='services__arrow'>{'>'}</Text>
        </View>
      </View>
    </View>
  )
}
