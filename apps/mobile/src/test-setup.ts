import React from 'react';
import { vi } from 'vitest';

vi.mock('react-native', () => ({
  Platform: {
    OS: 'ios',
    select: (obj: Record<string, unknown>) => obj.ios ?? obj.default,
  },
  NativeModules: {},
  StyleSheet: {
    create: (styles: Record<string, unknown>) => styles,
    flatten: (style: unknown) => style,
  },
  View: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement('div', props, children),
  Text: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement('span', props, children),
  TouchableOpacity: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement('button', props, children),
  Pressable: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement('button', props, children),
  Modal: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement('div', props, children),
  Animated: {
    Value: class {
      constructor(public value: number) {}
    },
    View: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
      React.createElement('div', props, children),
    timing: () => ({ start: () => {}, stop: () => {} }),
    sequence: () => ({ start: () => {}, stop: () => {} }),
    loop: () => ({ start: () => {}, stop: () => {} }),
  },
  TextInput: (props: Record<string, unknown>) => React.createElement('input', props),
  ScrollView: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement('div', props, children),
  SafeAreaView: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement('div', props, children),
  ActivityIndicator: (props: Record<string, unknown>) => React.createElement('div', props),
  KeyboardAvoidingView: ({
    children,
    ...props
  }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement('div', props, children),
  Alert: {
    alert: vi.fn(),
  },
  Dimensions: {
    get: () => ({ width: 375, height: 812, scale: 2, fontScale: 1 }),
    addEventListener: () => ({ remove: () => {} }),
  },
}));

vi.mock('react-native-svg', () => ({
  default: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement('svg', props, children),
  Svg: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement('svg', props, children),
  Path: (props: Record<string, unknown>) => React.createElement('path', props),
  Circle: (props: Record<string, unknown>) => React.createElement('circle', props),
  Rect: (props: Record<string, unknown>) => React.createElement('rect', props),
  Line: (props: Record<string, unknown>) => React.createElement('line', props),
}));

vi.mock('lucide-react-native', () => {
  const DummyIcon = (props: Record<string, unknown>) => React.createElement('span', props);
  return new Proxy(
    {},
    {
      has: (_target, prop) => typeof prop === 'string' && prop !== 'then' && prop !== '__esModule',
      getOwnPropertyDescriptor: (_target, prop) => {
        if (typeof prop === 'string' && prop !== 'then' && prop !== '__esModule') {
          return { enumerable: true, configurable: true, value: DummyIcon };
        }
        return undefined;
      },
      get: (_target, prop) => {
        if (typeof prop === 'symbol' || prop === 'then' || prop === '__esModule') {
          return undefined;
        }
        return DummyIcon;
      },
    },
  );
});

vi.mock('expo-constants', () => ({
  default: {
    expoConfig: {
      hostUri: null,
    },
  },
}));

const mockStorage = new Map<string, string>();

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: vi.fn().mockResolvedValue(true),
  setItemAsync: vi.fn().mockImplementation(async (key: string, value: string) => {
    mockStorage.set(key, value);
  }),
  getItemAsync: vi.fn().mockImplementation(async (key: string) => {
    return mockStorage.get(key) ?? null;
  }),
  deleteItemAsync: vi.fn().mockImplementation(async (key: string) => {
    mockStorage.delete(key);
  }),
}));
