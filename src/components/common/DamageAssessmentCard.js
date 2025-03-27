// src/components/common/DamageAssessmentCard.js
import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, FONTS, SHADOWS } from '../../utils/constants/theme';
import StatusBadge from './StatusBadge';
import CustomCard from './CustomCard';

const DamageAssessmentCard = ({
  assessment,
  onPress,
  onViewDetails
}) => {
  const {
    id,
    disasterId,
    date,
    type,
    buildingCount,
    regionCovered,
    damageSummary,
    estimatedCost,
    currency,
    completionRate
  } = assessment;

  // Sum up damages to get total affected buildings
  const totalDamaged = 
    (damageSummary.minor || 0) + 
    (damageSummary.moderate || 0) + 
    (damageSummary.severe || 0) + 
    (damageSummary.destroyed || 0);

  // Format date
  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  // Format cost
  const formattedCost = estimatedCost.toLocaleString('en-US', {
    style: 'currency',
    currency: currency || 'PKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  // Create severity distribution data
  const severityData = [
    { label: 'Minor', count: damageSummary.minor || 0, color: COLORS.minorDamage },
    { label: 'Moderate', count: damageSummary.moderate || 0, color: COLORS.moderateDamage },
    { label: 'Severe', count: damageSummary.severe || 0, color: COLORS.severeDamage },
    { label: 'Destroyed', count: damageSummary.destroyed || 0, color: COLORS.destroyed }
  ];

  // Calculate distribution percentages
  severityData.forEach(item => {
    item.percentage = totalDamaged > 0 
      ? Math.round((item.count / totalDamaged) * 100) 
      : 0;
  });

  return (
    <CustomCard
      onPress={onPress}
      title={`Assessment: ${regionCovered}`}
      subTitle={`ID: ${id} • ${formattedDate}`}
      headerRight={
        <StatusBadge 
          status={type} 
          size="small" 
        />
      }
      footer={
        <TouchableOpacity 
          style={styles.viewDetailsButton}
          onPress={() => onViewDetails && onViewDetails(assessment)}
        >
          <Text style={styles.viewDetailsText}>View Details</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
        </TouchableOpacity>
      }
    >
      <View style={styles.contentContainer}>
        {/* Building Count & Region */}
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Ionicons name="business-outline" size={20} color={COLORS.darkGray} />
            <Text style={styles.infoText}>{buildingCount} Buildings</Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="location-outline" size={20} color={COLORS.darkGray} />
            <Text style={styles.infoText}>{regionCovered}</Text>
          </View>
        </View>

        {/* Damage Distribution */}
        <View style={styles.distributionContainer}>
          {/* Distribution Bar */}
          <View style={styles.distributionBar}>
            {severityData.map((item, index) => (
              <View 
                key={index}
                style={[
                  styles.distributionSegment,
                  { 
                    backgroundColor: item.color,
                    flex: item.percentage > 0 ? item.percentage : 0.1 // Ensure small values are visible
                  }
                ]}
              />
            ))}
          </View>

          {/* Distribution Legend */}
          <View style={styles.distributionLegend}>
            {severityData.map((item, index) => (
              <View key={index} style={styles.legendItem}>
                <View 
                  style={[
                    styles.legendColor,
                    { backgroundColor: item.color }
                  ]} 
                />
                <Text style={styles.legendText}>
                  {item.label}: {item.count} ({item.percentage}%)
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Cost & Completion Rate */}
        <View style={styles.footerRow}>
          <View style={styles.costContainer}>
            <Text style={styles.costLabel}>Estimated Cost</Text>
            <Text style={styles.costValue}>{formattedCost}</Text>
          </View>
          <View style={styles.completionContainer}>
            <Text style={styles.completionLabel}>Completion</Text>
            <View style={styles.completionBarContainer}>
              <View 
                style={[
                  styles.completionBar,
                  { width: `${completionRate}%` }
                ]} 
              />
            </View>
            <Text style={styles.completionValue}>{completionRate}%</Text>
          </View>
        </View>
      </View>
    </CustomCard>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    gap: SIZES.padding,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.base / 2,
  },
  infoText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  distributionContainer: {
    gap: SIZES.base,
  },
  distributionBar: {
    height: 12,
    flexDirection: 'row',
    borderRadius: SIZES.radius / 2,
    overflow: 'hidden',
  },
  distributionSegment: {
    height: '100%',
  },
  distributionLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SIZES.base,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendColor: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  costContainer: {
    flex: 1,
  },
  costLabel: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  costValue: {
    ...FONTS.h4,
    color: COLORS.primary,
  },
  completionContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  completionLabel: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  completionBarContainer: {
    width: 100,
    height: 6,
    backgroundColor: COLORS.lightGray,
    borderRadius: 3,
    marginVertical: 4,
    overflow: 'hidden',
  },
  completionBar: {
    height: '100%',
    backgroundColor: COLORS.success,
  },
  completionValue: {
    ...FONTS.body3,
    color: COLORS.success,
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.base,
  },
  viewDetailsText: {
    ...FONTS.body3,
    color: COLORS.primary,
    fontWeight: '600',
    marginRight: 4,
  },
});

export default DamageAssessmentCard;