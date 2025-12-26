import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity,  Switch, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { getDBConnection, saveTrack } from '../db';
import { getCarrierClient } from '../api';
import { CARRIERS, CarrierType } from '../types';
import { TOP_COLORS, SPACING, RADIUS } from '../theme';

export const AddPackageScreen = () => {
  const navigation = useNavigation();
  const [trackingCode, setTrackingCode] = useState('');
  const [name, setName] = useState('');
  const [isPickup, setIsPickup] = useState(false);
  const [carrier, setCarrier] = useState<CarrierType>(CARRIERS[0].value);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!trackingCode.trim() || !name.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    let initialStatus = null;
    let initialTrack = null;
    let initialDate = null;

    try {
      // 1. Fetch initial status
      const client = getCarrierClient(carrier);
      // Determine params based on carrier
      // For now we know it's CA and it uses action='ecommerce' implicitly or explicit in params helper
      const updateResponse = await client.updateTrack({ 
        tracking_code: trackingCode, 
        action: 'ecommerce' 
      });

      initialStatus = updateResponse.last_status;
      initialTrack = updateResponse.last_track;
      initialDate = updateResponse.last_track_datetime;

    } catch (error) {
      console.log('Update failed', error);
      Toast.show({
        type: 'error',
        text1: 'Tracking Init Failed',
        text2: 'Could not fetch initial status. Saved anyway.',
      });
    }

    try {
      // 2. Save to DB
      const db = await getDBConnection();
      await saveTrack(db, {
        tracking_code: trackingCode,
        name,
        carrier,
        is_pickup: isPickup,
        last_status: initialStatus,
        last_track: initialTrack,
        last_track_datetime: initialDate,
      });

      Toast.show({
        type: 'success',
        text1: 'Package Saved',
      });
      navigation.goBack();
    } catch (dbError) {
      console.error(dbError);
      Alert.alert('Error', 'Failed to save package to database');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Tracking Code</Text>
      <TextInput
        style={styles.input}
        value={trackingCode}
        onChangeText={setTrackingCode}
        placeholder="e.g. 000116673710G56L613C901"
        placeholderTextColor={TOP_COLORS.textSecondary}
      />

      <Text style={styles.label}>Name / Description</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="e.g. New Keyboard"
        placeholderTextColor={TOP_COLORS.textSecondary}
      />

      <View style={styles.row}>
        <Text style={styles.label}>Pick up at Branch?</Text>
        <Switch
          value={isPickup}
          onValueChange={setIsPickup}
          trackColor={{ false: TOP_COLORS.surface, true: TOP_COLORS.primary }}
          thumbColor={isPickup ? TOP_COLORS.primaryVariant : '#f4f3f4'}
        />
      </View>

      <Text style={styles.label}>Carrier</Text>
      <View style={styles.selectContainer}>
        {CARRIERS.map((c) => (
          <TouchableOpacity
            key={c.value}
            style={[
              styles.option,
              carrier === c.value && styles.optionSelected
            ]}
            onPress={() => setCarrier(c.value)}
          >
            <Text style={[
              styles.optionText,
              carrier === c.value && styles.optionTextSelected
            ]}>
              {c.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity 
        style={[styles.saveButton, loading && styles.disabled]} 
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={TOP_COLORS.onPrimary} />
        ) : (
          <Text style={styles.saveButtonText}>Save Package</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: TOP_COLORS.background,
    padding: SPACING.m,
  },
  label: {
    color: TOP_COLORS.text,
    fontSize: 16,
    marginBottom: SPACING.s,
    marginTop: SPACING.m,
  },
  input: {
    backgroundColor: TOP_COLORS.surface,
    color: TOP_COLORS.text,
    padding: SPACING.m,
    borderRadius: RADIUS.m,
    borderWidth: 1,
    borderColor: TOP_COLORS.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.l,
  },
  selectContainer: {
    marginTop: SPACING.s,
  },
  option: {
    padding: SPACING.m,
    backgroundColor: TOP_COLORS.surface,
    borderRadius: RADIUS.m,
    marginBottom: SPACING.s,
    borderWidth: 1,
    borderColor: TOP_COLORS.border,
  },
  optionSelected: {
    borderColor: TOP_COLORS.primary,
    backgroundColor: 'rgba(187, 134, 252, 0.1)',
  },
  optionText: {
    color: TOP_COLORS.textSecondary,
  },
  optionTextSelected: {
    color: TOP_COLORS.primary,
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: TOP_COLORS.primary,
    padding: SPACING.m,
    borderRadius: RADIUS.m,
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  disabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: TOP_COLORS.onPrimary,
    fontWeight: 'bold',
    fontSize: 16,
  },
});
