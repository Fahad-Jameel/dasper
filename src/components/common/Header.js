// src/components/common/Header.js
import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity,
  StatusBar 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, FONTS, SHADOWS } from '../../utils/constants/theme';

const Header = ({
  title,
  leftIcon,
  rightIcon,
  onLeftPress,
  onRightPress,
  showShadow = true,
  backgroundColor = COLORS.white,
  titleColor = COLORS.black,
  containerStyle
}) => {
  return (
    <>
      <StatusBar 
        barStyle={backgroundColor === COLORS.white ? 'dark-content' : 'light-content'} 
        backgroundColor={backgroundColor}
      />
      <View 
        style={[
          styles.container, 
          showShadow && SHADOWS.light,
          { backgroundColor },
          containerStyle
        ]}
      >
        {/* Left Icon */}
        {leftIcon ? (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onLeftPress}
          >
            {typeof leftIcon === 'string' ? (
              <Ionicons 
                name={leftIcon} 
                size={24} 
                color={titleColor} 
              />
            ) : (
              leftIcon
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.iconPlaceholder} />
        )}

        {/* Title */}
        <Text 
          style={[
            styles.title,
            { color: titleColor }
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>

        {/* Right Icon */}
        {rightIcon ? (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onRightPress}
          >
            {typeof rightIcon === 'string' ? (
              <Ionicons 
                name={rightIcon} 
                size={24} 
                color={titleColor} 
              />
            ) : (
              rightIcon
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.iconPlaceholder} />
        )}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.padding,
  },
  title: {
    ...FONTS.h3,
    flex: 1,
    textAlign: 'center',
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPlaceholder: {
    width: 40,
  }
});

export default Header;