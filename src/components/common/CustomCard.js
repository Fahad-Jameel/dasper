// src/components/common/CustomCard.js
import React from 'react';
import { 
  View,
  Text,
  StyleSheet,
  TouchableOpacity
} from 'react-native';
import { COLORS, SIZES, FONTS, SHADOWS } from '../../utils/constants/theme';

const CustomCard = ({
  title,
  subTitle,
  containerStyle,
  titleStyle,
  subTitleStyle,
  onPress,
  children,
  footer,
  headerRight
}) => {
  const CardContent = () => (
    <View style={[styles.container, containerStyle]}>
      {/* Card Header */}
      {(title || headerRight) && (
        <View style={styles.headerContainer}>
          {title && (
            <Text style={[styles.title, titleStyle]}>
              {title}
            </Text>
          )}
          {subTitle && (
            <Text style={[styles.subTitle, subTitleStyle]}>
              {subTitle}
            </Text>
          )}
          {headerRight && (
            <View style={styles.headerRight}>
              {headerRight}
            </View>
          )}
        </View>
      )}

      {/* Card Body */}
      <View style={styles.bodyContainer}>
        {children}
      </View>

      {/* Card Footer */}
      {footer && (
        <View style={styles.footerContainer}>
          {footer}
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
      >
        <CardContent />
      </TouchableOpacity>
    );
  }

  return <CardContent />;
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    marginVertical: SIZES.base,
    ...SHADOWS.medium,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SIZES.base,
  },
  title: {
    ...FONTS.h4,
    color: COLORS.black,
    flex: 1,
  },
  subTitle: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginTop: SIZES.base / 2,
  },
  headerRight: {
    marginLeft: SIZES.base,
  },
  bodyContainer: {
    marginVertical: SIZES.base,
  },
  footerContainer: {
    marginTop: SIZES.base,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
    paddingTop: SIZES.base,
  },
});

export default CustomCard;