import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

interface OptionButtonProps {
  label: string;
  hint?: string;
  disabled?: boolean;
  isPrimary?: boolean;
  onPress: () => void;
}

export function OptionButton({ label, hint, disabled = false, isPrimary = false, onPress }: OptionButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, isPrimary && styles.primary, disabled && styles.disabled]}
      activeOpacity={0.8}
    >
      <Text style={[styles.label, isPrimary && styles.primaryLabel]}>{label}</Text>
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#162d4a',
    borderRadius: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1e3a5f',
  },
  primary: { backgroundColor: '#d4af37', borderColor: '#d4af37' },
  disabled: { opacity: 0.5 },
  label: { fontSize: 13, color: '#e0e0e0', fontWeight: '700' },
  primaryLabel: { color: '#040c17' },
  hint: { fontSize: 11, color: '#a0a0a0', marginTop: 4 },
});
