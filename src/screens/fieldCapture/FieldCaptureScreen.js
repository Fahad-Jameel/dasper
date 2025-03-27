// src/screens/fieldCapture/FieldCaptureScreen.js
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView,
  TouchableOpacity, 
  Image,
  TextInput,
  Alert,
  Animated,
  Keyboard,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

// Components
import Header from '../../components/common/Header';
import CustomButton from '../../components/common/CustomButton';
import CustomCard from '../../components/common/CustomCard';
import LoadingScreen from '../../components/common/LoadingScreen';
import StatusBadge from '../../components/common/StatusBadge';

// Constants and Utils
import theme from '../../utils/constants/theme';
const { COLORS, SIZES, FONTS, SHADOWS } = theme;


// Dummy Data
import dummyData from '../../assets/dummy-data/assessment-data.json';

const FieldCaptureScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Select Disaster, 2: Capture Images, 3: Add Details
  const [disasters, setDisasters] = useState([]);
  const [selectedDisaster, setSelectedDisaster] = useState(null);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [images, setImages] = useState([]);
  const [buildingType, setBuildingType] = useState('');
  const [damageLevel, setDamageLevel] = useState('');
  const [notes, setNotes] = useState('');
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(100)).current;
  
  useEffect(() => {
    // Request camera permissions
    requestPermissions();
    
    // Load disasters
    fetchDisasters();
    
    // Start entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      })
    ]).start();
  }, []);
  
  useEffect(() => {
    // Animate step transitions
    if (step > 1) {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 100,
          duration: 0,
          useNativeDriver: true,
        }),
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          })
        ])
      ]).start();
    }
  }, [step]);
  
  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
      const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (cameraStatus !== 'granted' || libraryStatus !== 'granted') {
        Alert.alert(
          'Permissions Required',
          'Please grant camera and photo library permissions to use this feature.',
          [{ text: 'OK' }]
        );
      }
    }
  };
  
  const fetchDisasters = async () => {
    try {
      setLoading(true);
      // Simulate API call with timeout
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Load from dummy data
      setDisasters(dummyData.disasters);
      
      setLoading(false);
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to load disasters');
    }
  };
  
  const handleDisasterSelect = (disaster) => {
    setSelectedDisaster(disaster);
    setStep(2);
  };
  
  const handleCaptureImage = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newImage = result.assets[0];
        setImages([...images, newImage]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to capture image');
    }
  };
  
  const handleSelectImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        allowsMultipleSelection: true,
        selectionLimit: 5,
      });
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        // Add new images to the existing ones
        setImages([...images, ...result.assets]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select images');
    }
  };
  
  const handleRemoveImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
  };
  
  const handleNextStep = () => {
    if (step === 2 && images.length === 0) {
      Alert.alert('Error', 'Please capture at least one image');
      return;
    }
    
    setStep(step + 1);
  };
  
  const handlePreviousStep = () => {
    setStep(step - 1);
  };
  
  const handleSubmit = async () => {
    try {
      if (!damageLevel) {
        Alert.alert('Error', 'Please select damage level');
        return;
      }
      
      setLoading(true);
      
      // Simulate upload
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Show success notification
      Alert.alert(
        'Success',
        'Data uploaded successfully!',
        [
          { 
            text: 'View Assessment', 
            onPress: () => {
              navigation.navigate('DamageMap');
            }
          },
          { 
            text: 'OK', 
            onPress: () => {
              // Reset form and navigate back to step 1
              setImages([]);
              setBuildingType('');
              setDamageLevel('');
              setNotes('');
              setSelectedDisaster(null);
              setStep(1);
            }
          }
        ]
      );
      
      setLoading(false);
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to submit data');
    }
  };
  
  // Loading state
  if (loading) {
    return <LoadingScreen message="Processing data..." />;
  }
  
  // Animation styles
  const animatedStyle = {
    opacity: fadeAnim,
    transform: [{ translateY: slideAnim }]
  };
  
  return (
    <View style={styles.container}>
      <Header
        title={
          step === 1 ? "Field Capture" : 
          step === 2 ? "Capture Images" : 
          "Building Details"
        }
        leftIcon={step === 1 ? "menu-outline" : "arrow-back-outline"}
        onLeftPress={step === 1 ? () => navigation.openDrawer() : handlePreviousStep}
      />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Step 1: Select Disaster */}
        {step === 1 && (
          <Animated.View style={[styles.stepContainer, animatedStyle]}>
            <Text style={styles.stepTitle}>Select Disaster</Text>
            <Text style={styles.stepDescription}>
              Choose the disaster you're currently assessing:
            </Text>
            
            {disasters.map((disaster) => (
              <TouchableOpacity
                key={disaster.id}
                style={styles.disasterCard}
                onPress={() => handleDisasterSelect(disaster)}
              >
                <View style={styles.disasterInfo}>
                  <Text style={styles.disasterName}>{disaster.name}</Text>
                  <Text style={styles.disasterDetail}>
                    {disaster.type} • {new Date(disaster.date).toLocaleDateString()}
                  </Text>
                  <Text style={styles.disasterRegion}>{disaster.location.region}</Text>
                </View>
                <View style={styles.disasterRight}>
                  <StatusBadge status={disaster.status} size="small" />
                  <Ionicons 
                    name="chevron-forward" 
                    size={20} 
                    color={COLORS.darkGray} 
                    style={styles.disasterArrow}
                  />
                </View>
              </TouchableOpacity>
            ))}
          </Animated.View>
        )}
        
        {/* Step 2: Capture Images */}
        {step === 2 && (
          <Animated.View style={[styles.stepContainer, animatedStyle]}>
            <Text style={styles.stepTitle}>Capture Building Images</Text>
            <Text style={styles.stepDescription}>
              Take photos of the damaged building from multiple angles:
            </Text>
            
            <View style={styles.selectedDisasterInfo}>
              <Text style={styles.selectedDisasterLabel}>Selected Disaster:</Text>
              <View style={styles.selectedDisasterContent}>
                <Text style={styles.selectedDisasterName}>{selectedDisaster.name}</Text>
                <StatusBadge status={selectedDisaster.status} size="small" />
              </View>
            </View>
            
            <View style={styles.imageButtonsContainer}>
              <TouchableOpacity 
                style={styles.captureButton}
                onPress={handleCaptureImage}
              >
                <Ionicons name="camera" size={24} color={COLORS.white} />
                <Text style={styles.captureButtonText}>Take Photo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.captureButton, styles.galleryButton]}
                onPress={handleSelectImage}
              >
                <Ionicons name="images" size={24} color={COLORS.white} />
                <Text style={styles.captureButtonText}>Choose from Gallery</Text>
              </TouchableOpacity>
            </View>
            
            {images.length > 0 && (
              <View style={styles.imagePreviewContainer}>
                <Text style={styles.previewTitle}>
                  Captured Images ({images.length})
                </Text>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.imagePreviewScroll}
                >
                  {images.map((image, index) => (
                    <View key={index} style={styles.imagePreview}>
                      <Image 
                        source={{ uri: image.uri }} 
                        style={styles.previewImage} 
                      />
                      <TouchableOpacity 
                        style={styles.removeImageButton}
                        onPress={() => handleRemoveImage(index)}
                      >
                        <Ionicons name="close-circle" size={24} color={COLORS.white} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}
            
            <CustomButton
              title="Next: Building Details"
              onPress={handleNextStep}
              containerStyle={styles.nextButton}
              rightIcon={<Ionicons name="arrow-forward" size={18} color={COLORS.white} />}
            />
          </Animated.View>
        )}
        
        {/* Step 3: Add Details */}
        {step === 3 && (
          <Animated.View style={[styles.stepContainer, animatedStyle]}>
            <Text style={styles.stepTitle}>Building Details</Text>
            <Text style={styles.stepDescription}>
              Enter information about the building and damage:
            </Text>
            
            <View style={styles.formContainer}>
              {/* Building Type */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Building Type:</Text>
                <View style={styles.buttonGroup}>
                  {['Residential', 'Commercial', 'Industrial', 'Infrastructure'].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.optionButton,
                        buildingType === type && styles.selectedOptionButton
                      ]}
                      onPress={() => setBuildingType(type)}
                    >
                      <Text 
                        style={[
                          styles.optionText,
                          buildingType === type && styles.selectedOptionText
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              
              {/* Damage Level */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Damage Level:</Text>
                <View style={styles.buttonGroup}>
                  {['Minor', 'Moderate', 'Severe', 'Destroyed'].map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[
                        styles.optionButton,
                        styles[`${level.toLowerCase()}Button`],
                        damageLevel === level && styles.selectedOptionButton,
                        damageLevel === level && styles[`selected${level}Button`]
                      ]}
                      onPress={() => setDamageLevel(level)}
                    >
                      <Text 
                        style={[
                          styles.optionText,
                          damageLevel === level && styles.selectedOptionText
                        ]}
                      >
                        {level}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              
              {/* Notes */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Additional Notes:</Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="Enter any additional information about the building and damage..."
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
              
              {/* Submit */}
              <CustomButton
                title="Submit Assessment"
                onPress={handleSubmit}
                containerStyle={styles.submitButton}
              />
            </View>
          </Animated.View>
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
    paddingBottom: SIZES.padding * 2,
  },
  stepContainer: {
    minHeight: 500,
  },
  stepTitle: {
    ...FONTS.h2,
    color: COLORS.black,
    marginBottom: SIZES.base,
  },
  stepDescription: {
    ...FONTS.body2,
    color: COLORS.darkGray,
    marginBottom: SIZES.padding,
  },
  disasterCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    marginBottom: SIZES.base,
    ...SHADOWS.light,
  },
  disasterInfo: {
    flex: 1,
  },
  disasterName: {
    ...FONTS.h4,
    color: COLORS.black,
    marginBottom: SIZES.base / 2,
  },
  disasterDetail: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginBottom: SIZES.base / 2,
  },
  disasterRegion: {
    ...FONTS.body3,
    color: COLORS.primary,
  },
  disasterRight: {
    alignItems: 'flex-end',
  },
  disasterArrow: {
    marginTop: SIZES.base,
  },
  selectedDisasterInfo: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    marginBottom: SIZES.padding,
    ...SHADOWS.light,
  },
  selectedDisasterLabel: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    marginBottom: SIZES.base / 2,
  },
  selectedDisasterContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectedDisasterName: {
    ...FONTS.h4,
    color: COLORS.black,
  },
  imageButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SIZES.padding,
    gap: SIZES.base,
  },
  captureButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    padding: SIZES.padding,
    borderRadius: SIZES.radius,
    gap: SIZES.base,
  },
  galleryButton: {
    backgroundColor: COLORS.secondary,
  },
  captureButtonText: {
    ...FONTS.body3,
    color: COLORS.white,
    fontWeight: '600',
  },
  imagePreviewContainer: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    marginBottom: SIZES.padding,
    ...SHADOWS.light,
  },
  previewTitle: {
    ...FONTS.h4,
    color: COLORS.black,
    marginBottom: SIZES.base,
  },
  imagePreviewScroll: {
    gap: SIZES.base,
  },
  imagePreview: {
    position: 'relative',
    borderRadius: SIZES.radius / 2,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.lightGray,
  },
  previewImage: {
    width: 120,
    height: 120,
  },
  removeImageButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 12,
  },
  nextButton: {
    marginTop: SIZES.padding,
  },
  formContainer: {
    gap: SIZES.padding,
  },
  formGroup: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    ...SHADOWS.light,
  },
  label: {
    ...FONTS.h4,
    color: COLORS.black,
    marginBottom: SIZES.base,
  },
  buttonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SIZES.base,
  },
  optionButton: {
    paddingVertical: SIZES.base,
    paddingHorizontal: SIZES.padding,
    borderRadius: SIZES.radius / 2,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    backgroundColor: COLORS.white,
  },
  selectedOptionButton: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  minorButton: {
    borderColor: COLORS.minorDamage,
  },
  moderateButton: {
    borderColor: COLORS.moderateDamage,
  },
  severeButton: {
    borderColor: COLORS.severeDamage,
  },
  destroyedButton: {
    borderColor: COLORS.destroyed,
  },
  selectedMinorButton: {
    backgroundColor: COLORS.minorDamage,
    borderColor: COLORS.minorDamage,
  },
  selectedModerateButton: {
    backgroundColor: COLORS.moderateDamage,
    borderColor: COLORS.moderateDamage,
  },
  selectedSevereButton: {
    backgroundColor: COLORS.severeDamage,
    borderColor: COLORS.severeDamage,
  },
  selectedDestroyedButton: {
    backgroundColor: COLORS.destroyed,
    borderColor: COLORS.destroyed,
  },
  optionText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
  },
  selectedOptionText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  textArea: {
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    borderRadius: SIZES.radius / 2,
    padding: SIZES.base,
    minHeight: 100,
    ...FONTS.body2,
  },
  submitButton: {
    marginTop: SIZES.padding * 2,
  },
});

export default FieldCaptureScreen;