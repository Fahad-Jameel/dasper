// src/screens/dashboard/DisasterDetailsScreen.js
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
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

// Components
import Header from '../../components/common/Header';
import CustomCard from '../../components/common/CustomCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorScreen from '../../components/common/ErrorScreen';
import CustomButton from '../../components/common/CustomButton';
import DamageAssessmentCard from '../../components/common/DamageAssessmentCard';

// Constants and Utils
import theme from '../../utils/constants/theme';
const { COLORS, SIZES, FONTS, SHADOWS } = theme;


// Dummy Data
import dummyData from '../../assets/dummy-data/assessment-data.json';

const { width } = Dimensions.get('window');

const DisasterDetailsScreen = ({ route, navigation }) => {
  const { disasterId } = route.params;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [disaster, setDisaster] = useState(null);
  const [assessments, setAssessments] = useState([]);
  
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
      
      // Find disaster details from dummy data
      const disasterData = dummyData.disasters.find(d => d.id === disasterId);
      if (!disasterData) {
        throw new Error('Disaster not found');
      }
      
      // Find related assessments
      const disasterAssessments = dummyData.assessments.filter(
        a => a.disasterId === disasterId
      );
      
      setDisaster(disasterData);
      setAssessments(disasterAssessments);
      setLoading(false);
      setError(null);
    } catch (err) {
      setError('Failed to load disaster details. Please try again.');
      setLoading(false);
    }
  };
  
  // Calculate total statistics from assessments
  const calculateTotalStats = () => {
    if (!assessments.length) return { buildings: 0, cost: 0, damage: {} };
    
    const totalBuildings = assessments.reduce(
      (sum, assessment) => sum + assessment.buildingCount, 0
    );
    
    const totalCost = assessments.reduce(
      (sum, assessment) => sum + assessment.estimatedCost, 0
    );
    
    // Aggregate damage summary
    const totalDamage = {
      minor: assessments.reduce(
        (sum, assessment) => sum + (assessment.damageSummary.minor || 0), 0
      ),
      moderate: assessments.reduce(
        (sum, assessment) => sum + (assessment.damageSummary.moderate || 0), 0
      ),
      severe: assessments.reduce(
        (sum, assessment) => sum + (assessment.damageSummary.severe || 0), 0
      ),
      destroyed: assessments.reduce(
        (sum, assessment) => sum + (assessment.damageSummary.destroyed || 0), 0
      )
    };
    
    return { buildings: totalBuildings, cost: totalCost, damage: totalDamage };
  };
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  // Navigate to assessment details
  const handleAssessmentPress = (assessment) => {
    navigation.navigate('AssessmentDetails', { 
      assessmentId: assessment.id,
      disasterId: assessment.disasterId
    });
  };
  
  // Calculate total stats
  const totalStats = calculateTotalStats();
  
  // If loading
  if (loading) {
    return <LoadingScreen message="Loading disaster details..." />;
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
  
  return (
    <View style={styles.container}>
      <Header
        title="Disaster Details"
        leftIcon="arrow-back-outline"
        rightIcon="share-outline"
        onLeftPress={() => navigation.goBack()}
        onRightPress={() => Alert.alert('Share', 'Sharing functionality would be implemented here')}
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Disaster Header */}
        <Animated.View 
          style={[
            styles.disasterHeader,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.disasterHeaderContent}>
            <Text style={styles.disasterName}>{disaster.name}</Text>
            <View style={styles.disasterMeta}>
              <Text style={styles.disasterType}>{disaster.type}</Text>
              <StatusBadge status={disaster.status} size="medium" />
            </View>
            <Text style={styles.disasterDate}>
              Occurred on {formatDate(disaster.date)}
            </Text>
          </View>
        </Animated.View>
        
        {/* Map View */}
        <CustomCard containerStyle={styles.mapCard}>
          <Text style={styles.sectionTitle}>Affected Area</Text>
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
                title={disaster.name}
                description={disaster.location.region}
                pinColor={COLORS.primary}
              />
            </MapView>
            <View style={styles.mapOverlay}>
              <Text style={styles.mapRegion}>{disaster.location.region}</Text>
            </View>
          </View>
        </CustomCard>
        
        {/* Statistics Summary */}
        <CustomCard>
          <Text style={styles.sectionTitle}>Damage Summary</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="home-outline" size={24} color={COLORS.primary} />
              <Text style={styles.statValue}>{totalStats.buildings}</Text>
              <Text style={styles.statLabel}>Buildings</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="cash-outline" size={24} color={COLORS.primary} />
              <Text style={styles.statValue}>
                {totalStats.cost.toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>Est. Cost (PKR)</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="location-outline" size={24} color={COLORS.primary} />
              <Text style={styles.statValue}>{disaster.affectedAreas.length}</Text>
              <Text style={styles.statLabel}>Areas</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="analytics-outline" size={24} color={COLORS.primary} />
              <Text style={styles.statValue}>{assessments.length}</Text>
              <Text style={styles.statLabel}>Assessments</Text>
            </View>
          </View>
          
          {/* Damage Distribution */}
          <View style={styles.damageDistribution}>
            <Text style={styles.distributionTitle}>Damage Distribution</Text>
            <View style={styles.distributionBar}>
              {[
                { type: 'minor', color: COLORS.minorDamage, count: totalStats.damage.minor || 0 },
                { type: 'moderate', color: COLORS.moderateDamage, count: totalStats.damage.moderate || 0 },
                { type: 'severe', color: COLORS.severeDamage, count: totalStats.damage.severe || 0 },
                { type: 'destroyed', color: COLORS.destroyed, count: totalStats.damage.destroyed || 0 }
              ].map((item, index) => {
                const totalDamaged = 
                  (totalStats.damage.minor || 0) + 
                  (totalStats.damage.moderate || 0) + 
                  (totalStats.damage.severe || 0) + 
                  (totalStats.damage.destroyed || 0);
                
                const percentage = totalDamaged > 0 
                  ? (item.count / totalDamaged) * 100 
                  : 0;
                
                return (
                  <View 
                    key={index}
                    style={[
                      styles.distributionSegment,
                      { 
                        backgroundColor: item.color,
                        flex: percentage > 0 ? percentage : 0.1 // Ensure small values are visible
                      }
                    ]}
                  />
                );
              })}
            </View>
            
            <View style={styles.damageLabels}>
              {[
                { label: 'Minor', count: totalStats.damage.minor || 0, color: COLORS.minorDamage },
                { label: 'Moderate', count: totalStats.damage.moderate || 0, color: COLORS.moderateDamage },
                { label: 'Severe', count: totalStats.damage.severe || 0, color: COLORS.severeDamage },
                { label: 'Destroyed', count: totalStats.damage.destroyed || 0, color: COLORS.destroyed }
              ].map((item, index) => (
                <View key={index} style={styles.damageLabel}>
                  <View style={[styles.labelIndicator, { backgroundColor: item.color }]} />
                  <Text style={styles.labelText}>
                    {item.label}: {item.count}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </CustomCard>
        
        {/* Affected Areas */}
        <CustomCard>
          <Text style={styles.sectionTitle}>Affected Areas</Text>
          <View style={styles.areaList}>
            {disaster.affectedAreas.map((area, index) => (
              <View key={index} style={styles.areaItem}>
                <Ionicons name="location-outline" size={18} color={COLORS.darkGray} />
                <Text style={styles.areaName}>{area}</Text>
              </View>
            ))}
          </View>
        </CustomCard>
        
        {/* Assessments */}
        <View style={styles.assessmentsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Assessments</Text>
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => navigation.navigate('ReportGeneration')}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
          
          {assessments.length === 0 ? (
            <View style={styles.emptyAssessments}>
              <Ionicons name="clipboard-outline" size={40} color={COLORS.lightGray} />
              <Text style={styles.emptyText}>No assessments available</Text>
              <CustomButton
                title="Create Assessment"
                onPress={() => navigation.navigate('FieldCapture')}
                containerStyle={styles.createButton}
              />
            </View>
          ) : (
            assessments.map((assessment) => (
              <DamageAssessmentCard
                key={assessment.id}
                assessment={assessment}
                onPress={() => handleAssessmentPress(assessment)}
                onViewDetails={() => handleAssessmentPress(assessment)}
              />
            ))
          )}
        </View>
        
        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <CustomButton
            title="Generate Report"
            onPress={() => navigation.navigate('ReportGeneration')}
            containerStyle={styles.actionButton}
            leftIcon={<Ionicons name="document-text-outline" size={20} color={COLORS.white} />}
          />
          <CustomButton
            title="View Damage Map"
            onPress={() => navigation.navigate('DamageMap')}
            containerStyle={styles.actionButton}
            leftIcon={<Ionicons name="map-outline" size={20} color={COLORS.white} />}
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
  scrollContent: {
    padding: SIZES.padding,
    paddingBottom: SIZES.padding * 3,
  },
  disasterHeader: {
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
    marginBottom: SIZES.padding,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  disasterHeaderContent: {
    padding: SIZES.padding,
  },
  disasterName: {
    ...FONTS.h2,
    color: COLORS.white,
    marginBottom: SIZES.base / 2,
  },
  disasterMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.base,
  },
  disasterType: {
    ...FONTS.body2,
    color: COLORS.white,
    opacity: 0.9,
  },
  disasterDate: {
    ...FONTS.body3,
    color: COLORS.white,
    opacity: 0.8,
  },
  mapCard: {
    marginBottom: SIZES.padding,
  },
  sectionTitle: {
    ...FONTS.h4,
    color: COLORS.black,
    marginBottom: SIZES.base,
  },
  mapContainer: {
    height: 200,
    borderRadius: SIZES.radius / 2,
    overflow: 'hidden',
    ...SHADOWS.light,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  mapOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: SIZES.base,
  },
  mapRegion: {
    ...FONTS.body3,
    color: COLORS.white,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SIZES.padding,
  },
  statCard: {
    width: '48%',
    backgroundColor: COLORS.offWhite,
    borderRadius: SIZES.radius / 2,
    padding: SIZES.padding,
    alignItems: 'center',
    marginBottom: SIZES.base,
  },
  statValue: {
    ...FONTS.h3,
    color: COLORS.black,
    marginVertical: SIZES.base / 2,
  },
  statLabel: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  damageDistribution: {
    marginTop: SIZES.base,
  },
  distributionTitle: {
    ...FONTS.h5,
    color: COLORS.black,
    marginBottom: SIZES.base,
  },
  distributionBar: {
    height: 20,
    flexDirection: 'row',
    borderRadius: SIZES.radius / 2,
    overflow: 'hidden',
    marginBottom: SIZES.base,
  },
  distributionSegment: {
    height: '100%',
  },
  damageLabels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  damageLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SIZES.base,
    marginBottom: SIZES.base / 2,
  },
  labelIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 4,
  },
  labelText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  areaList: {
    gap: SIZES.base,
  },
  areaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SIZES.base,
    backgroundColor: COLORS.offWhite,
    borderRadius: SIZES.radius / 2,
  },
  areaName: {
    ...FONTS.body3,
    color: COLORS.black,
    marginLeft: SIZES.base / 2,
  },
  assessmentsSection: {
    marginTop: SIZES.padding,
    gap: SIZES.base,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    ...FONTS.body3,
    color: COLORS.primary,
  },
  emptyAssessments: {
    height: 200,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.light,
  },
  emptyText: {
    ...FONTS.body2,
    color: COLORS.darkGray,
    marginVertical: SIZES.base,
  },
  createButton: {
    marginTop: SIZES.base,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SIZES.padding,
    gap: SIZES.base,
  },
  actionButton: {
    flex: 1,
  },
});

export default DisasterDetailsScreen;