import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import theme from '../../utils/constants/theme';
const { COLORS, SIZES, FONTS, SHADOWS } = theme;


const BuildingDetailsScreen = ({ route }) => {
    // Assuming building details are passed through navigation params
    const { buildingData } = route.params || {};

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.contentContainer}>
                    <Text style={styles.title}>{buildingData?.name || 'Building Details'}</Text>
                    
                    {/* Building Information Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Building Information</Text>
                        <View style={styles.infoContainer}>
                            <Text style={styles.label}>Location:</Text>
                            <Text style={styles.value}>{buildingData?.location || 'N/A'}</Text>
                        </View>
                        <View style={styles.infoContainer}>
                            <Text style={styles.label}>Floor Count:</Text>
                            <Text style={styles.value}>{buildingData?.floorCount || 'N/A'}</Text>
                        </View>
                        <View style={styles.infoContainer}>
                            <Text style={styles.label}>Status:</Text>
                            <Text style={styles.value}>{buildingData?.status || 'N/A'}</Text>
                        </View>
                    </View>

                    {/* Additional Details Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Additional Details</Text>
                        <Text style={styles.description}>
                            {buildingData?.description || 'No description available'}
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    },
    contentContainer: {
        padding: SIZES.padding,
    },
    title: {
        fontSize: SIZES.h1,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: SIZES.padding,
    },
    section: {
        marginBottom: SIZES.padding * 2,
        padding: SIZES.padding,
        backgroundColor: COLORS.lightGray,
        borderRadius: SIZES.radius,
    },
    sectionTitle: {
        fontSize: SIZES.h3,
        fontWeight: '600',
        marginBottom: SIZES.base,
        color: COLORS.secondary,
    },
    infoContainer: {
        flexDirection: 'row',
        marginVertical: SIZES.base / 2,
    },
    label: {
        flex: 1,
        fontSize: SIZES.body3,
        color: COLORS.gray,
    },
    value: {
        flex: 2,
        fontSize: SIZES.body3,
        color: COLORS.black,
    },
    description: {
        fontSize: SIZES.body3,
        color: COLORS.gray,
        lineHeight: 20,
    },
});

export default BuildingDetailsScreen;