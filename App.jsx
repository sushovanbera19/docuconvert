import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { Login, Register } from './src/screens/Auth';
import Home from './src/screens/Home';
import Convert from './src/screens/Convert';
import Premium from './src/screens/Premium';
import Profile from './src/screens/Profile';
import { C } from './src/theme';
const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: C.bg,
    card: C.surface,
    text: C.accent,
    border: C.deep,
    primary: C.accent,
  },
};
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const icons = { Home: 'home', Premium: 'flash', Profile: 'person' };
const Tabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarActiveTintColor: C.accent,
      tabBarInactiveTintColor: C.mid,
      tabBarStyle: { backgroundColor: C.surface, borderTopColor: C.deep },
      headerStyle: { backgroundColor: C.surface },
      headerTintColor: C.accent,
      tabBarIcon: ({ color, size }) => (
        <Ionicons name={icons[route.name]} color={color} size={size} />
      ),
    })}
  >
    <Tab.Screen name="Home" component={Home} />
    <Tab.Screen name="Premium" component={Premium} />
    <Tab.Screen name="Profile" component={Profile} />
  </Tab.Navigator>
);
function Root() {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <View
        style={{ flex: 1, backgroundColor: C.bg, justifyContent: 'center' }}
      >
        <ActivityIndicator color={C.accent} />
      </View>
    );
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: C.surface },
        headerTintColor: C.accent,
      }}
    >
      {user ? (
        <>
          <Stack.Screen
            name="Tabs"
            component={Tabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="Convert" component={Convert} />
          <Stack.Screen name="Premium" component={Premium} />
        </>
      ) : (
        <>
          <Stack.Screen
            name="Login"
            component={Login}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Register"
            component={Register}
            options={{ headerShown: false }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer theme={theme}>
        <StatusBar style="light" />
        <Root />
      </NavigationContainer>
    </AuthProvider>
  );
}
