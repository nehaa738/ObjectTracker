// src/screens/ItemDetailsScreen.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');

const ItemDetailsScreen = ({ route, navigation }) => {
  const { item, type } = route.params; // ✅ type passed from list (lost/found)

  const handleDelete = () => {
    if (!item?.id) {
      Alert.alert('Error', 'No item ID found. Cannot delete.');
      return;
    }

    Alert.alert('Confirm Delete', 'Are you sure you want to delete this item?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            if (item.image || item.imageUrl) {
              const imgUrl = item.image || item.imageUrl;
              if (imgUrl.includes('firebasestorage.googleapis.com')) {
                const imageRef = storage().refFromURL(imgUrl);
                await imageRef.delete();
              }
            }
            await firestore().collection(type === 'found' ? 'found_items' : 'lost_items').doc(item.id).delete(); // ✅ handle both
            Alert.alert('Deleted', 'Item has been deleted.');
            navigation.goBack();
          } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to delete item.');
          }
        },
      },
    ]);
  };

  const handleEdit = () => {
    if (type === 'found') {
      navigation.navigate('FoundItemPost', { item, isEdit: true });
    } else {
      navigation.navigate('LostItemPost', { item, isEdit: true });
    }
  };

  return (
    <LinearGradient colors={['#e0f7fa', '#b2ebf2', '#80deea']} style={styles.container}>
      <LinearGradient colors={['#4facfe', '#00f1feae']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={28} color="#150f37ff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Item Details</Text>
        <TouchableOpacity onPress={handleEdit}>
          <Icon name="create-outline" size={28} color="#150f37ff" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: 10 }}>
        {/* Unified Card */}
        <View style={styles.card}>
          {item.imageUrl || item.image ? (
            <Image
              source={{ uri: item.imageUrl || item.image }}
              style={styles.image}
            />
          ) : (
            <View style={styles.noImage}>
              <Text style={{ color: '#5a5a5a' }}>No Image</Text>
            </View>
          )}

          <View style={styles.infoContainer}>
            <Text style={styles.sectionTitle}>Title</Text>
            <Text style={styles.title}>{item.title}</Text>

            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.text}>{item.description}</Text>

            {item.moreInfo ? (
              <>
                <Text style={styles.sectionTitle}>More Info</Text>
                <Text style={styles.text}>{item.moreInfo}</Text>
              </>
            ) : null}

            {item.location ? (
              <>
                <Text style={styles.sectionTitle}>Location</Text>
                <Text style={styles.text}>{item.location}</Text>
              </>
            ) : null}

            {item.contact ? (
              <>
                <Text style={styles.sectionTitle}>Contact</Text>
                <Text style={styles.text}>{item.contact}</Text>
              </>
            ) : null}
          </View>

          {/* Action Buttons Inside Card */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionButton, styles.editBtn]}
              onPress={handleEdit}
            >
              <Icon name="create-outline" size={20} color="#fff" />
              <Text style={styles.actionText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.deleteBtn]}
              onPress={handleDelete}
            >
              <Icon name="trash-outline" size={20} color="#fff" />
              <Text style={styles.actionText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
  },
  headerTitle: { color: '#201a4dff', fontSize: 20, fontWeight: 'bold' },

  // Unified Card Style
  card: {
    backgroundColor: '#b5e2f3ff',
    borderRadius: 10,
    paddingBottom: 15,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  image: {
    width: '100%',
    height: width * 0.7,
    resizeMode: 'cover',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  noImage: {
    width: '100%',
    height: width * 0.7,
    backgroundColor: '#d6ecff',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  infoContainer: { paddingHorizontal: 15, paddingTop: 15 },
  title: { fontSize: 18, color: '#0277bd', fontWeight: '600' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 14,
    marginBottom: 5,
    color: '#011d38ff',
  },
  text: { fontSize: 16, color: '#031420ff', lineHeight: 22 },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingHorizontal: 15,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  editBtn: { backgroundColor: '#03a9f4' },
  deleteBtn: { backgroundColor: '#ff6b6b' },
  actionText: { color: '#fff', fontWeight: '600', fontSize: 16, marginLeft: 8 },
});

export default ItemDetailsScreen;