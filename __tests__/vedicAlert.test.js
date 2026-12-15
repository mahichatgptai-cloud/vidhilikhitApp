/**
 * Unit tests for global antique-parchment VedicAlertModal alert interception
 * and queue behavior preserving all native Alert.alert callbacks and options.
 */

import { Alert } from 'react-native';
import {
  installVedicAlertInterceptor,
  resetVedicAlertInterceptor,
  useAlertStore,
} from '../src/store/alertStore';

describe('VedicAlertModal Alert Store & Interceptor', () => {
  beforeEach(() => {
    resetVedicAlertInterceptor();
    useAlertStore.setState({ queue: [], isMounted: false });
  });

  afterAll(() => {
    resetVedicAlertInterceptor();
  });

  test('forwards Alert.alert into queue when mounted and preserves button callbacks', () => {
    const onConfirm = jest.fn();
    installVedicAlertInterceptor();
    useAlertStore.getState().setMounted(true);

    Alert.alert(
      'Sun (Surya)',
      'Degree: 08 28 41',
      [{ text: 'OK', onPress: onConfirm }],
      { cancelable: false }
    );

    const queue = useAlertStore.getState().queue;
    expect(queue).toHaveLength(1);
    expect(queue[0].title).toBe('Sun (Surya)');
    expect(queue[0].message).toBe('Degree: 08 28 41');
    expect(queue[0].options).toEqual({ cancelable: false });
    expect(queue[0].buttons).toHaveLength(1);

    queue[0].buttons[0].onPress();
    expect(onConfirm).toHaveBeenCalledTimes(1);

    useAlertStore.getState().dismissCurrent();
    expect(useAlertStore.getState().queue).toHaveLength(0);
  });

  test('queues multiple alerts sequentially without dropping earlier or later entries', () => {
    installVedicAlertInterceptor();
    useAlertStore.getState().setMounted(true);

    Alert.alert('First', 'Message 1');
    Alert.alert('Second', 'Message 2');

    expect(useAlertStore.getState().queue.map((item) => item.title)).toEqual(['First', 'Second']);
    useAlertStore.getState().dismissCurrent();
    expect(useAlertStore.getState().queue.map((item) => item.title)).toEqual(['Second']);
  });
});
