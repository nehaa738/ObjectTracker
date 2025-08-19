import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { launchImageLibrary } from 'react-native-image-picker';
import storage from '@react-native-firebase/storage';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import LinearGradient from 'react-native-linear-gradient';

const EditProfileScreen = ({ navigation }) => {
  const [userId, setUserId] = useState(null);
  const [userData, setUserData] = useState({
    username: '',
    fullName: '',
    email: '',
    address: '',
    profileImage: '',
  });

  useEffect(() => {
    const currentUser = auth().currentUser;
    if (currentUser) {
      setUserId(currentUser.uid);
      fetchUserProfile(currentUser.uid);
    }
  }, []);

  const fetchUserProfile = async (uid) => {
    try {
      const doc = await firestore().collection('users').doc(uid).get();
      if (doc.exists) {
        setUserData((prev) => ({ ...prev, ...doc.data(), email: auth().currentUser.email }));
      }
    } catch (error) {
      console.log('Error fetching user data:', error);
    }
  };

  const handleChoosePhoto = async () => {
    launchImageLibrary({ mediaType: 'photo' }, async (response) => {
      if (response.didCancel || response.errorCode) return;

      const imageUri = response.assets?.[0]?.uri;
      if (!imageUri) return;

      try {
        const filename = imageUri.substring(imageUri.lastIndexOf('/') + 1);
        const uploadUri = Platform.OS === 'ios' ? imageUri.replace('file://', '') : imageUri;
        const ref = storage().ref(`profileImages/${filename}`);
        await ref.putFile(uploadUri);
        const url = await ref.getDownloadURL();

        setUserData((prevData) => ({ ...prevData, profileImage: url }));
      } catch (error) {
        console.log('Image upload error:', error);
        Alert.alert('Error', 'Failed to upload image.');
      }
    });
  };

  const handleUpdate = async () => {
    if (!userId) {
      Alert.alert('Error', 'User not authenticated.');
      return;
    }

    try {
      await firestore().collection('users').doc(userId).set(userData, { merge: true });

      await auth().currentUser.updateProfile({
        displayName: userData.username,
        photoURL: userData.profileImage || auth().currentUser.photoURL,
      });

      navigation.replace('Profile');
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Update failed. Please try again.');
    }
  };

  return (
    <LinearGradient colors={['#e0f7fa', '#b2ebf2', '#80deea']} style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 20, alignItems: 'center' }}>
        {/* Profile Image */}
        <View style={styles.imageContainer}>
          <Image
            source={
              userData?.profileImage
                ? { uri: userData.profileImage }
                : require('../assets/profile-placeholder.png')
            }
            style={styles.profileImage}
          />
          <TouchableOpacity style={styles.plusIconContainer} onPress={handleChoosePhoto}>
            <Icon name="add-circle" size={30} color="#007BFF" />
          </TouchableOpacity>
        </View>

        {/* Username */}
        <View style={styles.inputContainer}>
          <Icon name="person-circle" size={22} color="#007BFF" style={styles.icon} />
          <TextInput
            style={styles.input}
            placeholder="Username"
            value={userData?.username || ''}
            onChangeText={(text) => setUserData({ ...userData, username: text })}
            placeholderTextColor="#0277bd"
          />
        </View>

        {/* Full Name */}
        <View style={styles.inputContainer}>
          <Icon name="person" size={22} color="#007BFF" style={styles.icon} />
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            value={userData?.fullName || ''}
            onChangeText={(text) => setUserData({ ...userData, fullName: text })}
            placeholderTextColor="#0277bd"
          />
        </View>

        {/* Email */}
        <View style={styles.inputContainer}>
          <Icon name="mail" size={22} color="#007BFF" style={styles.icon} />
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={userData?.email || ''}
            editable={false}
            placeholderTextColor="#0277bd"
          />
        </View>

        {/* Address */}
        <View style={styles.inputContainer}>
          <Icon name="home" size={22} color="#007BFF" style={styles.icon} />
          <TextInput
            style={styles.input}
            placeholder="Address"
            value={userData?.address || ''}
            onChangeText={(text) => setUserData({ ...userData, address: text })}
            placeholderTextColor="#0277bd"
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
          <LinearGradient
            colors={['#4facfe', '#00f1fe']}
            style={{ paddingVertical: 12, paddingHorizontal: 50, borderRadius: 30 }}
          >
            <Text style={styles.updateButtonText}>Save Changes</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  imageContainer: {
    position: 'relative',
    marginBottom: 25,
  },
  profileImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: '#4facfe',
  },
  plusIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 50,
    padding: 2,
  },
  inputContainer: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginBottom: 15,
    paddingHorizontal: 15,
    alignItems: 'center',
    elevation: 4,
  },
  icon: { marginRight: 10 },
  input: {
    flex: 1,
    height: 50,
    color: '#01080e',
    fontSize: 16,
  },
  updateButton: {
    marginTop: 25,
    borderRadius: 30,
    elevation: 3,
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default EditProfileScreen;