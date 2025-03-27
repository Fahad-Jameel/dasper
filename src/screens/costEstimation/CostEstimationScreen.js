// src/screens/costEstimation/CostEstimationScreen.js
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  Alert,
  Animated,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PieChart, BarChart } from 'react-native-chart-kit';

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

const CostEstimationScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [costBreakdown, setCostBreakdown] = useState(null);
  const [laborCost, setLaborCost] = useState('0');
  const [materialCost, setMaterialCost] = useState('0');
  const [equipmentCost, setEquipmentCost] = useState('0');
  const [otherCost, setOtherCost] = useState('0');
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  
  useEffect(() => {
    fetchData();
    
    // Entrance animation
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
      setAssessments(dummyData.assessments);
      
      // Select first assessment by default
      if (dummyData.assessments.length > 0) {
        setSelectedAssessment(dummyData.assessments[0]);
        generateCostBreakdown(dummyData.assessments[0]);
      }
      
      setLoading(false);
      setError(null);
    } catch (err) {
      setError('Failed to load cost estimation data. Please try again.');
      setLoading(false);
    }
  };
  
  const generateCostBreakdown = async (assessment) => {
    try {
      setCalculating(true);
      
      // Simulate calculation time
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Generate random cost breakdown based on total cost
      const total = assessment.estimatedCost;
      const labor = Math.round(total * 0.4); // 40% labor
      const materials = Math.round(total * 0.3); // 30% materials
      const equipment = Math.round(total * 0.2); // 20% equipment
      const other = Math.round(total * 0.1); // 10% other
      
      // Set cost inputs
      setLaborCost(labor.toString());
      setMaterialCost(materials.toString());
      setEquipmentCost(equipment.toString());
      setOtherCost(other.toString());
      
      // Generate detailed breakdown by damage type
      const breakdown = {
        labor,
        materials,
        equipment,
        other,
        byDamageType: [
          {
            name: 'Minor',
            value: Math.round(total * (assessment.damageSummary.minor / assessment.buildingCount)),
            color: COLORS.minorDamage,
            count: assessment.damageSummary.minor
          },
          {
            name: 'Moderate',
            value: Math.round(total * (assessment.damageSummary.moderate / assessment.buildingCount)),
            color: COLORS.moderateDamage,
            count: assessment.damageSummary.moderate
          },
          {
            name: 'Severe',
            value: Math.round(total * (assessment.damageSummary.severe / assessment.buildingCount)),
            color: COLORS.severeDamage,
            count: assessment.damageSummary.severe
          },
          {
            name: 'Destroyed',
            value: Math.round(total * (assessment.damageSummary.destroyed / assessment.buildingCount)),
            color: COLORS.destroyed,
            count: assessment.damageSummary.destroyed
          }
        ]
      };
      
      setCostBreakdown(breakdown);
      setCalculating(false);
    } catch (error) {
      setCalculating(false);
      Alert.alert('Error', 'Failed to generate cost breakdown');
    }
  };
  
  const handleSelectAssessment = (assessment) => {
    setSelectedAssessment(assessment);
    generateCostBreakdown(assessment);
  };
  
  const recalculateTotal = () => {
    // Parse costs, defaulting to 0 if invalid
    const labor = parseInt(laborCost) || 0;
    const materials = parseInt(materialCost) || 0;
    const equipment = parseInt(equipmentCost) || 0;
    const other = parseInt(otherCost) || 0;
    
    return labor + materials + equipment + other;
  };
  
  const handleUpdateCost = () => {
    const newTotal = recalculateTotal();
    
    // Update assessment and cost breakdown
    if (selectedAssessment) {
      // Create updated assessment
      const updatedAssessment = {
        ...selectedAssessment,
        estimatedCost: newTotal
      };
      
      // Update assessments list
      const updatedAssessments = assessments.map(assessment => 
        assessment.id === updatedAssessment.id ? updatedAssessment : assessment
      );
      
      setAssessments(updatedAssessments);
      setSelectedAssessment(updatedAssessment);
      
      // Update cost breakdown
      const updatedBreakdown = { ...costBreakdown };
      if (updatedBreakdown) {
        updatedBreakdown.labor = parseInt(laborCost) || 0;
        updatedBreakdown.materials = parseInt(materialCost) || 0;
        updatedBreakdown.equipment = parseInt(equipmentCost) || 0;
        updatedBreakdown.other = parseInt(otherCost) || 0;
        
        setCostBreakdown(updatedBreakdown);
      }
      
      // Show success message
      Alert.alert('Success', 'Cost estimation updated successfully!');
    }
  };
  
  const formatCurrency = (value) => {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };
  
  // If loading
  if (loading) {
    return <LoadingScreen message="Loading cost estimation data..." />;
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
  
  // Calculate total cost
  const totalCost = recalculateTotal();
  
  return (
    <View style={styles.container}>
      <Header
        title="Cost Estimation"
        leftIcon="menu-outline"
        rightIcon="options-outline"
        onLeftPress={() => navigation.openDrawer()}
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Assessment Selector */}
        <Animated.View 
          style={[
            styles.selectorContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <Text style={styles.sectionTitle}>Select Assessment</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.assessmentList}
          >
            {assessments.map((assessment) => (
              <TouchableOpacity
                key={assessment.id}
                style={[
                  styles.assessmentCard,
                  selectedAssessment?.id === assessment.id && styles.selectedAssessmentCard
                ]}
                onPress={() => handleSelectAssessment(assessment)}
              >
                <Text 
                  style={[
                    styles.assessmentTitle,
                    selectedAssessment?.id === assessment.id && styles.selectedAssessmentTitle
                  ]}
                >
                  {assessment.regionCovered}
                </Text>
                <Text 
                  style={[
                    styles.assessmentDetail,
                    selectedAssessment?.id === assessment.id && styles.selectedAssessmentDetail
                  ]}
                >
                  {assessment.buildingCount} Buildings
                </Text>
                <Text 
                  style={[
                    styles.assessmentCost,
                    selectedAssessment?.id === assessment.id && styles.selectedAssessmentCost
                  ]}
                >
                  {formatCurrency(assessment.estimatedCost)} {assessment.currency}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>
        
        {/* Cost Breakdown */}
        {selectedAssessment && (
          <View style={styles.costBreakdownContainer}>
            <Text style={styles.sectionTitle}>Cost Breakdown</Text>
            
            {calculating ? (
              <View style={styles.calculatingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.calculatingText}>Generating cost breakdown...</Text>
              </View>
            ) : (
              <>
                {/* Summary Card */}
                <CustomCard
                  title="Cost Summary"
                  subTitle={`${selectedAssessment.regionCovered} Assessment`}
                >
                  <View style={styles.summaryContent}>
                    <View style={styles.totalCostContainer}>
                      <Text style={styles.totalCostLabel}>Total Estimated Cost</Text>
                      <Text style={styles.totalCostValue}>
                        {formatCurrency(totalCost)} {selectedAssessment.currency}
                      </Text>
                    </View>
                    
                    <View style={styles.progressContainer}>
                      <View style={styles.progressBackground}>
                        <View 
                          style={[
                            styles.progressFill,
                            { width: `${selectedAssessment.completionRate}%` }
                          ]}
                        />
                      </View>
                      <Text style={styles.progressText}>
                        {selectedAssessment.completionRate}% Complete
                      </Text>
                    </View>
                  </View>
                </CustomCard>
                
                {/* Cost Inputs */}
                <CustomCard title="Cost Components">
                  <View style={styles.costInputsContainer}>
                    <View style={styles.costInputRow}>
                      <Text style={styles.costInputLabel}>Labor Cost:</Text>
                      <View style={styles.costInputWrapper}>
                        <TextInput
                          style={styles.costInput}
                          value={laborCost}
                          onChangeText={setLaborCost}
                          keyboardType="numeric"
                        />
                        <Text style={styles.costInputCurrency}>
                          {selectedAssessment.currency}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.costInputRow}>
                      <Text style={styles.costInputLabel}>Material Cost:</Text>
                      <View style={styles.costInputWrapper}>
                        <TextInput
                          style={styles.costInput}
                          value={materialCost}
                          onChangeText={setMaterialCost}
                          keyboardType="numeric"
                        />
                        <Text style={styles.costInputCurrency}>
                          {selectedAssessment.currency}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.costInputRow}>
                      <Text style={styles.costInputLabel}>Equipment Cost:</Text>
                      <View style={styles.costInputWrapper}>
                        <TextInput
                          style={styles.costInput}
                          value={equipmentCost}
                          onChangeText={setEquipmentCost}
                          keyboardType="numeric"
                        />
                        <Text style={styles.costInputCurrency}>
                          {selectedAssessment.currency}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.costInputRow}>
                      <Text style={styles.costInputLabel}>Other Cost:</Text>
                      <View style={styles.costInputWrapper}>
                        <TextInput
                          style={styles.costInput}
                          value={otherCost}
                          onChangeText={setOtherCost}
                          keyboardType="numeric"
                        />
                        <Text style={styles.costInputCurrency}>
                          {selectedAssessment.currency}
                        </Text>
                      </View>
                    </View>
                    
                    <CustomButton
                      title="Update Cost Estimate"
                      onPress={handleUpdateCost}
                      containerStyle={styles.updateButton}
                    />
                  </View>
                </CustomCard>
                
                {/* Cost Distribution */}
                {costBreakdown && (
                  <CustomCard title="Cost Distribution by Damage Type">
                    <View style={styles.chartContainer}>
                      {/* Pie Chart */}
                      <PieChart
                        data={costBreakdown.byDamageType.map(item => ({
                          name: item.name,
                          population: item.value,
                          color: item.color,
                          legendFontColor: COLORS.darkGray,
                          legendFontSize: 12,
                        }))}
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
                      
                      {/* Legend */}
                      <View style={styles.legendContainer}>
                        {costBreakdown.byDamageType.map((item, index) => (
                          <View key={index} style={styles.legendItem}>
                            <View 
                              style={[
                                styles.legendColor,
                                { backgroundColor: item.color }
                              ]} 
                            />
                            <View style={styles.legendInfo}>
                              <Text style={styles.legendText}>
                                {item.name} ({item.count} buildings)
                              </Text>
                              <Text style={styles.legendValue}>
                                {formatCurrency(item.value)} {selectedAssessment.currency}
                              </Text>
                            </View>
                          </View>
                        ))}
                      </View>
                    </View>
                  </CustomCard>
                )}
                
                {/* Component Distribution */}
                {costBreakdown && (
                  <CustomCard title="Cost Component Distribution">
                    <View style={styles.barChartContainer}>
                      <BarChart
                        data={{
                          labels: ['Labor', 'Materials', 'Equipment', 'Other'],
                          datasets: [
                            {
                              data: [
                                parseInt(laborCost) || 0,
                                parseInt(materialCost) || 0,
                                parseInt(equipmentCost) || 0,
                                parseInt(otherCost) || 0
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
                      
                      {/* Component Percentages */}
                      <View style={styles.percentagesContainer}>
                        {[
                          { label: 'Labor', value: parseInt(laborCost) || 0 },
                          { label: 'Materials', value: parseInt(materialCost) || 0 },
                          { label: 'Equipment', value: parseInt(equipmentCost) || 0 },
                          { label: 'Other', value: parseInt(otherCost) || 0 }
                        ].map((item, index) => (
                          <View key={index} style={styles.percentageItem}>
                            <Text style={styles.percentageLabel}>{item.label}</Text>
                            <Text style={styles.percentageValue}>
                              {(totalCost > 0 ? (item.value / totalCost) * 100 : 0).toFixed(1)}%
                            </Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </CustomCard>
                )}
                
                {/* Export/Share Button */}
                <CustomButton
                  title="Export Cost Report"
                  onPress={() => Alert.alert('Export', 'Report exported successfully!')}
                  containerStyle={styles.exportButton}
                  isPrimary={false}
                  leftIcon={<Ionicons name="document-text-outline" size={20} color={COLORS.primary} />}
                />
              </>
            )}
          </View>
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
  selectorContainer: {
    marginBottom: SIZES.padding,
  },
  sectionTitle: {
    ...FONTS.h3,
    color: COLORS.black,
    marginBottom: SIZES.base,
  },
  assessmentList: {
    paddingVertical: SIZES.base,
  },
  assessmentCard: {
    width: 170,
    padding: SIZES.padding,
    marginRight: SIZES.base,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    ...SHADOWS.light,
  },
  selectedAssessmentCard: {
    backgroundColor: COLORS.primary,
  },
  assessmentTitle: {
    ...FONTS.h4,
    color: COLORS.black,
    marginBottom: SIZES.base / 2,
  },
  selectedAssessmentTitle: {
    color: COLORS.white,
  },
  assessmentDetail: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginBottom: SIZES.base,
  },
  selectedAssessmentDetail: {
    color: COLORS.white,
  },
  assessmentCost: {
    ...FONTS.h4,
    color: COLORS.primary,
  },
  selectedAssessmentCost: {
    color: COLORS.white,
  },
  costBreakdownContainer: {
    gap: SIZES.padding,
  },
  calculatingContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    ...SHADOWS.light,
  },
  calculatingText: {
    ...FONTS.body2,
    color: COLORS.darkGray,
    marginTop: SIZES.padding,
  },
  summaryContent: {
    gap: SIZES.padding,
  },
  totalCostContainer: {
    alignItems: 'center',
  },
  totalCostLabel: {
    ...FONTS.body2,
    color: COLORS.darkGray,
    marginBottom: SIZES.base / 2,
  },
  totalCostValue: {
    ...FONTS.h1,
    color: COLORS.primary,
  },
  progressContainer: {
    alignItems: 'center',
    gap: SIZES.base / 2,
  },
  progressBackground: {
    width: '100%',
    height: 10,
    backgroundColor: COLORS.lightGray,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.success,
  },
  progressText: {
    ...FONTS.body3,
    color: COLORS.success,
    fontWeight: '600',
  },
  costInputsContainer: {
    gap: SIZES.padding,
  },
  costInputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  costInputLabel: {
    ...FONTS.body2,
    color: COLORS.darkGray,
    flex: 1,
  },
  costInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    borderRadius: SIZES.radius / 2,
    overflow: 'hidden',
    flex: 1,
  },
  costInput: {
    ...FONTS.body2,
    color: COLORS.black,
    paddingHorizontal: SIZES.base,
    paddingVertical: SIZES.base / 2,
    flex: 1,
  },
  costInputCurrency: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    backgroundColor: COLORS.lightGray,
    paddingHorizontal: SIZES.base,
    paddingVertical: SIZES.base / 2,
  },
  updateButton: {
    marginTop: SIZES.base,
  },
  chartContainer: {
    alignItems: 'center',
    gap: SIZES.padding,
  },
  legendContainer: {
    width: '100%',
    gap: SIZES.base,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: SIZES.base,
  },
  legendInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legendText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  legendValue: {
    ...FONTS.body3,
    color: COLORS.black,
    fontWeight: '600',
  },
  barChartContainer: {
    alignItems: 'center',
    gap: SIZES.padding,
  },
  percentagesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  percentageItem: {
    alignItems: 'center',
  },
  percentageLabel: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  percentageValue: {
    ...FONTS.h4,
    color: COLORS.primary,
  },
  exportButton: {
    marginTop: SIZES.padding,
  },
});

export default CostEstimationScreen;