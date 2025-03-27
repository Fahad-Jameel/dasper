// src/components/common/CustomButton.js
import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet,
  ActivityIndicator
} from 'react-native';
import { COLORS, SIZES, FONTS } from '../../utils/constants/theme';

const CustomButton = ({
  title,
  onPress,
  containerStyle,
  textStyle,
  isPrimary = true,
  isDisabled = false,
  isLoading = false,
  leftIcon,
  rightIcon
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.container,
        isPrimary ? styles.primaryContainer : styles.secondaryContainer,
        isDisabled && styles.disabledContainer,
        containerStyle
      ]}
      onPress={onPress}
      disabled={isDisabled || isLoading}
    >
      {isLoading ? (
        <ActivityIndicator 
          size="small" 
          color={isPrimary ? COLORS.white : COLORS.primary} 
        />
      ) : (
        <>
          {leftIcon && leftIcon}
          <Text
            style={[
              styles.text,
              isPrimary ? styles.primaryText : styles.secondaryText,
              isDisabled && styles.disabledText,
              textStyle
            ]}
          >
            {title}
          </Text>
          {rightIcon && rightIcon}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.padding * 0.75,
    paddingHorizontal: SIZES.padding * 1.5,
    borderRadius: SIZES.radius,
    minHeight: 50,
  },
  primaryContainer: {
    backgroundColor: COLORS.primary,
  },
  secondaryContainer: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  disabledContainer: {
    backgroundColor: COLORS.gray,
    borderColor: COLORS.gray,
  },
  text: {
    ...FONTS.body2,
    fontWeight: '600',
    marginHorizontal: SIZES.base,
  },
  primaryText: {
    color: COLORS.white,
  },
  secondaryText: {
    color: COLORS.primary,
  },
  disabledText: {
    color: COLORS.lightGray,
  },
});

export default CustomButton;