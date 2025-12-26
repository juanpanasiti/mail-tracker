import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, Text, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import * as SQLite from 'expo-sqlite';
import { getDBConnection, createTable, getTracks } from '../db';
import { ITrack } from '../types';
import { TrackingCard } from '../components/TrackingCard';
import { FAB } from '../components/FAB';
import { TOP_COLORS, SPACING } from '../theme';

export const DashboardScreen = () => {
  const [tracks, setTracks] = useState<ITrack[]>([]);
  const [loading, setLoading] = useState(true);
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
  }, []);

  const loadTracks = useCallback(async () => {
    if (!db) return;
    setLoading(true);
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

  const handleAdd = () => {
    navigation.navigate('AddPackage');
  };

  const renderItem = ({ item }: { item: ITrack }) => (
    <TrackingCard track={item} onPress={() => {}} />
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
