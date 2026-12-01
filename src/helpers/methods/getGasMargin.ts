const getGasMargin = (value: bigint, percent: bigint = 10n) => value * (100n + percent) / 100n


export default getGasMargin
