import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ImageBackground,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import auth from '@react-native-firebase/auth';
import LinearGradient from 'react-native-linear-gradient';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Modal states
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

  const handleLogin = async () => {
    if (!email || !password) {
      showModal('Error', 'Please enter email and password', 'alert-circle-outline', '#d9534f');
      return;
    }

    try {
      await auth().signInWithEmailAndPassword(email.trim(), password);
      showModal('Success', 'Login Successful!', 'checkmark-circle-outline', '#28a745');
      setTimeout(() => {
        setModalVisible(false);
        navigation.replace('Home');
      }, 2000);
    } catch (error) {
      console.log('Login error:', error);
      showModal('Login Failed', error.message, 'close-circle-outline', '#d9534f');
    }
  };

  const handleForgotPassword = () => {
    if (!email) {
      showModal('Reset Password', 'Please enter your email first.', 'help-circle-outline', '#f39c12');
      return;
    }

    auth()
      .sendPasswordResetEmail(email.trim())
      .then(() => {
        showModal('Reset Email Sent', 'Please check your inbox.', 'mail-outline', '#007BFF');
      })
      .catch(error => {
        console.log('Forgot Password error:', error);
        showModal('Error', error.message, 'alert-circle-outline', '#d9534f');
      });
  };

  return (
    <ImageBackground
      source={require('../assets/bg.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <Text style={styles.title}>Login</Text>

      <View style={styles.whiteContainer}>
        <ScrollView contentContainerStyle={styles.container}>
          {/* Welcome Text */}
          <Text style={styles.welcome}>Welcome Back</Text>
          <Text style={styles.subtitle}>Login to your account</Text>

          {/* Email */}
          <View style={styles.inputContainer}>
            <Icon name="mail" size={22} color="#007BFF" style={styles.icon} />
            <TextInput
              placeholder="Email"
              placeholderTextColor="#0277bd"
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* Password */}
          <View style={styles.inputContainer}>
            <Icon name="lock-closed" size={22} color="#007BFF" style={styles.icon} />
            <TextInput
              placeholder="Password"
              placeholderTextColor="#0277bd"
              style={styles.input}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          {/* Forgot Password */}
          <TouchableOpacity
            onPress={handleForgotPassword}
            style={{ alignSelf: 'flex-end', marginBottom: 20 }}
          >
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
            <LinearGradient
              colors={['#4facfe', '#00f1fe']}
              style={styles.gradientButton}
            >
              <Text style={styles.loginButtonText}>LOGIN</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Signup */}
          <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.signupText}>
              Don’t have an account?{' '}
              <Text style={{ color: '#00C2FF', fontWeight: 'bold' }}>Sign up</Text>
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
    marginTop: 70,
  },
  container: { flexGrow: 1, alignItems: 'center' },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginTop: 60,
  },
  welcome: { fontSize: 34, fontWeight: 'bold', color: '#0c3664ff' },
  subtitle: { fontSize: 16, color: '#20205eff', marginBottom: 30 },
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
  forgotText: { color: '#007BFF', fontSize: 14, fontWeight: '500' },
  loginButton: {
    width: '100%',
    borderRadius: 30,
    elevation: 3,
    marginBottom: 20,
  },
  gradientButton: { paddingVertical: 15, borderRadius: 30, alignItems: 'center' },
  loginButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  signupText: { color: '#333', textAlign: 'center' },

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

export default LoginScreen;