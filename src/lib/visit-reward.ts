export type VisitReward = {
  visitsRequired: number;
  discountPercent: number;
};

export function isValidVisitReward(reward: VisitReward): boolean {
  return Number.isInteger(reward.visitsRequired)
    && reward.visitsRequired >= 1
    && Number.isInteger(reward.discountPercent)
    && reward.discountPercent >= 1
    && reward.discountPercent <= 100;
}