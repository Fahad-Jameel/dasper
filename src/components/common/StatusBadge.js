// src/components/common/StatusBadge.js
import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet 
} from 'react-native';
import { COLORS, SIZES, FONTS } from '../../utils/constants/theme';

const STATUS_COLORS = {
  active: COLORS.success,
  pending: COLORS.warning,
  completed: COLORS.info,
  'under assessment': COLORS.primary,
  minor: COLORS.minorDamage,
  moderate: COLORS.moderateDamage,
  severe: COLORS.severeDamage,
  destroyed: COLORS.destroyed,
  default: COLORS.gray
};

const StatusBadge = ({ 
  status, 
  containerStyle, 
  textStyle,
  size = 'medium',  // 'small', 'medium', 'large'
}) => {
  // Convert status to lowercase for consistency
  const normalizedStatus = status.toLowerCase();
  
  // Get status color or default if not found
  const badgeColor = STATUS_COLORS[normalizedStatus] || STATUS_COLORS.default;
  
  // Determine badge size
  const badgeSizes = {
    small: {
      paddingVertical: SIZES.base / 2,
      paddingHorizontal: SIZES.base,
      fontSize: SIZES.body3,
      borderRadius: SIZES.radius / 2
    },
    medium: {
      paddingVertical: SIZES.base,
      paddingHorizontal: SIZES.base * 1.5,
      fontSize: SIZES.body2,
      borderRadius: SIZES.radius
    },
    large: {
      paddingVertical: SIZES.base * 1.5,
      paddingHorizontal: SIZES.padding,
      fontSize: SIZES.body1,
      borderRadius: SIZES.radius * 1.5
    }
  };
  
  const sizeStyle = badgeSizes[size] || badgeSizes.medium;
  
  return (
    <View 
      style={[
        styles.container,
        { 
          backgroundColor: badgeColor + '20', // 20% opacity
          borderColor: badgeColor,
          paddingVertical: sizeStyle.paddingVertical,
          paddingHorizontal: sizeStyle.paddingHorizontal,
          borderRadius: sizeStyle.borderRadius
        },
        containerStyle
      ]}
    >
      <View 
        style={[
          styles.dot,
          { backgroundColor: badgeColor }
        ]} 
      />
      <Text 
        style={[
          styles.text,
          { 
            color: badgeColor,
            fontSize: sizeStyle.fontSize
          },
          textStyle
        ]}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: SIZES.base / 2,
  },
  text: {
    ...FONTS.body3,
    fontWeight: '600',
  }
});

export default StatusBadge;