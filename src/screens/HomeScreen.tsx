import React, { useContext, useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Linking, TouchableOpacity, RefreshControl, ScrollView, SafeAreaView } from 'react-native';
import { AppContext } from '../context/AppContext';
import * as Location from 'expo-location';
import { getWeatherData, getWeatherForecast } from '../api/weatherService';
import { getNews } from '../api/newsService';
import { useFocusEffect } from '@react-navigation/native';

const HomeScreen = () => {
  const context = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (!context) return;
    try {
      setLoading(true);
      setErrorMsg(null);
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        setLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      const weatherData = await getWeatherData(latitude, longitude, context.unit);
      context.setWeather(weatherData);

      const forecastData = await getWeatherForecast(latitude, longitude, context.unit);
      context.setForecast(forecastData);
      
      if (weatherData) {
        const newsData = await getNews(weatherData.main.temp, context.unit, context.newsCategory);
        context.setNews(newsData);
      }
    } catch (error) {
      setErrorMsg('Failed to load data. Pull down to refresh.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [context?.unit, context?.newsCategory]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  if (loading && !refreshing) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#007AFF" /></View>;
  }

  if (errorMsg && !context?.weather) {
    return (
        <View style={styles.center}>
            <Text>{errorMsg}</Text>
            <TouchableOpacity onPress={onRefresh}><Text style={styles.linkText}>Try Again</Text></TouchableOpacity>
        </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {context?.weather && (
          <View style={styles.weatherContainer}>
            <Text style={styles.location}>{context.weather.name}</Text>
            <Text style={styles.temperature}>
              {context.weather.main.temp.toFixed(1)}°{context.unit === 'metric' ? 'C' : 'F'}
            </Text>
            <Text style={styles.condition}>{context.weather.weather[0].main}</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>News Headlines</Text>
        {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}
        <FlatList
          data={context?.news}
          scrollEnabled={false}
          keyExtractor={(item) => item.url}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.newsItem} onPress={() => Linking.openURL(item.url)}>
              <Text style={styles.newsTitle}>{item.title}</Text>
              {item.description && <Text style={styles.newsDescription}>{item.description}</Text>}
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.noNewsText}>No news articles found for the current mood. Try pulling down to refresh.</Text>}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f0f4f8' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  container: { padding: 16, flexGrow: 1 },
  weatherContainer: { alignItems: 'center', marginBottom: 24, padding: 20, backgroundColor: '#ffffff', borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 5 },
  location: { fontSize: 28, fontWeight: 'bold', color: '#333' },
  temperature: { fontSize: 52, fontWeight: '200', color: '#111' },
  condition: { fontSize: 22, textTransform: 'capitalize', color: '#555' },
  sectionTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 16, color: '#333' },
  newsItem: { marginBottom: 16, padding: 12, backgroundColor: '#ffffff', borderRadius: 8, borderWidth: 1, borderColor: '#e0e0e0' },
  newsTitle: { fontSize: 18, fontWeight: 'bold', color: '#222' },
  newsDescription: { fontSize: 14, marginTop: 5, color: '#555' },
  noNewsText: { textAlign: 'center', marginTop: 20, fontStyle: 'italic', color: '#777' },
  errorText: { textAlign: 'center', color: 'red', marginBottom: 10 },
  linkText: { color: '#007AFF', marginTop: 10 },
});

export default HomeScreen;