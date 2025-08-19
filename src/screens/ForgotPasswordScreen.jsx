import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ImageBackground,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import auth from '@react-native-firebase/auth';

const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');

  const handleResetPassword = () => {
    if (!email) {
      Alert.alert('Enter Email', 'Please enter your email to reset password');
      return;
    }

    auth()
      .sendPasswordResetEmail(email.trim())
      .then(() => {
        Alert.alert(
          'Password Reset',
          'We’ve sent you a link to reset your password. Please check your email inbox (and Spam folder).'
        );
        navigation.goBack();
      })
      .catch((error) => {
        if (error.code === 'auth/invalid-email') {
          Alert.alert('Invalid Email', 'Please enter a valid registered email.');
        } else if (error.code === 'auth/user-not-found') {
          Alert.alert('User Not Found', 'No account found with this email.');
        } else {
          Alert.alert('Error', error.message);
        }
      });
  };

  return (
    <ImageBackground
      source={require('../assets/bg.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>Reset Password</Text>
        <Text style={styles.subText}>
          Enter your registered email below to receive password reset instructions.
        </Text>

        <View style={styles.inputContainer}>
          <Icon name="mail" size={20} color="#001F3F" style={styles.icon} />
          <TextInput
            placeholder="Enter your email"
            placeholderTextColor="#888"
            style={styles.input}
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleResetPassword}>
          <Text style={styles.buttonText}>Send Reset Link</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Back to Login</Text>
        </TouchableOpacity>
      </ScrollView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: { flex: 1 },
  container: {
    paddingHorizontal: 30,
    paddingTop: 100,
    paddingBottom: 40,
    flexGrow: 1,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  subText: {
    fontSize: 14,
    color: '#eee',
    textAlign: 'center',
    marginBottom: 30,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffffcc',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 50,
    color: '#000',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#00C2FF',
    borderRadius: 10,
    paddingVertical: 15,
    marginTop: 10,
    marginBottom: 20,
  },
  buttonText: {
    color: '#001F3F',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 16,
  },
  backText: {
    textAlign: 'center',
    color: '#fff',
    textDecorationLine: 'underline',
  },
});

export default ForgotPasswordScreen;