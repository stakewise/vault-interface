const checkIsDisableFlagSet = (value: string | undefined): boolean => {
  const normalizedValue = (value || '').trim().toLowerCase()

  return normalizedValue !== '' && normalizedValue !== 'false' && normalizedValue !== '0'
}

const envFlags = {
  isMintDisabled: checkIsDisableFlagSet(process.env.NEXT_PUBLIC_DISABLE_MINT),
  isBurnDisabled: checkIsDisableFlagSet(process.env.NEXT_PUBLIC_DISABLE_BURN),
  isStakeDisabled: checkIsDisableFlagSet(process.env.NEXT_PUBLIC_DISABLE_STAKE),
  isBoostDisabled: checkIsDisableFlagSet(process.env.NEXT_PUBLIC_DISABLE_BOOST),
  isUnstakeDisabled: checkIsDisableFlagSet(process.env.NEXT_PUBLIC_DISABLE_UNSTAKE),
  isUnboostDisabled: checkIsDisableFlagSet(process.env.NEXT_PUBLIC_DISABLE_UNBOOST),
  isUnboostQueueDisabled: checkIsDisableFlagSet(process.env.NEXT_PUBLIC_DISABLE_UNBOOST_QUEUE),
  isUnstakeQueueDisabled: checkIsDisableFlagSet(process.env.NEXT_PUBLIC_DISABLE_UNSTAKE_QUEUE),
  isBoostFromWalletEnabled: process.env.NEXT_PUBLIC_BOOST_FROM_WALLET === 'true',
}


export default envFlags
