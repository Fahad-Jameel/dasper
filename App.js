import 'react-native-reanimated';
import React, { useEffect, useState } from 'react';
import { StatusBar, LogBox } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { GestureHandlerRootView } from 'react-native-gesture-handler';


// Ignore specific harmless warnings
LogBox.ignoreLogs([
  'ViewPropTypes will be removed',
  'ColorPropType will be removed',
]);

// Navigation
import RootNavigation from './src/navigation';

// Load animations
import LoadingScreen from './src/components/common/LoadingScreen';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // Simulate app initialization
    const initializeApp = async () => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setIsLoading(false);
    };
    
    initializeApp();
  }, []);
  
  if (isLoading) {
    return <LoadingScreen message="Initializing DASPER..." showLottie={true} />;
  }
  
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider>
        <StatusBar translucent={false} backgroundColor="#ffffff" barStyle="dark-content" />
        {/* <NavigationContainer> */}
          <RootNavigation />
        {/* </NavigationContainer> */}
      </PaperProvider>
    </GestureHandlerRootView>
  );
}