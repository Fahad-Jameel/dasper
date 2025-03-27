// src/screens/dashboard/DashboardScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  RefreshControl,
  Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Components
import Header from '../../components/common/Header';
import CustomCard from '../../components/common/CustomCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorScreen from '../../components/common/ErrorScreen';
import EmptyState from '../../components/common/EmptyState';
import DamageAssessmentCard from '../../components/common/DamageAssessmentCard';

// Constants and Utils
import theme from '../../utils/constants/theme';
const { COLORS, SIZES, FONTS, SHADOWS } = theme;


// Dummy Data (would come from API)
import dummyData from '../../assets/dummy-data/assessment-data.json';

const DashboardScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [disasters, setDisasters] = useState([]);
  const [assessments, setAssessments] = useState([]);
  
  // Animation values
  const fadeAnim = new Animated.Value(0);
  const translateYAnim = new Animated.Value(50);
  
  useEffect(() => {
    fetchData();
    
    // Start entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(translateYAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      })
    ]).start();
  }, []);
  
  const fetchData = async () => {
    try {
      // Simulate API call
      setLoading(true);
      
      // Wait for 1.5 seconds to simulate network request
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Set data from our dummy data file
      setDisasters(dummyData.disasters);
      setAssessments(dummyData.assessments);
      
      setLoading(false);
      setError(null);
    } catch (err) {
      setError('Failed to load dashboard data. Please try again.');
      setLoading(false);
    }
  };
  
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };
  
  // Navigate to disaster details
  const handleDisasterPress = (disaster) => {
    navigation.navigate('DisasterDetails', { disasterId: disaster.id });
  };
  
  // Navigate to assessment details
  const handleAssessmentPress = (assessment) => {
    navigation.navigate('AssessmentDetails', { 
      assessmentId: assessment.id,
      disasterId: assessment.disasterId
    });
  };
  
  // Render disaster card
  const renderDisasterCard = (disaster) => {
    const formattedDate = new Date(disaster.date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
    
    return (
      <CustomCard
        key={disaster.id}
        title={disaster.name}
        subTitle={`${disaster.type} • ${formattedDate}`}
        onPress={() => handleDisasterPress(disaster)}
        headerRight={
          <StatusBadge status={disaster.status} size="small" />
        }
      >
        <View style={styles.disasterCardContent}>
          <View style={styles.disasterInfo}>
            <Ionicons name="location-outline" size={18} color={COLORS.darkGray} />
            <Text style={styles.disasterInfoText}>{disaster.location.region}</Text>
          </View>
          
          <View style={styles.disasterInfo}>
            <Ionicons name="home-outline" size={18} color={COLORS.darkGray} />
            <Text style={styles.disasterInfoText}>
              {disaster.affectedAreas.length} affected areas
            </Text>
          </View>
        </View>
      </CustomCard>
    );
  };
  
  // If loading
  if (loading) {
    return <LoadingScreen message="Loading dashboard data..." />;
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
        title="DASPER Dashboard"
        leftIcon="menu-outline"
        rightIcon="notifications-outline"
        onLeftPress={() => navigation.openDrawer()}
      />
      
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
          />
        }
      >
        {/* Summary Section */}
        <Animated.View 
          style={[
            styles.summaryContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: translateYAnim }]
            }
          ]}
        >
          <Text style={styles.sectionTitle}>Active Disasters</Text>
          
          {disasters.length === 0 ? (
            <EmptyState 
              title="No Active Disasters"
              message="There are no active disasters in the system currently."
              showLottie={false}
              containerStyle={styles.emptyStateContainer}
            />
          ) : (
            <ScrollView 
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.disasterCardsContainer}
            >
              {disasters.map(renderDisasterCard)}
            </ScrollView>
          )}
        </Animated.View>
        
        {/* Assessments Section */}
        <View style={styles.assessmentsContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Assessments</Text>
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => navigation.navigate('ReportGeneration')}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
          
          {assessments.length === 0 ? (
            <EmptyState 
              title="No Assessments"
              message="No assessments have been performed yet."
              buttonTitle="Create Assessment"
              onButtonPress={() => navigation.navigate('FieldCapture')}
              showLottie={false}
              containerStyle={styles.emptyStateContainer}
            />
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
      </ScrollView>
      
      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('FieldCapture')}
      >
        <Ionicons name="add" size={24} color={COLORS.white} />
      </TouchableOpacity>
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
    paddingBottom: SIZES.padding * 2,
  },
  summaryContainer: {
    marginBottom: SIZES.padding,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.base,
  },
  sectionTitle: {
    ...FONTS.h3,
    color: COLORS.black,
    marginBottom: SIZES.base,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    ...FONTS.body3,
    color: COLORS.primary,
  },
  disasterCardsContainer: {
    paddingRight: SIZES.padding,
    gap: SIZES.base,
  },
  disasterCardContent: {
    gap: SIZES.base,
  },
  disasterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.base / 2,
  },
  disasterInfoText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  assessmentsContainer: {
    gap: SIZES.base,
  },
  emptyStateContainer: {
    height: 200,
    padding: SIZES.padding,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    ...SHADOWS.light,
  },
  fab: {
    position: 'absolute',
    bottom: SIZES.padding * 2,
    right: SIZES.padding * 2,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.dark,
  },
});

export default DashboardScreen;