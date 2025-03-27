// src/components/common/LoadingScreen.js
import React, { useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ActivityIndicator,
  Animated,
  Easing 
} from 'react-native';
import LottieView from 'lottie-react-native';
import { COLORS, SIZES, FONTS } from '../../utils/constants/theme';

const LoadingScreen = ({ 
  message = "Loading data...", 
  showLottie = true 
}) => {
  // Animation for the text
  const fadeAnim = new Animated.Value(0.3);

  useEffect(() => {
    // Create pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0.3,
          duration: 1000,
          easing: Easing.ease,
          useNativeDriver: true,
        })
      ])
    ).start();

    return () => {
      fadeAnim.stopAnimation();
    };
  }, []);

  return (
    <View style={styles.container}>
      {showLottie ? (
        <LottieView
          source={require('../../assets/animations/loading.json')}
          autoPlay
          loop
          style={styles.lottie}
        />
      ) : (
        <ActivityIndicator size="large" color={COLORS.primary} />
      )}
      <Animated.Text 
        style={[
          styles.message,
          { opacity: fadeAnim }
        ]}
      >
        {message}
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  lottie: {
    width: 200,
    height: 200,
  },
  message: {
    ...FONTS.body2,
    color: COLORS.darkGray,
    marginTop: SIZES.padding,
    textAlign: 'center',
  },
});

export default LoadingScreen;