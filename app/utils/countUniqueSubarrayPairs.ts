/**
 * Count unique pairs of non-overlapping subarrays with the same sum.
 *
 * Two subarrays [L1,R1] and [L2,R2] are non-overlapping when they share no
 * common index (R1 < L2 or R2 < L1, 1-based). Each unordered pair is counted
 * only once.
 *
 * Algorithm (O(N²) time, O(N) space):
 *  - Build a prefix-sum array P where P[0]=0 and P[i] = A[0]+…+A[i-1].
 *  - Subarray [L,R] (1-based) has sum = P[R] - P[L-1].
 *  - Maintain a `rightMap` that starts with all subarray sums for [1..N].
 *  - Iterate split point k from 1 to N-1:
 *      1. Remove subarrays starting at k from rightMap (they now fall on the
 *         left side of the split).
 *      2. For every j < k count how many right-side subarrays share the sum
 *         P[k] - P[j] of the left subarray [j+1, k].
 *  This guarantees each valid unordered pair is counted exactly once
 *  (attached to the split where the first subarray ends).
 */
export function countUniqueSubarrayPairs(n: number, a: number[]): bigint {
  if (n <= 1) return 0n;

  // Build prefix sums P[0..n]
  const P: number[] = new Array(n + 1);
  P[0] = 0;
  for (let i = 1; i <= n; i++) {
    P[i] = P[i - 1] + a[i - 1];
  }

  // rightMap[s] = count of subarrays currently tracked on the right side
  // with sum s.  Initially contains every subarray in [1..N].
  const rightMap = new Map<number, number>();
  for (let l = 0; l < n; l++) {
    for (let r = l + 1; r <= n; r++) {
      const s = P[r] - P[l];
      rightMap.set(s, (rightMap.get(s) ?? 0) + 1);
    }
  }

  let ans = 0n;

  for (let k = 1; k < n; k++) {
    // Remove subarrays that start at position k (prefix index l = k-1)
    // so they are no longer counted as "right-side" subarrays for splits ≥ k.
    for (let r = k; r <= n; r++) {
      const s = P[r] - P[k - 1];
      const cnt = rightMap.get(s)!;
      if (cnt === 1) {
        rightMap.delete(s);
      } else {
        rightMap.set(s, cnt - 1);
      }
    }

    // For each subarray [j+1, k] ending at k, count matching right subarrays.
    for (let j = 0; j < k; j++) {
      const s = P[k] - P[j];
      const rightCnt = rightMap.get(s);
      if (rightCnt) {
        ans += BigInt(rightCnt);
      }
    }
  }

  return ans;
}
