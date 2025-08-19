import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import { launchImageLibrary } from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

const ProfileScreen = ({ navigation }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start();
  }, []);

  const fetchUserData = async (uid) => {
    try {
      const doc = await firestore().collection('users').doc(uid).get();
      if (doc.exists) {
        setUser({
          ...doc.data(),
          uid,
          email: auth().currentUser.email,
          photoURL: auth().currentUser.photoURL,
        });
      }
    } catch (error) {
      console.log('Error fetching profile:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      const currentUser = auth().currentUser;
      if (currentUser) fetchUserData(currentUser.uid);
    }, [])
  );

  const handleLogout = () => {
    auth().signOut().then(() => navigation.replace('Login'));
  };

  const pickImage = async () => {
    launchImageLibrary({ mediaType: 'photo' }, async (response) => {
      if (!response.didCancel && !response.errorCode && response.assets) {
        const imageAsset = response.assets[0];
        setLoading(true);
        const reference = storage().ref(`/profilePics/${user.uid}.jpg`);
        await reference.putFile(imageAsset.uri);
        const url = await reference.getDownloadURL();

        await auth().currentUser.updateProfile({ photoURL: url });
        await firestore().collection('users').doc(user.uid).set({ profileImage: url }, { merge: true });

        setUser((prev) => ({ ...prev, photoURL: url }));
        setLoading(false);
        Alert.alert('Profile Updated');
      }
    });
  };

  return (
    <LinearGradient colors={['#e0f7fa', '#b2ebf2', '#80deea']} style={styles.container}>
      {/* Top Bar */}
      <LinearGradient colors={['#4facfe', '#00f1feae']} style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
          <Icon name="arrow-back-outline" size={28} color="#150f37ff" />
        </TouchableOpacity>
        <Animated.Text
          style={[
            styles.title,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          My Profile
        </Animated.Text>
        <TouchableOpacity onPress={handleLogout}>
          <Icon name="log-out-outline" size={28} color="#150f37ff" />
        </TouchableOpacity>
      </LinearGradient>

      {/* Profile Avatar */}
      <TouchableOpacity onPress={pickImage} style={styles.avatarWrapper}>
        {loading ? (
          <ActivityIndicator size="large" color="#0277bd" />
        ) : (
          <Image
            source={
              user?.photoURL
                ? { uri: user.photoURL }
                : require('../assets/profile-placeholder.png')
            }
            style={styles.avatar}
          />
        )}
      </TouchableOpacity>

      {/* User Info Card */}
      <View style={styles.infoCard}>
        <Text style={styles.name}>{user?.username || 'Username'}</Text>
        <Text style={styles.email}>{user?.email}</Text>

        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.navigate('Edit Profile')}
        >
          <Icon name="pencil-outline" size={20} color="#fff" />
          <Text style={styles.editText}>Edit Profile</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 15,
  },
  title: {
    color: '#201a4dff',
    fontSize: 22,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
    marginLeft: -20,
  },
  avatarWrapper: {
    alignItems: 'center',
    marginTop: 20,
  },
  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: '#0277bd',
  },
  infoCard: {
    backgroundColor: '#ffffff',
    margin: 15,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    elevation: 6,
    borderWidth: 2,
    borderColor: '#cdd9dfa8',
  },
  name: { fontSize: 20, fontWeight: 'bold', color: '#0277bd', marginBottom: 4 },
  email: { fontSize: 14, color: '#555', marginBottom: 12 },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#03a9f4',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 30,
  },
  editText: { color: '#fff', fontWeight: 'bold', marginLeft: 8 },
});

export default ProfileScreen;