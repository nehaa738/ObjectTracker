import React, { useEffect } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import auth from '@react-native-firebase/auth';

const SplashScreen = ({ navigation }) => {
  useEffect(() => {
    const checkAuth = () => {
      const unsubscribe = auth().onAuthStateChanged(user => {
        if (user) {
          navigation.replace('Home');
        } else {
          navigation.replace('Login');
        }
      });
      return unsubscribe;
    };

    const unsubscribe = checkAuth();

    // Cleanup on unmount
    return () => unsubscribe && unsubscribe();
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Image source={require('../assets/logo.png')} style={styles.logo} />
      <Text style={styles.title}>Object Tracker</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0277bd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    color: 'white',
    fontWeight: 'bold',
  },
});

export default SplashScreen;