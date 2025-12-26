import { ActionSheetIOS } from 'react-native';
// Polyfills for basic react-native environment if needed, but normally handled by Expo
// We might need to ensure TextEncoder/Decoder for some libraries but usually not for cheerio if unrelated to encoding
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DashboardScreen } from './src/screens/DashboardScreen';
import { AddPackageScreen } from './src/screens/AddPackageScreen';
import { TOP_COLORS } from './src/theme';

const Stack = createNativeStackNavigator();

const MyTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: TOP_COLORS.background,
    card: TOP_COLORS.surface,
    text: TOP_COLORS.text,
    border: TOP_COLORS.border,
    primary: TOP_COLORS.primary,
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer theme={MyTheme}>
        <StatusBar style="light" />
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: TOP_COLORS.surface,
            },
            headerTintColor: TOP_COLORS.text,
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            contentStyle: {
              backgroundColor: TOP_COLORS.background,
            }
          }}
        >
          <Stack.Screen 
            name="Dashboard" 
            component={DashboardScreen} 
            options={{ title: 'Mail Tracker' }}
          />
          <Stack.Screen 
            name="AddPackage" 
            component={AddPackageScreen} 
            options={{ title: 'Add New Package' }}
          />
        </Stack.Navigator>
        <Toast />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
