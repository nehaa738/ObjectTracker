import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ImageBackground,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import auth from '@react-native-firebase/auth';
import { launchImageLibrary } from 'react-native-image-picker';
import LinearGradient from 'react-native-linear-gradient';

const SignupScreen = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [imageUri, setImageUri] = useState(null);

  // Custom Modal States
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [modalTitle, setModalTitle] = useState('');
  const [modalIcon, setModalIcon] = useState('alert-circle-outline');
  const [modalColor, setModalColor] = useState('#d9534f');

  const showModal = (title, message, icon, color) => {
    setModalTitle(title);
    setModalMessage(message);
    setModalIcon(icon);
    setModalColor(color);
    setModalVisible(true);
  };

  const handleChooseImage = () => {
    launchImageLibrary({ mediaType: 'photo' }, (response) => {
      if (response.assets && response.assets.length > 0) {
        setImageUri(response.assets[0].uri);
      }
    });
  };

  const handleSignup = async () => {
    if (!fullName || !email || !password || !confirmPassword) {
      showModal('Error', 'All fields are required', 'alert-circle-outline', '#d9534f');
      return;
    }

    if (password !== confirmPassword) {
      showModal('Error', 'Passwords do not match', 'lock-closed-outline', '#d9534f');
      return;
    }

    try {
      await auth().createUserWithEmailAndPassword(email.trim(), password);
      showModal('Success', 'Account created successfully!', 'checkmark-circle-outline', '#28a745');
      setTimeout(() => {
        setModalVisible(false);
        navigation.replace('Home');
      }, 2000);
    } catch (error) {
      console.log('Signup error:', error);
      showModal('Signup Failed', error.message, 'close-circle-outline', '#d9534f');
    }
  };

  return (
    <ImageBackground
      source={require('../assets/bg.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      {/* Top Title */}
      <Text style={styles.title}>Register</Text>

      <View style={styles.whiteContainer}>
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.welcome}>Create Account</Text>
          <Text style={styles.subtitle}>Fill in the details to get started</Text>

          {/* Profile Image */}
          <View style={styles.imageContainer}>
            <Image
              source={
                imageUri
                  ? { uri: imageUri }
                  : require('../assets/profile-placeholder.png')
              }
              style={styles.profileImage}
            />
            <TouchableOpacity
              style={styles.plusIconContainer}
              onPress={handleChooseImage}
            >
              <Icon name="camera" size={28} color="#007BFF" />
            </TouchableOpacity>
          </View>

          {/* Inputs */}
          <View style={styles.inputContainer}>
            <Icon name="person" size={22} color="#007BFF" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              value={fullName}
              onChangeText={setFullName}
              placeholderTextColor="#0277bd"
            />
          </View>

          <View style={styles.inputContainer}>
            <Icon name="mail" size={22} color="#007BFF" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              placeholderTextColor="#0277bd"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Icon name="lock-closed" size={22} color="#007BFF" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              placeholderTextColor="#0277bd"
              secureTextEntry
            />
          </View>

          <View style={styles.inputContainer}>
            <Icon name="lock-closed" size={22} color="#007BFF" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholderTextColor="#0277bd"
              secureTextEntry
            />
          </View>

          {/* Sign Up Button */}
          <TouchableOpacity style={styles.signupButton} onPress={handleSignup}>
            <LinearGradient
              colors={['#4facfe', '#00f1fe']}
              style={styles.gradientButton}
            >
              <Text style={styles.signupButtonText}>SIGN UP</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Login Link */}
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginText}>
              Already have an account?{' '}
              <Text style={{ color: '#00C2FF', fontWeight: 'bold' }}>Login</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Custom Modal */}
      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <LinearGradient colors={['#e0f7fa', '#b2ebf2']} style={styles.modalBox}>
            <Icon name={modalIcon} size={50} color={modalColor} />
            <Text style={styles.modalTitle}>{modalTitle}</Text>
            <Text style={styles.modalText}>{modalMessage}</Text>
            <TouchableOpacity
              style={styles.okButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.modalBtnText}>OK</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </Modal>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: { flex: 1 },
  whiteContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 120,
    paddingTop: 40,
    paddingHorizontal: 20,
    marginTop: 40,
  },
  container: { flexGrow: 1, alignItems: 'center' },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginTop: 50,
  },
  welcome: { fontSize: 34, fontWeight: 'bold', color: '#0c3664ff' },
  subtitle: { fontSize: 14, color: '#20205eff', marginBottom: 10 },
  imageContainer: { position: 'relative', marginBottom: 10 },
  profileImage: {
    width: 120,
    height: 120,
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
  input: { flex: 1, height: 50, fontSize: 16, color: '#01080e' },
  signupButton: {
    width: '100%',
    borderRadius: 30,
    elevation: 3,
    marginTop: 10,
    marginBottom: 20,
  },
  gradientButton: { paddingVertical: 15, borderRadius: 30, alignItems: 'center' },
  signupButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  loginText: { color: '#333', textAlign: 'center' },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: 320,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#0074D9',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#003366',
    marginTop: 10,
    marginBottom: 5,
  },
  modalText: {
    color: '#004d61',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 15,
  },
  okButton: {
    backgroundColor: '#4facfe',
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 8,
    marginTop: 10,
  },
  modalBtnText: { color: 'white', fontWeight: '600', fontSize: 16 },
});

export default SignupScreen;