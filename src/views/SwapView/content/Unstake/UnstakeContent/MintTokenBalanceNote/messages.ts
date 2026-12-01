export default {
  text: {
    en: 'To unstake {staked} {depositToken} you need to',
    ru: 'Чтобы анстейкать {staked} {depositToken}, вам нужно',
    fr: 'Pour désengager {staked} {depositToken}, vous devez',
    es: 'Para retirar {staked} {depositToken} del staking, necesita',
    pt: 'Para desfazer o staking de {staked} {depositToken}, você precisa',
    de: 'Um {staked} {depositToken} zu unstaken, müssen Sie',
    zh: '要解除质押 {staked} {depositToken}，您需要',
  },
  link: {
    en: 'burn {minted} {mintToken}',
    ru: 'сжечь {minted} {mintToken}',
    fr: 'brûler {minted} {mintToken}',
    es: 'quemar {minted} {mintToken}',
    pt: 'queimar {minted} {mintToken}',
    de: 'verbrennen {minted} {mintToken}',
    zh: '燃烧 {minted} {mintToken}',
  },
  tooltip: {
    en: `
      If you've minted {mintToken} from a Vault and aim to unstake the maximum amount of {depositToken},
      you must first burn your {mintToken}. Your loan-to-value (LTV) ratio in the Vault dictates the quantity
      of {depositToken} you can unstake without burning {mintToken}.
    `,
    ru: `
      Если вы сгенерировали {mintToken} из Волта и хотите анстейкнуть максимальное количество {depositToken},
      сначала вам нужно сжечь ваш {mintToken}. Ваше соотношение займа к стоимости (LTV) в Волте определяет,
      сколько {depositToken} вы можете анстейкнуть без сжигания {mintToken}.
    `,
    fr: `
      Si vous avez minté {mintToken} depuis un Vault et souhaitez unstaker la quantité maximale de {depositToken},
      vous devez d'abord brûler votre {mintToken}. Votre ratio prêt/valeur (LTV) dans le Vault détermine la quantité
      de {depositToken} que vous pouvez unstaker sans brûler de {mintToken}.
    `,
    es: `
      Si hiciste Mint de {mintToken} desde un Vault y quieres hacer Unstake del máximo de {depositToken},
      primero debes quemar tus {mintToken}. Tu ratio loan-to-value (LTV) en el Vault determina
      cuánto {depositToken} puedes retirar sin quemar {mintToken}.
    `,
    pt: `
      Se você fez mint de {mintToken} de um Vault e deseja unstake a quantidade máxima de {depositToken},
      você deve primeiro queimar seu {mintToken}. Seu índice de empréstimo-para-valor (LTV) no Vault dita
      a quantidade de {depositToken} que você pode unstake sem queimar {mintToken}.
    `,
    de: `
      Wenn Sie {mintToken} aus einem Vault gemintet haben und die maximale Menge an {depositToken} unstaken möchten,
      müssen Sie zuerst Ihre {mintToken} verbrennen. Ihr Kredit-zu-Wert-Verhältnis (LTV) im Vault bestimmt,
      wie viel {depositToken} Sie unstaken können, ohne {mintToken} zu verbrennen.
    `,
    zh: `
      如果您从 Vault 中铸造了 {mintToken} 并希望最大限度地取消抵押 {depositToken}，您必须先烧毁您的 {mintToken}。
      您的 Vault中的贷款与价值 (LTV) 比决定了您可以在不燃烧 {mintToken} 的情况下取消抵押的 {depositToken} 数量。
    `,
  },
}
