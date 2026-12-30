import React from 'react'

import {
  GuideModal,
  TxCompletedModal,
  SwitchAccountModal,
  ConnectWalletModal,
  ExportRewardsModal,
  TransactionsFlowModal,
} from 'layouts/modals'


const CommonModals: React.FC = () => (
  <>
    <GuideModal />
    <TxCompletedModal />
    <ExportRewardsModal />
    <ConnectWalletModal />
    <SwitchAccountModal />
    <TransactionsFlowModal />
  </>
)


export default React.memo(CommonModals)
