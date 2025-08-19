import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  PermissionsAndroid,
  Platform,
  Modal,
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import firestore from '@react-native-firebase/firestore';
import Icon from 'react-native-vector-icons/Ionicons';
import RNAndroidLocationEnabler from 'react-native-android-location-enabler';
import LinearGradient from 'react-native-linear-gradient';

const LostItemsMapScreen = () => {
  const [lostItems, setLostItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gpsModalVisible, setGpsModalVisible] = useState(false);
  const [region, setRegion] = useState({
    latitude: 20.0110, // Nashik latitude
    longitude: 73.7900, // Nashik longitude
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  const [userLocation, setUserLocation] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const watchId = useRef(null);

  const mapRef = useRef(null);

  const fetchLostItems = async () => {
    try {
      const snapshot = await firestore().collection('lostItems').get();
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLostItems(data);
    } catch (error) {
      console.error('Error fetching lost items:', error);
    } finally {
      setLoading(false);
    }
  };

  const requestLocationPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } else return true;
  };

  const checkAndEnableGPS = async () => {
    if (Platform.OS === 'android') {
      try {
        await RNAndroidLocationEnabler.promptForEnableLocationIfNeeded({
          interval: 10000,
          fastInterval: 5000,
        });
        return true;
      } catch (err) {
        setGpsModalVisible(true);
        return false;
      }
    }
    return true;
  };

  const centerToUserLocation = async () => {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      setGpsModalVisible(true);
      return;
    }

    const gpsEnabled = await checkAndEnableGPS();
    if (!gpsEnabled) return;

    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        const newRegion = { latitude, longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 };
        setRegion(newRegion);
        setUserLocation({ latitude, longitude });
        if (mapRef.current) mapRef.current.animateToRegion(newRegion, 1000);
      },
      error => {
        console.error('Location error:', error);
        setGpsModalVisible(true);
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 10000 }
    );

    // Watch user location continuously
    watchId.current = Geolocation.watchPosition(
      position => setUserLocation(position.coords),
      error => console.error(error),
      { enableHighAccuracy: true, distanceFilter: 5, interval: 3000, fastestInterval: 1000 }
    );
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await centerToUserLocation();
      fetchLostItems();
    })();

    return () => {
      if (watchId.current != null) Geolocation.clearWatch(watchId.current);
    };
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    fetchLostItems();
  };

  const handleMarkerPress = (item) => {
    setSelectedItem(item);
    if (mapRef.current && item.location) {
      mapRef.current.animateToRegion({
        latitude: item.location.latitude,
        longitude: item.location.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }, 1000);
    }
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="white" />
          <Text style={{ color: 'white', marginTop: 10 }}>Loading map...</Text>
        </View>
      ) : (
        <>
          <MapView
            ref={mapRef}
            style={styles.map}
            region={region}
            showsUserLocation={true}
            showsMyLocationButton={false}
          >
            {lostItems.map(item =>
              item.location?.latitude && item.location?.longitude ? (
                <Marker
                  key={item.id}
                  coordinate={{
                    latitude: item.location.latitude,
                    longitude: item.location.longitude,
                  }}
                  title={item.title}
                  description={item.description}
                  onPress={() => handleMarkerPress(item)}
                />
              ) : null
            )}

            {userLocation && selectedItem?.location && (
              <Polyline
                coordinates={[
                  { latitude: userLocation.latitude, longitude: userLocation.longitude },
                  { latitude: selectedItem.location.latitude, longitude: selectedItem.location.longitude },
                ]}
                strokeColor="#FF4136"
                strokeWidth={3}
              />
            )}
          </MapView>

          {/* Refresh */}
          <TouchableOpacity style={[styles.fab, styles.refreshButton]} onPress={handleRefresh}>
            <Icon name="refresh" size={24} color="white" />
          </TouchableOpacity>

          {/* Center to user */}
          <TouchableOpacity style={[styles.fab, styles.centerButton]} onPress={centerToUserLocation}>
            <Icon name="locate" size={24} color="white" />
          </TouchableOpacity>
        </>
      )}

      {/* GPS Modal */}
      <Modal
        transparent={true}
        visible={gpsModalVisible}
        animationType="fade"
        onRequestClose={() => setGpsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <LinearGradient colors={['#e0f7fa', '#b2ebf2']} style={styles.modalBox}>
            <Icon name="location-outline" size={50} color="#005082" />
            <Text style={styles.modalTitle}>Location Required</Text>
            <Text style={styles.modalText}>Please enable GPS to use this feature.</Text>
            <TouchableOpacity style={styles.okButton} onPress={() => setGpsModalVisible(false)}>
              <Text style={styles.modalBtnText}>OK</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#001F3F' },
  map: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  fab: { position: 'absolute', right: 10, padding: 10, borderRadius: 50, elevation: 5 },
  refreshButton: { top: 10, backgroundColor: '#0074D9' },
  centerButton: { top: 66, backgroundColor: '#2ECC40' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { width: 340, padding: 20, borderRadius: 15, alignItems: 'center', borderWidth: 3, borderColor: '#0074D9' },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#003366', marginTop: 10, marginBottom: 5 },
  modalText: { color: '#004d61', fontSize: 16, textAlign: 'center', marginBottom: 15 },
  okButton: { alignSelf: 'flex-end', backgroundColor: '#4facfe', paddingVertical: 8, paddingHorizontal: 18, borderRadius: 8, marginTop: 10 },
  modalBtnText: { color: 'white', fontWeight: '600', fontSize: 16 },
});

export default LostItemsMapScreen;