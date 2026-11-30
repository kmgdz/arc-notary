import { MIN_FEE_PER_GAS, publicClient } from '@/config'

/**
 * Fee settings for a registration. Estimated from the RPC, and never below
 * the 20 Gwei floor that Arc enforces (see MIN_FEE_PER_GAS in src/config.ts).
 */
export async function getSafeFees(): Promise<{ maxFeePerGas: bigint; maxPriorityFeePerGas: bigint }> {
  let maxFeePerGas = 0n
  let maxPriorityFeePerGas = 0n
  try {
    const estimate = await publicClient.estimateFeesPerGas()
    maxFeePerGas = estimate.maxFeePerGas
    maxPriorityFeePerGas = estimate.maxPriorityFeePerGas
  } catch {
    try {
      maxFeePerGas = await publicClient.getGasPrice()
    } catch {
      maxFeePerGas = 0n
    }
  }
  if (maxFeePerGas < MIN_FEE_PER_GAS) maxFeePerGas = MIN_FEE_PER_GAS
  if (maxPriorityFeePerGas > maxFeePerGas) maxPriorityFeePerGas = maxFeePerGas
  return { maxFeePerGas, maxPriorityFeePerGas }
}
