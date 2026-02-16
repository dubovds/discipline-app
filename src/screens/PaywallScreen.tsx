import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { fetchSubscriptionProduct, purchaseSubscription, restoreSubscription } from '../services/iapService';
import { useApp } from '../context/AppContext';

export const PaywallScreen = () => {
  const { setSubscriptionActive } = useApp();
  const [title, setTitle] = useState('Monthly Subscription');
  const [price, setPrice] = useState('$4.99 / month');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const product = await fetchSubscriptionProduct();
      setTitle(product.title);
      setPrice(product.priceText);
    };

    void load();
  }, []);

  const subscribe = async () => {
    setLoading(true);
    const ok = await purchaseSubscription();
    if (ok) {
      await setSubscriptionActive(true);
    }
    setLoading(false);
  };

  const restore = async () => {
    setLoading(true);
    const ok = await restoreSubscription();
    if (ok) {
      await setSubscriptionActive(true);
    }
    setLoading(false);
  };

  return (
    <Screen>
      <View className="flex-1 justify-center">
        <Text className="text-center text-3xl font-bold text-text">Trial ended</Text>
        <Text className="mt-3 text-center text-textSecondary">Subscribe to continue using Discipline.</Text>

        <View className="mt-8 rounded-2xl border border-muted bg-card p-5">
          <Text className="text-center text-lg font-semibold text-text">{title}</Text>
          <Text className="mt-1 text-center text-textSecondary">{price}</Text>
        </View>

        <Pressable className="mt-6 rounded-xl bg-accent px-4 py-4" onPress={subscribe} disabled={loading}>
          <Text className="text-center font-semibold text-black">Subscribe Monthly</Text>
        </Pressable>

        <Pressable className="mt-3 rounded-xl border border-muted px-4 py-4" onPress={restore} disabled={loading}>
          <Text className="text-center text-text">Restore Purchases</Text>
        </Pressable>

        {loading ? <ActivityIndicator className="mt-4" color="#2EEA72" /> : null}
      </View>
    </Screen>
  );
};
