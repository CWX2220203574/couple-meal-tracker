export type UserSession = {
  userId: string;
  username: string;
  spaceCode: string;
  role: "blue" | "pink";
  nickname?: string;
  avatarUrl?: string;
};

export type MealRecord = {
  id: string;
  spaceCode: string;
  mealDate: string;
  restaurantName: string;
  address?: string;
  amountTotal: number;
  blueTasteScore: number | null;
  blueEnvironmentScore: number | null;
  blueServiceScore: number | null;
  blueFinalScore: number | null;
  pinkTasteScore: number | null;
  pinkEnvironmentScore: number | null;
  pinkServiceScore: number | null;
  pinkFinalScore: number | null;
  finalScore: number;
  note?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

export type StatsPayload = {
  monthlySpending: Array<{ month: string; total: number }>;
  scoreTrend: Array<{ month: string; score: number }>;
  topRestaurants: Array<{ name: string; count: number; avgScore: number }>;
};
