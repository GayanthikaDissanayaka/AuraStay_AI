import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const CompareScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Compare Hotels</Text>
      <Text style={styles.subtitle}>Coming soon.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f4f8',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
  },
});

export default CompareScreen;