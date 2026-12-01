const checkIsRejected = (error: any) => Boolean(
  error?.isCancel
  || error?.code === 'ACTION_REJECTED'
  || error?.code === 4001
  || error?.cause?.code === 4001
  || /rejected/i.test(error?.message || '')
)


export default checkIsRejected
