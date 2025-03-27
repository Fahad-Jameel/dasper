// src/screens/dashboard/AssessmentDetailsScreen.js
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Animated,
  Image,
  Dimensions,
  Alert,
  FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { BarChart, PieChart } from 'react-native-chart-kit';

// Components
import Header from '../../components/common/Header';
import CustomCard from '../../components/common/CustomCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorScreen from '../../components/common/ErrorScreen';
import CustomButton from '../../components/common/CustomButton';

// Constants and Utils
import { COLORS, SIZES, FONTS, SHADOWS } from '../../utils/constants/theme';

// Dummy Data
import dummyData from '../../assets/dummy-data/assessment-data.json';

const { width } = Dimensions.get('window');

const AssessmentDetailsScreen = ({ route, navigation }) => {
  const { assessmentId, disasterId } = route.params;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [assessment, setAssessment] = useState(null);
  const [disaster, setDisaster] = useState(null);
  const [buildings, setBuildings] = useState([]);
  const [selectedTab, setSelectedTab] = useState('summary'); // 'summary', 'buildings', 'costs'
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  
  useEffect(() => {
    fetchData();
    
    // Start entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      })
    ]).start();
  }, []);
  
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Find assessment details from dummy data
      const assessmentData = dummyData.assessments.find(a => a.id === assessmentId);
      if (!assessmentData) {
        throw new Error('Assessment not found');
      }
      
      // Find disaster details
      const disasterData = dummyData.disasters.find(d => d.id === disasterId);
      if (!disasterData) {
        throw new Error('Disaster not found');
      }
      
      // Find related buildings
      const assessmentBuildings = dummyData.buildings.filter(
        b => b.assessmentId === assessmentId
      );
      
      setAssessment(assessmentData);
      setDisaster(disasterData);
      setBuildings(assessmentBuildings);
      setLoading(false);
      setError(null);
    } catch (err) {
      setError('Failed to load assessment details. Please try again.');
      setLoading(false);
    }
  };
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  // Format currency
  const formatCurrency = (value) => {
    return value.toLocaleString('en-US', {
      style: 'currency',
      currency: assessment?.currency || 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
  };
  
  // Navigate to building details
  const handleBuildingPress = (building) => {
    navigation.navigate('BuildingDetails', { buildingId: building.id });
  };
  
  // If loading
  if (loading) {
    return <LoadingScreen message="Loading assessment details..." />;
  }
  
  // If error
  if (error) {
    return (
      <ErrorScreen 
        message={error}
        onRetry={fetchData}
      />
    );
  }
  
  // Prepare chart data for damage distribution
  const damageData = [
    {
      name: 'Minor',
      population: assessment.damageSummary.minor,
      color: COLORS.minorDamage,
      legendFontColor: COLORS.darkGray,
      legendFontSize: 12
    },
    {
      name: 'Moderate',
      population: assessment.damageSummary.moderate,
      color: COLORS.moderateDamage,
      legendFontColor: COLORS.darkGray,
      legendFontSize: 12
    },
    {
      name: 'Severe',
      population: assessment.damageSummary.severe,
      color: COLORS.severeDamage,
      legendFontColor: COLORS.darkGray,
      legendFontSize: 12
    },
    {
      name: 'Destroyed',
      population: assessment.damageSummary.destroyed,
      color: COLORS.destroyed,
      legendFontColor: COLORS.darkGray,
      legendFontSize: 12
    }
  ];
  
  // Simplified cost breakdown (would come from backend in real app)
  const costBreakdown = {
    labor: Math.round(assessment.estimatedCost * 0.4), // 40% for labor
    materials: Math.round(assessment.estimatedCost * 0.3), // 30% for materials
    equipment: Math.round(assessment.estimatedCost * 0.2), // 20% for equipment
    other: Math.round(assessment.estimatedCost * 0.1) // 10% for other costs
  };
  
  return (
    <View style={styles.container}>
      <Header
        title="Assessment Details"
        leftIcon="arrow-back-outline"
        rightIcon="share-outline"
        onLeftPress={() => navigation.goBack()}
        onRightPress={() => Alert.alert('Share', 'Sharing functionality would be implemented here')}
      />
      
      <Animated.View 
        style={[
          styles.tabsContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <TouchableOpacity
          style={[
            styles.tab,
            selectedTab === 'summary' && styles.activeTab
          ]}
          onPress={() => setSelectedTab('summary')}
        >
          <Ionicons 
            name="analytics-outline" 
            size={18} 
            color={selectedTab === 'summary' ? COLORS.primary : COLORS.darkGray} 
          />
          <Text 
            style={[
              styles.tabText,
              selectedTab === 'summary' && styles.activeTabText
            ]}
          >
            Summary
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tab,
            selectedTab === 'buildings' && styles.activeTab
          ]}
          onPress={() => setSelectedTab('buildings')}
        >
          <Ionicons 
            name="business-outline" 
            size={18} 
            color={selectedTab === 'buildings' ? COLORS.primary : COLORS.darkGray} 
          />
          <Text 
            style={[
              styles.tabText,
              selectedTab === 'buildings' && styles.activeTabText
            ]}
          >
            Buildings ({buildings.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tab,
            selectedTab === 'costs' && styles.activeTab
          ]}
          onPress={() => setSelectedTab('costs')}
        >
          <Ionicons 
            name="cash-outline" 
            size={18} 
            color={selectedTab === 'costs' ? COLORS.primary : COLORS.darkGray} 
          />
          <Text 
            style={[
              styles.tabText,
              selectedTab === 'costs' && styles.activeTabText
            ]}
          >
            Costs
          </Text>
        </TouchableOpacity>
      </Animated.View>
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Assessment Header */}
        <CustomCard containerStyle={styles.headerCard}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.regionTitle}>{assessment.regionCovered}</Text>
              <Text style={styles.disasterName}>{disaster.name}</Text>
            </View>
            <StatusBadge status={assessment.type} size="medium" />
          </View>
          
          <View style={styles.metaInfo}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={18} color={COLORS.darkGray} />
              <Text style={styles.metaText}>{formatDate(assessment.date)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="business-outline" size={18} color={COLORS.darkGray} />
              <Text style={styles.metaText}>{assessment.buildingCount} Buildings</Text>
            </View>
          </View>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Completion</Text>
              <Text style={styles.progressValue}>{assessment.completionRate}%</Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View 
                style={[
                  styles.progressBar,
                  { width: `${assessment.completionRate}%` }
                ]} 
              />
            </View>
          </View>
        </CustomCard>
        
        {/* Tab Content */}
        {selectedTab === 'summary' && (
          <View style={styles.tabContent}>
            {/* Damage Summary */}
            <CustomCard>
              <Text style={styles.sectionTitle}>Damage Summary</Text>
              
              <View style={styles.chartContainer}>
                <PieChart
                  data={damageData}
                  width={width - 60}
                  height={220}
                  chartConfig={{
                    backgroundColor: COLORS.white,
                    backgroundGradientFrom: COLORS.white,
                    backgroundGradientTo: COLORS.white,
                    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                  }}
                  accessor="population"
                  backgroundColor="transparent"
                  paddingLeft="15"
                  absolute
                />
              </View>
              
              <View style={styles.damageSummaryGrid}>
                {Object.entries(assessment.damageSummary).map(([key, value]) => (
                  <View key={key} style={styles.damageSummaryItem}>
                    <View 
                      style={[
                        styles.damageDot,
                        { 
                          backgroundColor: 
                            key === 'minor' ? COLORS.minorDamage :
                            key === 'moderate' ? COLORS.moderateDamage :
                            key === 'severe' ? COLORS.severeDamage :
                            COLORS.destroyed
                        }
                      ]} 
                    />
                    <Text style={styles.damageType}>
                      {key.charAt(0).toUpperCase() + key.slice(1)}
                    </Text>
                    <Text style={styles.damageCount}>{value} buildings</Text>
                  </View>
                ))}
              </View>
            </CustomCard>
            
            {/* Location */}
            <CustomCard>
              <Text style={styles.sectionTitle}>Location</Text>
              <View style={styles.mapContainer}>
                <MapView
                  style={styles.map}
                  provider={PROVIDER_GOOGLE}
                  initialRegion={{
                    latitude: disaster.location.coordinates.latitude,
                    longitude: disaster.location.coordinates.longitude,
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                  }}
                >
                  <Marker
                    coordinate={{
                      latitude: disaster.location.coordinates.latitude,
                      longitude: disaster.location.coordinates.longitude,
                    }}
                    title={assessment.regionCovered}
                    description={disaster.location.region}
                    pinColor={COLORS.primary}
                  />
                </MapView>
              </View>
              <Text style={styles.locationText}>
                {assessment.regionCovered}, {disaster.location.region}
              </Text>
            </CustomCard>
            
            {/* Cost Summary */}
            <CustomCard>
              <Text style={styles.sectionTitle}>Cost Summary</Text>
              <View style={styles.costSummaryContainer}>
                <Text style={styles.totalCostLabel}>Total Estimated Cost</Text>
                <Text style={styles.totalCostValue}>
                  {formatCurrency(assessment.estimatedCost)}
                </Text>
                <Text style={styles.costPerBuilding}>
                  Avg. {formatCurrency(assessment.estimatedCost / assessment.buildingCount)} per building
                </Text>
              </View>
            </CustomCard>
          </View>
        )}
        
        {selectedTab === 'buildings' && (
          <View style={styles.tabContent}>
            {buildings.length === 0 ? (
              <View style={styles.emptyContent}>
                <Ionicons name="business-outline" size={50} color={COLORS.lightGray} />
                <Text style={styles.emptyText}>No buildings data available</Text>
              </View>
            ) : (
              <>
                {buildings.map((building) => (
                  <CustomCard 
                    key={building.id}
                    onPress={() => handleBuildingPress(building)}
                  >
                    <View style={styles.buildingHeader}>
                      <Text style={styles.buildingAddress}>{building.address}</Text>
                      <StatusBadge status={building.damageLevel} size="small" />
                    </View>
                    
                    <View style={styles.buildingDetails}>
                      <View style={styles.buildingDetailItem}>
                        <Ionicons name="business-outline" size={16} color={COLORS.darkGray} />
                        <Text style={styles.buildingDetailText}>{building.type}, {building.stories} floors</Text>
                      </View>
                      <View style={styles.buildingDetailItem}>
                        <Ionicons name="construct-outline" size={16} color={COLORS.darkGray} />
                        <Text style={styles.buildingDetailText}>{building.constructionType}, {building.constructionYear}</Text>
                      </View>
                      <View style={styles.buildingDetailItem}>
                        <Ionicons name="warning-outline" size={16} color={COLORS.darkGray} />
                        <Text style={styles.buildingDetailText}>{building.damagePercentage}% Damaged</Text>
                      </View>
                      <View style={styles.buildingDetailItem}>
                        <Ionicons name="cash-outline" size={16} color={COLORS.darkGray} />
                        <Text style={styles.buildingDetailText}>
                          {formatCurrency(building.estimatedRepairCost)}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.buildingFooter}>
                      <View style={styles.imageCount}>
                        <Ionicons name="images-outline" size={16} color={COLORS.darkGray} />
                        <Text style={styles.imageCountText}>{building.images.length} images</Text>
                      </View>
                      <TouchableOpacity style={styles.viewDetailsButton}>
                        <Text style={styles.viewDetailsText}>View Details</Text>
                        <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
                      </TouchableOpacity>
                    </View>
                  </CustomCard>
                ))}
              </>
            )}
          </View>
        )}
        
        {selectedTab === 'costs' && (
          <View style={styles.tabContent}>
            {/* Cost Breakdown */}
            <CustomCard>
              <Text style={styles.sectionTitle}>Cost Breakdown</Text>
              <View style={styles.costBreakdownContainer}>
                <View style={styles.totalCostHeader}>
                  <Text style={styles.totalCostLabel}>Total Estimated Cost</Text>
                  <Text style={styles.totalCostValue}>
                    {formatCurrency(assessment.estimatedCost)}
                  </Text>
                </View>
                
                <View style={styles.costBreakdownChart}>
                  <BarChart
                    data={{
                      labels: ['Labor', 'Materials', 'Equipment', 'Other'],
                      datasets: [
                        {
                          data: [
                            costBreakdown.labor,
                            costBreakdown.materials,
                            costBreakdown.equipment,
                            costBreakdown.other
                          ]
                        }
                      ]
                    }}
                    width={width - 60}
                    height={220}
                    yAxisLabel=""
                    yAxisSuffix=""
                    chartConfig={{
                      backgroundColor: COLORS.white,
                      backgroundGradientFrom: COLORS.white,
                      backgroundGradientTo: COLORS.white,
                      decimalPlaces: 0,
                      color: (opacity = 1) => COLORS.primary,
                      labelColor: (opacity = 1) => COLORS.darkGray,
                      style: {
                        borderRadius: 16,
                      },
                      barPercentage: 0.6,
                    }}
                    style={{
                      marginVertical: 8,
                      borderRadius: 16,
                    }}
                  />
                </View>
                
                <View style={styles.costBreakdownItems}>
                  {[
                    { label: 'Labor', value: costBreakdown.labor, icon: 'people-outline' },
                    { label: 'Materials', value: costBreakdown.materials, icon: 'cube-outline' },
                    { label: 'Equipment', value: costBreakdown.equipment, icon: 'construct-outline' },
                    { label: 'Other', value: costBreakdown.other, icon: 'ellipsis-horizontal-outline' }
                  ].map((item, index) => (
                    <View key={index} style={styles.costBreakdownItem}>
                      <View style={styles.costItemLeft}>
                        <View style={styles.costItemIcon}>
                          <Ionicons name={item.icon} size={18} color={COLORS.white} />
                        </View>
                        <Text style={styles.costItemLabel}>{item.label}</Text>
                      </View>
                      <View style={styles.costItemRight}>
                        <Text style={styles.costItemValue}>{formatCurrency(item.value)}</Text>
                        <Text style={styles.costItemPercentage}>
                          {Math.round((item.value / assessment.estimatedCost) * 100)}%
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            </CustomCard>
            
            {/* Cost Per Building Type */}
            <CustomCard>
              <Text style={styles.sectionTitle}>Cost By Building Type</Text>
              <View style={styles.buildingTypeCosts}>
                {/* This would normally come from aggregated data */}
                {[
                  { type: 'Residential', count: 2, cost: 800000 },
                  { type: 'Commercial', count: 1, cost: 620000 }
                ].map((item, index) => (
                  <View key={index} style={styles.buildingTypeCostItem}>
                    <View style={styles.buildingTypeInfo}>
                      <Text style={styles.buildingTypeName}>{item.type}</Text>
                      <Text style={styles.buildingTypeCount}>{item.count} buildings</Text>
                    </View>
                    <Text style={styles.buildingTypeCost}>
                      {formatCurrency(item.cost)}
                    </Text>
                  </View>
                ))}
              </View>
            </CustomCard>
          </View>
        )}
        
        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <CustomButton
            title="Generate Report"
            onPress={() => navigation.navigate('ReportGeneration')}
            containerStyle={styles.actionButton}
            leftIcon={<Ionicons name="document-text-outline" size={20} color={COLORS.white} />}
          />
          <CustomButton
            title="Edit Assessment"
            onPress={() => Alert.alert('Edit', 'Edit functionality would be implemented here')}
            containerStyle={styles.actionButton}
            isPrimary={false}
            leftIcon={<Ionicons name="create-outline" size={20} color={COLORS.primary} />}
          />
        </View>
      </ScrollView>
    </View>
  );
};



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingVertical: SIZES.base,
    paddingHorizontal: SIZES.padding,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
    ...SHADOWS.light,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.base,
    borderRadius: SIZES.radius / 2,
  },
  activeTab: {
    backgroundColor: COLORS.primary + '20', // 20% opacity
  },
  tabText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginLeft: SIZES.base / 2,
  },
  activeTabText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  scrollContent: {
    padding: SIZES.padding,
    paddingBottom: SIZES.padding * 3,
  },
  headerCard: {
    marginBottom: SIZES.padding,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SIZES.base,
  },
  regionTitle: {
    ...FONTS.h3,
    color: COLORS.black,
  },
  disasterName: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  metaInfo: {
    flexDirection: 'row',
    marginBottom: SIZES.padding,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SIZES.padding,
  },
  metaText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginLeft: SIZES.base / 2,
  },
  progressContainer: {
    marginTop: SIZES.base,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.base / 2,
  },
  progressTitle: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  progressValue: {
    ...FONTS.body3,
    color: COLORS.success,
    fontWeight: '600',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: COLORS.lightGray,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.success,
  },
  tabContent: {
    gap: SIZES.padding,
  },
  sectionTitle: {
    ...FONTS.h4,
    color: COLORS.black,
    marginBottom: SIZES.padding,
  },
  chartContainer: {
    alignItems: 'center',
    marginBottom: SIZES.padding,
  },
  damageSummaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  damageSummaryItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.base,
    padding: SIZES.base,
    backgroundColor: COLORS.offWhite,
    borderRadius: SIZES.radius / 2,
  },
  damageDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: SIZES.base / 2,
  },
  damageType: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginRight: SIZES.base / 2,
  },
  damageCount: {
    ...FONTS.body3,
    color: COLORS.black,
    fontWeight: '600',
  },
  mapContainer: {
    height: 180,
    borderRadius: SIZES.radius / 2,
    overflow: 'hidden',
    marginBottom: SIZES.base,
    ...SHADOWS.light,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  locationText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    textAlign: 'center',
  },
  costSummaryContainer: {
    alignItems: 'center',
  },
  totalCostLabel: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginBottom: SIZES.base / 2,
  },
  totalCostValue: {
    ...FONTS.h2,
    color: COLORS.primary,
    marginBottom: SIZES.base / 2,
  },
  costPerBuilding: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  emptyContent: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    ...SHADOWS.light,
  },
  emptyText: {
    ...FONTS.body2,
    color: COLORS.darkGray,
    marginTop: SIZES.base,
  },
  buildingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SIZES.base,
  },
  buildingAddress: {
    ...FONTS.h4,
    color: COLORS.black,
    flex: 1,
    marginRight: SIZES.base,
  },
  buildingDetails: {
    marginBottom: SIZES.base,
  },
  buildingDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.base / 2,
  },
  buildingDetailText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginLeft: SIZES.base / 2,
  },
  buildingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SIZES.base,
    paddingTop: SIZES.base,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  imageCount: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageCountText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginLeft: SIZES.base / 2,
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewDetailsText: {
    ...FONTS.body3,
    color: COLORS.primary,
    fontWeight: '600',
    marginRight: SIZES.base / 2,
  },
  costBreakdownContainer: {
    gap: SIZES.padding,
  },
  totalCostHeader: {
    alignItems: 'center',
    marginBottom: SIZES.base,
  },
  costBreakdownChart: {
    alignItems: 'center',
  },
  costBreakdownItems: {
    gap: SIZES.base,
  },
  costBreakdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SIZES.base,
    backgroundColor: COLORS.offWhite,
    borderRadius: SIZES.radius / 2,
  },
  costItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  costItemIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SIZES.base,
  },
  costItemLabel: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  costItemRight: {
    alignItems: 'flex-end',
  },
  costItemValue: {
    ...FONTS.body2,
    color: COLORS.black,
    fontWeight: '600',
  },
  costItemPercentage: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  buildingTypeCosts: {
    gap: SIZES.base,
  },
  buildingTypeCostItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SIZES.padding,
    backgroundColor: COLORS.offWhite,
    borderRadius: SIZES.radius / 2,
  },
  buildingTypeInfo: {
    flex: 1,
  },
  buildingTypeName: {
    ...FONTS.body2,
    color: COLORS.black,
    marginBottom: SIZES.base / 2,
  },
  buildingTypeCount: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  buildingTypeCost: {
    ...FONTS.h4,
    color: COLORS.primary,
  },
    actionButtons: {
      flexDirection: 'row',
      gap: SIZES.padding,
      marginTop: SIZES.padding,
    },
    actionButton: {
      flex: 1
    }
  });

  export default AssessmentDetailsScreen;