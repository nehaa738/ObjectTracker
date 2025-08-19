import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Modal,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import LinearGradient from 'react-native-linear-gradient';

const LostItemPostScreen = ({ navigation, route }) => {
  const editingItem = route.params?.item || null;

  const [imageUri, setImageUri] = useState(editingItem?.image || null);
  const [location, setLocation] = useState(editingItem?.location || '');
  const [title, setTitle] = useState(editingItem?.title || '');
  const [description, setDescription] = useState(editingItem?.description || '');
  const [moreInfo, setMoreInfo] = useState(editingItem?.moreInfo || '');
  const [contact, setContact] = useState(editingItem?.contact || '');
  const [uploading, setUploading] = useState(false);

  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [missingFieldsModal, setMissingFieldsModal] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  // ✅ Camera permission check
  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'App needs camera access to take pictures',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  const openCamera = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      setModalMessage('Camera permission denied');
      setMissingFieldsModal(true);
      return;
    }
    const res = await launchCamera({ mediaType: 'photo' });
    if (res && !res.didCancel && res.assets?.length > 0) {
      setImageUri(res.assets[0].uri);
    }
    setImageModalVisible(false);
  };

  const openGallery = async () => {
    const res = await launchImageLibrary({ mediaType: 'photo' });
    if (res && !res.didCancel && res.assets?.length > 0) {
      setImageUri(res.assets[0].uri);
    }
    setImageModalVisible(false);
  };

  const handleSubmit = async () => {
    if (!title || !description || !location || !imageUri || !contact) {
      setModalMessage('Please fill all missing fields.');
      setMissingFieldsModal(true);
      return;
    }

    setUploading(true);
    try {
      let downloadURL = imageUri;

      if (!imageUri.startsWith('https')) {
        const filename = imageUri.substring(imageUri.lastIndexOf('/') + 1);
        const storageRef = storage().ref(`lost_items/${filename}`);
        await storageRef.putFile(imageUri);
        downloadURL = await storageRef.getDownloadURL();
      }

      if (editingItem) {
        await firestore().collection('lost_items').doc(editingItem.id).update({
          image: downloadURL,
          location,
          title,
          description,
          moreInfo,
          contact,
        });
        setModalMessage('Lost Item Updated Successfully!');
        setSuccessModalVisible(true);
      } else {
        await firestore().collection('lost_items').add({
          image: downloadURL,
          location,
          title,
          description,
          moreInfo,
          contact,
          timestamp: firestore.FieldValue.serverTimestamp(),
        });
        setModalMessage('Lost Item Posted Successfully!');
        setSuccessModalVisible(true);
      }

      navigation.goBack();
    } catch (error) {
      setModalMessage('Error saving lost item. Try again.');
      setMissingFieldsModal(true);
      console.error(error);
    }
    setUploading(false);
  };

  return (
    <LinearGradient colors={['#e0f7fa', '#b2ebf2', '#80deea']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.header}>{editingItem ? 'Edit Lost Item' : 'Post Lost Item'}</Text>

        <TouchableOpacity style={styles.imagePicker} onPress={() => setImageModalVisible(true)}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} />
          ) : (
            <View style={styles.placeholder}>
              <Icon name="image-outline" size={40} color="#0277bd" />
              <Text style={styles.placeholderText}>Tap to upload image</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Form Inputs */}
        <View style={styles.inputContainer}>
          <TextInput style={styles.input} placeholder="Title" placeholderTextColor="#555" value={title} onChangeText={setTitle} />
          <TextInput style={[styles.input, styles.textArea]} placeholder="Description" placeholderTextColor="#555" multiline value={description} onChangeText={setDescription} />
          <TextInput style={[styles.input, styles.textArea]} placeholder="More Info" placeholderTextColor="#555" multiline value={moreInfo} onChangeText={setMoreInfo} />
          <TextInput style={styles.input} placeholder="Contact (Phone or Email)" placeholderTextColor="#555" value={contact} onChangeText={setContact} keyboardType="default" autoCapitalize="none" />
          <TextInput style={styles.input} placeholder="Enter Location" placeholderTextColor="#555" value={location} onChangeText={setLocation} />
        </View>

        {/* Submit Button */}
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={uploading}>
          <LinearGradient colors={['#4facfe', '#00f1fe']} style={styles.gradientBtn}>
            <Text style={styles.submitText}>{uploading ? 'Saving...' : editingItem ? 'Update Item' : 'Post Item'}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {/* Custom Modal for Image Selection */}
      <Modal transparent={true} visible={imageModalVisible} animationType="fade" onRequestClose={() => setImageModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <LinearGradient colors={['#e0f7fa', '#b2ebf2']} style={styles.modalBox}>
            <Icon name="image" size={50} color="#005082" />
            <Text style={styles.modalTitle}>Upload Image</Text>
            <Text style={styles.modalText}>Choose an option to upload your image</Text>

            <TouchableOpacity style={styles.optionBtn} onPress={openCamera}>
              <Icon name="camera-outline" size={22} color="white" />
              <Text style={styles.optionText}>Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.optionBtn, { backgroundColor: '#2ECC40' }]} onPress={openGallery}>
              <Icon name="images-outline" size={22} color="white" />
              <Text style={styles.optionText}>Gallery</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={() => setImageModalVisible(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </Modal>

      {/* Error Modal */}
      <Modal transparent={true} visible={missingFieldsModal} animationType="fade" onRequestClose={() => setMissingFieldsModal(false)}>
        <View style={styles.modalOverlay}>
          <LinearGradient colors={['#ffe0e0', '#ffcccc']} style={[styles.modalBox, { borderColor: '#e36161ff' }]}>
            <Icon name="alert-circle" size={60} color="#d32f2f" />
            <Text style={[styles.modalTitle, { color: '#d32f2f' }]}>Attention Required</Text>
            <Text style={styles.modalText}>{modalMessage}</Text>
            <TouchableOpacity style={[styles.optionBtn, { backgroundColor: '#d32f2f' }]} onPress={() => setMissingFieldsModal(false)}>
              <Icon name="close" size={22} color="white" />
              <Text style={styles.optionText}>Got it</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal transparent={true} visible={successModalVisible} animationType="fade" onRequestClose={() => setSuccessModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <LinearGradient colors={['#e0ffe0', '#ccffcc']} style={[styles.modalBox, { borderColor: '#4CAF50' }]}>
            <Icon name="checkmark-circle" size={60} color="#2e7d32" />
            <Text style={[styles.modalTitle, { color: '#2e7d32' }]}>Success</Text>
            <Text style={styles.modalText}>{modalMessage}</Text>
            <TouchableOpacity style={[styles.optionBtn, { backgroundColor: '#2e7d32' }]} onPress={() => setSuccessModalVisible(false)}>
              <Icon name="checkmark" size={22} color="white" />
              <Text style={styles.optionText}>OK</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </Modal>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: { padding: 15 },
  header: {
    fontSize: 24,
    color: '#150f37',
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 15,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  imagePicker: {
    backgroundColor: '#d6ecff',
    height: 200,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#71848e72',
  },
  placeholder: { justifyContent: 'center', alignItems: 'center' },
  placeholderText: { color: '#0277bd', fontSize: 13, marginTop: 5 },
  image: { width: '100%', height: 200, borderRadius: 12 },
  inputContainer: { marginVertical: 10 },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    color: '#000',
    marginBottom: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#cdd9dfa8',
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  submitBtn: { marginTop: 10 },
  gradientBtn: { padding: 15, borderRadius: 10, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalBox: {
    width: 320,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#0074D9',
    elevation: 8,
  },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#003366', marginTop: 10, marginBottom: 5 },
  modalText: { color: '#004d61', fontSize: 16, textAlign: 'center', marginBottom: 8 },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0074D9',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 10,
    width: '80%',
    justifyContent: 'center',
  },
  optionText: { color: 'white', fontSize: 16, fontWeight: '600', marginLeft: 8 },
  cancelBtn: { marginTop: 15 },
  cancelText: { color: '#c00', fontWeight: '600', fontSize: 16 },
});

export default LostItemPostScreen;