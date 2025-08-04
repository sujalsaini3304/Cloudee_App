import { useEffect, useRef } from 'react';
import axios from 'axios';
import { Alert } from 'react-native';

export default function usePingServer(
  hostAddress: string,
  isOnline: boolean,
  setPing: (status: boolean) => void
) {
  const hasAlerted = useRef(false);

  useEffect(() => {
    if (!isOnline) return;

    const interval = setInterval(() => {
      axios.get(`${hostAddress}/ping`)
        .then(() => {
          setPing(true);
          hasAlerted.current = false;
        })
        .catch(() => {
          setPing(false);
          if (!hasAlerted.current) {
            Alert.alert('Error', 'Service is not running.');
            hasAlerted.current = true;
          }
        });
    }, 30000);

    return () => clearInterval(interval);
  }, [isOnline, hostAddress, setPing]);
}
