export default {
  somethingWentWrong: {
    en: 'Something went wrong, please try again later',
    ru: 'Что-то пошло не так, пожалуйста, попробуйте позже',
    fr: 'Quelque chose a mal tourné, veuillez réessayer plus tard',
    es: 'Algo salió mal, por favor intenta de nuevo más tarde',
    pt: 'Algo deu errado, por favor, tente novamente mais tarde',
    de: 'Etwas ist schief gelaufen, bitte versuchen Sie es später noch einmal',
    zh: '出现问题，请稍后再试',
  },
  sent: {
    en: 'The transaction has been sent. Please wait for it to be confirmed.',
    ru: 'Транзакция отправлена. Пожалуйста, подождите её подтверждения.',
    fr: 'La transaction a été envoyée. Veuillez attendre sa confirmation.',
    es: 'La transacción se ha enviado. Espera a que se confirme.',
    pt: 'A transação foi enviada. Aguarde sua confirmação.',
    de: 'Die Transaktion wurde gesendet. Bitte warten Sie auf die Bestätigung.',
    zh: '交易已发送。请等待确认。',
  },
  failed: {
    en: 'Failed to send the transaction. Please try again.',
    ru: 'Не удалось отправить транзакцию. Пожалуйста, попробуйте еще раз.',
    fr: 'Échec de l\'envoi de la transaction. Veuillez réessayer.',
    es: 'No se pudo enviar la transacción. Por favor, inténtelo de nuevo.',
    pt: 'Falha ao enviar a transação. Por favor, tente novamente.',
    de: 'Fehler beim Senden der Transaktion. Bitte versuchen Sie es erneut.',
    zh: '交易发送失败。请再试一次。',
  },
  cancelled: {
    en: 'The transaction has been cancelled.',
    ru: 'Транзакция была отменена.',
    fr: 'La transaction a été annulée.',
    es: 'La transacción ha sido cancelada.',
    pt: 'A transação foi cancelada.',
    de: 'Die Transaktion wurde abgebrochen.',
    zh: '交易已被取消。',
  },
  insufficientFunds: {
    en: 'Insufficient funds to pay for the transaction',
    ru: 'Недостаточно средств для оплаты транзакции',
    fr: 'Fonds insuffisants pour payer la transaction',
    es: 'Fondos insuficientes para pagar la transacción',
    pt: 'Fundos insuficientes para pagar a transação',
    de: 'Unzureichende Mittel, um die Transaktion zu bezahlen',
    zh: '资金不足以支付交易费用',
  },
  insufficientAllowance: {
    en: 'Insufficient allowance to handle transaction',
    ru: 'Недостаточно разрешения для обработки транзакции',
    fr: 'Autorisation insuffisante pour traiter la transaction',
    es: 'Autorización insuficiente para manejar la transacción',
    pt: 'Autorização insuficiente para processar a transação',
    de: 'Unzureichende Berechtigung zur Abwicklung der Transaktion',
    zh: '处理交易的许可不足',
  },
  success: {
    en: 'Transaction has been confirmed',
    ru: 'Транзакция подтверждена',
    fr: 'La transaction a été confirmée',
    es: 'La transacción ha sido confirmada',
    pt: 'A transação foi confirmada',
    de: 'Die Transaktion wurde bestätigt',
    zh: '交易已确认',
  },
  successDataDelayed: {
    en: 'Transaction has been confirmed. If the data has not updated, refresh the page after a while',
    ru: 'Транзакция подтверждена. Если данные не обновились, обновите страницу через некоторое время',
    fr: 'La transaction a été confirmée. Si les données ne sont pas à jour, actualisez la page dans quelques instants',
    es: 'La transacción ha sido confirmada. Si los datos no se han actualizado, recarga la página dentro de un rato',
    pt: 'A transação foi confirmada. Se os dados não foram atualizados, recarregue a página daqui a pouco',
    de: 'Die Transaktion wurde bestätigt. Falls die Daten nicht aktualisiert wurden, laden Sie die Seite nach einer Weile neu',
    zh: '交易已确认。如果数据未更新，请稍后刷新页面',
  },
  waitingConfirmation: {
    en: 'Awaiting confirmation',
    ru: 'Ожидание подтверждения',
    fr: 'En attente de confirmation',
    es: 'Esperando confirmación',
    pt: 'Aguardando confirmação',
    de: 'Warten auf Bestätigung',
    zh: '等待确认',
  },
  unboostRequest: {
    en: 'You will need to wait until this unboost request has been completed before unboosting more osETH',
    ru: 'Вам нужно будет дождаться завершения этого запроса на анбуст, прежде чем делать анбуст большего количества osETH.',
    fr: 'Vous devrez attendre que cette demande de déboost soit complétée avant de débooster plus d\'osETH.',
    es: 'Tendrá que esperar hasta que se complete esta solicitud de desimpulso antes de desimpulsar más osETH.',
    pt: 'Você precisará aguardar até que essa solicitação de retirada de impulso seja concluída antes de retirar o impulso de mais osETH.',
    de: 'Sie müssen warten, bis diese Anforderung zum Entboosten abgeschlossen ist, bevor Sie mehr osETH entboosten können.',
    zh: '您需要等到此取消 Boost 请求完成后，才能对更多 osETH 取消 Boost。',
  },
  boostUpgrade: {
    en: 'Boost position upgrade will be included in the transaction batch.',
    ru: 'Обновление Буст позиции будет включено в пакет транзакций.',
    fr: 'La mise à niveau de la position Boost sera incluse dans le lot de transactions.',
    es: 'La actualización de la posición Boost se incluirá en el lote de transacciones.',
    pt: 'A atualização da posição Boost será incluída no lote de transações.',
    de: 'Die Boost-Position-Aufrüstung wird in den Transaktionsstapel aufgenommen.',
    zh: '提升位置将包含在交易批处理中。',
  },
  boostEoaWarning: {
    en: `
      Your wallet may warn you about transacting with an EOA. 
      You can ignore this, it’s a calculated contract address for your boost position.
    `,
    ru: `
      Ваш кошелек может предупредить вас о транзакции с EOA. 
      Вы можете игнорировать это, это рассчитанный адрес контракта для вашей буст позиции.
    `,
    fr: `
      Votre portefeuille peut vous avertir quant au fait d'effectuer une transaction avec un EOA. 
      Vous pouvez ignorer cela, il s'agit d'une adresse de contrat calculée pour votre position de boost.
    `,
    es: `
      Tu billetera puede advertirte sobre una transacción con un EOA.
      Puedes ignorarlo: es la dirección de contrato calculada para tu posición Boost.
    `,
    pt: `
      Sua carteira pode avisá-lo sobre transações com um EOA. 
      Você pode ignorar isso, é um endereço de contrato calculado para sua posição de boost.
    `,
    de: `
      Ihr Wallet kann Sie davor warnen, mit einem EOA Transaktionen durchzuführen. 
      Sie können dies ignorieren, es ist eine berechnete Vertragsadresse für Ihre Boost-Position.
    `,
    zh: `
      您的钱包可能会警告您与一个EOA进行交易。您可以忽略这个警告，这是为您的boost持仓计算出的合约地址。
    `,
  },
}
