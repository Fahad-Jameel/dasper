// src/components/common/ErrorScreen.js
import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image,
  TouchableOpacity
} from 'react-native';
import LottieView from 'lottie-react-native';
import { COLORS, SIZES, FONTS } from '../../utils/constants/theme';
import CustomButton from './CustomButton';

const ErrorScreen = ({ 
  title = "Oops!", 
  message = "Something went wrong. Please try again.", 
  onRetry,
  showLottie = true,
  errorCode
}) => {
  return (
    <View style={styles.container}>
      {showLottie ? (
        <LottieView
          source={require('../../assets/animations/error.json')}
          autoPlay
          loop={false}
          style={styles.lottie}
        />
      ) : (
        <Image
          source={require('../../assets/images/error.png')}
          style={styles.image}
          resizeMode="contain"
        />
      )}

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      
      {errorCode && (
        <Text style={styles.errorCode}>Error Code: {errorCode}</Text>
      )}

      {onRetry && (
        <CustomButton
          title="Try Again"
          onPress={onRetry}
          containerStyle={styles.button}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SIZES.padding * 2,
  },
  lottie: {
    width: 200,
    height: 200,
  },
  image: {
    width: 150,
    height: 150,
    marginBottom: SIZES.padding,
  },
  title: {
    ...FONTS.h2,
    color: COLORS.black,
    marginTop: SIZES.padding,
    marginBottom: SIZES.base,
  },
  message: {
    ...FONTS.body2,
    color: COLORS.darkGray,
    textAlign: 'center',
    marginBottom: SIZES.padding,
  },
  errorCode: {
    ...FONTS.body3,
    color: COLORS.gray,
    marginBottom: SIZES.padding,
  },
  button: {
    width: 200,
    marginTop: SIZES.padding,
  }
});

export default ErrorScreen;