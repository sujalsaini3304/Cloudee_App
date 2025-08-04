import NetInfo from '@react-native-community/netinfo';

// One-time check for network connectivity
export const checkNetworkOnce = async (): Promise<boolean> => {
  const state = await NetInfo.fetch();
  return state.isConnected ?? false;
};

// Real-time listener
export const subscribeToNetworkChanges = (callback: (isConnected: boolean) => void): (() => void) => {
  const unsubscribe = NetInfo.addEventListener(state => {
    callback(state.isConnected ?? false);
  });

  return unsubscribe; // Call this function to stop listening
};
