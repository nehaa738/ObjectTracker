import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Alert,
  ScrollView,
  Modal,
  Pressable,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import auth from '@react-native-firebase/auth';
import Icon from 'react-native-vector-icons/Ionicons';

const SettingsScreen = ({ navigation }) => {
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [aboutVisible, setAboutVisible] = useState(false);

  const toggleDarkMode = () => {
    setDarkModeEnabled((prev) => !prev);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Are you sure?',
      'This will delete your account permanently!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const user = auth().currentUser;
            if (user) {
              user
                .delete()
                .then(() => {
                  Alert.alert('Account Deleted');
                  navigation.replace('Login');
                })
                .catch((error) => Alert.alert('Error', error.message));
            } else {
              Alert.alert('Error', 'No user logged in');
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    auth()
      .signOut()
      .then(() => navigation.replace('Login'))
      .catch((err) => Alert.alert('Logout Error', err.message));
  };

  const handleSelectLanguage = () => {
    Alert.alert('Language', 'Feature coming soon!');
  };

  return (
    <LinearGradient
      colors={darkModeEnabled ? ['#121212', '#121212'] : ['#4facfe', '#00f1feae']}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.heading, darkModeEnabled && styles.headingDark]}>Settings</Text>

        {/* Appearance Section */}
        <View style={[styles.sectionContainer, darkModeEnabled && styles.sectionContainerDark]}>
          <Text style={[styles.sectionTitle, darkModeEnabled && styles.sectionTitleDark]}>Appearance</Text>
          <View style={styles.settingRow}>
            <Text style={[styles.label, darkModeEnabled && styles.labelDark]}>Dark Mode</Text>
            <Switch
              value={darkModeEnabled}
              onValueChange={toggleDarkMode}
              thumbColor={darkModeEnabled ? '#007BFF' : '#f4f3f4'}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
            />
          </View>
        </View>

        {/* More Section */}
        <View style={[styles.sectionContainer, darkModeEnabled && styles.sectionContainerDark]}>
          <Text style={[styles.sectionTitle, darkModeEnabled && styles.sectionTitleDark]}>More</Text>

          <TouchableOpacity
            style={[styles.option, darkModeEnabled && styles.optionDark]}
            onPress={handleSelectLanguage}
          >
            <Icon name="language-outline" size={22} color="#007BFF" />
            <Text style={[styles.optionText, darkModeEnabled && styles.optionTextDark]}>Language</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.option, darkModeEnabled && styles.optionDark]}
            onPress={() => setAboutVisible(true)}
          >
            <Icon name="information-circle-outline" size={22} color="#007BFF" />
            <Text style={[styles.optionText, darkModeEnabled && styles.optionTextDark]}>About App</Text>
          </TouchableOpacity>
        </View>

        {/* Delete Account Section (Separate Danger Zone) */}
        <View style={[styles.deleteContainer, darkModeEnabled && styles.deleteContainerDark]}>
          <Text style={[styles.sectionTitle, darkModeEnabled && styles.sectionTitleDark]}>Danger Zone</Text>
          <TouchableOpacity style={styles.deleteOption} onPress={handleDeleteAccount}>
            <Icon name="trash-outline" size={22} color="#FF3B30" />
            <Text style={styles.deleteText}>Delete Account</Text>
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Icon name="log-out-outline" size={24} color="#fff" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* About Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={aboutVisible}
          onRequestClose={() => setAboutVisible(false)}
        >
          <View style={styles.modalBackground}>
            <View style={[styles.modalContainer, darkModeEnabled && styles.modalContainerDark]}>
              <Text style={[styles.modalTitle, darkModeEnabled && styles.modalTitleDark]}>About Object Tracker</Text>
              <Text style={[styles.modalText, darkModeEnabled && styles.modalTextDark]}>
                Object Tracker is a user-friendly app designed to help you keep track of your lost and found items.  
                {'\n\n'}
                Version: 1.0.0{'\n'}
                Developed by CodeThinkers.
              </Text>

              <Pressable style={styles.modalButton} onPress={() => setAboutVisible(false)}>
                <Text style={styles.modalButtonText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fbfbfbff',
    marginBottom: 30,
    alignSelf: 'center',
  },
  headingDark: {
    color: '#fff',
  },
  sectionContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
  },
  sectionContainerDark: {
    backgroundColor: '#1E1E1E',
    shadowOpacity: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#001F3F',
    marginBottom: 12,
  },
  sectionTitleDark: {
    color: '#ddd',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  label: {
    fontSize: 16,
    color: '#001F3F',
    fontWeight: '500',
  },
  labelDark: {
    color: '#ccc',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  optionText: {
    fontSize: 16,
    marginLeft: 16,
    color: '#001F3F',
  },
  optionTextDark: {
    color: '#ddd',
  },
  deleteContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginBottom: 25,
    shadowColor: '#FF3B30',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
  },
  deleteContainerDark: {
    backgroundColor: '#1E1E1E',
    shadowOpacity: 0,
  },
  deleteOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  deleteText: {
    fontSize: 16,
    marginLeft: 16,
    color: '#FF3B30',
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#FF3B30',
    paddingVertical: 15,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#FF3B30',
    shadowOpacity: 0.7,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 7,
    elevation: 5,
  },
  logoutText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 25,
    elevation: 5,
  },
  modalContainerDark: {
    backgroundColor: '#2C2C2E',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 15,
    color: '#001F3F',
  },
  modalTitleDark: {
    color: '#fff',
  },
  modalText: {
    fontSize: 16,
    lineHeight: 22,
    color: '#333',
    marginBottom: 25,
  },
  modalTextDark: {
    color: '#ccc',
  },
  modalButton: {
    backgroundColor: '#007BFF',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default SettingsScreen;