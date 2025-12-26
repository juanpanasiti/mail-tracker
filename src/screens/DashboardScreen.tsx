import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, Text, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import * as SQLite from 'expo-sqlite';
import Toast from 'react-native-toast-message';
import { getDBConnection, createTable, getTracks, updateTrackInfo, deleteTrack } from '../db';
import { ITrack } from '../types';
import { TrackingCard } from '../components/TrackingCard';
import { FAB } from '../components/FAB';
import { TOP_COLORS, SPACING } from '../theme';
import { getCarrierClient } from '../api';

export const DashboardScreen = () => {
  const [tracks, setTracks] = useState<ITrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshingIds, setRefreshingIds] = useState<number[]>([]);
  const navigation = useNavigation<any>();
  const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(null);

  // Initialize DB
  useEffect(() => {
    const init = async () => {
      try {
        const dbConn = await getDBConnection();
        await createTable(dbConn);
        setDb(dbConn);
      } catch (e) {
        console.error('DB Init Error', e);
      }
    };
    init();
  },[]);

  const loadTracks = useCallback(async () => {
    if (!db) return;
    try {
      const storedTracks = await getTracks(db);
      setTracks(storedTracks);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadTracks();
    }, [loadTracks])
  );

  const handleRefreshTrack = async (track: ITrack) => {
    if (!db) return;
    setRefreshingIds(prev => [...prev, track.id]);
    
    try {
      const client = getCarrierClient(track.carrier);
      const updateResponse = await client.updateTrack({ 
        tracking_code: track.tracking_code,
      });
      
      const hasChanges = updateResponse.last_track_datetime !== track.last_track_datetime;
      
      if (hasChanges) {
          await updateTrackInfo(
              db, 
              track.id, 
              updateResponse.last_status, 
              updateResponse.last_track, 
              updateResponse.last_track_datetime
          );
          
          Toast.show({
              type: 'success',
              text1: 'Updated',
              text2: `New status: ${updateResponse.last_status}`
          });
          
          // Refresh list
          loadTracks();
      } else {
          Toast.show({
              type: 'info',
              text1: 'Updated',
              text2: 'No changes detected.'
          });
      }
      
    } catch (error) {
      console.log(error);
      Toast.show({
        type: 'error',
        text1: 'Update Failed',
        text2: 'Could not fetch latest status.'
      });
    } finally {
        setRefreshingIds(prev => prev.filter(id => id !== track.id));
    }
  };

  const handleDelete = (track: ITrack) => {
      Alert.alert(
          'Delete Package',
          `Are you sure you want to delete "${track.name}"? This action cannot be undone.`,
          [
              { text: 'Cancel', style: 'cancel' },
              { 
                  text: 'Delete', 
                  style: 'destructive',
                  onPress: async () => {
                      if (!db) return;
                      try {
                          await deleteTrack(db, track.id);
                          Toast.show({
                              type: 'success',
                              text1: 'Package Deleted'
                          });
                          loadTracks();
                      } catch (e) {
                          console.error('Delete error', e);
                          Toast.show({
                              type: 'error',
                              text1: 'Error',
                              text2: 'Could not delete package.'
                          });
                      }
                  }
              }
          ]
      );
  };

  const handleAdd = () => {
    navigation.navigate('AddPackage');
  };

  const renderItem = ({ item }: { item: ITrack }) => (
    <TrackingCard 
        track={item} 
        onPress={() => {}} 
        onRefresh={() => handleRefreshTrack(item)}
        onDelete={() => handleDelete(item)}
        refreshing={refreshingIds.includes(item.id)}
    />
  );

  return (
    <View style={styles.container}>
      {loading && !tracks.length ? (
        <ActivityIndicator size="large" color={TOP_COLORS.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={tracks}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshControl={
             <RefreshControl refreshing={loading} onRefresh={loadTracks} tintColor={TOP_COLORS.primary} />
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>No packages tracked yet.</Text>
          }
        />
      )}
      <FAB onPress={handleAdd} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: TOP_COLORS.background,
  },
  list: {
    padding: SPACING.m,
    paddingBottom: 100,
  },
  emptyText: {
    color: TOP_COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
  },
});
