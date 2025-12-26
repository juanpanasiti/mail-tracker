import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ITrack } from '../types';
import { TOP_COLORS, SPACING, RADIUS } from '../theme';

interface Props {
  track: ITrack;
  onPress: () => void;
  onRefresh: () => void;
  onDelete: () => void;
  refreshing?: boolean;
}

export const TrackingCard: React.FC<Props> = ({ track, onPress, onRefresh, onDelete, refreshing }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <View style={styles.headerTitle}>
          <Text style={styles.name}>{track.name}</Text>
          <Text style={styles.carrier}>{track.carrier.replace(/_/g, ' ')}</Text>
        </View>
        <TouchableOpacity 
          style={styles.refreshBtn} 
          onPress={onRefresh} 
          disabled={refreshing}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {refreshing ? (
            <ActivityIndicator size="small" color={TOP_COLORS.primary} />
          ) : (
            <Ionicons name="refresh" size={20} color={TOP_COLORS.textSecondary} />
          )}
        </TouchableOpacity>
      </View>
      <View style={styles.content}>
        <Text style={styles.status}>
          {track.last_status || 'Waiting for update...'}
        </Text>
        {track.last_track_datetime && (
          <Text style={styles.date}>
            {new Date(track.last_track_datetime).toLocaleString()}
          </Text>
        )}
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
            <Ionicons name="trash-outline" size={20} color={TOP_COLORS.error} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: TOP_COLORS.surface,
    padding: SPACING.m,
    borderRadius: RADIUS.m,
    marginBottom: SPACING.m,
    borderWidth: 1,
    borderColor: TOP_COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.s,
  },
  headerTitle: {
    flex: 1,
  },
  name: {
    color: TOP_COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  carrier: {
    color: TOP_COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  refreshBtn: {
    padding: 4,
  },
  content: {
    marginTop: SPACING.xs,
  },
  status: {
    color: TOP_COLORS.primary,
    fontSize: 16,
    marginBottom: SPACING.xs,
  },
  date: {
    color: TOP_COLORS.textSecondary,
    fontSize: 12,
  },
  footer: {
      marginTop: SPACING.s,
      flexDirection: 'row',
      justifyContent: 'flex-end',
      borderTopWidth: 1,
      borderTopColor: TOP_COLORS.border,
      paddingTop: SPACING.s,
  },
  deleteBtn: {
      padding: 4,
  }
});
