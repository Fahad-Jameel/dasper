// src/screens/reportGeneration/ReportGenerationScreen.js
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Animated,
  Alert,
  FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Components
import Header from '../../components/common/Header';
import CustomCard from '../../components/common/CustomCard';
import CustomButton from '../../components/common/CustomButton';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import ErrorScreen from '../../components/common/ErrorScreen';
import DamageAssessmentCard from '../../components/common/DamageAssessmentCard';

// Constants and Utils
import theme from '../../utils/constants/theme';
const { COLORS, SIZES, FONTS, SHADOWS } = theme;


// Dummy Data
import dummyData from '../../assets/dummy-data/assessment-data.json';

const ReportGenerationScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [disasters, setDisasters] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [selectedDisaster, setSelectedDisaster] = useState(null);
  const [selectedAssessments, setSelectedAssessments] = useState([]);
  const [reportFormat, setReportFormat] = useState('pdf');
  const [reportOptions, setReportOptions] = useState({
    includeCostBreakdown: true,
    includeDamagePhotos: true,
    includeMap: true,
    includeComparison: false
  });
  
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
      // Simulate API call
      setLoading(true);
      
      // Wait for 1.5 seconds to simulate network request
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Set data from our dummy data file
      setDisasters(dummyData.disasters);
      setAssessments(dummyData.assessments);
      
      // Set initial selected disaster
      if (dummyData.disasters.length > 0) {
        setSelectedDisaster(dummyData.disasters[0]);
      }
      
      setLoading(false);
      setError(null);
    } catch (err) {
      setError('Failed to load report data. Please try again.');
      setLoading(false);
    }
  };
  
  const handleDisasterSelect = (disaster) => {
    setSelectedDisaster(disaster);
    // Clear selected assessments when changing disaster
    setSelectedAssessments([]);
  };
  
  const toggleAssessmentSelection = (assessment) => {
    if (isAssessmentSelected(assessment.id)) {
      // Remove from selection
      setSelectedAssessments(
        selectedAssessments.filter(item => item.id !== assessment.id)
      );
    } else {
      // Add to selection
      setSelectedAssessments([...selectedAssessments, assessment]);
    }
  };
  
  const isAssessmentSelected = (assessmentId) => {
    return selectedAssessments.some(item => item.id === assessmentId);
  };
  
  const handleReportFormatChange = (format) => {
    setReportFormat(format);
  };
  
  const toggleReportOption = (option) => {
    setReportOptions({
      ...reportOptions,
      [option]: !reportOptions[option]
    });
  };
  
  const handleGenerateReport = async () => {
    if (selectedAssessments.length === 0) {
      Alert.alert('Error', 'Please select at least one assessment');
      return;
    }
    
    try {
      setGenerating(true);
      
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Show success alert
      setGenerating(false);
      Alert.alert(
        'Report Generated',
        `Your report has been generated in ${reportFormat.toUpperCase()} format.`,
        [
          { 
            text: 'View Report', 
            onPress: () => {
              // This would normally open the report
              Alert.alert('Viewing Report', 'Report viewer would open here');
            }
          },
          { text: 'OK' }
        ]
      );
    } catch (error) {
      setGenerating(false);
      Alert.alert('Error', 'Failed to generate report');
    }
  };
  
  // Filter assessments by selected disaster
  const filteredAssessments = selectedDisaster 
    ? assessments.filter(assessment => assessment.disasterId === selectedDisaster.id)
    : [];
  
  // If loading
  if (loading) {
    return <LoadingScreen message="Loading report data..." />;
  }
  
  // If generating report
  if (generating) {
    return <LoadingScreen message="Generating report..." showLottie={true} />;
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
        title="Report Generation"
        leftIcon="menu-outline"
        onLeftPress={() => navigation.openDrawer()}
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Disaster Selector */}
        <Animated.View 
          style={[
            styles.sectionContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <Text style={styles.sectionTitle}>Select Disaster</Text>
          <ScrollView 
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.disasterList}
          >
            {disasters.map((disaster) => (
              <TouchableOpacity
                key={disaster.id}
                style={[
                  styles.disasterCard,
                  selectedDisaster?.id === disaster.id && styles.selectedDisasterCard
                ]}
                onPress={() => handleDisasterSelect(disaster)}
              >
                <Text 
                  style={[
                    styles.disasterName,
                    selectedDisaster?.id === disaster.id && styles.selectedDisasterName
                  ]}
                >
                  {disaster.name}
                </Text>
                <Text 
                  style={[
                    styles.disasterDetail,
                    selectedDisaster?.id === disaster.id && styles.selectedDisasterDetail
                  ]}
                >
                  {disaster.type}
                </Text>
                <StatusBadge 
                  status={disaster.status}
                  size="small"
                  containerStyle={styles.disasterBadge}
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>
        
        {/* Assessment Selection */}
        {selectedDisaster && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Select Assessments</Text>
              <Text style={styles.selectionCount}>
                {selectedAssessments.length} selected
              </Text>
            </View>
            
            {filteredAssessments.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="document-text-outline" size={50} color={COLORS.lightGray} />
                <Text style={styles.emptyText}>
                  No assessments available for this disaster
                </Text>
              </View>
            ) : (
              filteredAssessments.map((assessment) => (
                <TouchableOpacity
                  key={assessment.id}
                  style={[
                    styles.assessmentItem,
                    isAssessmentSelected(assessment.id) && styles.selectedAssessmentItem
                  ]}
                  onPress={() => toggleAssessmentSelection(assessment)}
                >
                  <View style={styles.assessmentInfo}>
                    <Text style={styles.assessmentTitle}>{assessment.regionCovered}</Text>
                    <Text style={styles.assessmentDetail}>
                      {assessment.buildingCount} Buildings • {assessment.completionRate}% Complete
                    </Text>
                    <Text style={styles.assessmentCost}>
                      Estimated: {assessment.estimatedCost.toLocaleString()} {assessment.currency}
                    </Text>
                  </View>
                  
                  <View style={styles.assessmentRight}>
                    <StatusBadge status={assessment.type} size="small" />
                    <View style={styles.selectionIndicator}>
                      {isAssessmentSelected(assessment.id) && (
                        <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
            
            {filteredAssessments.length > 0 && (
              <TouchableOpacity
                style={styles.selectAllButton}
                onPress={() => {
                  if (selectedAssessments.length === filteredAssessments.length) {
                    // Deselect all
                    setSelectedAssessments([]);
                  } else {
                    // Select all
                    setSelectedAssessments([...filteredAssessments]);
                  }
                }}
              >
                <Text style={styles.selectAllText}>
                  {selectedAssessments.length === filteredAssessments.length 
                    ? 'Deselect All' 
                    : 'Select All'}
                </Text>
                <Ionicons 
                  name={
                    selectedAssessments.length === filteredAssessments.length 
                      ? "close-circle-outline" 
                      : "checkmark-circle-outline"
                  } 
                  size={20} 
                  color={COLORS.primary} 
                />
              </TouchableOpacity>
            )}
          </View>
        )}
        
        {/* Report Options */}
        {selectedAssessments.length > 0 && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Report Options</Text>
            
            <CustomCard>
              {/* Format Options */}
              <View style={styles.optionsGroup}>
                <Text style={styles.optionsLabel}>Report Format:</Text>
                <View style={styles.formatOptions}>
                  {['pdf', 'excel', 'csv'].map((format) => (
                    <TouchableOpacity
                      key={format}
                      style={[
                        styles.formatButton,
                        reportFormat === format && styles.selectedFormatButton
                      ]}
                      onPress={() => handleReportFormatChange(format)}
                    >
                      <Ionicons 
                        name={
                          format === 'pdf' ? 'document-text-outline' : 
                          format === 'excel' ? 'grid-outline' : 
                          'list-outline'
                        } 
                        size={18} 
                        color={reportFormat === format ? COLORS.white : COLORS.darkGray} 
                      />
                      <Text 
                        style={[
                          styles.formatButtonText,
                          reportFormat === format && styles.selectedFormatButtonText
                        ]}
                      >
                        {format.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              
              {/* Content Options */}
              <View style={styles.optionsGroup}>
                <Text style={styles.optionsLabel}>Include in Report:</Text>
                <View style={styles.contentOptions}>
                  {[
                    { key: 'includeCostBreakdown', label: 'Cost Breakdown', icon: 'cash-outline' },
                    { key: 'includeDamagePhotos', label: 'Damage Photos', icon: 'images-outline' },
                    { key: 'includeMap', label: 'Damage Map', icon: 'map-outline' },
                    { key: 'includeComparison', label: 'Before/After Comparison', icon: 'git-compare-outline' }
                  ].map((option) => (
                    <TouchableOpacity
                      key={option.key}
                      style={styles.contentOption}
                      onPress={() => toggleReportOption(option.key)}
                    >
                      <View style={styles.optionLabelContainer}>
                        <Ionicons name={option.icon} size={18} color={COLORS.darkGray} />
                        <Text style={styles.optionLabel}>{option.label}</Text>
                      </View>
                      <View 
                        style={[
                          styles.toggleButton,
                          reportOptions[option.key] && styles.toggleButtonActive
                        ]}
                      >
                        <View 
                          style={[
                            styles.toggleIndicator,
                            reportOptions[option.key] && styles.toggleIndicatorActive
                          ]}
                        />
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </CustomCard>
          </View>
        )}
        
        {/* Generate Report Button */}
        {selectedAssessments.length > 0 && (
          <CustomButton
            title={`Generate ${reportFormat.toUpperCase()} Report`}
            onPress={handleGenerateReport}
            containerStyle={styles.generateButton}
            leftIcon={
              <Ionicons 
                name={
                  reportFormat === 'pdf' ? 'document-text-outline' : 
                  reportFormat === 'excel' ? 'grid-outline' : 
                  'list-outline'
                } 
                size={20} 
                color={COLORS.white} 
              />
            }
          />
        )}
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
  sectionContainer: {
    marginBottom: SIZES.padding * 1.5,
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
  selectionCount: {
    ...FONTS.body3,
    color: COLORS.primary,
    fontWeight: '600',
  },
  disasterList: {
    paddingVertical: SIZES.base,
  },
  disasterCard: {
    width: 160,
    padding: SIZES.padding,
    marginRight: SIZES.base,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    ...SHADOWS.light,
  },
  selectedDisasterCard: {
    backgroundColor: COLORS.primary,
  },
  disasterName: {
    ...FONTS.h4,
    color: COLORS.black,
    marginBottom: SIZES.base / 2,
  },
  selectedDisasterName: {
    color: COLORS.white,
  },
  disasterDetail: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginBottom: SIZES.base,
  },
  selectedDisasterDetail: {
    color: COLORS.white,
  },
  disasterBadge: {
    alignSelf: 'flex-start',
  },
  emptyContainer: {
    height: 150,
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
  assessmentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    marginBottom: SIZES.base,
    ...SHADOWS.light,
  },
  selectedAssessmentItem: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  assessmentInfo: {
    flex: 1,
  },
  assessmentTitle: {
    ...FONTS.h4,
    color: COLORS.black,
    marginBottom: SIZES.base / 2,
  },
  assessmentDetail: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginBottom: SIZES.base / 2,
  },
  assessmentCost: {
    ...FONTS.body3,
    color: COLORS.primary,
    fontWeight: '600',
  },
  assessmentRight: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  selectionIndicator: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SIZES.base,
  },
  selectAllText: {
    ...FONTS.body3,
    color: COLORS.primary,
    fontWeight: '600',
    marginRight: SIZES.base / 2,
  },
  optionsGroup: {
    marginBottom: SIZES.padding,
  },
  optionsLabel: {
    ...FONTS.h4,
    color: COLORS.black,
    marginBottom: SIZES.base,
  },
  formatOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  formatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.base,
    paddingHorizontal: SIZES.padding,
    backgroundColor: COLORS.lightGray,
    borderRadius: SIZES.radius / 2,
    flex: 1,
    marginHorizontal: SIZES.base / 2,
  },
  selectedFormatButton: {
    backgroundColor: COLORS.primary,
  },
  formatButtonText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    fontWeight: '600',
    marginLeft: SIZES.base / 2,
  },
  selectedFormatButtonText: {
    color: COLORS.white,
  },
  contentOptions: {
    gap: SIZES.base,
  },
  contentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SIZES.base,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  optionLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionLabel: {
    ...FONTS.body2,
    color: COLORS.darkGray,
    marginLeft: SIZES.base,
  },
  toggleButton: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.lightGray,
    padding: 2,
  },
  toggleButtonActive: {
    backgroundColor: COLORS.primary + '40', // 40% opacity
  },
  toggleIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.gray,
  },
  toggleIndicatorActive: {
    backgroundColor: COLORS.primary,
    transform: [{ translateX: 22 }],
  },
  generateButton: {
    marginTop: SIZES.padding,
  },
});

export default ReportGenerationScreen;