import React, { useEffect } from 'react';
import {
  View,
  ActivityIndicator,
  TouchableOpacity,
  Text,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import CanchaHeader from './src/components/CanchaHeader';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import InventarioScreen from './src/screens/InventarioScreen';
import MisPrestamosScreen from './src/screens/MisPrestamosScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function CanchaBottomBar({ state, navigation }) {
  const { logout } = useAuth();
  const currentRoute = state.routes[state.index]?.name;

  return (
    <View style={styles.bottomBar}>
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => navigation.navigate('Inventario')}
      >
        <Text
          style={[
            styles.tabText,
            currentRoute === 'Inventario' && styles.tabTextActive,
          ]}
        >
          Inventario
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => navigation.navigate('MisPrestamos')}
      >
        <Text
          style={[
            styles.tabText,
            currentRoute === 'MisPrestamos' && styles.tabTextActive,
          ]}
        >
          Mis préstamos
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.tabItem} onPress={logout}>
        <Text style={styles.logoutText}>Salir</Text>
      </TouchableOpacity>
    </View>
  );
}

function StudentTabs() {
  const { user } = useAuth();
  const primerNombre = user?.nombre ? user.nombre.split(' ')[0] : 'Estudiante';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <CanchaHeader rightText={`Hola, ${primerNombre}`} />
      <View style={styles.tabContent}>
        <Tab.Navigator
          screenOptions={{ headerShown: false }}
          tabBar={(props) => <CanchaBottomBar {...props} />}
        >
          <Tab.Screen name="Inventario" component={InventarioScreen} />
          <Tab.Screen name="MisPrestamos" component={MisPrestamosScreen} />
        </Tab.Navigator>
      </View>
    </SafeAreaView>
  );
}

function RootNavigator() {
  const { user, loadingSession, forbiddenError, clearForbiddenError } = useAuth();

  useEffect(() => {
    if (forbiddenError) {
      Alert.alert('Acceso restringido (403)', forbiddenError, [
        { text: 'Entendido', onPress: clearForbiddenError },
      ]);
    }
  }, [forbiddenError, clearForbiddenError]);

  if (loadingSession) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#493db3" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        <StudentTabs />
      ) : (
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </Stack.Navigator>
        </SafeAreaView>
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f7fc',
  },
  tabContent: {
    flex: 1,
  },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f7fc',
  },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e6e4f0',
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabItem: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b6b7b',
  },
  tabTextActive: {
    color: '#493db3',
    fontWeight: '700',
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b6b7b',
  },
});