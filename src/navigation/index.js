// src/navigation/index.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { COLORS } from '../utils/constants/theme';
import { Ionicons } from '@expo/vector-icons';

// Auth Screens
import AuthScreen from '../screens/auth/AuthScreen';

// Main Screens
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import DamageMapScreen from '../screens/damageMap/DamageMapScreen';
import FieldCaptureScreen from '../screens/fieldCapture/FieldCaptureScreen.js';
import CostEstimationScreen from '../screens/costEstimation/CostEstimationScreen.js';
import ReportGenerationScreen from '../screens/reportGeneration/ReportGenerationScreen';

// Detail Screens
import DisasterDetailsScreen from '../screens/dashboard/DisasterDetailsScreen';
import AssessmentDetailsScreen from '../screens/dashboard/AssessmentDetailsScreen';
import BuildingDetailsScreen from '../screens/dashboard/BuildingDetailsScreen';

// Create navigators
const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

// Auth Stack
const AuthStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Auth" component={AuthScreen} />
    </Stack.Navigator>
  );
};

// Main Drawer
const MainDrawer = () => {
  return (
    <Drawer.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          backgroundColor: COLORS.white,
          width: 240,
        },
        drawerActiveTintColor: COLORS.primary,
        drawerInactiveTintColor: COLORS.darkGray,
      }}
    >
      <Drawer.Screen 
        name="Dashboard" 
        component={DashboardScreen} 
        options={{ 
          title: 'Dashboard',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="DamageMap" 
        component={DamageMapScreen} 
        options={{ 
          title: 'Damage Map',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="map-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="FieldCapture" 
        component={FieldCaptureScreen} 
        options={{ 
          title: 'Field Capture',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="camera-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="CostEstimation" 
        component={CostEstimationScreen} 
        options={{ 
          title: 'Cost Estimation',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="calculator-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="ReportGeneration" 
        component={ReportGenerationScreen} 
        options={{ 
          title: 'Reports',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="document-text-outline" size={size} color={color} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
};

// Main Stack
const MainStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MainDrawer" component={MainDrawer} />
      <Stack.Screen name="DisasterDetails" component={DisasterDetailsScreen} />
      <Stack.Screen name="AssessmentDetails" component={AssessmentDetailsScreen} />
      <Stack.Screen name="BuildingDetails" component={BuildingDetailsScreen} />
    </Stack.Navigator>
  );
};

// Root Navigation
const RootNavigation = () => {
  // This would be determined by authentication state
  const isAuthenticated = true;

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

export default RootNavigation;