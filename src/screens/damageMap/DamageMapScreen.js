// src/screens/damageMap/DamageMapScreen.js
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  TouchableOpacity,
  Animated,
  Platform
} from 'react-native';
import MapView, { Marker, Callout, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

// Components
import Header from '../../components/common/Header';
import CustomCard from '../../components/common/CustomCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorScreen from '../../components/common/ErrorScreen';

// Constants and Utils
import { COLORS, SIZES, FONTS, SHADOWS } from '../../utils/constants/theme';

// Dummy Data
import dummyData from '../../assets/dummy-data/assessment-data.json';

const { width } = Dimensions.get('window');
const bottomSheetHeight = 200;
const DamageMapScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [disasters, setDisasters] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [selectedDisaster, setSelectedDisaster] = useState(null);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  
  // References
  const mapRef = useRef(null);
  const bottomSheetAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    fetchData();
  }, []);
  
  const fetchData = async () => {
    try {
      // Simulate API call
      setLoading(true);
      
      // Wait for 1.5 seconds to simulate network request
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Set data from our dummy data file
      setDisasters(dummyData.disasters);
      setBuildings(dummyData.buildings);
      
      // Set initial selected disaster
      if (dummyData.disasters.length > 0) {
        setSelectedDisaster(dummyData.disasters[0]);
      }
      
      setLoading(false);
      setError(null);
    } catch (err) {
      setError('Failed to load map data. Please try again.');
      setLoading(false);
    }
  };
  
  // Show/hide bottom sheet
  const toggleBottomSheet = (show, building = null) => {
    setSelectedBuilding(building);
    
    Animated.timing(bottomSheetAnim, {
      toValue: show ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };
  
  // Calculate marker color based on damage level
  const getMarkerColor = (damageLevel) => {
    switch(damageLevel.toLowerCase()) {
      case 'minor':
        return COLORS.minorDamage;
      case 'moderate':
        return COLORS.moderateDamage;
      case 'severe':
        return COLORS.severeDamage;
      case 'destroyed':
        return COLORS.destroyed;
      default:
        return COLORS.gray;
    }
  };
  
  // Focus map on selected disaster region
  const focusOnDisaster = (disaster) => {
    setSelectedDisaster(disaster);
    
    if (mapRef.current && disaster?.location?.coordinates) {
      mapRef.current.animateToRegion({
        latitude: disaster.location.coordinates.latitude,
        longitude: disaster.location.coordinates.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }, 1000);
    }
  };
  
  // Navigate to building details
  const viewBuildingDetails = (building) => {
    navigation.navigate('BuildingDetails', { buildingId: building.id });
  };
  
  // Bottom sheet transform
  
  const bottomSheetTranslateY = bottomSheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [bottomSheetHeight, 0],
  });
  
  // If loading
  if (loading) {
    return <LoadingScreen message="Loading map data..." />;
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
        title="Damage Map"
        leftIcon="menu-outline"
        rightIcon="options-outline"
        onLeftPress={() => navigation.openDrawer()}
      />
      
      {/* Map View */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: selectedDisaster?.location?.coordinates?.latitude || 33.7044,
          longitude: selectedDisaster?.location?.coordinates?.longitude || 73.1889,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        onPress={() => toggleBottomSheet(false)}
      >
        {/* Building Markers */}
        {buildings.map((building) => (
          <Marker
            key={building.id}
            coordinate={{
              latitude: 33.7044 + (Math.random() - 0.5) * 0.02, // Simulated coordinates
              longitude: 73.1889 + (Math.random() - 0.5) * 0.02, // Simulated coordinates
            }}
            pinColor={getMarkerColor(building.damageLevel)}
            onPress={() => toggleBottomSheet(true, building)}
          >
            <Callout tooltip>
              <View style={styles.calloutContainer}>
                <Text style={styles.calloutTitle}>
                  Building: {building.address.split(',')[0]}
                </Text>
                <View style={styles.calloutInfo}>
                  <StatusBadge 
                    status={building.damageLevel} 
                    size="small" 
                  />
                </View>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
      
      {/* Disaster Selector */}
      <View style={styles.disasterSelectorContainer}>
        <Text style={styles.selectorLabel}>Select Disaster:</Text>
        <View style={styles.disasterList}>
          {disasters.map((disaster) => (
            <TouchableOpacity
              key={disaster.id}
              style={[
                styles.disasterItem,
                selectedDisaster?.id === disaster.id && styles.selectedDisasterItem
              ]}
              onPress={() => focusOnDisaster(disaster)}
            >
              <Text 
                style={[
                  styles.disasterName,
                  selectedDisaster?.id === disaster.id && styles.selectedDisasterName
                ]}
                numberOfLines={1}
              >
                {disaster.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      
      {/* Legend */}
      <View style={styles.legendContainer}>
        <Text style={styles.legendTitle}>Damage Severity:</Text>
        <View style={styles.legendItems}>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: COLORS.minorDamage }]} />
            <Text style={styles.legendText}>Minor</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: COLORS.moderateDamage }]} />
            <Text style={styles.legendText}>Moderate</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: COLORS.severeDamage }]} />
            <Text style={styles.legendText}>Severe</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: COLORS.destroyed }]} />
            <Text style={styles.legendText}>Destroyed</Text>
          </View>
        </View>
      </View>
      
      {/* Building Details Bottom Sheet */}
      <Animated.View 
        style={[
          styles.bottomSheet,
          {
            transform: [{ translateY: bottomSheetTranslateY }],
          }
        ]}
      >
        {selectedBuilding && (
          <>
            <View style={styles.bottomSheetHandle} />
            <Text style={styles.bottomSheetTitle}>Building Details</Text>
            
            <View style={styles.buildingDetailsContainer}>
              <View style={styles.buildingInfo}>
                <Text style={styles.buildingAddress}>{selectedBuilding.address}</Text>
                <StatusBadge 
                  status={selectedBuilding.damageLevel} 
                  size="small" 
                />
              </View>
              
              <View style={styles.buildingStats}>
                <View style={styles.stat}>
                  <Text style={styles.statLabel}>Type</Text>
                  <Text style={styles.statValue}>{selectedBuilding.type}</Text>
                </View>
                <View style={styles.stat}>
                  <Text style={styles.statLabel}>Damage</Text>
                  <Text style={styles.statValue}>{selectedBuilding.damagePercentage}%</Text>
                </View>
                <View style={styles.stat}>
                  <Text style={styles.statLabel}>Est. Cost</Text>
                  <Text style={styles.statValue}>
                    {selectedBuilding.estimatedRepairCost.toLocaleString()} {selectedBuilding.currency}
                  </Text>
                </View>
              </View>
              
              <TouchableOpacity 
                style={styles.viewDetailsButton}
                onPress={() => viewBuildingDetails(selectedBuilding)}
              >
                <Text style={styles.viewDetailsText}>View Full Details</Text>
                <Ionicons name="chevron-forward" size={16} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          </>
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  map: {
    flex: 1,
  },
  disasterSelectorContainer: {
    position: 'absolute',
    top: 70,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    padding: SIZES.base,
    ...SHADOWS.medium,
  },
  selectorLabel: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginBottom: SIZES.base / 2,
  },
  disasterList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SIZES.base,
  },
  disasterItem: {
    paddingHorizontal: SIZES.base,
    paddingVertical: SIZES.base / 2,
    backgroundColor: COLORS.lightGray,
    borderRadius: SIZES.radius / 2,
  },
  selectedDisasterItem: {
    backgroundColor: COLORS.primary,
  },
  disasterName: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  selectedDisasterName: {
    color: COLORS.white,
  },
  legendContainer: {
    position: 'absolute',
    bottom: 220, // Position above the bottom sheet
    right: SIZES.padding,
    backgroundColor: COLORS.white,
    padding: SIZES.base,
    borderRadius: SIZES.radius,
    ...SHADOWS.medium,
  },
  legendTitle: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginBottom: SIZES.base / 2,
  },
  legendItems: {
    gap: SIZES.base / 2,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.base / 2,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  calloutContainer: {
    width: 160,
    padding: SIZES.base,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius / 2,
    ...SHADOWS.light,
  },
  calloutTitle: {
    ...FONTS.body3,
    fontWeight: '600',
    marginBottom: SIZES.base / 2,
  },
  calloutInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: bottomSheetHeight,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SIZES.padding,
    ...SHADOWS.dark,
  },
  bottomSheetHandle: {
    width: 40,
    height: 5,
    backgroundColor: COLORS.lightGray,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: SIZES.base,
  },
  bottomSheetTitle: {
    ...FONTS.h4,
    marginBottom: SIZES.base,
  },
  buildingDetailsContainer: {
    flex: 1,
  },
  buildingInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SIZES.base,
  },
  buildingAddress: {
    ...FONTS.body2,
    flex: 1,
    marginRight: SIZES.base,
  },
  buildingStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SIZES.padding,
  },
  stat: {
    alignItems: 'center',
  },
  statLabel: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  statValue: {
    ...FONTS.h4,
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: SIZES.base,
    paddingHorizontal: SIZES.padding,
    borderRadius: SIZES.radius,
  },
  viewDetailsText: {
    ...FONTS.body3,
    color: COLORS.white,
    fontWeight: '600',
    marginRight: SIZES.base / 2,
  },
});

export default DamageMapScreen;