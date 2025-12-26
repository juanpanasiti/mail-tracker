import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { TOP_COLORS } from '../theme';

interface Props {
  onPress: () => void;
}

export const FAB: React.FC<Props> = ({ onPress }) => {
  return (
    <TouchableOpacity style={styles.fab} onPress={onPress}>
      <Text style={styles.text}>+</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: TOP_COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  text: {
    color: '#000', // OnPrimary
    fontSize: 24,
    fontWeight: 'bold',
  },
});
