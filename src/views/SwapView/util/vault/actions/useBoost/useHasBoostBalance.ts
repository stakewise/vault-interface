import { useStore } from 'hooks'
import { envFlags } from 'helpers'


const storeSelector = (store: Store) => ({
  walletMintTokenBalance: store.account.balances.mintToken,
  hasMintBalance: store.vault.user.balances.mintToken.hasMintBalance,
})

const useHasBoostBalance = () => {
  const { hasMintBalance, walletMintTokenBalance } = useStore(storeSelector)

  return envFlags.isBoostFromWalletEnabled ? walletMintTokenBalance > 0n : hasMintBalance
}


export default useHasBoostBalance
