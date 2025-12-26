import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ITrack } from '../types';
import { TOP_COLORS, SPACING, RADIUS } from '../theme';

interface Props {
  track: ITrack;
  onPress: () => void;
}

export const TrackingCard: React.FC<Props> = ({ track, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.name}>{track.name}</Text>
        <Text style={styles.carrier}>{track.carrier.replace(/_/g, ' ')}</Text>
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
    alignItems: 'center',
    marginBottom: SPACING.s,
  },
  name: {
    color: TOP_COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  carrier: {
    color: TOP_COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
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
});
