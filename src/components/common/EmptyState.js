// src/components/common/EmptyState.js
import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image 
} from 'react-native';
import LottieView from 'lottie-react-native';
import { COLORS, SIZES, FONTS } from '../../utils/constants/theme';
import CustomButton from './CustomButton';

const EmptyState = ({
  title = "No Data Found",
  message = "There's nothing here yet.",
  buttonTitle,
  onButtonPress,
  showLottie = true,
  containerStyle
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      {showLottie ? (
        <LottieView
          source={require('../../assets/animations/empty.json')}
          autoPlay
          loop
          style={styles.lottie}
        />
      ) : (
        <Image
          source={require('../../assets/images/empty.png')}
          style={styles.image}
          resizeMode="contain"
        />
      )}

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>

      {buttonTitle && onButtonPress && (
        <CustomButton
          title={buttonTitle}
          onPress={onButtonPress}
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
    padding: SIZES.padding * 2,
  },
  lottie: {
    width: 180,
    height: 180,
  },
  image: {
    width: 120,
    height: 120,
    marginBottom: SIZES.padding,
  },
  title: {
    ...FONTS.h3,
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
  button: {
    marginTop: SIZES.padding,
  }
});

export default EmptyState;