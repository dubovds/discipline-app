export type SubscriptionProduct = {
  id: string;
  title: string;
  priceText: string;
};

const MONTHLY_PRODUCT: SubscriptionProduct = {
  id: 'discipline.monthly',
  title: 'Monthly Subscription',
  priceText: '$4.99 / month',
};

export const fetchSubscriptionProduct = async (): Promise<SubscriptionProduct> => {
  return MONTHLY_PRODUCT;
};

export const purchaseSubscription = async (): Promise<boolean> => {
  return true;
};

export const restoreSubscription = async (): Promise<boolean> => {
  return false;
};
