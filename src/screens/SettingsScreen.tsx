import React, { useContext } from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { AppContext } from '../context/AppContext';
import { Picker } from '@react-native-picker/picker';

const SettingsScreen = () => {
  const context = useContext(AppContext);

  if (!context) {
    return <View><Text>Loading settings...</Text></View>;
  }

  const { unit, setUnit, newsCategory, setNewsCategory } = context;

  return (
    <View style={styles.container}>
      <View style={styles.settingCard}>
        <Text style={styles.label}>Temperature Unit</Text>
        <View style={styles.switchContainer}>
          <Text style={styles.unitText}>Celsius</Text>
          <Switch
            trackColor={{ false: "#767577", true: "#81b0ff" }}
            thumbColor={unit === 'imperial' ? "#f5dd4b" : "#f4f3f4"}
            onValueChange={(value) => setUnit(value ? 'imperial' : 'metric')}
            value={unit === 'imperial'}
          />
          <Text style={styles.unitText}>Fahrenheit</Text>
        </View>
      </View>
      
      <View style={styles.settingCard}>
        <Text style={styles.label}>News Category Preference</Text>
        <Text style={styles.infoText}>Note: This helps refine future searches but the primary filter is always based on the current weather's "mood."</Text>
        <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={newsCategory}
              onValueChange={(itemValue) => setNewsCategory(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label="General" value="general" />
              <Picker.Item label="Business" value="business" />
              <Picker.Item label="Technology" value="technology" />
              <Picker.Item label="Health" value="health" />
              <Picker.Item label="Science" value="science" />
              <Picker.Item label="Sports" value="sports" />
            </Picker>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f0f4f8' },
  settingCard: { marginBottom: 20, padding: 15, backgroundColor: 'white', borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  label: { fontSize: 18, marginBottom: 10, fontWeight: 'bold', color: '#333' },
  switchContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  unitText: { fontSize: 16, color: '#444' },
  infoText: { fontSize: 12, color: '#666', marginBottom: 10, fontStyle: 'italic' },
  pickerWrapper: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, overflow: 'hidden' }, // overflow hidden for rounded corners on Android
  picker: { height: 50, width: '100%' },
});

export default SettingsScreen;